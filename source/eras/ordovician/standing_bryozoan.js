// ============================================================================
// ordovician: moss animals (bryozoans), four growth forms
// ============================================================================
// Rebuilt 2026-11-28 after qa/ordovician.md, section S2. Before it: two or three twigs that fork once, 5.6 mm
// thick, the only one of the forms the brief names.
// Sources, checked 2026-11-28: colonies grew as free mounds, as branches and as crusts on the shells of other
// animals (Digital Atlas of Ordovician Life, "Bryozoa", https://www.ordovicianatlas.org/atlas/bryozoa/); its page
// "Colony Growth Forms" names branching colonies with a round cross-section (Parvohallopora ramosa), leaf-like
// flattened ones (Homotrypa flabellaris) and crusts; for one genus it gives 5 to 10 mm as the diameter (Atlas,
// "Amplexopora"). Living model for everything the fossils do not show: a living branching moss animal colony.
// Estimates: every height, the fork angles, the taper, the low bumps of the surface, the lobes of a frond and of a
// crust, the broken twigs, and every colour.
// The middle forms modelled (step 1 of the recipe in quality-gate.md), 2 to 10 % of a 10 cm colony: the encrusting
// foot that grips the rock, the swelling where a twig leaves its fork, the blunt bulbed growing tip, the knobbly
// relief of low mounds along every twig, the rolled margin of a frond and of a crust, the lobes of their outline,
// the crease where two swellings of a mound have grown together, and the rim and the dark core of a snapped twig.
// aux: 0.10 to 1.00 the living surface, from the foot (0.10) to the growing tips (1.00); 0.02 to 0.07 the worn
// base and the underside; -0.30 to -0.50 the broken core of a snapped twig.

// The encrusting foot a colony grips the rock with: a low lobed skirt whose rim lies a hair under the rock, so
// nothing hangs over it, and whose crown is closed, so the stems can rise out of the middle of it.
function bzFoot(m, R, hgt, seg) {
  const wob = [], hob = [], rings = [];
  for (let s = 0; s < seg; s++) { wob.push(rr(0.7, 1.32)); hob.push(rr(0.78, 1.16)); }
  for (let i = 0; i < 3; i++) {
    const t = i / 2, ring = [];
    for (let s = 0; s < seg; s++) {
      const a = s / seg * TAU, r = R * (1 - 0.52 * t) * wob[s];
      ring.push(m.v(cos(a) * r, mix(-min(0.004, R * 0.1), hgt * hob[s], t * t), sin(a) * r, 0.03 + 0.05 * t));
    }
    rings.push(ring);
  }
  const top = m.v(0, hgt * 1.08, 0, 0.1);
  for (let i = 0; i < 2; i++) for (let s = 0; s < seg; s++) {
    const s2 = (s + 1) % seg; m.quad(rings[i][s], rings[i + 1][s], rings[i + 1][s2], rings[i][s2]);
  }
  for (let s = 0; s < seg; s++) m.tri(rings[2][s], top, rings[2][(s + 1) % seg]);
}

// The end of a snapped twig: the ring drawn in unevenly and a hollow face behind it, so that the break shows a rim
// and the dark fine tubes inside instead of a flat lid. ring: the last ring of the skin, in the order skinPath
// made it (reversed for the end that looks the other way). d: which way the break looks.
function bzBreak(m, ring, d) {
  const P = (i) => [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]];
  const n = ring.length;
  let C = [0, 0, 0];
  for (const i of ring) C = _add(C, P(i));
  C = [C[0] / n, C[1] / n, C[2] / n];
  const dp = hypot(P(ring[0])[0] - C[0], P(ring[0])[1] - C[1], P(ring[0])[2] - C[2]) * 0.3;
  const inner = ring.map((i, k) => {
    const q = P(i), s = 0.72 + 0.22 * cos(k * 2.3 + 1.1) * cos(k * 1.7);
    return m.v(..._add([mix(C[0], q[0], s), mix(C[1], q[1], s), mix(C[2], q[2], s)], d, -dp * (0.1 + 0.16 * cos(k * 3.1))), -0.34);
  });
  const c = m.v(..._add(C, d, -dp * 0.3), -0.46);
  for (let k = 0; k < n; k++) {
    const k2 = (k + 1) % n;
    m.quad(ring[k], ring[k2], inner[k2], inner[k]); m.tri(inner[k], inner[k2], c);
  }
}

