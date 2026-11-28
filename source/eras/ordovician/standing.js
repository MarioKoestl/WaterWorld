// ============================================================================
// ordovician: what stands still (meshes)
// ============================================================================
// Shapes follow the fossils as far as the sources describe them. Each is modelled at true size in metres (one unit
// is one metre). aux (the fourth number of a vertex) tells the material in look.js what part of the animal a place
// is. lo: the simpler mesh for far away.
// This file holds the sea lilies and what every standing kind is built with (skinXY, skinPath, the small vector
// helpers). One file per other kind, in the order the build reads them: standing_brachiopod.js, standing_bryozoan.js,
// standing_horncoral.js.

// ---------------------------------------------------------------- sea lilies (crinoids), two kinds in one meadow
// Rebuilt 2026-11-28 after qa/ordovician.md, section S1. Before that: one kind, a dead straight pole with a knob
// and five bare tubes.
// Sources, checked 2026-11-28:
//  - Feathery, after Glyptocrinus: twenty arms from the cup, pinnules on the arms, the animals standing in a dense
//    patch fastened to algae and to each other's stalks, the arms spread to catch what the bottom current carried
//    (Digital Atlas of Ordovician Life, "Pycnocrinus",
//    https://ordovicianatlas.org/atlas/echinodermata/crinoidea/monobathrida/glyptocrinidae/pycnocrinus; Cincinnati
//    Museum Center, "A World-Class Crinoid Fossil Assemblage",
//    https://www.cincymuseum.org/2020/01/20/a-world-class-crinoid-fossil-assemblage/).
//  - Slender, after Cincinnaticrinus: a very small cup on a stem approaching a metre, arms that branch several
//    times in equal halves, no pinnules (Dry Dredgers, J. Kallmeyer, "A Beginners Guide To Identifying Cincinnatian
//    Crinoids", https://drydredgers.org/crinoids_disparida.htm).
// Estimates: both heights, both stalk thicknesses, the shape and the height of the cup, the spread and the curl of
// the arms, the length of the pinnules, the holdfast, the stone or the dead shell under it, and every colour. The
// living model for what the fossils do not show is a living stalked sea lily.
// The middle forms modelled (step 1 of the recipe in quality-gate.md): the flared lobed holdfast, the stone or the
// shell it grips, the columnals of the stalk (as relief in look.js), the swelling of the cup with its five low
// ribs, the neck under the arm bases, the pinnule vanes with their toothed edge, the curl of the arm tips.
// Modelled with the foot at y = 0 and the bend of the stalk towards +x. world.js turns every instance from FLOWA
// (air.js), so that +x is the current: the stalk leans downstream, and the crown is a bowl turned against it.
// aux: -0.85 the stone or the shell under the foot, 0.03 to 0.09 the holdfast, 0.12 to 0.44 up the stalk, 0.46 to
// 0.53 the cup, 0.57 to 0.95 along the arms and twigs, 0.92 to 1.0 the pinnules.
const _nrm = (v) => { const l = hypot(v[0], v[1], v[2]); return l > 1e-9 ? [v[0] / l, v[1] / l, v[2] / l] : [1, 0, 0]; };
const _add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const _crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// a unit vector across d: from d and a, or from d and the spare b where those two point the same way
const _side = (d, a, b) => { const c = _crs(d, a); return hypot(c[0], c[1], c[2]) > 0.08 ? _nrm(c) : _nrm(_crs(d, b)); };
// v turned by the angle an about the axis ax (Rodrigues): the plane of a fork turns at every fork
const _rot = (v, ax, an) => {
  const c = cos(an), s = sin(an), k = _crs(ax, v), d = (ax[0] * v[0] + ax[1] * v[1] + ax[2] * v[2]) * (1 - c);
  return [v[0] * c + k[0] * s + ax[0] * d, v[1] * c + k[1] * s + ax[1] * d, v[2] * c + k[2] * s + ax[2] * d];
};

