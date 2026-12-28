// Silurian, step 4 of docs/briefs/silurian-plan.md: the hunter. Erettopterus, a sea scorpion of the family of
// Pterygotus: mesh, shaders, what it does (in WGSL and again in JavaScript), and where it is for the zoo.
// Every measure of its outline is from docs/research/silurian/erettopterus.md (the table "Measures", taken on
// the restorations and on Woodward's plate that are named there; all of them estimates, in body lengths: 1 is
// from the front of the carapace to the end of the tail plate, the arms not counted). The sources give outlines
// only: these animals are found pressed flat. The heights are after the sea scorpion of the Ordovician
// (docs/briefs/qa/ordovician.md, M3: a back 0.05 over the edge, a belly 0.03 under it, a flank wall) and after a
// lobster under water, and they are estimates. The hind body is flatter here than M3 has it for the tail rings
// of Megalograptus (a third to two fifths as tall as wide, and lower toward the tail plate): the sources call
// the body of this family thin and light, and with rings 0.6 as tall as wide it read as a tube from the side.
// What no source gives and is an estimate here: the plane in which a claw opens (up and down), how the arms
// fold (a Z under the head, the claws at the mouth), which way the half-moon scales open (to the rear), how many
// teeth the rear edge of the tail plate has, and every colour (none is known: a dull horn brown, paler below,
// the claws darker to their tips, no pattern).
// The mesh: nose at +z, y up, the carapace from z = 0.315 to 0.5, seven wide plates of the fore body to -0.015,
// five rings of the hind body to -0.315, the tail plate to -0.5. Every plate is a piece of its own, a closed
// sleeve with a back, a belly and a rear lip with a thickness; its front is drawn in and lies under the lip of
// the plate before it.
// aux says what a vertex belongs to (ER_AUX): the shaders turn the parts about their joints by it