// --- the bushes: twigs 5 to 8 mm thick that fork three or four times, 5 to 15 cm high, the tips blunt (S2)
function meshBryoBush(sd, lo) {
  rseed(400 + sd * 7);
  const m = new Mesh();
  const H = rr(0.055, 0.15), r0 = rr(0.0026, 0.004);
  const nFork = lo ? 1 : 3;
  const twigs = [];
  const grow = (p, d, r, len, depth) => {
    const nP = lo ? 1 : depth > 1 ? 2 : 3;
    const bend = [rr(-0.17, 0.17), rr(-0.04, 0.13), rr(-0.17, 0.17)];
    const pts = [p]; let q = p, dd = d;
    for (let i = 1; i <= nP; i++) { dd = _nrm(_add(dd, bend)); q = _add(q, dd, len / nP); pts.push(q); }
    // a few twigs are snapped off: the pieces lie under the bush (meshBryoDebris)
    const brk = !lo && depth >= 2 && rnd() < 0.05;
    twigs.push({ pts, r, brk, ph: rr(0, TAU), ph2: rr(0, TAU), ph3: rr(0, TAU) });
    if (depth >= nFork || brk) return;
    const nK = depth === 0 && rnd() < 0.3 ? 3 : 2, S = _side(dd, [0, 1, 0], [1, 0, 0]), U = _crs(dd, S);
    for (let k = 0; k < nK; k++) {
      const an = k / nK * TAU + rr(-0.5, 0.5), out = rr(0.4, 0.78);
      const nd = _nrm(_add(_add(dd, S, out * cos(an)), U, out * sin(an)));
      // the twig starts inside its parent, a third of a piece back from its end: no seam, nothing stuck on
      grow(_add(q, dd, -len / nP * 0.5), nd, r * rr(0.74, 0.87), len * rr(0.62, 0.86), depth + 1);
    }
  };
  const nS = 2 + (rnd() * 2 | 0), R0 = r0 * rr(3.4, 5);
  for (let i = 0; i < nS; i++) {
    const an = i / nS * TAU + rr(-0.6, 0.6), tl = rr(0.08, 0.3);
    grow([cos(an) * R0 * 0.35, r0 * 0.5, sin(an) * R0 * 0.35], _nrm([cos(an) * tl, 1, sin(an) * tl]),
      r0 * rr(0.9, 1.1), H * rr(0.33, 0.42), 0);
  }
  if (!lo) bzFoot(m, R0, r0 * 1.1, 9);
  let top = 0.004;
  for (const t of twigs) for (const p of t.pts) top = max(top, p[1]);
  const sides = lo ? 4 : 8;
  for (const t of twigs) {
    const n = t.pts.length - 1;
    // the cross-section is never a circle, the twig swells where it leaves its fork, and low bumps a few
    // millimetres apart run along it (S2), so its outline is knobbly and not a drawn line
    const rf = (k, an) => t.r * (lo ? 1.25 : 1) * (1 - 0.42 * k / n) * (1 + 0.34 * (1 - sstep(0, 0.42, k / n)))
      * (1 + 0.1 * cos(an * 3 + t.ph) + 0.06 * cos(an * 5 - t.ph2))
      * (1 + (lo ? 0 : 0.09 * sin(k / n * 7 + t.ph3)));
    const af = (k) => 0.1 + 0.9 * min(1, t.pts[k][1] / top);
    const rings = skinPath(m, t.pts, sides, rf, af, t.brk ? 0 : 1);
    if (t.brk) bzBreak(m, rings[n], _nrm(_add(t.pts[n], t.pts[n - 1], -1)));
  }
  return m;
}

