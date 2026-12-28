// ============================================================================
// silurian: the chain coral Halysites senior (meshes)
// ============================================================================
// A tabulate coral whose tubes stand side by side in single rows. The rows fork and meet and enclose open
// spaces: from above a net of chains, from the side a palisade of tubes. Notes with every source and quotation:
// docs/research/silurian/halysites.md. What the figures here rest on:
//  - Mõtus 2006 (Proc. Estonian Acad. Sci. Geol. 55 (1), https://kirj.ee/public/va_ge/geo-2006-1-2.pdf), the
//    coralla of Liiva on Saaremaa. Table 1, Halysites senior, width and height in cm: 10 and 2, tabular; 6 and 6,
//    bulbous; 10.5 and 3, tabular; 9 and 3, tabular. "Coralla are mostly grown on stromatoporoids." Page 37: the
//    tubes "are 1.4-1.9 mm wide, 1.8-2.2 mm long, and have thick walls"; "polygonal lacunae somewhat varying in
//    size and shape". (The brief gives colonies of 0.2 to 0.5 m; nothing read supports that for Saaremaa.)
//  - Measured for the notes on plate II, figure 5 of that paper and on pictures with a scale: a row is about
//    1.6 mm thick, the tubes follow each other every 2.2 to 2.6 mm, the open spaces are 5 to 12 mm across with
//    2 to 5 tubes to a side, and in the fossils they are full of lime mud.
// Estimates: how far the walls stood out of the mud in life (2 to 10 mm here, more at the rim of the colony,
// where the outer rows go down to the ground as a palisade); the stubs of new rows at the rim; every tone. The
// bulbous colony of the table is not built: its net would have to go round a ball.
// There is no close living model, the group is extinct: the tubes are after the organ pipe coral (Tubipora),
// the thin upright walls that wind and meet after living plate corals (Pavona).
// The middle forms that are modelled: every open space with walls for a rim and its own floor of mud; every wall
// between two meetings, with its own height at each end; the meetings of three walls; the blind ends at the
// rim; the lobed outline with its outer palisade. The tubes themselves (2.3 mm) are relief in look.js: a bulge
// down the wall for each, and its cup on the top edge.
// aux: 0.55 to 0.95 a living tube, from the furrow to its neighbour to the middle of its back; 0.40 to 0.50 its
// mouth, from the middle of the hollow to the rim; 0.15 to 0.28 and 0.10 to 0.13 the same on a dead piece;
// 0.02 to 0.08 the mud in the open spaces; -0.8 the top of the far mesh, where the material draws a net of its
// own; -0.4 a broken underside.
// The forms: width and height in metres, how flat the top is (the power of its outline), the height of the rim
// as a share of the height
const HL_D = [[0.10, 0.025, 3.2, 0.36], [0.09, 0.03, 2.8, 0.3], [0.105, 0.03, 3.2, 0.34], [0.07, 0.033, 2.2, 0.24], [0.06, 0.02, 2.6, 0.4]];
// The net of a colony: the open spaces are the cells round the points of a three-cornered grid, each point moved
// a little; the walls run between the middles of the triangles. Some walls are left out, so that two spaces run
// into one long one
function hlNet(d, sd) {
  rseed(sd);
  const [W, H, pw, rim] = d, R = W / 2, a = 0.0105, N = Math.ceil(R / a) + 3, M = 2 * N + 1, id = (i, j) => (i + N) * M + j + N;
  const ob = [rr(0.1, 0.18), rr(0, TAU), rr(0.05, 0.1), rr(0, TAU)], out = (th) => R * (1 + ob[0] * sin(2 * th + ob[1]) + ob[2] * sin(3 * th + ob[3])) * 0.94;
  // how high the colony is at a place
  const top = (x, z) => { const u = min(hypot(x, z) / out(atan2(z, x)), 1); return H * (rim + (1 - rim) * pow(1 - pow(u, pw), 0.6)); };
  const S = new Map(), T = new Map(), cells = [], walls = [];
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) {
    const x = a * (i + 0.5 * j) + rr(-0.3, 0.3) * a, z = a * 0.866 * j + rr(-0.3, 0.3) * a;
    S.set(id(i, j), { x, z, in: hypot(x, z) < out(atan2(z, x)) - a * 0.3, i, j, dep: rr(0.002, 0.006), g: id(i, j) });
  }
  // the meeting of three walls: the middle of a triangle of the grid (u: 0 the one that points up, 1 down)
  const tri = (i, j, u) => {
    const k = id(i, j) * 2 + u; let t = T.get(k);
    if (!t) {
      const p = u ? [S.get(id(i + 1, j)), S.get(id(i + 1, j + 1)), S.get(id(i, j + 1))] : [S.get(id(i, j)), S.get(id(i + 1, j)), S.get(id(i, j + 1))];
      if (p[0] && p[1] && p[2]) { t = { x: (p[0].x + p[1].x + p[2].x) / 3, z: (p[0].z + p[1].z + p[2].z) / 3, n: 0, dh: rr(-0.0016, 0.0012) }; T.set(k, t); }
    }
    return t;
  };
  // a wall for every side of the grid that has an open space of the colony on at least one side
  // (each bends a little on its way and has a height of its own in the middle)
  const wall = (p, q, A, B) => { if (p && q && A && B && (p.in || q.in)) { walls.push({ p, q, A, B, on: 1, bow: rr(-0.0011, 0.0011), dh: rr(-0.0014, 0.0008) }); A.n++; B.n++; } };
  for (let i = -N + 1; i < N; i++) for (let j = -N + 1; j < N; j++) {
    const p = S.get(id(i, j));
    wall(p, S.get(id(i + 1, j)), tri(i, j - 1, 1), tri(i, j, 0));
    wall(p, S.get(id(i, j + 1)), tri(i, j, 0), tri(i - 1, j, 1));
    wall(p, S.get(id(i - 1, j + 1)), tri(i - 1, j, 1), tri(i - 1, j, 0));
    if (p.in) cells.push({ p, js: [tri(i, j, 0), tri(i - 1, j, 1), tri(i - 1, j, 0), tri(i - 1, j - 1, 1), tri(i, j - 1, 0), tri(i, j - 1, 1)] });
  }
  // leave some walls out: the two spaces become one, with one floor (g: which space a cell belongs to)
  const find = (c) => { while (c.g !== id(c.i, c.j)) c = S.get(c.g); return c; };
  for (const w of walls) if (w.p.in && w.q.in && w.A.n > 2 && w.B.n > 2 && rnd() < 0.2) { w.on = 0; w.A.n--; w.B.n--; const g1 = find(w.p), g2 = find(w.q); if (g1 !== g2) g2.g = g1.g; }
  // the floor of a space: as deep under the lowest of its cells as its own measure says, deeper at the rim
  for (const c of cells) { const g = find(c.p), f = top(c.p.x, c.p.z) - g.dep - 0.004 * sstep(0.55, 1, hypot(c.p.x, c.p.z) / R); g.fl = g.fl === undefined ? f : min(g.fl, f); }
  for (const c of cells) c.floor = find(c.p).fl;
  return { W, H, R, a, top, out, cells, walls: walls.filter((w) => w.on), floorOf: (c) => find(c).fl };
}
// v: which form (a row of HL_D). lo: the far mesh. dead: a dead piece (its tubes in the dead band of the aux).
// Near, every tube is built: a wall is a row of them, each with the furrow to its neighbour on either flank and
// a mouth of its own on top, and where walls meet or one ends there stands one round tube. Their tops follow
// one growth surface, tube by tube. Every vertex gets a normal of its own (m.nrm, by the number of the vertex;
// hlBuild hands them to the builder): on a flank it turns from one furrow over the back of the tube to the next,
// which makes each tube round
function meshHaly(v, lo, dead) {
  const d = HL_D[v], G = hlNet(d, 740 + v + (dead ? 10 : 0)), m = new Mesh(), yb = dead ? -0.004 : -0.012;
  const aF = dead ? 0.15 : 0.55, aR = dead ? 0.28 : 0.95, aC = dead ? 0.1 : 0.4, aM = dead ? 0.13 : 0.5;
  m.nrm = [];
  const V = (x, y, z, aux, nx, ny, nz) => { const i = m.v(x, y, z, aux), l = hypot(nx, ny, nz) || 1; m.nrm[i] = [nx / l, ny / l, nz / l]; return i; };
  if (lo) {
    // from afar: the outline as a low block, its sides as the outer palisade, its top for the material to draw on
    const NS = 12, ring = (f, y, aux) => { const r = []; for (let j = 0; j < NS; j++) { const th = j / NS * TAU, R = G.out(th) * f; r.push(m.v(cos(th) * R, y(cos(th) * R, sin(th) * R), sin(th) * R, aux)); } return r; };
    const tp = (x, z) => G.top(x, z) - 0.002, am = (aF + aR) / 2;
    const r0 = ring(1.03, () => -0.012, am), r1 = ring(1.0, tp, am), r1b = ring(0.99, tp, -0.8), r2 = ring(0.55, tp, -0.8), c = m.v(0, tp(0, 0), 0, -0.8);
    for (let j = 0; j < NS; j++) { const j2 = (j + 1) % NS; m.quad(r0[j], r0[j2], r1[j2], r1[j]); m.quad(r1b[j], r1b[j2], r2[j2], r2[j]); m.tri(r2[j], r2[j2], c); }
    return m;
  }
  // every face is wound to look the way its normals point: the page lights a face from its front
  const T3 = (a, b, c) => {
    const p = m.p, ux = p[b * 3] - p[a * 3], uy = p[b * 3 + 1] - p[a * 3 + 1], uz = p[b * 3 + 2] - p[a * 3 + 2], vx = p[c * 3] - p[a * 3], vy = p[c * 3 + 1] - p[a * 3 + 1], vz = p[c * 3 + 2] - p[a * 3 + 2], n = m.nrm[a];
    if ((uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2] < 0) m.tri(a, c, b); else m.tri(a, b, c);
  };
  const Q4 = (a, b, c, d) => { T3(a, b, c); T3(a, c, d); };
  // the lime mud in the open spaces: one low mound under the whole colony, 2 to 11 mm under the tops of the
  // tubes, deeper at the rim, and down into the ground all round. The tubes stand in it
  const mudY = (x, z) => G.top(x, z) - 0.0025 - 0.005 * fbm(x * 120 + 7, 2.3, z * 120, 2) - 0.004 * sstep(0.55, 1, hypot(x, z) / G.out(atan2(z, x)));
  const NM = 32, FM = [0.14, 0.28, 0.42, 0.56, 0.68, 0.8, 0.9, 1, 1.05], mr = [];
  for (const fr of FM) {
    const ring = [];
    for (let j = 0; j < NM; j++) {
      const th = j / NM * TAU, R = G.out(th) * fr, x = cos(th) * R, z = sin(th) * R, e = 0.0015;
      if (fr > 1) ring.push(V(x, yb, z, 0.03, cos(th), 0.5, sin(th)));
      else ring.push(V(x, mudY(x, z), z, 0.03 + 0.045 * fbm(x * 160 + 3, 5.1, z * 160, 2), (mudY(x - e, z) - mudY(x + e, z)) / (2 * e), 1, (mudY(x, z - e) - mudY(x, z + e)) / (2 * e)));
    }
    mr.push(ring);
  }
  const mc = V(0, mudY(0, 0), 0, 0.06, 0, 1, 0);
  for (let j = 0; j < NM; j++) { const j2 = (j + 1) % NM; T3(mr[0][j2], mr[0][j], mc); for (let k = 0; k < mr.length - 1; k++) Q4(mr[k][j], mr[k][j2], mr[k + 1][j2], mr[k + 1][j]); }
  // one tube of a row, between two furrows (x0 z0, x1 z1): b half its width, bf half the width at a furrow.
  // Its top follows the growth surface of the colony, and at a furrow it is as high as its neighbour, so that
  // the row is closed. On top its mouth: a rim and a hollow
  const tube = (x0, z0, x1, z1, b, bf) => {
    const hs = [G.top(x0, z0), G.top((x0 + x1) / 2, (z0 + z1) / 2), G.top(x1, z1)], ht = hs[1];
    let dx = x1 - x0, dz = z1 - z0; const l = hypot(dx, dz) || 1; dx /= l; dz /= l;
    const nx = 0 - dz, nz = dx, top = [];
    for (const sg of [1, -1]) {
      const col = [];
      for (const [e, w, tl, hi] of [[0, bf, -0.87, 0], [0.5, b, 0, 1], [1, bf, 0.87, 2]]) {
        const x = x0 + dx * l * e + nx * w * sg, z = z0 + dz * l * e + nz * w * sg, ex = nx * sg * (tl ? 0.5 : 1) + dx * tl, ez = nz * sg * (tl ? 0.5 : 1) + dz * tl, au = tl ? aF : aR;
        col.push([V(x, yb, z, au, ex, 0, ez), V(x, hs[hi], z, au, ex, 0.3, ez)]);
        top.push([x, z, ex, ez, hs[hi]]);
      }
      Q4(col[0][0], col[1][0], col[1][1], col[0][1]); Q4(col[1][0], col[2][0], col[2][1], col[1][1]);
    }
    const rim = [top[0], top[1], top[2], top[5], top[4], top[3]].map((p) => V(p[0], p[4], p[1], aM, p[2] * 0.6, 1, p[3] * 0.6));
    const c = V((x0 + x1) / 2, ht - 0.0006, (z0 + z1) / 2, aC, 0, 1, 0);
    for (let k = 0; k < 6; k++) T3(rim[k], rim[(k + 1) % 6], c);
  };
  // the walls: rows of tubes about 2 mm long (Motus 2006: 1.8 to 2.2 mm) and 1.6 mm wide, on a line that bows
  // a little, from one meeting to the next
  for (const w of G.walls) {
    let dx = w.B.x - w.A.x, dz = w.B.z - w.A.z; const l = hypot(dx, dz) || 1; dx /= l; dz /= l;
    const nx = 0 - dz, nz = dx, g = 0.0007, n = max(1, round((l - 2 * g) / 0.0021)), p = (l - 2 * g) / n;
    const at = (i) => { const q = (g + i * p) / l, bo = w.bow * sin(PI * q); return [w.A.x + dx * l * q + nx * bo, w.A.z + dz * l * q + nz * bo]; };
    for (let i = 0; i < n; i++) {
      const a = at(i), b = at(i + 1);
      tube(a[0], a[1], b[0], b[1], 0.0008, 0.00045);
    }
  }
  // where walls meet, and where one ends: one round tube
  const js = new Set(); for (const w of G.walls) { js.add(w.A); js.add(w.B); }
  for (const J of js) {
    const ht = G.top(J.x, J.z) + 0.0002, r = 0.00095, o = rr(0, 1), rim = [], c = V(J.x, ht - 0.0006, J.z, aC, 0, 1, 0);
    for (let k = 0; k < 6; k++) {
      const an = (k + o) / 6 * TAU, ex = cos(an), ez = sin(an), x = J.x + ex * r, z = J.z + ez * r;
      rim.push([V(x, yb, z, aR, ex, 0, ez), V(x, ht, z, aR, ex, 0.3, ez), V(x, ht, z, aM, ex * 0.6, 1, ez * 0.6)]);
    }
    for (let k = 0; k < 6; k++) { const k2 = (k + 1) % 6; Q4(rim[k][0], rim[k2][0], rim[k2][1], rim[k][1]); T3(rim[k][2], rim[k2][2], c); }
  }
  if (dead) {
    // a piece torn loose and lying tilted: what was its underside is seen, the tubes broken across
    const NS = 14, r = [], c = m.v(0, yb, 0, -0.4);
    for (let j = 0; j < NS; j++) { const th = j / NS * TAU, R = G.out(th) * 1.05; r.push(m.v(cos(th) * R, yb, sin(th) * R, -0.4)); }
    for (let j = 0; j < NS; j++) m.tri(r[(j + 1) % NS], r[j], c);
    const ca = cos(0.95), sa = sin(0.95);
    for (let k = 0; k < m.p.length; k += 3) { const y = m.p[k + 1] - yb, z = m.p[k + 2]; m.p[k + 1] = y * ca - z * sa; m.p[k + 2] = y * sa + z * ca; }
    for (const q of m.nrm) if (q) { const y = q[1], z = q[2]; q[1] = y * ca - z * sa; q[2] = y * sa + z * ca; }
    let lowest = 1e9; for (let k = 1; k < m.p.length; k += 3) lowest = min(lowest, m.p[k]);
    for (let k = 1; k < m.p.length; k += 3) m.p[k] -= lowest + 0.005;
  }
  return m;
}
// the mesh for the card, with the normals of the walls (the builder asks for one vertex after the other)
const hlBuild = (m) => { let k = 0; return m.build((x, y, z, nx, ny, nz) => (m.nrm && m.nrm[k++]) || [nx, ny, nz]); };
