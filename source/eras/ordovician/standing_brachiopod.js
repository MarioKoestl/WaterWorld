// ============================================================================
// ordovician: lamp shells (brachiopods)
// ============================================================================
// Rebuilt 2026-11-28 after qa/ordovician.md, section S4. Before it: an oval dome, twice, with no hinge line and
// ribs half a millimetre high. From above, a pavement of shells is what the diver sees, so outline and ribs decide.
// Sources: Digital Atlas of Ordovician Life, and the figures of docs/research/ordovician/brachiopod.md (both
// kinds), not re-checked on 2026-11-28. Living model for everything the fossils do not show: a living lamp shell.
//
// Both kinds are built in the shell's OWN coordinates, which are also the coordinates of its growth: the beak sits
// at the origin, the hinge is the line z = 0 (x across it), the shell grows forward in +z, and the two valves meet
// in the plane y = 0. A point of a valve is (a, t): a from -PI/2 (the left end of the hinge) through 0 (straight
// ahead) to +PI/2 (the right end), t from the beak (0) to the margin (1). So the rings of constant t ARE the growth
// lines, the rays of constant a ARE the radial lines, and the shader reads the growth stage off the aux.
// aux: 0.10 to 0.54 the outside of a Rafinesquina valve (the growth stage), 0.56 to 1.00 that of a Platystrophia,
// 0.02 to 0.07 a crust of moss animals, -0.08 to -0.18 the edge of the shell (its thickness, and a break),
// -0.30 to -0.55 the inside of a Rafinesquina valve, -0.70 to -0.95 that of a Platystrophia.

// A patch of something else growing on a curved surface: the crust of moss animals on a dead shell and on a dead
// horn coral (S2: crusts grow on stones, on dead shells and on some horn corals). srf(u, v) is the host surface,
// so every ring of the patch lies ON it: at its rim the patch has no height at all, and there is no gap and no
// seam. (u, v) is the host's own parameter pair, ru and rv how far the patch reaches in each, hgt how high it
// stands over the host.
function crustPatch(m, srf, u0, v0, ru, rv, hgt, aux, seg, nR) {
  const lph = rr(0, TAU), kph = rr(0, TAU), lob = rr(0.16, 0.3), lob2 = rr(0.08, 0.16);
  const nrm = (u, v) => {
    const e = 0.02;
    const du = _add(srf(u + ru * e, v), srf(u - ru * e, v), -1), dv = _add(srf(u, v + rv * e), srf(u, v - rv * e), -1);
    return _nrm(_crs(du, dv));
  };
  const rings = [];
  for (let r = nR; r >= 1; r--) {
    const p = r / nR, ring = [];
    for (let s = 0; s < seg; s++) {
      const ph = s / seg * TAU;
      const sh = 1 + lob * cos(ph * 3 + lph) + lob2 * cos(ph * 5 - lph);
      const u = u0 + ru * p * sh * cos(ph), v = v0 + rv * p * sh * sin(ph);
      // the knobbly top of a colony: low mounds a few millimetres apart (S2), and nothing at all at the rim
      const h = hgt * pow(1 - p * p, 0.55) * (1 + 0.3 * cos(ph * 4 + kph) * sin(p * 6.5 + kph));
      const q = srf(u, v), n = nrm(u, v);
      ring.push(m.v(q[0] + n[0] * h, q[1] + n[1] * h, q[2] + n[2] * h, aux - 0.04 * p));
    }
    rings.push(ring);
  }
  const q = srf(u0, v0), n = nrm(u0, v0);
  const c = m.v(q[0] + n[0] * hgt, q[1] + n[1] * hgt, q[2] + n[2] * hgt, aux - 0.04);
  for (let r = 0; r < rings.length - 1; r++) for (let s = 0; s < seg; s++) {
    const s2 = (s + 1) % seg; m.quad(rings[r][s], rings[r][s2], rings[r + 1][s2], rings[r + 1][s]);
  }
  const lr = rings[rings.length - 1];
  for (let s = 0; s < seg; s++) m.tri(lr[s], lr[(s + 1) % seg], c);
}

// A mesh turned over, so that a dead valve lies with its hollow side up: every y the other way about, and with it
// every triangle, or all its normals would look into the shell.
const mirrorY = (m) => {
  for (let i = 1; i < m.p.length; i += 3) m.p[i] = -m.p[i];
  for (let t = 0; t < m.i.length; t += 3) { const q = m.i[t + 1]; m.i[t + 1] = m.i[t + 2]; m.i[t + 2] = q; }
};
// Sets a mesh down so that its lowest point is exactly y = 0. Everything that lies on the mud is placed on the
// drawn ground, so nothing may hang over it or sink into it; a concavo-convex shell reaches well below the plane
// its two valves meet in, and the dead valves are turned over.
const sitOnY0 = (m) => {
  let lo = 1e9;
  for (let i = 1; i < m.p.length; i += 3) lo = min(lo, m.p[i]);
  for (let i = 1; i < m.p.length; i += 3) m.p[i] -= lo;
};