// --- the fronds: upright wavy leaves 2 to 4 mm thick, lobed, 5 to 10 cm high (S2). Two skins over one midsurface
// with a rolled margin all round, never a sheet
function meshBryoFrond(sd, lo) {
  rseed(430 + sd * 7);
  const m = new Mesh();
  const H = rr(0.05, 0.1), th = rr(0.0012, 0.0021);
  const A = rr(0.6, 1), nL = 3 + (rnd() * 3 | 0), lph = rr(0, TAU);
  const wav = rr(0.15, 0.27), wav2 = rr(0.07, 0.14), wph = rr(0, TAU);
  // t0 is where the blade begins. It is nearly the foot itself: with a ring of its own further out the whole
  // blade stood in the water on a stump, with a gap under its lower edge
  const na = lo ? 6 : 15, nt = lo ? 3 : 7, t0 = 0.035;
  // the outline of the fan is lobed, and the lobes deepen towards the margin
  const RL = (a, t) => 1 + (0.23 * cos(nL * a + lph) + 0.13 * cos((nL + 2) * a - lph * 1.7)) * sstep(0.12, 1, t);
  // and the blade waves across its width, more towards the margin
  const wv = (a, t) => H * (wav * sin(2.3 * a + wph) + wav2 * sin(4.1 * a - wph)) * pow(t, 1.5);
  const mid = (a, t) => [sin(a) * H * RL(a, t) * t, cos(a) * H * RL(a, t) * t * 0.98, wv(a, t)];
  // how wide the fan is at t: narrow where it leaves the foot, its full span above. Without this the blade's
  // lower edge was a V of two straight margins meeting in a point, which read as a torn slab
  const aSp = (t) => A * (0.2 + 0.8 * sstep(0, 0.55, t));
  const tAt = (j) => mix(t0, 1, j / nt);
  const aAt = (i, j) => mix(-aSp(tAt(j)), aSp(tAt(j)), i / na);
  const hAt = (t) => th * (1 - 0.3 * t);
  const frame = (a, t) => {
    const e = 0.012;
    const da = _add(mid(a + A * e, t), mid(a - A * e, t), -1), dt = _add(mid(a, t + e), mid(a, t - e), -1);
    return { n: _nrm(_crs(dt, da)), da: _nrm(da), dt: _nrm(dt) };
  };
  const U = [], D = [];
  for (let j = 0; j <= nt; j++) {
    const ru = [], rd = [];
    for (let i = 0; i <= na; i++) {
      const a = aAt(i, j), t = tAt(j), p = mid(a, t), f = frame(a, t), h = hAt(t);
      const ax = 0.1 + 0.9 * sstep(t0, 1, t * 0.82 + 0.18 * abs(a) / A);
      ru.push(m.v(..._add(p, f.n, h), ax));
      rd.push(m.v(..._add(p, f.n, -h), ax * 0.88));
    }
    U.push(ru); D.push(rd);
  }
  for (let j = 0; j < nt; j++) for (let i = 0; i < na; i++) {
    m.quad(U[j][i], U[j + 1][i], U[j + 1][i + 1], U[j][i + 1]);
    m.quad(D[j][i], D[j][i + 1], D[j + 1][i + 1], D[j + 1][i]);
  }
  // the margin: the two skins are joined by a roll of its own thickness, round on the outside, all the way round
  // the blade. Without it the leaf would end in a knife edge and read as cut paper
  const loop = [];
  for (let j = 0; j <= nt; j++) loop.push([0, j, -1, 0]);
  for (let i = 1; i <= na; i++) loop.push([i, nt, 0, 1]);
  for (let j = nt - 1; j >= 0; j--) loop.push([na, j, 1, 0]);
  for (let i = na - 1; i >= 1; i--) loop.push([i, 0, 0, -1]);
  const rim = loop.map(([i, j, oa, ot]) => {
    const a = aAt(i, j), t = tAt(j), p = mid(a, t), f = frame(a, t), h = hAt(t) * 1.08;
    const o = _nrm(_add([f.da[0] * oa, f.da[1] * oa, f.da[2] * oa], f.dt, ot));
    const ax = 0.1 + 0.9 * sstep(t0, 1, t * 0.82 + 0.18 * abs(a) / A);
    return lo ? [] : [
      m.v(..._add(_add(p, f.n, h * 0.72), o, h * 0.72), ax),
      m.v(..._add(p, o, h * 1.02), ax),
      m.v(..._add(_add(p, f.n, -h * 0.72), o, h * 0.72), ax * 0.9),
    ];
  });
  const nl = loop.length;
  for (let k = 0; k < nl; k++) {
    const k2 = (k + 1) % nl, [i, j] = loop[k], [i2, j2] = loop[k2];
    const a = U[j][i], b = U[j2][i2], c = D[j][i], d = D[j2][i2];
    if (lo) { m.quad(c, d, b, a); continue; }
    m.quad(rim[k][0], rim[k2][0], b, a);
    m.quad(rim[k][1], rim[k2][1], rim[k2][0], rim[k][0]);
    m.quad(rim[k][2], rim[k2][2], rim[k2][1], rim[k][1]);
    m.quad(c, d, rim[k2][2], rim[k][2]);
  }
  if (!lo) bzFoot(m, H * 0.33, H * 0.05, 11);
  return m;
}