// One skin over a chain of cross-sections along any path in space. The frame is carried from one station to the
// next (never rebuilt from a fixed up-vector), so the skin does not twist and does not flip where the path turns
// upward. rf(k, an) is the radius at station k in the direction an round the axis, so a cross-section is never a
// circle; af(k) the aux there. cap: close the last ring with two shrinking rings and a point, so a tip is blunt and
// round instead of a cone. Returns the rings, the first and the last left open.
function skinPath(m, pts, sides, rf, af, cap) {
  let u = [0.31, 0.9, 0.3], T = [0, 0, 1], S = [1, 0, 0];
  const rings = [], last = pts.length - 1;
  for (let k = 0; k <= last; k++) {
    const p = pts[k], a = pts[max(k - 1, 0)], b = pts[min(k + 1, last)];
    T = _nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    S = _crs(u, T);
    let sl = hypot(S[0], S[1], S[2]);
    if (sl < 1e-7) { u = abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; S = _crs(u, T); sl = hypot(S[0], S[1], S[2]) || 1; }
    S = [S[0] / sl, S[1] / sl, S[2] / sl];
    u = _crs(T, S);
    const ring = [];
    for (let j = 0; j < sides; j++) {
      const an = j / sides * TAU, c = cos(an), d = sin(an), r = rf(k, an);
      ring.push(m.v(p[0] + (S[0] * c + u[0] * d) * r, p[1] + (S[1] * c + u[1] * d) * r, p[2] + (S[2] * c + u[2] * d) * r, af(k)));
    }
    rings.push(ring);
  }
  for (let k = 0; k < last; k++) for (let j = 0; j < sides; j++) {
    const j2 = (j + 1) % sides; m.quad(rings[k][j], rings[k][j2], rings[k + 1][j2], rings[k + 1][j]);
  }
  if (cap) {
    const p = pts[last], aL = af(last);
    let prev = rings[last];
    for (const [sh, fw] of [[0.74, 0.42], [0.38, 0.72]]) {
      const ring = [];
      for (let j = 0; j < sides; j++) {
        const an = j / sides * TAU, c = cos(an), d = sin(an), r = rf(last, an);
        ring.push(m.v(p[0] + (S[0] * c + u[0] * d) * r * sh + T[0] * r * fw, p[1] + (S[1] * c + u[1] * d) * r * sh + T[1] * r * fw,
          p[2] + (S[2] * c + u[2] * d) * r * sh + T[2] * r * fw, aL));
      }
      for (let j = 0; j < sides; j++) { const j2 = (j + 1) % sides; m.quad(prev[j], prev[j2], ring[j2], ring[j]); }
      prev = ring;
    }
    const r0 = rf(last, 0), c = m.v(p[0] + T[0] * r0 * 0.9, p[1] + T[1] * r0 * 0.9, p[2] + T[2] * r0 * 0.9, aL);
    for (let j = 0; j < sides; j++) m.tri(prev[j], prev[(j + 1) % sides], c);
  }
  return rings;
}

// One skin over a chain of cross-sections whose centre line bends in the x-y plane: the holdfast, the stalk and the
// cup of a sea lily are one skin, so there is no seam anywhere along it. rf(k, angle) is the radius at station k,
// af(k) the aux there. The frame takes +z as the binormal, so nothing twists along the line.
function skinXY(m, pts, sides, rf, af) {
  const rings = [];
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k], a = pts[max(k - 1, 0)], b = pts[min(k + 1, pts.length - 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
    const tl = hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    let sx = 0 - ty, sy = tx; const sl = hypot(sx, sy) || 1; sx /= sl; sy /= sl;
    const ux = 0 - tz * sy, uy = tz * sx, uz = tx * sy - ty * sx;
    const ring = [];
    for (let s = 0; s < sides; s++) {
      const an = s / sides * TAU, c = cos(an), d = sin(an), r = rf(k, an);
      ring.push(m.v(p[0] + (sx * c + ux * d) * r, p[1] + (sy * c + uy * d) * r, p[2] + uz * d * r, af(k)));
    }
    rings.push(ring);
  }
  for (let k = 0; k < rings.length - 1; k++) for (let s = 0; s < sides; s++) {
    const s2 = (s + 1) % sides; m.quad(rings[k][s], rings[k][s2], rings[k + 1][s2], rings[k + 1][s]);
  }
  return rings;
}

