// ============================================================================
// carboniferous: the fallen scale tree and the branches that have come off it: their meshes
// ============================================================================
// Lepidodendron, 30 m long, lies from the shallows out into the bay, half sunk in the mud. The notes with the sources,
// word for word, are in docs/research/carboniferous/scaletree.md. What this file takes from them:
//   - a trunk without branches up to the crown, which forks again and again into two equal halves
//   - leaf cushions, taller than wide, in rising spirals, at most 8 cm long and 2 cm wide, tapering above and below; the
//     scar of the leaf a little above the middle, with three small marks, and a small pit above it
//   - as the trunk grew thicker the cushions were pulled apart, a broad flat channel between them, and on the lowest
//     part they had fallen off: bare bark (older drawings with diamonds down to the ground are wrong)
//   - little wood inside, the trunk is held up by its thick bark: when it rots it is a hollow pipe
//   - four main roots that leave the foot level and fork like the crown (Stigmaria), with round scars in spirals
// Estimates: how often it forks and how wide the crown is, the furrows of the bare bark, the breaks and the place where
// the bark has fallen in, every colour (the colours of wet bark).
//
// HOW WOOD IS BUILT HERE. A piece is a bent line (a quadratic Bezier) with a radius at each end. cbSkin() lays a skin of
// rings round each piece. Where pieces meet, each point of a ring goes out from the middle line of its piece until it
// is on the surface of all of them melted together (a smooth union of round lines), so a fork is one body with a
// crotch and no seam. A point that would lie deep inside a neighbour stays inside it. The shader (wood.js) gets the
// number of the piece with each point (aux) and the middle lines as a table, so it knows how far along and how far
// round the piece it is: that is what the spirals of cushions need. stumps.js uses the same builder.
const cbV = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cbD = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cbX = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const cbN = (a) => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
// a hash and a smooth noise of their own (no rnd(): the wood is the same in every world)
const cbH = (x) => { const s = sin(x * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
const cbN1 = (x) => { const i = floor(x), f = x - i, u = f * f * (3 - 2 * f); return cbH(i) * (1 - u) + cbH(i + 1) * u; };
const cbN2 = (x, y) => { const j = floor(y), f = y - j, u = f * f * (3 - 2 * f); return cbN1(x + 57.3 * j) * (1 - u) + cbN1(x + 57.3 * (j + 1)) * u; };
// turn v about the unit axis k
const cbRot = (v, k, a) => { const c = cos(a), s = sin(a), d = cbD(k, v) * (1 - c), x = cbX(k, v); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d]; };

// one piece: a, b, c the points of its bend, r0 and r1 its radii, s0 how far from the foot of the tree it begins, n how
// many cushions stand round it, end: 'fork' (others go on there), 'tip', 'broken'. kin: the pieces it meets
const cbPiece = (a, b, c, r0, r1, o) => {
  const p = { a, b, c, r0, r1, s0: 0, n: 0, end: 'fork', kin: [], ...o }, ch = cbN(cbV(c, a, -1));
  // (the axis least along the piece: from it both the mesh and the shader measure the way round)
  p.ref = abs(ch[0]) < 0.6 ? 0 : abs(ch[1]) < 0.6 ? 1 : 2;
  p.at = (u) => { const v = 1 - u; return [0, 1, 2].map((i) => a[i] * v * v + 2 * b[i] * u * v + c[i] * u * u); };
  p.dir = (u) => cbN([0, 1, 2].map((i) => (b[i] - a[i]) * (1 - u) + (c[i] - b[i]) * u));
  p.L = 0; p.ln = []; for (let i = 0; i <= 8; i++) { p.ln.push(p.at(i / 8)); if (i) p.L += hypot(...cbV(p.ln[i], p.ln[i - 1], -1)); }
  return p;
};
// how far a point is from the surface of a piece, as a round line of eight straight parts, and (cbFr) how thick the piece
// is where it is nearest. (The foot of a trunk ends half as long as it is thick, not as a ball)
let cbFr = 0;
const cbFar = (p, q) => {
  let m = 1e9;
  for (let i = 0; i < 8; i++) {
    const a = p.ln[i], b = p.ln[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], ex = q[0] - a[0], ey = q[1] - a[1], ez = q[2] - a[2];
    const l2 = dx * dx + dy * dy + dz * dz, t0 = (ex * dx + ey * dy + ez * dz) / l2, t = t0 < 0 ? 0 : t0 > 1 ? 1 : t0, x = ex - dx * t, y = ey - dy * t, z = ez - dz * t;
    const r = p.r0 + (p.r1 - p.r0) * (i + t) / 8, d = Math.sqrt(x * x + y * y + z * z + (p.head && !i && t0 < 0 ? 3 * t0 * t0 * l2 : 0)) - r; if (d < m) { m = d; cbFr = r; }
  }
  return m;
};
// How far a point is from the pieces S melted together. Every piece that meets others there has to find the same surface,
// or the skins of two of them would lie a finger's breadth apart: so how far two of them melt into each other hangs on
// the two alone, on the thinner one. Leaves behind: cbGo how far the first of S is, cbGb how far the nearest of
// the others is, cbGr how thick the wood is there
let cbGo = 0, cbGb = 0, cbGr = 0; const cbDs = [], cbRs = [];
const cbMelt = (S, q) => {
  let j = 0; for (let i = 0; i < S.length; i++) { cbDs[i] = cbFar(S[i], q); cbRs[i] = cbFr; if (cbDs[i] < cbDs[j]) j = i; }
  let m = cbDs[j], w = 1, r = cbRs[j]; cbGo = cbDs[0]; cbGb = 1e9;
  for (let i = 0; i < S.length; i++) {
    if (i && cbDs[i] < cbGb) cbGb = cbDs[i];
    if (i === j) continue;
    const k = min(cbRs[i], cbRs[j]), K = k * (0.5 + 0.4 * sstep(0.12, 0.24, k)), h = max(K - cbDs[i] + cbDs[j], 0) / K; m -= h * h * K * 0.25; w += h; r += h * cbRs[i];
  }
  cbGr = r / w; return m;
};
// the unevenness of all wood, from the place in space, so that it runs on over every joint: how much further out the
// surface is, as a share of how thick the wood is there. r: how thick (on thick wood the smallest lumps are left out: they
// would be smaller than the triangles, and its outline all corners)
const CB_SPL = { jag: 4.5, slant: 2.6, n: 5, solid: 1 }; // how thin wood breaks: long splinters, no hollow
const cbN3 = (x, y, z) => { const k = floor(z), f = z - k, u = f * f * (3 - 2 * f); return cbN2(x + 113.7 * k, y) * (1 - u) + cbN2(x + 113.7 * (k + 1), y) * u; };
const cbLump = (q, r) => 0.40 * (cbN3(q[0] * 2.6 + 40, q[1] * 2.6 + 40, q[2] * 2.6 + 40) - 0.5) + 0.32 * (cbN3(q[0] * 6.7 + 70, q[1] * 6.7 + 70, q[2] * 6.7 + 70) - 0.5) + (r > 0.3 ? 0 : 0.10 * sstep(0.3, 0.15, r) * (cbN3(q[0] * 13 + 90, q[1] * 13 + 90, q[2] * 13 + 90) - 0.5));
// The skin of all pieces P into the mesh m. o.sides(r), o.step(r): how many points round and how far apart the rings;
// o.aux(i, p): what a point carries; o.lump(p, s, w): how much further out the skin of a trunk is at a place, as a share
// of the radius (on top of cbLump)
function cbSkin(m, P, o) {
  const nf = [], put = (q, x) => m.v(q[0], q[1], q[2], x);
  P.forEach((p, id) => {
    const rm = max(p.r0, p.r1), NA = o.sides(rm), M = max(3, Math.ceil(p.L / o.step(rm))), kin = p.kin.map((k) => P[k]), S = [p, ...kin], R = [], x = o.aux(id, p);
    const axis = [0, 0, 0]; axis[p.ref] = 1;
    // One point of the skin: from C on the middle line out along e. u, w: where that is on the piece. Where another piece
    // is near, it goes on to the surface of all of them, or stops inside the other one
    const point = (C, e, r, u, w, near) => {
      let t = r, own = 1, hid = 0;
      if (near) {
        const at = [0, 0, 0], G = (t) => { for (let i = 0; i < 3; i++) at[i] = C[i] + e[i] * t; const f = cbMelt(S, at); hid = f <= 0; return f > 0 || cbGo - cbGb > 0.5 * r; };
        let x0 = 0, x1 = 0;
        for (let i = 1; i <= 20; i++) { x0 = x1; x1 = i * 0.2 * r; if (G(x1)) break; }
        for (let i = 0; i < 7; i++) { const x = (x0 + x1) / 2; if (G(x)) x1 = x; else x0 = x; }
        // (what is inside another piece goes well under, so that nothing of it comes up through the unevenness)
        G(x1); const under = hid; t = x0; if (p.head) t = min(t, r * (1 + 2.2 * (1 - u) * (1 - u))); G(t);
        own = clamp(0.5 + (cbGb - cbGo) / (1.8 * min(cbGr, r)), 0, 1);
        if (under) return put(cbV(C, e, 0.72 * t), x);
      }
      const q = cbV(C, e, t + (o.lump && p.trunk ? o.lump(p, u * p.L, w) * r * clamp((own - 0.78) / 0.22, 0, 1) : 0)); let N = e, L = 0;
      if (own < 0.98) {
        // (the lean of the melted surface, and of its unevenness: both skins of a joint get the same light)
        cbMelt(S, q); const d = 0.04 * r, gr = [0, 0, 0], gl = [0, 0, 0], rq = cbGr, l0 = cbLump(q, rq);
        for (let i = 0; i < 3; i++) { const a = q.slice(); a[i] += d; gr[i] = cbMelt(S, a); a[i] -= 2 * d; gr[i] -= cbMelt(S, a); a[i] += d + 0.012; gl[i] = (cbLump(a, rq) - l0) / 0.012; }
        N = cbN(gr); L = l0 * rq; const k = cbD(gl, N);
        nf[m.p.length / 3] = [min(1, 3 * (1 - own)), ...cbN(cbV(N, cbV(gl, N, -k), -rq))];
      } else L = cbLump(q, r) * r;
      return put(cbV(q, N, L), x);
    };
    for (let j = 0; j <= M; j++) {
      const u = j / M, C = p.at(u), T = p.dir(u), e1 = cbN(cbX(T, axis)), e2 = cbX(T, e1), r = p.r0 + (p.r1 - p.r0) * u, ring = [];
      // (only near its ends can a piece meet another)
      const near = kin.length && min(u, 1 - u) * p.L < 3.6 * rm;
      for (let k = 0; k < NA; k++) { const w = k / NA * TAU; ring.push(point(C, [0, 1, 2].map((i) => e1[i] * cos(w) + e2[i] * sin(w)), r, u, w, near)); }
      R.push(ring);
    }
    const pos = (i) => [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]], quad = (A, B) => { for (let k = 0; k < NA; k++) { const k2 = (k + 1) % NA; m.quad(A[k], A[k2], B[k2], B[k]); } };
    for (let j = 0; j < M; j++) quad(R[j], R[j + 1]);
    const E = R[M], C = p.c, T = p.dir(1), r = p.r1;
    if (p.end === 'tip') {
      // it thins out and ends round
      const A = E.map((i) => put(cbV(cbV(C, cbV(pos(i), C, -1), 0.62), T, r * 0.8), x)); quad(E, A);
      const c = put(cbV(C, T, r * 1.25), x); for (let k = 0; k < NA; k++) m.tri(A[k], A[(k + 1) % NA], c);
    } else if (p.end === 'broken') cbBreak(m, E, C, T, r, x, o.inside, id * 3.7, r < 0.2 ? CB_SPL : o.brk);
    // (head: the foot of a trunk, closed and round, between its roots)
    if (p.head) {
      let A = R[0]; const D = p.dir(0), e1 = cbN(cbX(D, axis)), e2 = cbX(D, e1);
      for (const f of [0.3, 0.6, 0.9, 1.2]) {
        const B = R[0].map((_, k) => { const w = k / NA * TAU; return point(p.a, [0, 1, 2].map((i) => (e1[i] * cos(w) + e2[i] * sin(w)) * cos(f) - D[i] * sin(f)), p.r0, 0, w, 1); });
        quad(B, A); A = B;
      }
      const c = point(p.a, [-D[0], -D[1], -D[2]], p.r0, 0, 0, 1); for (let k = 0; k < NA; k++) m.tri(A[(k + 1) % NA], A[k], c);
    }
  });
  // (the normals of those places, for the build())
  let at = 0;
  m.nrm = (x, y, z, a, b, c) => { const q = nf[at++]; if (!q) return [a, b, c]; const l = hypot(a, b, c) || 1, w = q[0]; return [a / l * (1 - w) + q[1] * w, b / l * (1 - w) + q[2] * w, c / l * (1 - w) + q[3] * w]; };
  return m;
}
// A broken end: torn bark, a thick wall round a hollow. It has torn along its fibres, into splinters of every width that
// run out to a point, long on one side and short on the other. E: the last ring of the skin, C and T the middle and the
// way out, r the radius, x what the skin carries, xi what the inside does. deep: how far one sees into it, in radii.
// solid: thin wood, that has broken off with no hollow in it. thick: the wall, as a share of the radius. jag: how uneven
// it is, slant: how much longer it is on one side, in radii. n: how many splinters
function cbBreak(m, E, C, T, r, x, xi, sd, { deep = 1.6, thick = 0.24, jag = 1.5, slant = 0, n = 6, solid = 0 } = {}) {
  const NA = E.length, pos = (i) => [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]], put = (q, a) => m.v(q[0], q[1], q[2], a), N = n, pk = [];
  for (let i = 0; i < N; i++) { const a = (i + 1.7 * (cbH(sd + i * 1.3) - 0.5)) / N * TAU, h = cbH(sd * 2 + i * 2.7); pk.push([a, (0.06 + 0.94 * h * h * h) * (0.25 + 0.75 * pow(0.5 + 0.5 * cos(a - sd * 5), 1.5)), (0.5 + 1.9 * cbH(sd + i * 4.1)) * TAU / N, 1.3 * (cbH(sd + i * 5.3) - 0.5)]); }
  // how far out it stands, and how near this is to the point of a splinter (there the wall is thin)
  const S = E.map((_, k) => { const w = k / NA * TAU; let l = 0, t = 0; for (const p of pk) { const d = ((w - p[0] + 9.42478) % TAU - PI) / p[2], f = min(0.9, 1 - abs(d - p[3] * (1 - abs(d)))); if (f > 0 && p[1] * f > l) { l = p[1] * f; t = f; } } return [r * (jag * (l + 0.10 * cbN1(sd + 5 * sin(w) + 3 * cos(w)) + 0.13 * (cbH(sd + k * 1.31) - 0.5) + 0.10 * (cbN1(sd + k * 0.37) - 0.5)) + slant * (0.5 + 0.5 * cos(w - sd * 5))), t]; });
  const L = S.map((q) => q[0]);
  const rim = E.map((i, k) => put(cbV(cbV(C, cbV(pos(i), C, -1), 1 + 0.05 * (cbH(sd + k * 0.7) - 0.6)), T, L[k]), x));
  if (solid) {
    // (splinters inside as well, shorter ones, down to an uneven middle)
    const q = (A, B) => { for (let k = 0; k < NA; k++) { const k2 = (k + 1) % NA; m.quad(A[k], A[k2], B[k2], B[k]); } }, mid = L.reduce((a, b) => a + b, 0) / NA;
    const B = E.map((i, k) => put(cbV(cbV(C, cbV(pos(i), C, -1), 0.62 + 0.2 * (cbH(sd + k * 2.3) - 0.5)), T, (0.5 * L[k] + 0.5 * mid) * (0.4 + 1.1 * cbH(sd + k * 3.9))), xi));
    q(E, rim); q(rim.map((i) => put(pos(i), xi)), B); const c = put(cbV(C, T, mid * 0.5), cbAux(250)); for (let k = 0; k < NA; k++) m.tri(B[k], B[(k + 1) % NA], c);
    return;
  }
  const lip = E.map((i, k) => put(cbV(cbV(C, cbV(pos(i), C, -1), 1 - thick * (0.18 + (0.8 + 0.4 * cbH(sd + k * 1.7)) * (1 - 0.8 * S[k][1]))), T, L[k] * 0.95 - 0.03 * r), xi));
  const wall = E.map((i, k) => put(cbV(cbV(C, cbV(pos(i), C, -1), 1 - thick * 1.25), T, -deep * r * (0.8 + 0.3 * cbN1(sd + k * 0.4))), cbAux(248)));
  const end = put(cbV(C, T, -deep * r * 1.05), cbAux(247)), quad = (A, B) => { for (let k = 0; k < NA; k++) { const k2 = (k + 1) % NA; m.quad(A[k], A[k2], B[k2], B[k]); } };
  quad(E, rim); quad(rim.map((i) => put(pos(i), xi)), lip); quad(lip, wall); for (let k = 0; k < NA; k++) m.tri(wall[k], wall[(k + 1) % NA], end);
}