// --- the mounds: low uneven domes, 3 to 30 cm across (S2), and --- the crusts: thin patches on stones and on dead
// shells. Both are built the same way: a cluster of swellings grown together, with a spreading margin that lies on
// the rock. flat: the crust, pressed down and lobed far more strongly.
function bzDome(sd, lo, flat) {
  rseed((flat ? 470 : 460) + sd * 7);
  const m = new Mesh();
  const R = flat ? rr(0.025, 0.06) : rr(0.03, 0.105);
  const Hh = R * (flat ? rr(0.05, 0.095) : rr(0.34, 0.6));
  const nu = lo ? 9 : flat ? 30 : 28, nv = lo ? 3 : flat ? 7 : 10;
  const p1 = rr(0, TAU), p2 = rr(0, TAU), p3 = rr(0, TAU);
  const nLobe = 3 + (rnd() * 3 | 0), lobe = flat ? rr(0.1, 0.19) : rr(0.08, 0.16);
  // the radius round the mound: lobes where swellings have grown together, and a deep crease at one of the seams
  const sw = (a) => 1 + lobe * cos(nLobe * a + p1) + lobe * 0.5 * cos((nLobe + 3) * a - p2)
    - (flat ? 0.12 : 0.07) * pow(max(0, cos(1.5 * (a - p3))), 6);
  // low mounds a few millimetres apart over the whole surface (S2), as relief in the shape itself
  const mont = (a, t) => {
    const u = cos(a) * (1 + t), v = sin(a) * (1 + t);
    return R * 0.075 * (fbm(u * 8 + p1, v * 8 + p2, t * 6, 2) - 0.5)
      + R * 0.04 * (fbm(u * 17 + p3, v * 17, t * 12 + p1, 2) - 0.5);
  };
  const rings = [];
  // the margin: a thin skirt that reaches out over the rock and a little under it, and over it the
  // growing rim, which stands proud of the sheet behind it (a crust grows at its edge)
  const skirt = [];
  for (let s = 0; s < nu; s++) {
    const a = s / nu * TAU, r = R * sw(a) * (flat ? 1.04 : 1.12);
    skirt.push(m.v(cos(a) * r, -min(0.014, R * (flat ? 0.07 : 0.24)), sin(a) * r, 0.04));
  }
  rings.push(skirt);
  if (flat) {
    const rim = [];
    for (let s = 0; s < nu; s++) {
      const a = s / nu * TAU, r = R * sw(a) * 0.93;
      rim.push(m.v(cos(a) * r, Hh * rr(0.75, 1.05), sin(a) * r, 0.14));
    }
    rings.push(rim);
  }
  for (let j = 0; j < nv; j++) {
    const t = j / nv, th = t * PI * 0.5, ring = [];
    for (let s = 0; s < nu; s++) {
      const a = s / nu * TAU, g = sw(a);
      const r = R * cos(th) * mix(g, 1, t * 0.4);
      const y = Hh * sin(th) * mix(1, g, 0.35) + (lo ? 0 : mont(a, t) * sstep(0, 0.3, t));
      ring.push(m.v(cos(a) * r, max(y, j ? 0.0004 : 0), sin(a) * r, 0.1 + 0.85 * t));
    }
    rings.push(ring);
  }
  const top = m.v(0, Hh * rr(0.95, 1.06), 0, 0.98);
  for (let i = 0; i < rings.length - 1; i++) for (let s = 0; s < nu; s++) {
    const s2 = (s + 1) % nu; m.quad(rings[i][s], rings[i + 1][s], rings[i + 1][s2], rings[i][s2]);
  }
  const last = rings[rings.length - 1];
  for (let s = 0; s < nu; s++) m.tri(last[s], top, last[(s + 1) % nu]);
  // the underside, so that nothing shows through where the rock under it is rough
  const und = m.v(0, -min(0.022, R * 0.34), 0, 0.02);
  for (let s = 0; s < nu; s++) m.tri(skirt[s], skirt[(s + 1) % nu], und);
  return m;
}
const meshBryoMound = (sd, lo) => bzDome(sd, lo, 0);
const meshBryoCrust = (sd, lo) => bzDome(sd, lo, 1);

// --- the broken twigs that lie under the bushes (S2): a snapped piece, both of its ends showing the rim and the
// dark core
function meshBryoDebris(sd, lo) {
  rseed(490 + sd * 7);
  const m = new Mesh();
  const L = rr(0.012, 0.04), r = rr(0.0022, 0.0036), bd = rr(-0.1, 0.1), ph = rr(0, TAU);
  const n = lo ? 2 : 4, pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push([(t - 0.5) * L, r * 0.8 + L * bd * 0.12 * sin(t * PI), L * bd * sin(t * PI)]);
  }
  const rf = (k, an) => r * (1 - 0.1 * k / n) * (1 + 0.1 * cos(an * 3 + ph) + 0.06 * cos(an * 5 - ph))
    * (1 + (lo ? 0 : 0.09 * sin(k / n * 6 + ph)));
  const rings = skinPath(m, pts, lo ? 4 : 7, rf, () => 0.55, 0);
  bzBreak(m, rings[n], _nrm(_add(pts[n], pts[n - 1], -1)));
  bzBreak(m, rings[0].slice().reverse(), _nrm(_add(pts[0], pts[1], -1)));
  return m;
}