// What the two kinds of this region measure. The heights, the rib height and the fold are shares of the width, and
// hU and hL are SIGNED: how far the upper and the lower valve stand out of the plane the two meet in.
// Rafinesquina: concavo-convex, nearly flat, the straight hinge its widest line, a D seen from above, no ribs but
// fine lines fanning from the hinge; both of its surfaces bow the same way, the upper one gently hollow over the
// convex lower one. Platystrophia: plump and biconvex, a short hinge, about 14 sharp ribs that meet at the front
// edge in a zigzag, with a fold along the middle of the upper valve and a hollow in the lower one.
const BRACHK = [
  { W: 0.040, L: 0.034, hf: 1.05, aw: 1, hU: -0.05, hL: -0.105, nRib: 0, rib: 0, fold: 0, a0: 0.1, ai: -0.3 },
  { W: 0.032, L: 0.027, hf: 0.56, aw: 0.74, hU: 0.16, hL: -0.19, nRib: 14, rib: 0.055, fold: 0.05, a0: 0.56, ai: -0.7 },
];

// type: 0 Rafinesquina, 1 Platystrophia. part: 0 living (two valves, gaping a hair at the front), 1 a dead valve
// lying with its hollow side down, 2 a dead valve with a piece broken out of it, 3 a dead valve with a crust of
// moss animals on it, 4 a dead valve lying with its hollow side up.
function meshBrach(type, part, sd, lo) {
  rseed(300 + sd * 17 + type * 101 + part * 37);
  const m = new Mesh();
  const K = BRACHK[type];
  const W = K.W * rr(0.93, 1.07), L = K.L * rr(0.92, 1.08), HW = W * 0.5;
  const nRib = lo ? 0 : K.nRib, ribA = W * K.rib, foldA = W * K.fold;
  // the shell's own thickness at its edge, and the hair's width the living ones gape at the front (S4)
  const wall = max(W * 0.024, 0.0007), gap = part ? 0 : W * 0.022;
  const flip = part === 4;
  const rph = rr(-0.3, 0.3);
  const na = lo ? (K.nRib ? 16 : 12) : (K.nRib ? 56 : 26);
  // the stations across the growth: two growth halts, each a doubled station, so the surface steps there
  const hz = [rr(0.46, 0.57), rr(0.73, 0.84)];
  // the first three stations lie close together: they round the umbo off, so that the beak is a swelling and
  // not a point with a fan of flat triangles under it
  const TS = lo ? [0.05, 0.42, 0.72, 1]
    : [0.035, 0.08, 0.145, 0.25, 0.38, hz[0], hz[0] + 0.016, 0.62, 0.71, hz[1], hz[1] + 0.016, 0.92, 1];
  const nt = TS.length - 1;
  // a broken valve: a jagged break running from the hinge out to the margin, so one side of the shell is gone
  const cutA = part === 2 ? rr(0.05, 0.55) : PI / 2;
  const jag = [];
  for (let j = 0; j <= nt; j++) jag.push(part === 2 ? rr(-0.1, 0.1) : 0);

  // how wide the shell is at the angle a. Rafinesquina's widest line is the hinge itself, with a small ear at each
  // end of it; Platystrophia's hinge is short, so its widest line lies forward of the hinge
  const ox = (a) => mix(1, K.hf, sstep(type ? 0.55 : 0.78, 1, abs(a) / (PI / 2)));
  const sp = (s, p) => (s < 0 ? -pow(-s, p) : pow(s, p));
  // the ribs run from the beak to the margin, so their phase is a function of the angle alone, and they die out
  // towards the hinge
  const ribu = (a) => (a + PI / 2) / PI;
  // the ribs of a shell are not a comb: their spacing wanders and no two of them are equally strong
  const ribc = (a) => (nRib ? cos(ribu(a) * nRib * TAU + rph + 0.5 * sin(ribu(a) * 5.3 + rph * 2.)) : 0);
  const riba = (a) => (nRib ? 0.62 + 0.5 * (0.5 + 0.5 * sin(ribu(a) * 9.1 + rph)) + 0.25 * sin(ribu(a) * 21. + rph * 3.) : 0);
  const ribf = (a) => pow(max(cos(a), 0), 0.3);
  const ribp = (a) => (nRib ? (0.5 + 0.5 * ribc(a)) * ribf(a) * riba(a) : 0);
  const fold = (a) => (foldA ? exp(-pow(a / 0.34, 2)) : 0);
  // the dome of a valve: nothing at the beak and nothing at the margin, where the two valves meet, and nothing
  // along the hinge, which lies in that same plane
  const dome = (a, t) => pow(sin(PI * min(t, 1)), 0.72) * pow(max(cos(a), 0), 0.3);
  const ribS = (t) => sstep(0.05, 0.3, t) * (1 - sstep(0.74, 1, t));
  const zigS = (t) => sstep(0.74, 1, t);
  // the rib crests push the margin out, so the front edge is crenulate and not a smooth curve
  const rs = (a, t) => 1 + (nRib ? 0.035 * ribp(a) * pow(t, 3) : 0);
  const sx = (a, t) => HW * sp(sin(a), K.aw) * ox(a) * t * rs(a, t);
  const sz = (a, t) => L * max(cos(a), 0) * t * rs(a, t);
  // the thickness of the edge runs out at the two ends of the hinge, where the valves simply meet
  const tw = (a) => wall * 0.5 * (1 - sstep(1.33, PI / 2, abs(a)));
  const gapeF = (a) => gap * 0.5 * (1 - sstep(0.55, 1.25, abs(a)));
  // the height over the plane the valves meet in: the dome, the ribs (which stand out of the valve's own side),
  // the fold along the middle (raised on both valves, so the one has a fold and the other a hollow), and at the
  // margin the one zigzag line that the two valves share
  const sy = (a, t, hh, vs) => hh * dome(a, t) + vs * ribA * ribp(a) * ribS(t)
    + ribA * 0.8 * ribc(a) * ribf(a) * riba(a) * zigS(t) + foldA * fold(a) * sstep(0.08, 0.8, t);

  // One valve. hh: how far it stands out of the plane, below zero for one that bows downward. vs: +1 the upper
  // valve, -1 the lower one (which way its outer face looks, and which way its edge steps at the margin).
  // inside: the inner skin of a dead valve, a wall thickness in from the outer one.
  const valve = (hh, vs, inside) => {
    const w = inside ? wall : 0, aux = inside ? K.ai : K.a0;
    const pt = (i, j) => {
      const t = TS[j], a = mix(-PI / 2, cutA + jag[j], i / na), e = j === nt ? 1 : 0;
      const sh = 1 - w / HW * 0.9;
      const y = sy(a, t, hh, vs) + e * vs * (tw(a) + gapeF(a)) - vs * w * (1 - 0.55 * e);
      return m.v(sx(a, t) * sh, y, sz(a, t) * sh, aux + (inside ? -0.25 : 0.44) * t);
    };
    const g = [];
    for (let j = 0; j <= nt; j++) { const row = []; for (let i = 0; i <= na; i++) row.push(pt(i, j)); g.push(row); }
    // the winding: the skin of a valve looks away from the cavity, the inner skin of a dead one into it
    const up = (vs > 0) === !inside;
    for (let j = 0; j < nt; j++) for (let i = 0; i < na; i++) {
      if (up) m.quad(g[j][i], g[j + 1][i], g[j + 1][i + 1], g[j][i + 1]);
      else m.quad(g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]);
    }
    // the beak: the umbo stands a little proud over the hinge, and the fan of triangles from it down to the first
    // growth ring makes the flat triangular face that a lamp shell carries on each side of its beak
    const bk = m.v(0, sy(0, TS[0], hh, vs) * 1.15 + vs * (W * 0.004 - w), -L * (vs > 0 ? 0.03 : 0.012), aux + (inside ? -0.17 : 0.3) * TS[0]);
    for (let i = 0; i < na; i++) { if (up) m.tri(bk, g[0][i], g[0][i + 1]); else m.tri(bk, g[0][i + 1], g[0][i]); }
    return { margin: g[nt], left: g.map((row) => row[0]), right: g.map((row) => row[na]) };
  };

  const hU = W * K.hU, hL = W * K.hL;
  if (part === 0) {
    const U = valve(hU, 1, 0), D = valve(hL, -1, 0);
    // the edge of the shell all round the front: its own thickness, open a hair's width in the middle
    for (let i = 0; i < na; i++) m.quad(U.margin[i], D.margin[i], D.margin[i + 1], U.margin[i + 1]);
  } else {
    // a dead valve: the deeper, convex one, turned so that it domes upward, with its inside modelled as a skin of
    // its own. So the shell has a wall, a hollow and a rim, and is not a lid. world.js lays half of them over.
    const hh = abs(hL);
    const O = valve(hh, 1, 0), I = valve(hh, 1, 1);
    // the rim all round the front, and the two edges along the hinge (or, on a broken one, along the break)
    for (let i = 0; i < na; i++) m.quad(O.margin[i], I.margin[i], I.margin[i + 1], O.margin[i + 1]);
    for (let j = 0; j < nt; j++) m.quad(O.left[j], I.left[j], I.left[j + 1], O.left[j + 1]);
    for (let j = 0; j < nt; j++) m.quad(O.right[j], O.right[j + 1], I.right[j + 1], I.right[j]);
    if (part === 3) {
      // a crust of moss animals over a stretch of the dead shell (S2, S4)
      const srf = (a, t) => [sx(a, min(t, 1)), sy(a, min(t, 1), hh, 1), sz(a, min(t, 1))];
      crustPatch(m, srf, rr(-0.5, 0.5), rr(0.45, 0.7), rr(0.5, 0.8), rr(0.16, 0.24), W * rr(0.03, 0.055), 0.07, lo ? 6 : 11, lo ? 2 : 3);
    }
  }
  if (flip) mirrorY(m);
  sitOnY0(m);
  return m;
}