const ER_AUX = { head: 0, terg: 0.05, post: 0.10, tel: 0.15, eye: 0.20, oc: 0.25, und: 0.30, stalk: 0.40, hand: 0.46, toothF: 0.50, free: 0.56, toothR: 0.60, leg: 0.70, pad: 0.80, blade: 0.86 };
// where the plates begin and end along the body (carapace, 7 plates, 5 rings, tail plate)
const ER_ZB = [0.315, 0.285, 0.235, 0.185, 0.135, 0.085, 0.035, -0.015, -0.070, -0.128, -0.188, -0.250, -0.315];
// the trunk at the places ER_Z: half its width, how high the back stands over its edge and how deep the belly
// hangs under it, and how square its flanks are (the exponent of its cross-section: 1 is an oval)
const ER_Z = [0.315, 0.285, 0.185, 0.135, 0.035, -0.015, -0.075, -0.195, -0.315];
const ER_W = [0.100, 0.104, 0.115, 0.115, 0.098, 0.084, 0.068, 0.057, 0.050];
const ER_HU = [0.046, 0.050, 0.052, 0.050, 0.042, 0.037, 0.030, 0.023, 0.018];
const ER_HD = [0.028, 0.032, 0.034, 0.032, 0.027, 0.024, 0.022, 0.018, 0.015];
const ER_EX = [0.72, 0.72, 0.72, 0.72, 0.74, 0.78, 0.90, 0.92, 0.92];
// the joints the shaders turn the limbs about, all for the right side (x is mirrored for the left): the root of an
// arm, its elbow, the hinge of its free finger; the root of a swimming leg, the way it points and the way its
// blade is wide; the root of the first walking leg and how far apart the four are; where the hind body begins to
// bend and how long it is; the middle of an eye
const ER = {
  root: [0.020, -0.019, 0.455], elbow: [0.020, -0.019, 0.637], hinge: [0.020, -0.0282, 0.699],
  swim: [0.070, -0.020, 0.335], swimD: [0.9377, -0.1125, -0.3282], swimB: [-0.3303, 0, -0.9438], stalk: 0.112,
  leg: [0.050, -0.020, 0.430], legDz: 0.0245, hinge2: -0.015, hind: 0.300,
  eye: [0, 0, 0],
};
const erAt = (T, z) => { let k = 0; while (k < ER_Z.length - 2 && z < ER_Z[k + 1]) k++; return mix(T[k], T[k + 1], clamp((ER_Z[k] - z) / (ER_Z[k] - ER_Z[k + 1]), 0, 1)); };
// angles round a cross-section, n of them: closer together at the two edges (0 and PI), where the form turns
const erAng = (n) => Array.from({ length: n }, (_, k) => { const u = k / n * 4, q = floor(u), v = u - q; return (q + (q % 2 ? 1 - pow(1 - v, 1.6) : pow(v, 1.6))) * PI / 2; });
// one cross-section of the trunk at z, sc times its size: a closed loop, one point for every angle of F, from the
// right edge over the back to the left edge and back under the belly. The edge stands out as a thin rim. kh: the
// height of a keel along the middle of the back. lip (0 to 1): the ring is part of the rear margin of a plate L
// long, which is drawn back to a short lobe at each side and curves forward a little in the middle
const erRing = (z, sc, F, kh, dy, lip, L) => {
  const w = erAt(ER_W, z) * sc, hu = erAt(ER_HU, z) * sc, hd = erAt(ER_HD, z) * sc, ex = erAt(ER_EX, z);
  return F.map((f) => {
    const c = cos(f), s = sin(f), x = w * Math.sign(c) * pow(abs(c), ex) * (1 + 0.04 * exp(-s * s / 0.0081));
    return [x, (s >= 0 ? hu * pow(s, 0.9) + kh * exp(-x * x / 3.6e-5) : -hd * pow(-s, 0.8)) + dy, z - lip * L * (0.17 * pow(abs(c), 6) - 0.05 * s * s * (s > 0 ? 1 : 0.4))];
  });
};
// the carapace at t (0 at its rear edge, 1 at its front) and at the angle f round it: a half oval in outline, a low
// dome with steep flanks above, nearly flat below. Along its edge a raised rim with a shallow furrow inside it, and
// a low swelling on its middle (the rim is in every description of a sea scorpion; the swelling is an estimate)
const erHead = (t, f) => {
  const k = pow(max(1 - t * t * t, 0), 0.7), w = 0.100 * pow(max(1 - pow(t, 2.6), 0), 0.45), hu = 0.055 * (0.84 + 0.16 * sstep(0, 0.35, t)) * k, hd = 0.018 * k + 0.002 * (1 - t);
  const c = cos(f), s = sin(f), x = w * Math.sign(c) * pow(abs(c), 0.72);
  const top = hu * pow(max(s, 0), 0.9) + k * (0.0034 * exp(-pow((s - 0.10) / 0.07, 2)) - 0.0032 * exp(-pow((s - 0.31) / 0.09, 2))) + 0.0035 * k * exp(-x * x / 0.0012 - pow((t - 0.42) / 0.22, 2));
  return [x * (1 + 0.03 * exp(-s * s / 0.0081)), s >= 0 ? top : -hd * pow(-s, 0.8), 0.315 + 0.185 * t];
};
// rings of points, joined to a closed skin. R: the rings, each a closed loop of the same number of points. aux: a
// number, or what aux(ring, point) says. cap0, cap1: the ends are closed (cap1 'zip': the last ring is a flat
// loop, upper side and under side, and is sewn shut along its length)
function erLoft(m, R, aux, cap0, cap1) {
  const n = R[0].length, ax = (k, p) => (typeof aux === 'function' ? aux(k, p) : aux);
  const I = R.map((r, k) => r.map((p) => m.v(p[0], p[1], p[2], ax(k, p))));
  for (let k = 0; k < R.length - 1; k++) for (let s = 0; s < n; s++) { const s2 = (s + 1) % n; m.quad(I[k][s], I[k][s2], I[k + 1][s2], I[k + 1][s]); }
  const cap = (k, flip) => {
    const c = [0, 0, 0]; for (const p of R[k]) for (let q = 0; q < 3; q++) c[q] += p[q] / n;
    const ci = m.v(c[0], c[1], c[2], ax(k, c));
    for (let s = 0; s < n; s++) { const s2 = (s + 1) % n; if (flip) m.tri(I[k][s], I[k][s2], ci); else m.tri(I[k][s2], I[k][s], ci); }
  };
  if (cap0) cap(0, 0);
  if (cap1 === 'zip') { const L = I[R.length - 1]; for (let s = 0; s < n / 2 - 1; s++) m.quad(L[s], L[s + 1], L[n - 2 - s], L[n - 1 - s]); } else if (cap1) cap(R.length - 1, 1);
}
// a loop of n points round c: ax wide along a, ay along b (two unit vectors); egg: thicker on the side against a
const erOval = (c, a, b, ax, ay, n, egg = 0) => Array.from({ length: n }, (_, k) => { const f = k / n * TAU, u = ax * cos(f), v = ay * sin(f) * (1 - egg * cos(f)); return [c[0] + a[0] * u + b[0] * v, c[1] + a[1] * u + b[1] * v, c[2] + a[2] * u + b[2] * v]; });
// a limb along the line pts, rad(k) thick at its point k, both ends closed
function erTube(m, pts, rad, sides, aux) {
  const R = []; let ux = 0.31, uy = 0.9, uz = 0.3;
  for (let k = 0; k < pts.length; k++) {
    const a = pts[max(k - 1, 0)], b = pts[min(k + 1, pts.length - 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const tl = hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    let sx = uy * tz - uz * ty, sy = uz * tx - ux * tz, sz = ux * ty - uy * tx; const sl = hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
    ux = ty * sz - tz * sy; uy = tz * sx - tx * sz; uz = tx * sy - ty * sx;
    R.push(erOval(pts[k], [sx, sy, sz], [ux, uy, uz], rad(k), rad(k), sides));
  }
  erLoft(m, R, aux, true, true);
}
// a row of stations [z, ...] at z, each number between its neighbours
const erSt = (S, z) => { let k = 0; while (k < S.length - 2 && z > S[k + 1][0]) k++; const f = clamp((z - S[k][0]) / (S[k + 1][0] - S[k][0]), 0, 1); return S[k].map((v, q) => mix(v, S[k + 1][q], f)); };

function meshErettopterus(lo) {
  const m = new Mesh(), A = ER_AUX, F = erAng(lo ? 16 : 56);
  // --- the carapace: one closed shell, from its rear edge to the front
  erLoft(m, (lo ? [0, 0.3, 0.6, 0.83, 0.95, 0.998] : [0, 0.08, 0.16, 0.24, 0.32, 0.4, 0.48, 0.56, 0.63, 0.7, 0.76, 0.82, 0.87, 0.91, 0.945, 0.97, 0.985, 0.998]).map((t) => F.map((f) => erHead(t, f))), A.head, true, true);
  // --- the eyes: large ovals in the margin at the front corners, bulging (Wikipedia, "Erettopterus": "The
  // compound eyes were broadly crescentic and convex ... located in the margin of the carapace"; of
  // E. osiliensis "large oval eyes in the margin"). A smooth low dome on the steep flank of the carapace, 0.045
  // long, and round it the shell raised to a rim (the rim is an estimate, after the horseshoe crab)
  const te = 0.74, fe = 0.373, P = erHead(te, fe), p1 = erHead(te + 0.03, fe), p0 = erHead(te - 0.03, fe), q1 = erHead(te, fe + 0.08), q0 = erHead(te, fe - 0.08);
  const unit = (v) => { const l = hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const ea = unit([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]), eb = unit([q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]]);
  let en = unit([ea[1] * eb[2] - ea[2] * eb[1], ea[2] * eb[0] - ea[0] * eb[2], ea[0] * eb[1] - ea[1] * eb[0]]); if (en[0] < 0) en = [-en[0], -en[1], -en[2]];
  ER.eye = [P[0] + en[0] * 0.004, P[1] + en[1] * 0.004, P[2] + en[2] * 0.004];
  const eAt = (h) => [P[0] + en[0] * h, P[1] + en[1] * h, P[2] + en[2] * h], es = lo ? 10 : 26;
  for (const sx of [1, -1]) {
    const mir = (R) => R.map((r) => r.map((p) => [p[0] * sx, p[1], p[2]]));
    const R = [];
    for (let j = 0; j < (lo ? 4 : 10); j++) { const ps = -0.45 + 1.9 * j / (lo ? 3 : 9), cp = cos(ps); R.push(erOval(eAt(0.0105 * sin(ps) - 0.0005), ea, eb, 0.0225 * cp, 0.0125 * cp, es)); }
    erLoft(m, mir(R), A.eye, false, true);
    if (!lo) {
      erLoft(m, mir([[1.24, -0.0030], [1.17, 0.0004], [1.11, 0.0015], [1.05, 0.0013], [1.00, -0.0002], [0.97, -0.0030]].map(([q, h]) => erOval(eAt(h), ea, eb, 0.0225 * q, 0.0125 * q + 0.0012 * (q - 0.9), es))), A.head, false, false);
      // the two small simple eyes on the middle of the carapace, a little behind its middle: two raised lenses
      ball(m, [0.0065 * sx, erHead(0.45, PI / 2)[1] + 0.0004, 0.398], [0.0034, 0.0026, 0.0034], A.oc, 12, 7);
    }
  }
  // --- the twelve plates of the trunk. Each from a front that is drawn in (under the lip of the plate before it)
  // to a rear lip that stands out and has a thickness; the rear margin ends in a short lobe at each side; a keel
  // on the last two rings (the research note)
  for (let j = 0; j < 12; j++) {
    const zf = ER_ZB[j], L = zf - ER_ZB[j + 1], kh = j >= 10 ? 0.0045 : 0;
    const T = lo ? [[-0.2, 0.9, -0.003, 0], [0, 0.965, 0, 0], [1, 1.03, 0.001, 1], [0.92, 0.94, -0.002, 1]]
      : [[-0.25, 0.90, -0.003, 0], [-0.02, 0.958, -0.0010, 0], [0.2, 0.988, 0, 0], [0.5, 1, 0, 0.1], [0.8, 1.014, 0.0005, 0.6], [0.94, 1.028, 0.0010, 1], [1, 1.032, 0.0010, 1], [1.005, 0.985, -0.0008, 1], [0.9, 0.935, -0.0022, 1]];
    erLoft(m, T.map(([t, sc, dy, lip]) => erRing(zf - t * L, sc, F, kh * sc, dy, lip, L)), j < 7 ? A.terg : A.post, true, true);
  }
  // --- the tail plate: it comes out from under the lip of the last ring as wide as the ring and thick, and thins
  // to a flat plate that is widest a third before its end; the end in two lobes with a notch between them and
  // small teeth along it (of E. osiliensis: "serrated"; how many is an estimate); a keel along its middle, thick
  // at the root and thinning to the end and to the margin
  {
    const nu = lo ? 12 : 72, LT = 0.179, tri2 = (x) => abs(x - floor(x) - 0.5) * 2;
    const pt = (u, v, up) => {
      const au = abs(u), hw = mix(0.044, 0.0525, sstep(0.08, 0.62, v)) - 0.003 * sstep(0, 0.08, v) * (1 - sstep(0.08, 0.2, v)) - 0.004 * sstep(0.62, 1, v), e = 1 - 0.11 * exp(-u * u / 0.04) - 0.13 * au * au * au;
      const th = (0.0042 * (1 - 0.78 * v) + 0.0095 * pow(1 - sstep(0, 0.24, v), 2)) * pow(max(1 - pow(au, 2.4), 0), 0.6) + 0.0007;
      const tooth = lo ? 0 : 0.008 * tri2(au * 8.5) * sstep(0.9, 1, v) * sstep(0.1, 0.2, au) * (1 - sstep(0.9, 1, au));
      return [u * hw, up ? th + 0.0065 * (1 - 0.85 * v) * exp(-u * u / 0.0049) : -0.85 * th, -0.305 - (LT + 0.010) * v * e - tooth];
    };
    erLoft(m, (lo ? [0, 0.3, 0.62, 0.85, 1] : [0, 0.04, 0.09, 0.15, 0.24, 0.36, 0.48, 0.6, 0.7, 0.78, 0.85, 0.9, 0.94, 0.97, 0.99, 1]).map((v) => {
      const r = []; for (let k = 0; k <= nu; k++) r.push(pt(-1 + 2 * k / nu, v, 1)); for (let k = nu; k >= 0; k--) r.push(pt(-1 + 2 * k / nu, v, 0)); return r;
    }), A.tel, true, 'zip');
  }
  const X = [1, 0, 0], Y = [0, 1, 0];
  for (const sx of [1, -1]) {
    const mir = (R) => R.map((r) => r.map((p) => [p[0] * sx, p[1], p[2]]));
    // --- an arm (chelicera), stretched out forward as it is in a lunge; the shader folds it. A short thick first
    // piece in a socket under the head, a long stalk that is thinnest in its middle and ends in a swollen elbow,
    // a hand that widens from a narrow wrist, and two long fingers with small teeth of uneven length and a bent
    // tooth at each tip ("very long with small curved teeth without serrations"). The upper finger is the
    // hand's own, the lower one turns in its hinge
    const ax = ER.root[0], ay = ER.root[1], ns = lo ? 6 : 14;
    erLoft(m, mir([[0.453, 0.0040], [0.457, 0.0095], [0.466, 0.0118], [0.474, 0.0104], [0.4785, 0.0064], [0.484, 0.0100], [0.50, 0.0104], [0.54, 0.0086], [0.585, 0.0080], [0.612, 0.0092], [0.626, 0.0125], [0.634, 0.0118], [0.6385, 0.0080], [0.641, 0.0035]]
      .map(([z, r]) => erOval([ax, ay, z], X, Y, r * 0.92, r, ns))), A.stalk, true, true);
    if (!lo) ball(m, [ax * sx, ay + 0.003, 0.451], [0.0125, 0.0095, 0.0145], A.und, 12, 6);
    const HAND = [[0.635, 0, 0.0030, 0.0032, 0], [0.639, 0, 0.0062, 0.0068, 0], [0.646, 0, 0.0086, 0.0104, 0], [0.660, -0.0005, 0.0092, 0.0132, 0], [0.680, -0.001, 0.0090, 0.0145, 0], [0.697, -0.0008, 0.0082, 0.0138, 0],
      [0.704, 0.0048, 0.0068, 0.0080, 0], [0.720, 0.0054, 0.0058, 0.0064, 0], [0.745, 0.0054, 0.0048, 0.0052, 0], [0.765, 0.0048, 0.0038, 0.0040, 0], [0.778, 0.0030, 0.0029, 0.0030, 0.0005], [0.785, -0.0005, 0.0020, 0.0020, 0.0012], [0.788, -0.0045, 0.0011, 0.0011, 0.0017]];
    const FREE = [[0.692, -0.0092, 0.0026, 0.0028, 0], [0.696, -0.0094, 0.0052, 0.0052, 0], [0.703, -0.0096, 0.0062, 0.0056, 0], [0.720, -0.0090, 0.0054, 0.0048, 0], [0.745, -0.0080, 0.0044, 0.0038, 0], [0.765, -0.0066, 0.0035, 0.0030, 0], [0.777, -0.0046, 0.0026, 0.0023, -0.0005], [0.784, -0.0014, 0.0017, 0.0017, -0.0012], [0.786, 0.0022, 0.0010, 0.0010, -0.0017]];
    erLoft(m, mir(HAND.map(([z, cy, rx, ry, dx]) => erOval([ax + dx, ay + cy, z], X, Y, rx, ry, ns))), A.hand, true, true);
    erLoft(m, mir(FREE.map(([z, cy, rx, ry, dx]) => erOval([ax + dx, ay + cy, z], X, Y, rx, ry, ns))), A.free, true, true);
    if (!lo) {
      const tooth = (z, yb, h, aux) => {
        const b = [[ax + 0.0013, yb, z], [ax, yb, z + 0.0022], [ax - 0.0013, yb, z], [ax, yb, z - 0.0022]].map((p) => m.v(p[0] * sx, p[1], p[2], aux)), t = m.v(ax * sx, yb + h, z - 0.0006, aux);
        for (let k = 0; k < 4; k++) m.tri(b[k], b[(k + 1) % 4], t);
      };
      [[0.712, 0.0020], [0.722, 0.0034], [0.731, 0.0020], [0.741, 0.0048], [0.750, 0.0024], [0.759, 0.0038], [0.768, 0.0020]].forEach(([z, h]) => { const s = erSt(HAND, z); tooth(z, ay + s[1] - s[3] + 0.0008, -h, A.toothF); });
      [[0.717, 0.0018], [0.727, 0.0030], [0.736, 0.0044], [0.746, 0.0020], [0.755, 0.0032], [0.764, 0.0018]].forEach(([z, h]) => { const s = erSt(FREE, z); tooth(z, ay + s[1] + s[3] - 0.0008, h, A.toothR); });
    }
    // --- four walking legs, thin and without spines, the last the longest (0.07 to 0.15). Each of five pieces
    // that are thickest in their middle and narrow at the joints, thinner to the tip; the first points forward
    // and out, the last trails back under the edge of the body, no two alike. Their first pieces (coxae) are
    // lobes that lie against each other on the underside and run in to the mouth
    for (let j = 0; j < 4; j++) {
      const L = [0.07, 0.10, 0.125, 0.15][j], r0 = [ER.leg[0], ER.leg[1], ER.leg[2] - ER.legDz * j], nk = lo ? 8 : 26;
      const be = [1.0, 0.42, -0.08, -0.5][j], cb = cos(be), sb = sin(be), dq = [0.78, 1, 1.12, 0.94][j];
      let S = [[0, 0, 0], [0.26, -0.16, -0.02], [0.52, -0.34, -0.10], [0.70, -0.50, -0.26], [0.80, -0.62, -0.48], [0.84, -0.70, -0.70]].map((p) => [p[0] * cb - p[2] * sb, p[1] * dq, p[0] * sb + p[2] * cb]);
      let len = 0; for (let k = 1; k < S.length; k++) len += hypot(S[k][0] - S[k - 1][0], S[k][1] - S[k - 1][1], S[k][2] - S[k - 1][2]);
      S = S.map((p) => [(r0[0] - 0.006 + p[0] * L / len) * sx, r0[1] + p[1] * L / len, r0[2] + p[2] * L / len]);
      const J = [0, 0.16, 0.36, 0.58, 0.79, 1];
      erTube(m, curve(S, nk), (k) => { const u = k / nk; let q = 0; while (q < 4 && u > J[q + 1]) q++; const f = (u - J[q]) / (J[q + 1] - J[q]); return mix(0.0052, 0.0019, u) * (0.66 + 0.34 * pow(sin(PI * clamp(f, 0, 1)), 0.6)) * (u > 0.94 ? 1 - 0.75 * (u - 0.94) / 0.06 : 1); }, lo ? 5 : 8, A.leg + 0.02 * j);
      if (!lo) erTube(m, [[(r0[0] + 0.008) * sx, r0[1] + 0.003, r0[2] - 0.001], [(r0[0] - 0.003) * sx, r0[1], r0[2] + 0.001], [0.032 * sx, r0[1] - 0.003, r0[2] + 0.006], [0.016 * sx, r0[1] - 0.004, r0[2] + 0.011], [0.006 * sx, r0[1] - 0.002, r0[2] + 0.014]], (k) => [0.0040, 0.0092, 0.0102, 0.0086, 0.0036][k], 10, A.und);
    }
    // --- a swimming leg: short, of three flat pieces with narrow joints between them, and an oval blade with a
    // thicker front edge and a thin rear one, itself of two pieces with a seam across it (0.20 long, the blade
    // 0.09 by 0.035). Drawn with the blade lying flat; the shader rows with it and turns the blade in its joint
    const D = ER.swimD, B = ER.swimB, U = [D[1] * B[2] - D[2] * B[1], D[2] * B[0] - D[0] * B[2], D[0] * B[1] - D[1] * B[0]];
    const SW = [[-0.004, 0.0050, 0.0045], [0.004, 0.0122, 0.0086], [0.016, 0.0136, 0.0082], [0.028, 0.0128, 0.0076], [0.034, 0.0110, 0.0068], [0.040, 0.0124, 0.0072], [0.055, 0.0136, 0.0068], [0.070, 0.0130, 0.0064], [0.076, 0.0108, 0.0059], [0.082, 0.0118, 0.0062], [0.094, 0.0124, 0.0058], [0.104, 0.0108, 0.0055], [0.110, 0.0072, 0.0054], [0.114, 0.0072, 0.0052],
      [0.120, 0.0100, 0.0042], [0.128, 0.0136, 0.0038], [0.140, 0.0160, 0.0035], [0.151, 0.0172, 0.0033], [0.157, 0.0164, 0.0029], [0.163, 0.0174, 0.0032], [0.175, 0.0166, 0.0029], [0.186, 0.0142, 0.0026], [0.194, 0.0104, 0.0022], [0.1995, 0.0062, 0.0017], [0.2025, 0.0022, 0.0009]];
    erLoft(m, mir((lo ? SW.filter((_, k) => k % 3 === 0 || k === SW.length - 1) : SW).map(([s, wb, wn]) => erOval([ER.swim[0] + D[0] * s, ER.swim[1] + D[1] * s, ER.swim[2] + D[2] * s], B, U, wb, wn, lo ? 6 : 20, s > ER.stalk + 0.004 ? -0.4 : 0))), (k, p) => ((abs(p[0]) - ER.swim[0]) * D[0] + (p[1] - ER.swim[1]) * D[1] + (p[2] - ER.swim[2]) * D[2] > ER.stalk + 0.001 ? A.blade : A.pad), true, true);
    if (!lo) erTube(m, [[(ER.swim[0] + 0.008) * sx, ER.swim[1] + 0.004, ER.swim[2] - 0.002], [(ER.swim[0] - 0.004) * sx, ER.swim[1] + 0.001, ER.swim[2] + 0.002], [0.040 * sx, ER.swim[1] - 0.002, ER.swim[2] + 0.010], [0.018 * sx, ER.swim[1] - 0.004, ER.swim[2] + 0.017], [0.007 * sx, ER.swim[1] - 0.002, ER.swim[2] + 0.020]], (k) => [0.0055, 0.0130, 0.0150, 0.0122, 0.0045][k], 12, A.und);
  }
  // --- the plate behind the mouth (metastoma): "broad, heart-shaped, narrow towards the back and truncated at
  // the end" (of E. osiliensis), between the roots of the swimming legs
  if (!lo) erLoft(m, [[-0.04, 0.0030], [0, 0.0090], [0.12, 0.0155], [0.3, 0.0175], [0.6, 0.0130], [0.85, 0.0090], [1, 0.0070], [1.03, 0.0030]].map(([t, w]) => erOval([0, -0.0345, 0.364 - 0.05 * t], X, Y, w, 0.0038 * min(w / 0.009, 1), 14)), A.und, true, true);
  return m;
}

// ---------------------------------------------------------------- shaders
const erF = (v) => (Number.isInteger(v) ? v + '.' : String(+v.toFixed(5)));
const erV3 = (v) => `vec3f(${v.map(erF).join(',')})`;
// how often an animal beats its paddles and how often it lunges, by its rank among the five (0 to 4): whole
// numbers of 4096ths a second, so that the shader counts them exactly for hours (seaTurns), and no two the same
// (rule 5 of docs/briefs/motion-plan.md). A stroke takes 1.55 to 1.96 s, a lunge comes every 47 to 74 s
const erBeat = (r) => (2090 + 137 * r) / 4096, erSlot = (r) => (55 + 8 * r) / 4096;
// a lunge lasts ER_TL seconds, at its fastest the animal is 1 + ER_LAM times as fast as it cruises, and within a
// stroke its speed goes up and down by ER_SIG
const ER_TL = 6.5, ER_LAM = 1.3, ER_SIG = 0.10;
meshErettopterus(1);   // (sets ER.eye for the shader below)
const S_ERET = /*wgsl*/`
const ER_ZB = array<f32, 13>(${ER_ZB.map(erF).join(',')});
fn erRx(v: vec3f, a: f32) -> vec3f { let c = cos(a); let s = sin(a); return vec3f(v.x, v.y * c - v.z * s, v.y * s + v.z * c); }
fn erRy(v: vec3f, a: f32) -> vec3f { let c = cos(a); let s = sin(a); return vec3f(v.x * c - v.z * s, v.y, v.x * s + v.z * c); }
fn erRz(v: vec3f, a: f32) -> vec3f { let c = cos(a); let s = sin(a); return vec3f(v.x * c - v.y * s, v.x * s + v.y * c, v.z); }
fn erRk(v: vec3f, k: vec3f, a: f32) -> vec3f { let c = cos(a); return v * c + cross(k, v) * sin(a) + k * (dot(k, v) * (1. - c)); }
// What one hunter is doing at the time t: erMove here, and again in JavaScript below (change one, change the
// other). All numbers are estimates: how these animals moved is in no fossil. It swims its path alone, rowing
// with its two paddles in even strokes: the stroke is counted by the way it has swum, so a stroke takes it the
// same way at every speed, and within a stroke it is a little faster as the blades push. Now and then a lunge
// (each animal by its own clock, and no two lunges of one animal the same time apart): for half a second it is
// more than twice as fast, the arms shoot forward, the claws close, then it glides with the paddles held still
// and the tail plate raised as a brake, slower than it cruises, while the arms fold back to the mouth; it gains
// no way by it in the end, so it never leaves its place on the path for good.
// p its middle, T the way it heads, kl how sharply its path turns there (by its length), vr its speed against
// its pace, bp the angle of the stroke (0 with the paddles forward), amp how wide the stroke is, mo how far the
// arms are stretched out, fin.x how far the tail plate is raised (radians), fin.y how far the claws are open,
// rb its bank, bd the metres it has swum; tl.x how far the hind body is bent to the side, tl.y how far the tail
// plate is rolled (radians both)
struct ErMove { p: vec3f, T: vec3f, kl: f32, vr: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32, tl: vec2f }
fn erMove(a: vec4f, b: vec4f, t: f32) -> ErMove {
  var m: ErMove;
  let s = b.x; let v0 = abs(b.y); let dr = sign(b.y); let sz = b.z;
  let kb = (2090. + 137. * b.w) / 4096.; let kl = (55. + 8. * b.w) / 4096.; let st = v0 / kb;
  // the lunge: where in its slot of time the animal is, and how many seconds into the lunge of that slot
  let xf = seaTurns(t, kl, 32768.); let k = round(t * kl - xf);
  let u = (xf - .12 - .6 * seaScat(k, s)) / kl; let xl = sat(u / ${erF(ER_TL)}); let e = 1. - xl; let e5 = e * e * e * e * e;
  let D = ${erF(ER_LAM / 0.072 * ER_TL)} * v0 * xl * xl * e5 * e;
  let burst = seaQ(u / .15) * (1. - seaQ((u - .5) / .4)); let glide = seaQ((u - .9) / .6) * (1. - seaQ((u - 3.8) / 1.4));
  m.amp = 1. + .25 * burst - .9 * glide;
  m.bp = TAU * fract(seaTurns(t, kb, 1024.) + seaH(s, 3.7) + D / st);
  let S = (0. - st) * ${erF(ER_SIG / TAU)} * sin(m.bp + .5) * sat(m.amp);
  let pt = seaPathG(i32(a.x), a.y, a.z, v0, dr, a.w, D + S, t);
  let dl = length(pt.d); let hy2 = pt.d.x * pt.d.x + pt.d.z * pt.d.z;
  let kap = dr * (pt.c.x * pt.d.z - pt.c.z * pt.d.x) / (hy2 * dl);
  m.p = pt.p; m.T = pt.d * (dr / dl);
  m.kl = kap * sz; m.rb = clamp(2.2 * kap, -.4, .4);
  m.vr = (1. + ${erF(ER_LAM / 0.072)} * 2. * xl * e5 * (1. - 4. * xl)) * (1. - ${erF(ER_SIG)} * cos(m.bp + .5) * sat(m.amp));
  m.mo = seaQ((u - .05) / .37) * (1. - seaQ((u - 1.1) / 1.3));
  let w1 = TAU * (seaTurns(t, 173. / 4096., 4096.) + seaH(s, 30.1)); let w2 = TAU * (seaTurns(t, 131. / 4096., 4096.) + seaH(s, 20.3));
  m.fin = vec2f(.30 * seaQ((u - .8) / .7) * (1. - seaQ((u - 3.2) / 1.6)) + .05 * sin(w1), seaQ((u - .02) / .3) * (1. - seaQ((u - .5) / .12)));
  m.tl = vec2f(clamp(.6 * kap * sz, -.22, .22) + .03 * sin(w2), clamp(-1.6 * kap, -.45, .45) + .06 * sin(w2 + 1.3));
  m.bd = v0 * t + D + S;
  return m;
}
@vertex fn vsEret(i: VI) -> VO {
  var o: VO;
  let t = g.cam.w; let m = erMove(i.a, i.b, t); let s = i.b.x; let sz = i.b.z; let aux = i.n.w;
  // the limbs are worked out for the right side: the left is its mirror
  let sx = select(-1., 1., i.p.x >= 0.);
  var l = i.p * vec3f(sx, 1., 1.); var n = i.n.xyz * vec3f(sx, 1., 1.);
  if (aux > .38 && aux < .63) {
    // an arm. At rest it is folded to a Z under the head: the stalk back and a little down from its root, the
    // hand forward again from the elbow, the claws at the mouth. In a lunge the stalk swings down and forward
    // about its root and the elbow opens, until the arm is nearly straight; the lower finger opens in its hinge on
    // the way out and snaps shut at the end of it. (The two arms of an animal rest a little differently)
    let PH = ${erV3(ER.hinge)}; let PE = ${erV3(ER.elbow)}; let PR = ${erV3(ER.root)};
    let op = .55 * m.fin.y;
    if (aux > .54) { l = PH + erRx(l - PH, op); n = erRx(n, op); }
    let own = sx * .05 * (seaH(s, 11.3) - .5);
    let el = mix(-3. + own, -.28, m.mo); let al = mix(2.845 - own, .22, m.mo);
    if (aux > .43) { l = PE + erRx(l - PE, el); n = erRx(n, el); }
    l = PR + erRx(l - PR, al); n = erRx(n, al);
  } else if (aux > .68 && aux < .78) {
    // a walking leg trails; it sways a little about its root on a slow clock of its own, and lies back when the
    // animal is fast
    let j = round((aux - .70) / .02);
    let R = ${erV3(ER.leg)} - vec3f(0., 0., ${erF(ER.legDz)} * j);
    let wl = TAU * (seaTurns(t, (211. + 23. * j + 9. * sx) / 4096., 4096.) + seaH(s, 5.1 + j));
    let a1 = .09 * sin(wl) - .22 * sat(m.vr - 1.1); let a2 = .06 * sin(wl * 2. + 1.3 + j);
    l = R + erRz(erRy(l - R, a1), a2); n = erRz(erRy(n, a1), a2);
  } else if (aux > .78) {
    // a swimming leg rows: it sweeps back with the blade turned broadside to the water and down a little, and
    // comes forward again with the blade lying flat. The way back takes four tenths of a stroke. In a glide it
    // is held out to the side, the blade flat
    let R = ${erV3(ER.swim)}; let D0 = ${erV3(ER.swimD)};
    let ph = m.bp + .3 * (1. - cos(m.bp)); let pw = sat(m.amp);
    let q = l - R;
    let tw = 1.45 * ss(-.25, .35, sin(ph)) * sat(m.amp * 1.6) * ss(${erF(ER.stalk - 0.003)}, ${erF(ER.stalk + 0.003)}, dot(q, D0));
    let dip = (0. - .05) - .16 * sin(ph) * pw; let swp = mix(-.10, .07 + .61 * cos(ph), pw);
    l = R + erRy(erRz(erRk(q, D0, tw), dip), swp); n = erRy(erRz(erRk(n, D0, tw), dip), swp);
  }
  l.x *= sx; n.x *= sx;
  // the hind body: it bends as an arc, up when the tail plate brakes and to the side into a bend of the path, and
  // keeps its length; the tail plate at its end is raised further and rolled, as a rudder
  let zh = ${erF(ER.hinge2)};
  if (l.z < zh && aux < .18) {
    let sa = zh - l.z; let sc = min(sa, ${erF(ER.hind)}); let fr = sc / ${erF(ER.hind)};
    var q = vec3f(l.x, l.y, sc - sa);
    if (aux > .125) { q = erRx(erRz(q, m.tl.y), .6 * m.fin.x); n = erRx(erRz(n, m.tl.y), .6 * m.fin.x); }
    let ap = .5 * m.fin.x * fr; let ay = m.tl.x * fr;
    let C = vec3f(sc * ay * .5 * (1. - ay * ay / 12.), sc * ap * .5 * (1. - ap * ap / 12.), zh - sc * (1. - ap * ap / 6. - ay * ay / 6.));
    l = C + erRy(erRx(q, ap), ay); n = erRy(erRx(n, ap), ay);
  }
  let S0 = normalize(cross(vec3f(0., 1., 0.), m.T)); let U0 = cross(m.T, S0);
  let cr = cos(m.rb); let sr = sin(m.rb); let S = S0 * cr - U0 * sr; let Up = U0 * cr + S0 * sr;
  let w = dodge(m.p, .45 * sz + 2. * g.fwd.w, 0., 0.) + (S * l.x + Up * l.y + m.T * l.z) * sz;
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = S * n.x + Up * n.y + m.T * n.z; o.op = i.p; o.sd = s; o.lt = aux;
  return o;
}
@fragment fn fsEret(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let ns = normalize(i.n) * select(-1., 1., ff);
  let sd = i.sd; let lt = i.lt; let p = i.op; let ax = abs(p.x);
  let h1 = hs(sd * 7.); let h2 = hs(sd * 23.);
  let tg = textureSample(tD, sR, vec2f(p.z * 31. + p.x * 17., p.y * 29. + p.x * 23.) + sd);
  let fw = fwidth(p.z) + fwidth(p.x) + fwidth(p.y);
  let fine = ss(.004, .0012, fw);
  // what the place belongs to (ER_AUX)
  let head = step(lt, .025);
  let plate = step(.025, lt) * step(lt, .125);
  let tel = step(.125, lt) * step(lt, .175);
  let eye = step(.175, lt) * step(lt, .225);
  let oc = step(.225, lt) * step(lt, .275);
  let und = step(.275, lt) * step(lt, .35);
  let arm = step(.38, lt) * step(lt, .63);
  let tooth = step(.48, lt) * step(lt, .53) + step(.58, lt) * step(lt, .63);
  let leg = step(.68, lt) * step(lt, .78);
  let pad = step(.78, lt);
  let blade = step(.83, lt);
  let shell = head + plate + tel;
  // where on its plate: ta from 0 at the front of a plate to 1 at its rear lip, sg which plate
  var ta = 0.; var sg = 0.;
  for (var k = 0; k < 12; k++) { let a = ER_ZB[k]; let b = ER_ZB[k + 1]; if (p.z <= a && p.z > b) { ta = (a - p.z) / (a - b); sg = f32(k); } }
  let up = ss(-.012, .010, p.y);
  let dv = clamp(p.y / .025, -1., 1.);
  let fnz = fbm(p * 60. + vec3f(sd * 13.), 2);
  let cl1 = fbm(p * 9. + vec3f(sd * 17.), 3);
  // relief. Half-moon scales ("semilunar scales"): small raised crescents that open to the rear, in rows that are
  // set against each other, on the carapace, on the front two thirds of every plate and on the front of the tail
  // plate; no two the same size, some missing, fewer and lower toward the edges (the rows, their size and where
  // they thin out are estimates). Between them the fine pits of a shell. All of it fades where it would be
  // finer than a pixel
  let tv = (-.315 - p.z) / .18;
  let rr0 = mix(mix(ta * 12., (.5 - p.z) * 135., head), tv * 24., tel);
  let rw = floor(rr0); let cu = (p.x - sign(p.x) * p.y) * 150. + .5 * rw; let sck = hs(rw * 7.3 + floor(cu) * 3.1 + sg * 11. + sd); let sc2 = hs(rw * 3.9 + floor(cu) * 5.7 + sd * 3.);
  // (a scale is an arc of a third of a circle, its middle toward the front; it sits where it likes in its cell.
  // Across the body the cells are counted along the arch of the back, so they keep their shape on its flanks)
  let cv = vec2f(fract(cu) - .5 + .44 * (sc2 - .5), (fract(rr0) - .5) * 1.15 - .05 + .26 * (fract(sc2 * 7.) - .5));
  let cd = length(cv);
  let dens = mix(mix(ss(.78, .50, ta) * ss(0., .07, ta), ss(.008, .03, p.y), head), ss(.55, .25, tv) * ss(0., .06, tv), tel) * (1. - .6 * ss(.4, 1., ax / .1));
  let moon = ss(.075, .015, abs(cd - .15 - .09 * sck)) * ss(.45, .80, (0. - cv.y) / max(cd, .001)) * step(.28, sck) * dens * shell * up * ss(.5, .2, fwidth(cu) + fwidth(rr0));
  let pit = ss(.22, .08, wor(p * 1100. + vec3f(sd * 5.))) * ss(.00034, .00012, fw) * (1. - eye - oc);
  let fac = (wor(p * 2600.) - .5) * ss(.00016, .00006, fw) * eye;
  let rh = .0009 * moon * (.6 + .6 * sck) - .0002 * pit + .0009 * (tg.a - .5) * fine * shell + .0005 * (fnz - .5) * fine * (arm + leg + pad + und) + .00025 * fac;
  let n = skinRelief(ns, i.wp, rh);
  // tone. No colour is known and none is shown as known: a dull horn brown, paler below, every animal a shade of
  // its own; uneven at three sizes as every shell is that has lived in the sea (skinTone), and each plate a
  // shade of its own. No pattern
  var alb = mix(vec3f(.36, .31, .205), mix(vec3f(.165, .135, .078), vec3f(.205, .162, .092), h2), up);
  alb *= 1. + .16 * (hs(sg * 3.7 + sd * 9.) - .5) * plate;
  // (a plate is darkest at its front, where it is thick and carries its scales, and paler to its rear lip; the
  // back is darkest along its middle and paler to the thin edges: shade, not a pattern. Clouds of a hand's width)
  alb *= mix(1., mix(.76, 1.16, ss(.08, .92, ta)), plate * up) * (1. - .24 * ss(.075, .01, ax) * up * shell) * (.64 + .72 * cl1);
  alb = skinTone(alb, p * 3., dv * .5, .5, sd);
  alb *= (.93 + .14 * tg.g) * (.90 + .20 * h1);
  // a scale is worn paler on its ridge and darker in the hollow behind it; the pits a shade darker
  alb *= 1. + .10 * moon - .12 * ss(.24, .04, cd) * dens * shell * up * step(.18, sck) - .10 * pit;
  // where the plates lap: just behind the lip of the plate before lies the soft skin of the joint, a duller tone
  // and in shade; the lip itself is worn pale, and so the edge of the body; the belly darker toward its middle,
  // where the light does not reach
  let lap = ss(.15, 0., ta) * plate;
  alb = mix(alb, vec3f(.17, .135, .085), .5 * lap) * (1. - .70 * lap);
  alb *= 1. + .30 * ss(.88, .99, ta) * plate;
  alb *= 1. + .24 * ss(.007, 0., abs(p.y)) * (head + plate);
  alb *= 1. - .22 * (1. - up) * ss(.09, .02, ax) * shell;
  // the underside of the head: the first pieces of the legs and the plate behind the mouth, in the tone of the
  // legs, dark where they lie against each other
  alb = mix(alb, vec3f(.285, .238, .148) * (.70 + .6 * cl1) * (.9 + .2 * h1) * (.62 + .38 * ss(-.034, -.022, p.y) + .2 * ss(-.03, -.04, p.y)), und);
  // the arms: the stalk in the tone of the back, the hand darker toward the tips of its fingers, the teeth darkest
  let q3 = vec3f(ax, p.y, p.z);
  alb = mix(alb, mix(vec3f(.30, .245, .15), vec3f(.105, .072, .045), ss(.655, .79, p.z)) * (.80 + .4 * cl1) * (.9 + .2 * h1), arm);
  alb = mix(alb, vec3f(.07, .048, .032), tooth);
  // the legs a little paler than the back, darker where they come out from under the body
  alb = mix(alb, vec3f(.245, .200, .120) * (.78 + .44 * cl1) * (1. - .28 * ss(.075, .052, ax)), leg);
  // the swimming legs in the tone of the back; the blade thinner and paler toward its edge
  let rim = ss(.009, .0172, abs(dot(q3 - ${erV3(ER.swim)}, ${erV3(ER.swimB)}))) * blade;
  alb = mix(alb, vec3f(.225, .182, .108) * (.80 + .4 * cl1) * (.9 + .2 * h1) * (1. + .30 * rim), pad);
  // the eyes: dark, with the fine grain of their facets, in a shaded groove of the carapace. The two simple
  // eyes: two dark dots
  let de = length(q3 - ${erV3(ER.eye)});
  alb *= 1. - .30 * ss(.026, .021, de) * head;
  // (every part is uneven at the size of a finger's width too: the stains and the growth on a shell that has
  // been in the sea)
  alb *= .76 + .48 * fbm(p * 44. + vec3f(sd * 7.), 3);
  alb = mix(alb, vec3f(.120, .104, .080) * (.80 + .4 * wor(p * 2600.) * ss(.00016, .00006, fw)), eye);
  alb = mix(alb, vec3f(.050, .044, .036), oc);
  let thin = .5 * rim + .25 * leg + .12 * tel * ss(.03, .05, ax);
  let c = skinLive(alb, n, ns, i.wp, thin, fnz, .30 * eye + .5 * oc);
  return fin(fog(c, i.wp, zone(i.wp)));
}
`;

// ---------------------------------------------------------------- what it does, in JavaScript
// erMove of the shader once more. Change one, change the other. The animal at i of the list a, at the scene time
// GK[60], into GK (see GK in swimmers.js): GK[0..2] its middle, GK[3..5] the way it heads, GK[10] how far its
// arms are stretched out, GK[11] how far the tail plate is raised, GK[12] how far the claws are open, GK[40] and
// GK[41] the bend of the hind body to the side and the roll of the tail plate, GK[42] the seconds since its lunge
// began. Its clocks from GK[16] on
const erMove = (a, i) => {
  const t = GK[60], s = a[i + 4], pn = a[i + 1], v0 = abs(a[i + 5]), dr = a[i + 5] < 0 ? -1 : 1, sz = a[i + 6], kb = erBeat(a[i + 7]), kl = erSlot(a[i + 7]), st = v0 / kb;
  const xs = t * kl, k = floor(xs), u = (xs - k - 0.12 - 0.6 * seaScat(k, s)) / kl, xl = clamp(u / ER_TL, 0, 1), e = 1 - xl, e5 = e * e * e * e * e;
  const D = ER_LAM / 0.072 * ER_TL * v0 * xl * xl * e5 * e;
  const burst = seaQ(u / 0.15) * (1 - seaQ((u - 0.5) / 0.4)), glide = seaQ((u - 0.9) / 0.6) * (1 - seaQ((u - 3.8) / 1.4)), amp = 1 + 0.25 * burst - 0.9 * glide, pw = clamp(amp, 0, 1);
  const beat = t * kb + seaH(s, 3.7) + D / st, bp = TAU * seaFr(beat), S = -st * ER_SIG / TAU * sin(bp + 0.5) * pw;
  const pts = seaAtG(a, i, D + S);
  const dl = sqrt(SK[3] * SK[3] + SK[4] * SK[4] + SK[5] * SK[5]), hy2 = SK[3] * SK[3] + SK[5] * SK[5], kap = dr * (SK[6] * SK[5] - SK[8] * SK[3]) / (hy2 * dl);
  const c1 = t * 173 / 4096 + seaH(s, 30.1), c2 = t * 131 / 4096 + seaH(s, 20.3);
  GK[0] = SK[0]; GK[1] = SK[1]; GK[2] = SK[2]; GK[3] = SK[3] * dr / dl; GK[4] = SK[4] * dr / dl; GK[5] = SK[5] * dr / dl;
  GK[6] = kap * sz; GK[7] = (1 + ER_LAM / 0.072 * 2 * xl * e5 * (1 - 4 * xl)) * (1 - ER_SIG * cos(bp + 0.5) * pw); GK[8] = bp; GK[9] = amp;
  GK[10] = seaQ((u - 0.05) / 0.37) * (1 - seaQ((u - 1.1) / 1.3));
  GK[11] = 0.30 * seaQ((u - 0.8) / 0.7) * (1 - seaQ((u - 3.2) / 1.6)) + 0.05 * sin(TAU * c1); GK[12] = seaQ((u - 0.02) / 0.3) * (1 - seaQ((u - 0.5) / 0.12));
  GK[13] = clamp(2.2 * kap, -0.4, 0.4); GK[14] = v0 * t + D + S;
  GK[16] = beat; GK[17] = pts; GK[18] = pts / pn; GK[19] = t; GK[20] = xs; GK[21] = c1; GK[22] = c2;
  GK[40] = clamp(0.6 * kap * sz, -0.22, 0.22) + 0.03 * sin(TAU * c2); GK[41] = clamp(-1.6 * kap, -0.45, 0.45) + 0.06 * sin(TAU * c2 + 1.3); GK[42] = u;
};
// the scene time at which the next lunge of the animal at i begins after the time T, and a time from T on at
// which it does nothing but cruise for the next twelve seconds (for tools/turntable.mjs: qaStrike, qaCruise)
const erNextLunge = (a, i, T) => { const kl = erSlot(a[i + 7]), s = a[i + 4]; for (let k = floor(T * kl); ; k++) { const ts = (k + 0.12 + 0.6 * seaScat(k, s)) / kl; if (ts > T) return ts; } };
const erNextCruise = (a, i, T) => { const kl = erSlot(a[i + 7]), s = a[i + 4]; for (let k = max(floor(T * kl) - 1, 0); ; k++) { const ts = (k + 0.12 + 0.6 * seaScat(k, s)) / kl; if (ts + ER_TL + 0.5 < T) continue; if (T + 12 < ts) return T; T = ts + ER_TL + 0.5; } };
// For the checks. tools/motion.mjs (see there for what each part means): the twin above, what the path and the
// stroke are, what the pose is worth, and what the plan asks its paths to keep
const erQa = {
  fn: 'erMove', js: seaQaJs(erMove),
  clocks: ['a stroke of the paddles ends', 'the next point of the path', 'a round of the path ends', 'a second of the scene time ends', 'the slot of time of a lunge ends', 'a turn of the trim of its tail plate ends', 'a turn of the sway of its hind body ends'],
  plain: () => GK[42] < -0.5 || GK[42] > ER_TL + 0.5,
  len: (a, i) => a[i + 1] * a[i + 2], cruise: (a, i) => abs(a[i + 5]), stride: (a, i) => abs(a[i + 5]) / erBeat(a[i + 7]),
  // what beats is the pair of paddles: the tip of one swings 0.12 body lengths and its blade turns by 83 degrees.
  // The arms are taken as a jaw of 0.31 that turns by 157 degrees, the tail plate as a fin of 0.185
  tail: 0.12, tailDeg: 83, jaw: 0.31, jawDeg: 157, fin: 0.185,
  keep: { length: [60, 160], depth: [1.5, 26], far: 60, beat: 0.15 },
};

// ---------------------------------------------------------------- zoo
// One hunter: a line from the end of its tail plate to the front of its carapace, as vsEret draws it (its middle,
// the way it heads, and how it gives way to the viewer). The zoo's list is the kind's own; the engine asks it too
// for the choice between the near and the far mesh. Runs every frame, allocates nothing
const zooErettopterus = (a, i) => {
  GK[60] = F[TIME]; erMove(a, i);
  const z = a[i + 6];
  ZP[0] = GK[0]; ZP[1] = GK[1]; ZP[2] = GK[2]; ZH[0] = 0; ZH[1] = 0.45 * z; zooDodge(0);
  ZP[0] -= 0.5 * z * GK[3]; ZP[1] -= 0.5 * z * GK[4]; ZP[2] -= 0.5 * z * GK[5];
  ZP[3] = z * GK[3]; ZP[4] = z * GK[4]; ZP[5] = z * GK[5]; ZP[7] = 0.14 * z;
};