// The stone or the dead shell the foot grips, so that no sea lily grows out of bare mud like a nail: a low uneven
// dome whose crown is at y = top, where the widest ring of the holdfast lies. A shell is smoother and more domed.
function footUnder(m, R, top, Hs, shell) {
  const seg = 10, rings = [], wob = [], hob = [];
  for (let s = 0; s < seg; s++) { wob.push(shell ? 1 + 0.08 * cos(s / seg * TAU * 3) : rr(0.74, 1.26)); hob.push(shell ? 1 : rr(0.7, 1.15)); }
  for (let i = 0; i < 2; i++) {
    const t = i * 0.55, ring = [];
    for (let s = 0; s < seg; s++) {
      const an = s / seg * TAU, r = R * cos(t * PI * 0.5) * wob[s];
      ring.push(m.v(cos(an) * r, top - Hs + Hs * sin(t * PI * 0.5) * hob[s], sin(an) * r, -0.85));
    }
    rings.push(ring);
  }
  const apex = m.v(0, top, 0, -0.85);
  for (let s = 0; s < seg; s++) { const s2 = (s + 1) % seg; m.quad(rings[0][s], rings[0][s2], rings[1][s2], rings[1][s]); }
  for (let s = 0; s < seg; s++) { const s2 = (s + 1) % seg; m.tri(rings[1][s], rings[1][s2], apex); }
}