// ---------------------------------------------------------------- the fallen tree: its pieces
// CB_TR in floor.js says where it lies: the floor has a low bank of mud along it. CBP: all pieces, those of the tree
// first, then those of the fallen branches (cbBough), which have the ground at y = 0
const CBP = [];
const CB_TREE = (() => {
  const [x0, z0, dx, dz] = CB_TR, at = (s, n, y) => [x0 + dx * s - dz * n, y, z0 + dz * s + dx * n], g = (p) => cbFloor(p[0], p[2]);
  const add = (...a) => { CBP.push(cbPiece(...a)); return CBP.length - 1; };
  // the trunk: 20 m, 1 m thick at its foot and half as much under the crown. Its foot is held up by the roots, its
  // middle has sunk in to a half (the mud falls evenly there, the trunk with it)
  const f0 = at(0, 0, 0), f1 = at(20, 0, 0); f0[1] = g(f0) + 0.42; f1[1] = g(f1) + 0.14;
  const mid = at(10, 0.1, 0); mid[1] = (f0[1] + f1[1]) / 2 - 0.2;
  const trunk = add(cbV(f0, cbN(cbV(mid, f0, -1)), -0.2), mid, f1, 0.49, 0.25, { n: 118, trunk: 1, head: 1 });
  // the crown: every fork two equal branches. up, dn: how high over the mud a branch may end. Where the crown lies on
  // the ground its branches are pressed flat or have gone into the mud, and some have broken off
  const grow = (from, P, T, r, lev, sd, s0, side) => {
    const LEN = [0, 2.9, 2.3, 1.8, 1.35, 0.95][lev], kids = [];
    // (the plane of the fork: nearly level at the first one, a quarter turn at each of the next)
    let ax = cbN(cbX(T, [0, 1, 0])); ax = cbRot(cbX(ax, T), T, (lev - 1) * 1.35 + 0.5 * (cbH(sd) - 0.5) + (lev > 1 ? 0.3 : 0.16));
    for (const q of [-1, 1]) {
      const h = cbH(sd * 1.7 + q * 3.1), h2 = cbH(sd * 2.9 + q * 5.3), th = q * (0.36 + 0.14 * h), D = cbN(cbRot(T, ax, th)), L = LEN * (0.82 + 0.36 * h2);
      const b = cbV(P, D, L * 0.5), c = cbV(b, cbN(cbRot(D, ax, -th * 0.45)), L * 0.5);
      // its end comes down under its own weight, but not into the mud by more than its half, nor near the surface
      const r1 = r * 0.86, gr = g(c); c[1] = min(max(c[1] - 0.05 * L * L, gr + (h < 0.3 && lev > 1 ? -0.5 : 0.5) * r), gr + 0.5 + 1.1 * (0.4 + h2)); b[1] = max(b[1], g(b) + 0.2 * r);
      // (what has broken off ends in the mud)
      const brk = lev > 1 && h2 > 0.86, last = lev === 5; if (brk) c[1] = gr - 1.2 * r;
      kids.push([add(P, b, c, r, last ? r * 0.12 : r1, { n: [0, 76, 54, 38, 26, 18][lev], s0, end: last ? 'tip' : brk ? 'broken' : 'fork' }), brk || last]);
    }
    const [A, B] = kids; CBP[A[0]].kin.push(from, B[0]); CBP[B[0]].kin.push(from, A[0]); CBP[from].kin.push(A[0], B[0]);
    for (const [i, stop] of kids) if (!stop) { const p = CBP[i]; grow(i, p.c, p.dir(1), r * 0.86 * 0.76, lev + 1, sd * 1.31 + i * 0.77, s0 + p.L); }
  };
  grow(trunk, f1, CBP[trunk].dir(1), 0.19, 1, 4.6, 20);
  // the roots: four main axes that stood level when the tree stood, so they now point up, down and to the sides. They
  // are broken off where the tree tore loose; the lower two have gone into the mud. Each comes out of the foot in a low
  // sweep, 0.66 m thick there and half of that where it forks, and forks twice
  const T0 = cbV([0, 0, 0], CBP[trunk].dir(0), -1), S0 = [-dz, 0, dx], U0 = cbN(cbX(S0, T0)), roots = [];
  for (let k = 0; k < 4; k++) {
    const w = 0.62 + k * PI / 2 + 0.3 * (cbH(k + 5.5) - 0.5), D = cbN(cbV(cbV([0, 0, 0], S0, cos(w)), U0, sin(w))), up = D[1] > 0;
    const L = up ? 1.0 : 1.1, b = cbV(cbV(f0, D, L * 0.55), T0, 0.02), c = cbV(cbV(f0, D, L), T0, 0.42); if (up) { c[1] = min(c[1], -0.40); b[1] = 0.5 * f0[1] + 0.5 * c[1] + 0.10; }
    const i = add(cbV(cbV(f0, D, 0.12), T0, -0.55), b, c, 0.33, 0.185, { s0: 0, root: 1 }); roots.push(i); CBP[i].r1 = 0.155;
    const pr = CBP[i], ax = cbN(cbX(pr.dir(1), T0)), kid = [];
    for (const q of [-1, 1]) {
      // (they hang under their own weight, those that stood on the upper side as well)
      const h = cbH(k * 3.3 + q), d = cbRot(cbRot(pr.dir(1), T0, q * (0.38 + 0.22 * h)), ax, -0.25 * h), l = 0.95 + 0.6 * h;
      const b2 = cbV(c, d, l * 0.5), c2 = cbV(cbV(cbV(c, d, l), T0, 0.25 + 0.4 * h), [0, 1, 0], up ? -0.12 - 0.22 * h : 0); if (up) { b2[1] = min(b2[1], -0.36); c2[1] = min(c2[1], -0.42 - 0.2 * h); }
      const j = add(c, b2, c2, 0.145, 0.095, { s0: 1, root: 1 }), T2 = CBP[j].dir(1), fin = []; kid.push(j);
      for (const e of [-1, 1]) {
        const h2 = cbH(k * 5.9 + q * 2.1 + e), d2 = cbRot(T2, e * h2 > 0.3 ? T0 : S0, e * (0.35 + 0.3 * h2)), l2 = 0.7 + 0.6 * h2, b3 = cbV(c2, d2, l2 * 0.5), c3 = cbV(cbV(b3, d2, l2 * 0.5), [0, 1, 0], -0.16 * l2 - 0.1 * h2); b3[1] = min(b3[1], -0.38); c3[1] = min(c3[1], -0.38);
        fin.push(add(c2, b3, c3, 0.076, 0.03, { s0: 2, root: 1, end: h2 > 0.55 ? 'broken' : 'tip' }));
      }
      CBP[fin[0]].kin = [j, fin[1]]; CBP[fin[1]].kin = [j, fin[0]]; CBP[j].kin.push(...fin);
    }
    CBP[kid[0]].kin.push(i, kid[1]); CBP[kid[1]].kin.push(i, kid[0]); pr.kin.push(...kid, trunk); CBP[trunk].kin.push(i);
  }
  for (const i of roots) CBP[i].kin.push(...roots.filter((j) => j !== i));
  return CBP.length;
})();
// Two branches of such a crown that lie by themselves: broken off below a fork, with two or three forks left. The thick
// end has gone into the mud
const CB_BOUGH = [1, 2].map((v) => {
  const from = CBP.length, add = (...a) => { CBP.push(cbPiece(...a)); return CBP.length - 1; };
  const root = add([0, -0.20, -1.5], [0.12 * (v - 1.5), 0.06, -0.8], [0, 0.03, 0], 0.085 + 0.02 * v, 0.075 + 0.012 * v, { n: 44, s0: 24, end: 'fork', cut: 1 });
  const grow = (f, P, T, r, lev, sd) => {
    const kids = [];
    for (const q of [-1, 1]) {
      const h = cbH(sd + q * 2.3 + v), a = q * (0.34 + 0.2 * h), L = [0, 1.2, 0.95, 0.7][lev] * (0.75 + 0.5 * cbH(sd * 2.1 + q)), D = cbN(cbV(cbRot(T, [0, 1, 0], a), [0, 1, 0], (lev === 2 ? q : 0.3) * 0.3 * h)), b = cbV(P, D, L * 0.5), c = cbV(b, cbRot(D, [0, 1, 0], -a * 0.5), L * 0.5);
      c[1] = max(c[1], (h < 0.4 ? -0.7 : 0.6) * r); const brk = h > 0.8 || lev === 3;
      kids.push([add(P, b, c, r, r * 0.84, { n: [0, 34, 24, 16][lev], s0: 24, end: lev === 3 && h < 0.7 ? 'tip' : brk ? 'broken' : 'fork' }), brk]);
    }
    const [A, B] = kids; CBP[A[0]].kin.push(f, B[0]); CBP[B[0]].kin.push(f, A[0]); CBP[f].kin.push(A[0], B[0]);
    for (const [i, stop] of kids) if (!stop) grow(i, CBP[i].c, CBP[i].dir(1), r * 0.84 * 0.76, lev + 1, sd * 1.7 + i * 0.37);
  };
  grow(root, [0, 0.03, 0], CBP[root].dir(1), 0.062 + 0.01 * v, 1, 3.1 * v);
  return [from, CBP.length];
});
// what a point carries: the number of its piece (0 to 231, handed over as -1 to 1 in steps of 1/127), 232 (its foot) to
// 244 (its tip) for a small root, 245 for a leaf, and for the inside of a break 254 at its lip and less the deeper in, down to 247
const cbAux = (i) => (i - 127) / 127;
const cbSides = (r) => (r > 0.3 ? 76 : r > 0.2 ? 40 : r > 0.13 ? 30 : r > 0.08 ? 22 : r > 0.05 ? 15 : r > 0.03 ? 10 : 7);
const cbStep = (r) => (r > 0.3 ? 0.05 : max(0.05, r * 0.75));
function meshTree() {
  // the forms of middle size: slow swellings, long dents, the upper side a little sunk in (the trunk is a hollow pipe that
  // has begun to give way), and one place where the bark has fallen in: from 7.2 to 10.4 m, on the side towards the bay's
  // middle, with a torn edge
  const lump = (p, s, w) => {
    let g = 0.10 * (cbN2(1.3 * cos(w) + 5, s * 0.55) - 0.5) + 0.09 * (cbN2(2.1 * sin(w) + 2.2 * cos(w) + 11, s * 1.3) - 0.5) + 0.05 * (cbN2(4 * sin(w) + 3.1 * cos(w) + 31, s * 3.1) - 0.5);
    const up = CB_TUP(w); g -= 0.10 * up * up * sstep(3, 6, s) * (0.4 + cbN1(s * 0.7));
    const dw = abs(((w - CB_HOLE[1] + 9.4248) % TAU) - PI), q = (s - CB_HOLE[0]) / 1.6;
    const wd = 0.46 * sqrt(max(1 - q * q, 0)) + 0.16 * (cbN1(s * 4.3) - 0.5) + 0.10 * (cbN1(s * 11 + 5) - 0.5);
    return g - (abs(q) < 1 ? 0.42 * sstep(0.03, -0.09, dw - wd) : 0);
  };
  const m = new Mesh(), P = CBP.slice(0, CB_TREE);
  cbSkin(m, P, { sides: cbSides, step: cbStep, lump, aux: (i) => cbAux(i), inside: cbAux(254), brk: { jag: 2.6, thick: 0.5, deep: 0.7, slant: 1.0 } });
  return cbBlades(cbTwigs(m, P, 3.3, false), P).build(m.nrm);
}
// how far up a place on the trunk looks (1: straight up), and the hole: how far along the trunk and how far round it
const CB_TUP = (() => { const p = CBP[0], T = p.dir(0.5), ax = [0, 0, 0]; ax[p.ref] = 1; const e1 = cbN(cbX(T, ax)), e2 = cbX(T, e1); return (w) => max(0, e1[1] * cos(w) + e2[1] * sin(w)); })();
const CB_HOLE = (() => { const p = CBP[0], T = p.dir(0.5), ax = [0, 0, 0]; ax[p.ref] = 1; const e1 = cbN(cbX(T, ax)), e2 = cbX(T, e1), d = cbN([0, 0.72, 0.7]); return [8.8, (atan2(cbD(d, e2), cbD(d, e1)) + TAU) % TAU]; })();
// The leaves of the tree: only its thin young branches carried any, narrow blades some tens of centimetres long. What
// is left of them hangs in withered tufts on about two in three of the tips
function cbBlades(m, P) {
  P.forEach((p, i) => {
    if (p.end !== 'tip' || cbH(i * 3.7) > 0.68) return;
    const n = 26 + 30 * cbH(i * 1.9) | 0;
    for (let k = 0; k < n; k++) {
      const a = cbH(i * 7.3 + k), b = cbH(i * 2.9 + k * 1.7), c = cbH(i * 5.7 + k * 2.3), u = 0.45 + 0.6 * a, C = p.at(min(u, 1)), T = p.dir(min(u, 1)), ax = [0, 0, 0]; ax[p.ref] = 1;
      const e1 = cbN(cbX(T, ax)), e2 = cbX(T, e1), w = TAU * b, R = [0, 1, 2].map((j) => e1[j] * cos(w) + e2[j] * sin(w)), L = 0.10 + 0.20 * c, D = cbN(cbV(cbV([0, 0, 0], T, 0.9), R, 0.45 + 0.5 * cbH(k * 3.1 + i)));
      const S0 = cbN(cbX(D, R)), W = 0.0035 + 0.0015 * a, r = p.r0 + (p.r1 - p.r0) * min(u, 1), q = [];
      for (let j = 0; j <= 4; j++) { const t = j / 4, g = cbV(cbV(cbV(C, R, r * 0.8), D, L * t), [0, 1, 0], -L * (0.35 + 0.5 * b) * t * t); g[1] = max(g[1], C[1] - 0.22); const f = W * (1 - 0.8 * t * t) * 1.0; q.push([m.v(...cbV(g, S0, -f), cbAux(245)), m.v(...cbV(g, S0, f), cbAux(245))]); }
      for (let j = 0; j < 4; j++) m.quad(q[j][0], q[j][1], q[j + 1][1], q[j + 1][0]);
    }
  });
  return m;
}
function meshBough(v) {
  const [a, b] = CB_BOUGH[v], P = CBP.slice(a, b).map((p) => ({ ...p, kin: p.kin.map((k) => k - a) })), m = new Mesh();
  cbSkin(m, P, { sides: (r) => min(cbSides(r), 18), step: cbStep, aux: (i) => cbAux(a + i), inside: cbAux(254), brk: { jag: 2.6, thick: 0.5, deep: 0.7, slant: 1.0 } });
  const nrm = m.nrm;
  // its thick end is broken off
  const p = P[0], T = p.dir(0), N = min(cbSides(max(p.r0, p.r1)), 18), E = []; for (let k = 0; k < N; k++) E.push((N - k) % N);
  cbBreak(m, E, p.a, cbV([0, 0, 0], T, -1), p.r0, cbAux(a), cbAux(254), 2.2 * v + 1, CB_SPL);
  return cbBlades(m, P).build(nrm);
}
