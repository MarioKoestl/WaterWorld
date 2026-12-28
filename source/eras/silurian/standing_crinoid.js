// ============================================================================
// silurian: the sea lily Eucalyptocrinites (meshes)
// ============================================================================
// A stalked crinoid: a holdfast of roots, a stalk of stacked discs, a cup that holds the body, and arms that
// catch food from the current. Notes with every source and quotation: docs/research/silurian/crinoid.md. What
// the figures here rest on:
//  - Ausich, Wilson and Vinn 2012, "Crinoids from the Silurian of Western Estonia" (Acta Palaeontologica
//    Polonica 57 (3), https://www.app.pan.pl/archive/published/app57/app20100094.pdf), on specimens from
//    Saaremaa: "the most common Silurian crinoid from Estonia is Eucalyptocrinites"; "The 20 free arms are
//    atomous, pinnulate"; "four arms per ray"; the roof of the cup "comprised of ten partition plates", which
//    widen upward, and the arms "do not extend beyond the flat top of the distal tegmen"; the cup a "low cone to
//    bowl shape"; "Proximal column circular". Measures in mm: crown height 28.1, crown width 23.5, cup height
//    6.2, cup width 20.2 (E. tumidus); crowns of 22 to 60 in the other specimens.
//  - Measured for the notes on a picture of a crown of the genus from Indiana (J. St. John, CC BY): the stalk is
//    0.19 of the width of the crown, its discs alternately wider and narrower, about seven to a stalk width;
//    an arm is 0.08 of the width of the crown.
//  - The holdfast: Thomka, Bissett and Bantel 2023 (Indiana Journal of Earth Sciences 5), for the genus:
//    "branching radicles (appendages) extending radially outward", "typically with five or so".
// Estimates: the height. No stalk of a specimen from Saaremaa is known beyond its first discs; a species of
// Indiana stood up to a metre high (Peters and Bork 1998). Built: 0.30, 0.42 and 0.55 m. How wide the arms
// opened between the plates, the length of the pinnules, how far the roots reached, every tone.
// The living model: a stalked crinoid of today (an isocrinid), for how the crown turns against the current and
// the arms spread and curl; and feather stars for the look of arms and pinnules.
// The middle forms that are modelled: the roots of the holdfast, each forking once; the swelling of the stalk
// over them; the cup with its five low bulges; the ten partition plates, a fluted column in the middle of the
// crown with a flat top; the twenty arms, two between every two plates, each with its own length and curl; the
// pinnules, a row of fine spikes on both sides of every arm. The discs of the stalk, the plates of the cup and
// the joints of the arms are relief in look.js.
// Model: the foot at the origin, the stalk leaning towards +x (the scatter turns that downstream), the crown
// opening against the current.
// aux: 0.02 to 0.08 the roots; 0.12 to 0.44 up the stalk; 0.46 to 0.53 the cup; 0.57 to 0.87 along an arm;
// 0.90 to 1.00 a pinnule, from its foot to its tip; -0.4 to -0.6 up a partition plate; -0.9 a broken end.
// The forms: height and height of the crown, in metres
const CR_D = [[0.30, 0.036], [0.42, 0.046], [0.55, 0.058]];
// v: which form (a row of CR_D). lo: the far mesh. stump: the dead (rule L10): what a storm left, a stalk broken
// off a hand above its roots
function meshCrinoid(v, lo, stump) {
  rseed(760 + v + (stump ? 20 : 0));
  const [H0, cH] = CR_D[v], m = new Mesh(), H = stump ? rr(0.07, 0.11) : H0;
  // the crown as wide as 0.84 of its height, the stalk 0.19 of that, the cup 0.3 of the height of the crown
  const cW = cH * 0.84, rS = cW * 0.095, cupH = cH * 0.3, rCup = cW * 0.43, armL = cH - cupH, yCup = stump ? H : H - cH * 0.85;
  // the lean: never a straight stalk. One curve downstream, strongest at the top, and a small drift sideways
  const BEND = H * rr(0.05, 0.13), BZ = BEND * rr(-0.5, 0.5);
  const lean = (y) => { const t = max(y, 0) / yCup, f = t <= 1 ? pow(t, 2.2) : 1 + 2.2 * (t - 1); return [BEND * f, y, BZ * f * min(t, 1.4)]; };
  const sides = lo ? 4 : 8, lph = rr(0, TAU);
  // --- the stalk and the cup: one chain of cross-sections
  const pts = [], grp = [], frc = [], nSt = lo ? 5 : 14, nCu = lo || stump ? 0 : 5;
  for (let i = 0; i <= nSt; i++) { const t = i / nSt; pts.push(lean(-0.02 + (yCup + 0.02) * t)); grp.push(1); frc.push(t); }
  for (let i = 1; i <= nCu; i++) { const t = i / nCu; pts.push(lean(yCup + cupH * t)); grp.push(2); frc.push(t); }
  if (lo && !stump) { pts.push(lean(yCup + cupH)); grp.push(2); frc.push(1); }
  const rf = (k, an) => {
    const t = frc[k];
    // the stalk: thicker over the roots (the far mesh keeps a wider one, or it breaks into dots)
    // (and a root crown at its foot, and its last discs widen into the base of the cup)
    if (grp[k] === 1) return rS * (lo ? 1.6 : 1) * (1 + 0.9 * (1 - sstep(0, 0.1, t)) + (lo ? 0 : 0.55 * sstep(0.9, 1, t)));
    // the cup: a low bowl that widens out of the stalk, with five low bulges, its rim drawn in a little
    return (rS * 1.55 + (rCup - rS * 1.55) * pow(t, 0.8)) * (1 + 0.07 * cos(an * 5 + lph) * sstep(0, 0.5, t)) * (1 - 0.07 * sstep(0.75, 1, t));
  };
  const chain = skinXY(m, pts, sides, rf, (k) => (grp[k] === 1 ? 0.12 + 0.32 * frc[k] : 0.46 + 0.07 * frc[k]));
  const top = pts[pts.length - 1], np = pts.length, rim = chain[chain.length - 1];
  const A0 = _nrm(_add(pts[np - 1], pts[np - 2], -1));
  // --- the roots: five that spread over the ground from the foot of the stalk, each forking once
  if (!lo) {
    const nR = 5, r0 = rS * 1.3;
    for (let i = 0; i < nR; i++) {
      const an = i / nR * TAU + rr(-0.3, 0.3) + lph, L = rS * rr(7, 12), c = cos(an), s = sin(an), bend = rr(-0.5, 0.5);
      const at = (t, a2, l2) => { const r = r0 * 0.4 + l2 * t, a = a2 + bend * t * t; return [cos(a) * r, 0.014 * pow(1 - min(t * 2.2, 1), 2) + 0.002 - 0.03 * t, sin(a) * r]; };
      const fk = rr(0.45, 0.6), p1 = []; for (let j = 0; j <= 4; j++) p1.push(at(j / 4 * fk, an, L));
      m.tube(p1, (k) => rS * (0.8 - 0.36 * k / 4), 5, false, (k) => 0.075 - 0.03 * k / 4);
      for (const sg of [-1, 1]) {
        const e = p1[4], da = an + bend * fk * fk + sg * rr(0.3, 0.6), l2 = L * (1 - fk) * rr(0.7, 1.1), p2 = [];
        for (let j = 0; j <= 3; j++) p2.push([e[0] + cos(da + sg * 0.25 * j / 3) * l2 * j / 3, e[1] - 0.006 * j, e[2] + sin(da + sg * 0.25 * j / 3) * l2 * j / 3]);
        m.tube(p2, (k) => rS * (0.4 - 0.1 * k) * (k === 3 ? 0.5 : 1), 4, true, (k) => 0.045 - 0.008 * k);
      }
    }
  }
  if (stump) {
    // the broken end: the hollow of the stalk, seen from above
    const c = m.v(...top, -0.9), inner = rim.map((_, s) => { const an = s / sides * TAU, p = _add(top, [cos(an), 0, sin(an)], rS * 0.45); return m.v(p[0], p[1] - rS * 0.5, p[2], -0.9); });
    for (let s = 0; s < sides; s++) { const s2 = (s + 1) % sides; m.quad(rim[s], rim[s2], inner[s2], inner[s]); m.tri(inner[s], inner[s2], m.v(top[0], top[1] - rS * 0.9, top[2], -0.9)); }
    return m;
  }
  // --- the crown: its axis goes on from the stalk and tips against the current (the stalk leans towards +x)
  const ca = rr(0.2, 0.42), A = _nrm([A0[0] - sin(ca), A0[1], A0[2] + rr(-0.12, 0.12)]);
  const U = _nrm(_crs([0, 0, 1], A)), V = _crs(A, U);
  const at3 = (al, r, ph) => _add(_add(_add(top, A, al), U, r * cos(ph)), V, r * sin(ph));
  // the roof of the cup: ten partition plates round a middle column, as high as the arms, with a flat top
  const rc = rCup * 0.4, nP = lo ? 5 : 10, nH = lo ? 1 : 4;
  for (let k = 0; k < nP; k++) {
    const ph = k / nP * TAU + lph, secs = [], pwf = rr(0.82, 1.16), phf = rr(0.93, 1.03), pbf = rr(0.03, 0.07);
    for (let j = 0; j <= nH; j++) {
      const t = j / nH, al = armL * t * phf, wi = rCup * 0.035, wo = rCup * (0.075 + 0.065 * t) * pwf, ro = rCup * (0.86 - 0.06 * t), a = -0.4 - 0.2 * t;
      const dp = (r, w) => w / r;
      secs.push([m.v(...at3(al, rc * 0.8, ph - dp(rc, wi)), a), m.v(...at3(al, ro, ph - dp(ro, wo)), a), m.v(...at3(al, ro + rCup * pbf * sin(PI * (0.15 + 0.7 * t)), ph), a), m.v(...at3(al, ro, ph + dp(ro, wo)), a), m.v(...at3(al, rc * 0.8, ph + dp(rc, wi)), a)]);
    }
    for (let j = 0; j < nH; j++) for (let q = 0; q < 4; q++) m.quad(secs[j][q], secs[j][q + 1], secs[j + 1][q + 1], secs[j + 1][q]);
    const e = secs[nH], c = m.v(...at3(armL * phf, (rc + rCup * 0.8) / 2, ph), -0.6);
    for (let q = 0; q < 4; q++) m.tri(e[q], e[q + 1], c);
  }
  {
    // the middle column and its flat top
    const n = lo ? 5 : 10, r0 = [], r1 = [];
    for (let s = 0; s < n; s++) { const ph = (s + 0.5) / n * TAU + lph; r0.push(m.v(...at3(0 - cupH * 0.2, rc, ph), -0.4)); r1.push(m.v(...at3(armL * 0.99, rc, ph), -0.58)); }
    const c = m.v(...at3(armL * 0.99, 0, 0), -0.6);
    // (the top has corners of its own, or its light runs round the edge and it looks like a knob)
    const r2 = r1.map((_, s) => m.v(...at3(armL * 0.99, rc, (s + 0.5) / n * TAU + lph), -0.6));
    for (let s = 0; s < n; s++) { const s2 = (s + 1) % n; m.quad(r0[s], r0[s2], r1[s2], r1[s]); m.tri(r2[s], r2[s2], c); }
    // the floor between the plates, from the column out to the rim of the cup
    for (let s = 0; s < sides; s++) { const s2 = (s + 1) % sides, a = m.v(...at3(0, rc * 0.9, s / sides * TAU), 0.5), b = m.v(...at3(0, rc * 0.9, s2 / sides * TAU), 0.5); m.quad(rim[s], rim[s2], b, a); }
  }
  // the arms: twenty, two in every gap between two plates. Each spreads out of its gap, rises and curls back at
  // the tip
  const nArm = lo ? 10 : 20;
  for (let i = 0; i < nArm; i++) {
    const gap = lo ? i : i >> 1, sd2 = lo ? 0 : (i & 1 ? 1 : -1);
    const ph = (gap + 0.5) / 10 * TAU + lph + sd2 * 0.115 + rr(-0.03, 0.03), aL = armL * rr(0.9, 1.12);
    const spr = rr(0.62, 0.95), wob = rr(-1, 1), wph = rr(0, TAU), rA = cW * 0.04 * rr(0.9, 1.1), fan = sd2 * rr(0.05, 0.16);
    const armAt = (t) => {
      const al = aL * (0.7 * t + 0.16 * t * t) + aL * 0.04 * wob * sin(t * 3.1 + wph);
      const rd = rCup * 0.88 + aL * spr * sin(t * 1.85) * 0.78;
      return at3(al, rd, ph + fan * t);
    };
    const rAt = (t) => rA * (1 - 0.62 * t) * (1 + 0.8 * (1 - sstep(0, 0.2, t)));
    const nS = lo ? 2 : 6, pA = [];
    for (let j = 0; j <= nS; j++) pA.push(j ? armAt(j / nS) : _add(armAt(0), A, 0 - cupH * 0.12));
    m.tube(pA, (k) => rAt(k / nS) * (lo ? 1.9 : 1), lo ? 3 : 4, true, (k) => 0.57 + 0.3 * k / nS);
    if (lo) continue;
    // The pinnules: a row of fine side branches on both sides of the arm. Each one is a four-cornered spike with
    // a ridge along its back, not a flap. They grow out of the side of the arm, sweep towards its tip and
    // shorten with it, and no two are alike
    const nT = 20, pL = max(aL * 0.2, rA * 5);
    for (const sg of [-1, 1]) for (let k = 0; k < nT; k++) {
      const t = 0.1 + 0.86 * (k + rr(-0.18, 0.18)) / nT;
      const p = armAt(t), T = _nrm(_add(armAt(min(1, t + 0.02)), armAt(max(0, t - 0.02)), -1));
      const S0 = _side(T, A, U), Uu0 = _crs(S0, T);
      const S = _nrm(_add(S0, Uu0, rr(-0.5, 0.5))), Uu = _crs(S, T), ra = rAt(t);
      const L = pL * (1 - 0.45 * t) * rr(0.75, 1.2), w = L * 0.045, sw = rr(0.72, 1.1), cv = rr(-0.5, 0.5);
      const b = _add(p, S, sg * ra * 0.7);
      const b0 = m.v(..._add(b, T, -w), 0.9), b1 = m.v(..._add(b, T, w), 0.9);
      const rg = m.v(..._add(_add(_add(p, S, sg * (ra + L * 0.3)), Uu, L * (0.09 + 0.1 * cv)), T, L * 0.4 * sw), 0.95);
      const tp = m.v(..._add(_add(_add(p, S, sg * (ra + L * 0.64)), Uu, L * 0.2 * cv), T, L * 0.88 * sw), 1);
      m.tri(b0, b1, rg); m.tri(b0, rg, tp); m.tri(b1, tp, rg); m.tri(b0, tp, b1);
    }
  }
  return m;
}