// feath: the feathery kind (twenty arms with pinnules) instead of the slender one (five arms that fork four times).
// closed: it stands with its crown nearly shut. Hb: its height in metres. sd: which variant. lo: the far mesh.
function meshSeaLily(feath, closed, Hb, sd, lo) {
  rseed(600 + sd * 11 + (feath ? 71 : 0));
  const m = new Mesh();
  const H = Hb * rr(0.95, 1.05);
  // the stalk: 3 to 4 mm thick for the feathery kind, 2 to 3 mm for the slender one (both estimates)
  const rS = feath ? rr(0.0015, 0.0020) : rr(0.0010, 0.0015);
  const armLen = H * (feath ? 0.26 : 0.19);
  const cupH = feath ? H * 0.075 : 0.018;
  const rCup = rS * (feath ? 2.7 : 2.3);
  const yCup = H - cupH - armLen * 0.55;
  // The lean: never a straight stalk. One curve downstream, strongest at the top, and its own small drift
  // sideways. Stage L5: a third of what it was, so that what one sees bending is the gust and not the mesh. In the
  // deepest lull this curve alone is the whole lean of the plant, a few degrees
  const BEND = H * (feath ? rr(0.023, 0.053) : rr(0.037, 0.083)), BZ = BEND * rr(-0.3, 0.3);
  const lean = (y) => { const t = y / yCup, f = t <= 1 ? pow(t, 2.2) : 1 + 2.2 * (t - 1); return [BEND * f, y, BZ * f * min(t, 1.4)]; };
  const sides = lo ? 4 : 10;

  // --- the holdfast, the stalk and the cup: one chain of cross-sections
  const pts = [], grp = [], frc = [];
  // The foot: a stone or a dead shell half sunk in the mud, with a lobed disc of about 1.5 cm clasping its crown
  // and the stalk growing out of that. Every ring of the disc lies inside the stone, so nothing hangs over the
  // mud: the first try put the disc straight on the mud and it floated a millimetre above it.
  const hfY = [0.003, 0.006, 0.011, 0.021, 0.035], hfR = [4, 5.5, 3.5, 1.85, 1.25], hfW = [0.8, 1, 0.5, 0.2, 0.06];
  const lobe = rr(0.16, 0.3), lob2 = rr(0.06, 0.14), lph = rr(0, TAU);
  if (!lo) for (let i = 0; i < 5; i++) { pts.push(lean(hfY[i])); grp.push(0); frc.push(i); }
  const y0 = lo ? 0 : 0.046, nSt = lo ? 5 : 13;
  for (let i = 0; i <= nSt; i++) { const t = i / nSt; pts.push(lean(y0 + (yCup - y0) * t)); grp.push(1); frc.push(t); }
  const nCu = lo ? 2 : 5;
  for (let i = 1; i <= nCu; i++) { const t = i / nCu; pts.push(lean(yCup + cupH * t)); grp.push(2); frc.push(t); }
  const rf = (k, an) => {
    const g = grp[k], t = frc[k];
    // the holdfast: a disc that flares onto the ground in five uneven lobes, widest where it lies on the stone
    if (g === 0) return rS * hfR[t] * (1 + lobe * cos(an * 5 + lph) * hfW[t] + lob2 * cos(an * 3 - lph) * hfW[t]);
    // the stalk (the far mesh keeps a wider one: a 2 mm stalk breaks into dotted lines beyond ten metres)
    if (g === 1) return rS * (lo ? 1.7 : 1) * (1 + 0.055 * cos(an * 5 + lph)) * (1 + (lo ? 0.4 : 0.25) * (1 - sstep(0, lo ? 0.12 : 0.06, t)));
    // the cup: a bowl that widens out of the stalk up to the rim where the arms stand, with five low ribs
    const r0 = rS + (rCup - rS) * pow(t, 0.7);
    return r0 * (1 + (feath ? 0.085 : 0.055) * cos(an * 5 + lph + 0.6) * sstep(0, 0.45, t));
  };
  const af = (k) => { const g = grp[k], t = frc[k]; return g === 0 ? 0.03 + 0.015 * t : g === 1 ? 0.12 + 0.32 * t : 0.46 + 0.07 * t; };
  const chain = skinXY(m, pts, sides, rf, af);
  const top = pts[pts.length - 1];
  if (!lo) footUnder(m, rS * rr(10, 15), 0.0085, rS * rr(7, 10), rnd() < 0.4);
  // The tegmen: the domed top that closes the cup, with the mouth as a small pit in its middle. Without it the
  // cup was an open tube one could look into.
  {
    const rim = chain[chain.length - 1], np = pts.length;
    const td = _nrm(_add(pts[np - 1], pts[np - 2], -1)), ts2 = _side(td, [0, 0, 1], [1, 0, 0]), tu = _crs(td, ts2);
    const inner = [];
    for (let s = 0; s < sides; s++) {
      const an = s / sides * TAU, r = rCup * 0.44;
      inner.push(m.v(..._add(_add(_add(top, td, rCup * 0.46), ts2, cos(an) * r), tu, sin(an) * r), 0.52));
    }
    const mouth = m.v(..._add(top, td, rCup * 0.26), 0.49);
    for (let s = 0; s < sides; s++) { const s2 = (s + 1) % sides; m.quad(rim[s], rim[s2], inner[s2], inner[s]); m.tri(inner[s], inner[s2], mouth); }
  }

  // --- the crown: a bowl turned against the current (the stalk leans towards +x, the crown opens towards -x) and
  // tipped a little out of that plane, each one its own. A closed crown stands almost shut.
  const ca = closed ? rr(0.12, 0.3) : rr(0.45, 0.85);
  const A = _nrm([0 - sin(ca), cos(ca), rr(-0.14, 0.14)]);
  const U = _nrm(_crs([0, 0, 1], A)), V = _crs(A, U);
  const nArm = feath ? (lo ? 10 : 20) : 5;

  if (feath) {
    for (let i = 0; i < nArm; i++) {
      const ph = i / nArm * TAU + rr(-0.22, 0.22), aL = armLen * rr(0.86, 1.14);
      const spr = closed ? 0.14 : 0.8 * rr(0.88, 1.12), wob = rr(-1, 1), wph = rr(0, TAU);
      const rA = rS * rr(0.72, 0.88);
      // the arm: it spreads, rises and curls back at the tip, so the crown is a bowl and not a star
      const armAt = (t) => {
        const al = aL * (closed ? 0.95 * t : 0.52 * t + 0.22 * t * t) + aL * 0.05 * wob * sin(t * 3.1 + wph);
        const rd = rCup * 0.95 + aL * spr * sin(t * 2.25);
        return _add(_add(_add(top, A, al), U, rd * cos(ph)), V, rd * sin(ph));
      };
      const rAt = (t) => rA * (1 - 0.6 * t);
      const nP = lo ? 2 : 6, pA = [];
      for (let j = 0; j <= nP; j++) pA.push(armAt(j / nP));
      m.tube(pA, (k) => rAt(k / nP) * (lo ? 1.6 : 1), lo ? 3 : 4, true, (k) => 0.57 + 0.3 * k / nP);
      if (lo) continue;
      // The pinnules: a row of fine side branches on both sides of the arm, so that the arm reads as a feather.
      // Each one is a four-cornered spike with a ridge along its back, not a flap: a band of them along the arm
      // with a toothed edge (which S1 allows) came out as cut paper. They grow out of the side of the arm, sweep
      // towards its tip and shorten with it, and the two sides of one arm are not alike.
      const nT = 15, pL = max(aL * 0.105, rA * 5.5);
      for (const sg of [-1, 1]) for (let k = 0; k < nT; k++) {
        const t = 0.1 + 0.86 * (k + rr(-0.18, 0.18)) / nT;
        const p = armAt(t), T = _nrm(_add(armAt(min(1, t + 0.02)), armAt(max(0, t - 0.02)), -1));
        // each one its own: its own tilt out of the plane of the fan, its own length, sweep and curve
        const S0 = _side(T, A, U), Uu0 = _crs(S0, T);
        const S = _nrm(_add(S0, Uu0, rr(-0.55, 0.55))), Uu = _crs(S, T), ra = rAt(t);
        const L = pL * (1 - 0.4 * t) * rr(0.72, 1.22), w = L * 0.07, sw = rr(0.72, 1.1), cv = rr(-0.5, 0.5);
        const b = _add(p, S, sg * ra * 0.7);
        const b0 = m.v(..._add(b, T, -w), 0.9), b1 = m.v(..._add(b, T, w), 0.9);
        // they lie back along the arm like the barbs of a feather, not out from it like thorns
        const rg = m.v(..._add(_add(_add(p, S, sg * (ra + L * 0.26)), Uu, L * (0.09 + 0.1 * cv)), T, L * 0.42 * sw), 0.95);
        const tp = m.v(..._add(_add(_add(p, S, sg * (ra + L * 0.58)), Uu, L * 0.2 * cv), T, L * 0.92 * sw), 1);
        m.tri(b0, b1, rg); m.tri(b0, rg, tp); m.tri(b1, tp, rg); m.tri(b0, tp, b1);
      }
    }
  } else {
    // the slender kind: five arms that fork four times in equal halves into ever thinner twigs, no pinnules
    const nFork = lo ? 1 : 4;
    // nm is the normal of the plane the next fork splits in. It turns at every fork, so an arm is a bush in the
    // round and not a flat fan: when every fork split across the crown's axis the whole crown read as a cut-out.
    const branch = (p, d, nm, len, r, depth) => {
      const nP = lo ? 1 : depth >= 4 ? 1 : depth >= 2 ? 2 : 3;
      const sdd = lo ? 3 : depth >= 3 ? 4 : depth >= 1 ? 5 : 6;
      r *= lo ? 1.6 : 1;
      const curl = 0.04 + 0.03 * depth + rr(0, 0.03), tw = rr(-0.14, 0.14);
      const pts2 = [p]; let q = p, dd = d;
      for (let j = 1; j <= nP; j++) {
        dd = _nrm(_add(_add(dd, A, curl), _side(dd, A, U), tw));
        q = _add(q, dd, len / nP); pts2.push(q);
      }
      const a0 = 0.57 + 0.33 * depth / 4;
      m.tube(pts2, (k) => r * (1 - 0.25 * k / nP), sdd, true, (k) => a0 + 0.05 * k / nP);
      if (depth >= nFork) return;
      const S = _side(dd, nm, A), n2 = _nrm(_crs(dd, S));
      for (const s2 of [-1, 1]) {
        const spl = rr(0.32, 0.55) * (s2 > 0 ? 1 : rr(0.8, 1));
        // the twig starts inside its parent, a fifth back from its end: no seam, nothing stuck on
        branch(_add(q, dd, -len / nP * 0.22), _nrm(_add(dd, S, s2 * spl)), _rot(n2, dd, rr(0.9, 1.7) * (rnd() < 0.5 ? 1 : -1)),
          len * rr(0.72, 0.86), r * 0.8, depth + 1);
      }
    };
    for (let i = 0; i < 5; i++) {
      const ph = i / 5 * TAU + rr(-0.22, 0.22), out = closed ? rr(0.2, 0.32) : rr(0.8, 1);
      const dir = _nrm(_add(_add(A, U, out * cos(ph)), V, out * sin(ph)));
      const st = _add(_add(_add(top, A, -rCup * 0.45), U, rCup * 0.85 * cos(ph)), V, rCup * 0.85 * sin(ph));
      branch(st, dir, _side(dir, A, U), armLen * rr(0.3, 0.38), rS * rr(0.95, 1.15), 0);
    }
  }
  return m;
}
