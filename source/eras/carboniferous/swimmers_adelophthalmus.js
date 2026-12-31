// ============================================================================
// carboniferous: Adelophthalmus, the last of the swimming sea scorpions
// ============================================================================
// Adelophthalmus mazonensis (step 5 of docs/briefs/carboniferous-plan.md): mesh, shaders, what it does (in WGSL and again in
// JavaScript), its shade on the mud, and where it is for the zoo. The measures and their sources are in
// docs/research/carboniferous/adelophthalmus.md. All in body lengths: 1 is from the front of the head shield to the tip of the
// tail spike.
//   Measured or stated there, on animals from this place: the head shield 0.139 long and 0.194 wide at its base, narrower behind
// the eyes (0.88), its front round, a thin raised rim, short points at its rear corners, a tiny point bent down in the middle of its
// front; small kidney-shaped eyes, 0.026 by 0.016, closer together in front than behind, the simple eyes on a node between them;
// the fore body widest at the fourth plate (0.233), small points at the corners of the plates 2 to 6, a round node on the middle of
// 2 to 5 that is highest on the third; the step comes after the seventh ring; long curved spurs on the seventh, eighth and ninth.
// Six pairs of limbs: small claws, four short stout legs that get longer to the rear and end in a long spine, a narrow paddle of
// five joints and a blade of three pieces with a tiny one at the end. Below: the oval plate behind the mouth between the two great
// first pieces of the paddles, five broad plates, a rod of three joints on the first of them, small half-moon scales
//   After its relatives, because no Mazon Creek animal shows it: the tail spine (0.32 long, a swollen root and then a needle) and
// the spurs of the last three rings
// Estimates: every height (it is found pressed flat; after the sea scorpions of the Silurian), how far the eyes bulge, every
// colour (none is known: dark olive bronze, paler below, amber where it is thin), and all of its motion.
// The mesh: nose at +z, y up, the edge of the body at y = 0. aux says what a vertex belongs to (AD_LV), in 127ths; the four legs
// are 80, 83, 86 and 89
const AD_LV = { head: 0, terg: 6, post: 13, tel: 19, oc: 32, und: 38, chel: 45, rod: 52, leg: 80, pad: 102, blade: 109 };
const AD_ZB = [0.361, 0.346, 0.318, 0.283, 0.247, 0.212, 0.179, 0.141, 0.087, 0.027, -0.033, -0.102, -0.181];   // where the plates begin and end
const AD_WF = [0.0900, 0.0950, 0.1030, 0.1100, 0.1115, 0.1080, 0.0940, 0.0610, 0.0510, 0.0450, 0.0393, 0.0330];  // half their width, in front
const AD_WR = [0.0930, 0.1000, 0.1095, 0.1145, 0.1125, 0.1030, 0.0780, 0.0535, 0.0475, 0.0415, 0.0360, 0.0290];  // and at the rear
const AD_HU = [0.0330, 0.0370, 0.0405, 0.0415, 0.0400, 0.0375, 0.0350, 0.0330, 0.0315, 0.0300, 0.0285, 0.0265];  // how high the back stands over the edge
const AD_HD = [0.0240, 0.0270, 0.0285, 0.0285, 0.0280, 0.0270, 0.0265, 0.0255, 0.0245, 0.0235, 0.0225, 0.0215];  // how deep the belly hangs under it
const AD_SP = [0, 0.007, 0.009, 0.011, 0.013, 0.016, 0.028, 0.037, 0.043, 0.040, 0.037, 0.031];                   // how far the spur at each rear corner reaches back
const AD_SO = [0, 0.001, 0.001, 0.002, 0.002, 0.004, 0.029, 0.031, 0.027, 0.021, 0.016, 0.010];                   // and out to the side
const AD_ND = [0, 0.0022, 0.0046, 0.0034, 0.0022, 0.0010, 0, 0, 0, 0, 0, 0];                                     // how high the node on its middle
// the limbs, for the right side: the line a leg follows from where it leaves the body under the head, where along it its joints
// are, how thick it is; the root of the paddle, the way it points, the way its blade is wide, how long its stalk is
const AD_LEGS = [
  { S: [[0.019, -0.018, 0.474], [0.043, -0.0165, 0.493], [0.068, -0.021, 0.508], [0.077, -0.044, 0.522]], J: [0, 0.34, 0.53, 0.72, 1], r: 0.0070 },
  { S: [[0.024, -0.018, 0.458], [0.074, -0.0155, 0.480], [0.124, -0.018, 0.492], [0.150, -0.052, 0.478]], J: [0, 0.27, 0.42, 0.57, 0.74, 1], r: 0.0082 },
  { S: [[0.029, -0.018, 0.441], [0.092, -0.0150, 0.456], [0.158, -0.012, 0.446], [0.189, -0.060, 0.414]], J: [0, 0.21, 0.33, 0.46, 0.59, 0.74, 1], r: 0.0104 },
  { S: [[0.034, -0.018, 0.421], [0.100, -0.0155, 0.424], [0.180, -0.008, 0.394], [0.220, -0.060, 0.322]], J: [0, 0.14, 0.24, 0.33, 0.43, 0.57, 0.72, 1], r: 0.0104 },
];
const AD = {
  swim: [0.066, -0.013, 0.384], swimD: [0.9063, 0, -0.4226], swimB: [-0.4226, 0, -0.9063], stalk: 0.086, wrist: 0.152,
  hz: 0.120, hind: 0.300,
  dir: [-0.29, 0, 0.957], eA: 0.0138, eB: 0.0084, eK: -0.42, eH: 0.0060,
};
// The head shield at t (0 at its rear edge, 1 at its front) and at the angle f round it: broad behind, its sides drawing in to a
// round front (AD_HW: half its width); a low dome, a thin raised rim with a shallow furrow inside it, a raised round middle that
// carries the eyes on its flanks
const AD_HW = (t) => 0.097 * (1 - 0.20 * t) * pow(max(1 - pow(t, 3.4), 0), 0.44);
const adHead = (t, f) => {
  const k = pow(max(1 - t * t * t, 0), 0.6), w = AD_HW(t);
  const hu = 0.036 * (0.84 + 0.16 * sstep(0.95, 0.3, t)) * k, hd = 0.020 * k + 0.002 * (1 - t), c = cos(f), s = sin(f), x = w * Math.sign(c) * pow(abs(c), 0.74);
  const top = hu * pow(max(s, 0), 0.9) + k * (0.0030 * exp(-pow((s - 0.08) / 0.055, 2)) - 0.0036 * exp(-pow((s - 0.25) / 0.09, 2)) + 0.0096 * sstep(1.10, 0.58, hypot(x / 0.0475, (t - 0.47) / 0.36)) - 0.0016 * exp(-pow((abs(x) - 0.020) / 0.009, 2) - pow((t - 0.12) / 0.14, 2)));
  return [x * (1 + 0.055 * exp(-s * s / 0.0081)), s >= 0 ? top : -hd * pow(-s, 0.8), 0.361 + 0.139 * t - 0.013 * pow(abs(c), 12) * sstep(0.13, 0, t)];
};
// One cross-section of the plate j of the trunk, at u along it (0 in front, 1 at the rear), sc times its size: a closed loop, one
// point for every angle of F. lip (0 to 1): the ring is part of the rear margin; its corners are drawn out into the spurs
const adRing = (j, u, sc, F, dy, lip) => {
  const zf = AD_ZB[j], L = zf - AD_ZB[j + 1], w = mix(AD_WF[j], AD_WR[j], clamp(u, 0, 1)) * sc, hu = AD_HU[j] * sc, hd = AD_HD[j] * sc, ex = j < 6 ? 0.74 : j < 7 ? 0.80 : 0.88, e = pow(lip, 1.7), sp = AD_SP[j], so = AD_SO[j];
  return F.map((f) => {
    const c = cos(f), s = sin(f), q = pow(abs(c), j < 6 ? 20 : j < 9 ? 15 : 13), x = w * Math.sign(c) * pow(abs(c), ex) * (1 + 0.04 * exp(-s * s / 0.0081)) + Math.sign(c) * so * q * e * (1.45 - 0.45 * e * q);
    const nd = AD_ND[j] * exp(-x * x / 0.00009 - pow((u - 0.72) / 0.20, 2)) * (s > 0 ? 1 : 0), sw = j > 5 ? 0.0011 * exp(-pow((u - 0.86) / 0.10, 2)) * s : 0;
    return [x, (s >= 0 ? hu * pow(s, 0.9) + nd : -hd * pow(-s, 0.8)) * (1 - 0.35 * e * q) + sw + dy * s, zf - u * L - lip * L * (0.07 * pow(abs(c), 6) - 0.05 * s * s * (s > 0 ? 1 : 0.4)) - sp * e * q];
  });
};

function meshAdelo(lo) {
  const m = new Mesh(), LV = AD_LV, A = Object.fromEntries(Object.entries(LV).map(([k, v]) => [k, v / 127]));
  seaEyeAt(AD, adHead, 0.62, 1.085, 0.03, 0.06);
  // --- the head shield: one closed shell, its points closer where the eyes are; the shell itself rises to their domes
  const hp = (t, f) => (lo ? adHead(t, f) : seaEyeLift(adHead(t, f), AD, 0.014)), band = Array.from({ length: 14 }, (_, k) => 0.88 + k * 0.032), F0 = arAng(lo ? 14 : 28);
  const FH = lo ? F0 : F0.filter((f) => !(f > 0.85 && f < 1.33) && !(f > PI - 1.33 && f < PI - 0.85)).concat(band, band.map((f) => PI - f)).sort((a, b) => a - b);
  const TH = lo ? [0, 0.35, 0.65, 0.85, 0.95, 0.998] : [0, 0.03, 0.07, 0.12, 0.2, 0.3].concat(Array.from({ length: 18 }, (_, k) => 0.40 + k * 0.0215), [0.81, 0.86, 0.91, 0.945, 0.97, 0.985, 0.998]);
  arLoft(m, [FH.map((f) => { const p = adHead(0, f); return [p[0] * 0.93, p[1] * 0.90 - 0.001, p[2] + 0.004]; })].concat(TH.map((t) => FH.map((f) => hp(t, f)))), A.head, true, true);
  // --- the twelve plates of the trunk, each from a front drawn in under the lip of the plate before it to a rear lip with a thickness
  for (let j = 0; j < 12; j++) {
    const nd = j > 0 && j < 6 && !lo ? [-0.2, -0.11, -0.05, 0.05, 0.11, 0.2].map((d) => PI / 2 + d) : [], F = arAng(lo ? (j < 7 ? 12 : 8) : j < 7 ? 36 : j < 10 ? 28 : 20).concat(nd).sort((a, b) => a - b);
    const T = lo ? [[-0.2, 0.93, -0.002, 0], [0, 0.974, 0, 0], [1, 1.004, 0.0003, 1], [0.9, 0.95, -0.001, 1]]
      : [[-0.22, 0.93, -0.0020, 0], [-0.02, 0.970, -0.0008, 0], [0.18, 0.988, 0, 0], [0.42, 0.998, 0, 0.1], [0.60, 1.001, 0, 0.3], [0.74, 1.002, 0.0001, 0.45], [0.86, 1.004, 0.0003, 0.7], [0.95, 1.006, 0.0004, 0.9], [0.99, 1.003, 0.0002, 1], [1.0, 0.990, -0.0004, 1], [0.92, 0.955, -0.0014, 0.92]];
    arLoft(m, T.map(([u, sc, dy, lip]) => adRing(j, u, sc, F, dy, lip)), j < 6 ? A.terg : A.post, true, true);
  }
  // --- the tail spine: a swollen root that fills the last ring, with a boss below, and then a needle
  {
    const V = lo ? [0, 0.12, 0.25, 0.6, 1] : [0, 0.03, 0.07, 0.11, 0.135, 0.16, 0.185, 0.21, 0.24, 0.28, 0.36, 0.50, 0.66, 0.82, 0.93, 1], n = lo ? 6 : 14, TW = [[0, 0.0246], [0.06, 0.0256], [0.11, 0.0250], [0.15, 0.0214], [0.20, 0.0160], [0.25, 0.0120], [0.33, 0.0092], [0.5, 0.0064], [0.8, 0.0032], [1, 0.0006]];
    arLoft(m, V.map((v) => { const a = arRow(TW, v), b = a * 0.86, bo = 0.0070 * exp(-pow((v - 0.07) / 0.055, 2)); return Array.from({ length: n }, (_, k) => { const f = k / n * TAU, c = cos(f), s = sin(f); return [a * Math.sign(c) * pow(abs(c), 1.15), b * s * (0.8 + 0.3 * pow(abs(s), 5)) - (s < 0 ? bo * s * s : 0), -0.166 - 0.334 * v]; }); }), A.tel, true, true);
  }
  // --- the simple eyes: two low lenses on a node behind the compound eyes
  if (!lo) {
    const hy = (x, z) => { const t = (z - 0.361) / 0.139, w = AD_HW(t); return adHead(t, Math.acos(min(pow(abs(x) / w, 1 / 0.74), 1)))[1]; };
    const oz = 0.4255, nb = (x, z) => { const r2 = min(x * x / 0.30e-4 + (z - oz) * (z - oz) / 0.30e-4, 1); return 0.0020 * (1 - r2) * (1 - r2) - 0.0005 * r2 * r2; };
    arLoft(m, [1, 0.82, 0.62, 0.42, 0.2].map((r) => Array.from({ length: 14 }, (_, k) => { const x = 0.0055 * r * cos(k / 14 * TAU), z = oz + 0.0055 * r * sin(k / 14 * TAU); return [x, hy(x, z) + nb(x, z), z]; })), A.head, false, true);
    for (const sx of [1, -1]) arLoft(m, [1, 0.72, 0.4].map((r) => Array.from({ length: 8 }, (_, k) => { const x = 0.0021 * sx + 0.0015 * r * cos(k / 8 * TAU), z = oz + 0.0003 + 0.0015 * r * sin(k / 8 * TAU); return [x, hy(x, z) + nb(x, z) + 0.0007 * pow(1 - r * r, 0.7) - 0.0002, z]; })), A.oc, false, true);
    // (the spine under the middle of the front, pointing down)
    arSpine(m, [0, -0.0035, 0.4925], arUnit([0, -0.8, 0.45]), 0.0085, 0.0024, 0, A.head);
  }
  const X = [1, 0, 0], U = [0, 1, 0];
  for (const sx of [1, -1]) {
    // --- four legs, each a row of hard pieces, thinner from piece to piece, the last one a long spine; a pair of fixed spines at
    // the far end of each of the outer pieces
    AD_LEGS.forEach((G, j) => {
      const S = G.S.map((p) => [p[0] * sx, p[1], p[2]]);
      if (lo) { arTube(m, curve(S, 6), (k) => 1.2 * mix(G.r, G.r * 0.45, k / 6) * (k > 5 ? 0.2 : 1), 5, (LV.leg + 3 * j) / 127); return; }
      const C = curve(S, 40), J = G.J.map((f) => C[round(f * 40)]), np = J.length - 1; let up = [0.31, 0.9, 0.3];
      for (let k = 0; k < np; k++) {
        const t = arUnit(arSub(J[k + 1], J[k])), a = arUnit(arCrs(up, t)), b = arCrs(t, a), r = 1.25 * mix(G.r, G.r * 0.50, k / (np - 1)); up = b;
        arPiece(m, J[k], J[k + 1], a, b, (u) => { const e = [0.30, 0.22, 0.38, 0.18, 0.34, 0.26][(k + 2 * j) % 6], sw = k < np - 1 ? 0.82 + e * pow(u, 1.6) + 0.10 * exp(-pow((u - 0.35) / 0.2, 2)) * (e > 0.25 ? 1 : 0.2) : 1.02; return [r * sw, r * 0.84 * sw]; }, LV.leg + 3 * j, 10, { end: k === np - 1 ? 'tip' : '', col: 0.5, neck: 0.86, bow: k === np - 1 ? 0.14 : [0.04, 0.12, 0.07, 0.15][(k + 3 * j) % 4] });
        if (k > np - 5 && k > 0 && k < np - 1) for (const e of [1, -1]) {
          const h = (0.0075 + 0.0028 * (k - np + 5)) * (e < 0 ? 1 : 0.68), o = [0, 1, 2].map((q) => J[k][q] + (J[k + 1][q] - J[k][q]) * 0.88 - b[q] * r * 0.45 + a[q] * e * r * 0.6), d = arUnit([0, 1, 2].map((q) => 0.8 * t[q] - 0.45 * b[q] + 0.55 * e * a[q]));
          arSpine(m, o, d, h, 0.32 * r, 0.42, (LV.leg + 3 * j) / 127, 6);
        }
      }
    });
    // --- the paddle: four short pieces beyond the edge of the body, and a narrow blade of two long ones: the first widens to its
    // end and carries a pointed flap there, the second is a long oval with the tiny last piece in its tip
    const D = AD.swimD, B = AD.swimB, at = (s, e = 0, h = 0) => [(AD.swim[0] + D[0] * s + B[0] * e) * sx, AD.swim[1] + h, AD.swim[2] + D[2] * s + B[2] * e], Bm = [B[0] * sx, B[1], B[2]];
    if (lo) {
      const SW = [[-0.004, 0.007, 0.006], [0.03, 0.0140, 0.0085], [0.07, 0.0150, 0.0078], [0.088, 0.0145, 0.0066], [0.105, 0.0165, 0.0054], [0.148, 0.0200, 0.0042], [0.190, 0.0190, 0.0034], [0.218, 0.0110, 0.0024], [0.227, 0.002, 0.001]];
      arLoft(m, SW.map(([s, wb, wn]) => arOval(at(s), Bm, U, wb, wn, 6, s > AD.stalk + 0.004 ? -0.4 : 0)), (k) => (SW[k][0] > AD.stalk ? A.blade : A.pad), true, true);
    } else {
      [[-0.006, 0.022, 0.0130, 0.0140, 0.0090], [0.020, 0.044, 0.0140, 0.0150, 0.0086], [0.042, 0.066, 0.0145, 0.0155, 0.0080], [0.064, 0.089, 0.0145, 0.0155, 0.0072]]
        .forEach(([s0, s1, w0, w1, th]) => arPiece(m, at(s0), at(s1), Bm, U, (u) => [mix(w0, w1, u), th * (1 - 0.08 * u)], LV.pad, 12, { col: 0.55 }));
      arPiece(m, at(0.086), at(0.164), Bm, U, (u) => { const q = max(1 - pow(max(u - 0.74, 0) / 0.262, 2.4), 0); return [mix(0.0140, 0.0220, sstep(0, 0.8, u)) * (1 - 0.05 * sin(u * 9)) * pow(q, 0.5) + 0.0004, mix(0.0072, 0.0056, u) * pow(q, 0.35) + 0.0002]; }, LV.blade, 18, { end: 'round', egg: -0.45 });
      // (the flap: a thin pointed plate over the root of the last long piece)
      arLoft(m, [[0, 0.9, 1], [0.3, 1, 1], [0.6, 0.72, 0.9], [0.85, 0.34, 0.7], [1, 0.03, 0.3]].map(([u, fw, ft]) => arOval(at(0.143 + 0.040 * u, 0.0108 + 0.003 * u, 0.0030 - 0.001 * u), Bm, U, 0.0085 * fw, 0.0012 * ft, 8)), A.blade, true, true);
      arPiece(m, at(0.146), at(0.225), Bm, U, (u) => [0.0188 * pow(max(1 - pow(u, 4.6), 0), 0.5) * (0.84 + 0.16 * sstep(0, 0.45, u)) + 0.0004, 0.0052 * (1 - 0.60 * u) * pow(max(1 - pow(u, 4), 0), 0.5) + 0.0003], LV.blade, 18, { end: 'round', egg: -0.45 });
      arPiece(m, at(0.212, -0.002), at(0.2285, -0.003), Bm, U, (u) => [0.0046 * pow(max(1 - pow(u, 3), 0), 0.5) + 0.0004, 0.0017 * pow(max(1 - pow(u, 3), 0), 0.4) + 0.0002], LV.blade, 8, { end: 'round' });
      // --- below: the first pieces of the limbs, flat plates that lap like tiles and run in to the mouth; those of the paddles are
      // great plates that cover its rear half, left and right of the oval plate behind the mouth
      const coxa = (Pi, Po, wi, wo, th, n) => {
        const t = arUnit(arSub(Po, Pi)), Bv = arUnit(arCrs([0, 0.95, -0.31], t)), Uv = arCrs(t, Bv);
        arLoft(m, [-0.03, 0, 0.12, 0.35, 0.65, 0.9, 1, 1.03].map((u) => { const e = pow(max(1 - pow(abs(2 * u - 1), 6), 0), 0.5); return arOval([0, 1, 2].map((q) => Pi[q] + (Po[q] - Pi[q]) * u), Bv, Uv, mix(wi, wo, sstep(0, 1, u)) * (0.35 + 0.65 * e), th * (0.4 + 0.6 * e), n); }), A.und, true, true);
      };
      AD_LEGS.forEach((G, j) => coxa([0.0036 * sx, -0.0202 - 0.0006 * j, 0.459 - 0.0100 * j], [(G.S[0][0] + 0.012) * sx, -0.0170, G.S[0][2] - 0.001], 0.0046, 0.0092, 0.0034, 10));
      coxa([0.0180 * sx, -0.0200, 0.388], [0.079 * sx, -0.0150, 0.376], 0.0310, 0.0240, 0.0054, 14);
      // --- a small claw under the front of the head, of two fingers on a short stalk
      arPiece(m, [0.008 * sx, -0.0175, 0.476], [0.009 * sx, -0.0215, 0.491], [sx, 0, 0], arUnit(arCrs(arUnit([0.001 * sx, -0.004, 0.016]), [sx, 0, 0])), () => [0.0036, 0.0036], LV.chel, 7, {});
      for (const e of [1, -1]) arPiece(m, [0.009 * sx, -0.0215 + 0.0013 * e, 0.490], [0.0088 * sx, -0.0252 + 0.0020 * e, 0.505], [sx, 0, 0], arUnit(arCrs(arUnit([0, -0.0033, 0.014]), [sx, 0, 0])), () => [0.0021, 0.0019], LV.chel, 6, { end: 'tip' });
    }
  }
  if (!lo) {
    // --- the oval plate behind the mouth, a little hollowed at its front, and the rod of three joints on the first plates of the belly
    arLoft(m, [1, 0.94, 0.80, 0.58, 0.3].map((r, k) => Array.from({ length: 22 }, (_, q) => { const f = q / 22 * TAU, c = cos(f), s = sin(f); return [0.0270 * r * c * (1 - 0.14 * s), [-0.0205, -0.0248, -0.0268, -0.0278, -0.0282][k], 0.380 + 0.0385 * r * s * (1 - 0.10 * exp(-c * c / 0.05) * (s > 0 ? 1 : 0))]; })), A.und, false, true);
    [[0.334, 0.296, 0.0125, 0.0105], [0.298, 0.278, 0.0090, 0.0084], [0.280, 0.258, 0.0078, 0.0072]].forEach(([z0, z1, w0, w1], k) => arPiece(m, [0, -0.0275 - 0.0010 * k, z0], [0, -0.0288 - 0.0006 * k, z1], X, U, (u) => [mix(w0, w1, u) * (k === 2 ? sqrt(max(1 - pow(u, 6), 0.02)) : 1) * (k ? 1 : mix(0.25, 1, sstep(0, 0.22, u))), 0.0030 * (k ? 1 : mix(0.3, 1, sstep(0, 0.2, u)))], LV.rod, 10, { col: 0.4, neck: 0.4, end: k === 2 ? 'round' : '' }));
  }
  return lo ? farMesh(m) : m.build();
}
meshAdelo(1);   // (sets AD.eye for the shader below)

// ---------------------------------------------------------------- where they are
// How many are on each of the ways of SEA_WAYS.adelophthalmus and between which heights over the lowest free one (metres) each has
// its own level there: 60 animals. Where two ways cross they are apart in height. All of its fossils come from the fresh and brackish
// side of this place, so most of them are near the shore and the river, and few far out
const AD_LAYERS = [[6, 0.03, 0.36], [7, 0.62, 1.10], [8, 0.70, 1.15], [7, 0.03, 0.80], [8, 0.03, 0.45], [8, 0.03, 0.55], [4, 0.05, 0.75], [4, 1.25, 2.10], [4, 0.05, 1.50], [4, 0.05, 1.50]];
const AD_O = SEA_WAYS.adelophthalmus[0].o, AD_Q = seaLong(SEA_WAYS.adelophthalmus);
const adStride = (s) => 0.66 + 0.14 * seaH(s, 311.9);   // body lengths swum with one stroke of the paddles

// ---------------------------------------------------------------- shaders
const S_ADELO = /*wgsl*/`
const AD_ZB = array<f32, 13>(${AD_ZB.map(arF).join(',')});
const AD_WF = array<f32, 12>(${AD_WF.map(arF).join(',')});
const AD_WR = array<f32, 12>(${AD_WR.map(arF).join(',')});
const AD_Q = array<vec2f, ${AD_Q.length / 2}>(${Array.from({ length: AD_Q.length / 2 }, (_, k) => arVec(AD_Q[2 * k], AD_Q[2 * k + 1])).join(',')});
// An instance: a.x where its way begins in SEA_P plus 4096 times the point of it at which it is at time 0, a.y how many points the
// way has, a.z the metres from one to the next; b.x its seed, b.y its pace (m/s; below 0: the other way round), b.z its length in
// metres, b.w its own level over the lowest free height of its way (metres).
//
// What one does at the time t: adMove here, and again in JavaScript below (change one, change the other). All of it is an
// estimate. It swims alone, rowing with its two paddles in even strokes, and between them it glides, the paddles laid back along
// its body: its time is cut into turns of 12 to 21 s of its own, a glide in each. It keeps to a side and a level of its own,
// wandering a little about both.
// p its middle, T the way it swims, kl how sharply it turns, vr its speed against its pace, bp the phase of its stroke (0 with the
// paddles forward), amp how wide it is, mo how far it is gliding, fin.x how far the tail spike is raised, fin.y how far it is
// turned to a side, rb its bank, bd the metres it has swum, tl.x the bend of the hind body to a side, tl.y up
struct AdMove { p: vec3f, T: vec3f, kl: f32, vr: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32, tl: vec2f }
// (how high it is over the place q: over the lowest free height V its level ex, less where the surface is near)
fn adY(q: vec2f, V: f32, ex: f32) -> f32 { let y0 = cbFloor(q) + V; let r = max(-.46 - y0, .03); return y0 + ex / (1. + ex / r); }
fn adMove(a: vec4f, b: vec4f, t: f32) -> AdMove {
  var m: AdMove; let s = b.x; let sz = b.z; let at = i32(a.x) / 4096; let o = i32(a.x) - at * 4096; let n = i32(a.y); let h = a.z; let dr = sign(b.y);
  let pI = round(abs(b.y) / h * 4096.); let v = pI * h / 4096.;
  // ---- its turns. w: is it gliding (0 to 1); dA: how far that has put it behind or ahead, dA1 how fast
  let kc = (196. + floor(seaH(s, 57.1) * 140.)) / 4096.; let P = 1. / kc; let x = fract(seaTurns(t, kc, 1024.) + seaH(s, 131.3));
  let xs = .17 + .20 * seaH(s, 41.3); let u1 = x / .11; let u2 = (x - xs) / .11; let w = beS(u1) - beS(u2); let ds = .42 * v;
  let dA = 0. - ds * P * (.11 * (beRamp(u1) - beRamp(u2)) - x * xs); let dA1 = 0. - ds * (w - xs);
  // ---- its wandering: to the sides, ahead and back, up and down
  let f1 = .022 + .013 * seaH(s, 5.3); let f2 = .055 + .02 * seaH(s, 9.7); let f3 = .017 + .01 * seaH(s, 13.9); let f4 = .030 + .02 * seaH(s, 17.3);
  let a1 = fiOsc(t, f1, seaH(s, 23.7)); let a2 = fiOsc(t, f2, seaH(s, 29.3)); let a3 = fiOsc(t, f3, seaH(s, 37.9)); let a4 = fiOsc(t, f4, seaH(s, 43.1));
  let lw = .10 * sin(a1) + .03 * sin(a2); let lw1 = TAU * (.10 * f1 * cos(a1) + .03 * f2 * cos(a2)); let lw2 = 0. - TAU * TAU * (.10 * f1 * f1 * sin(a1) + .03 * f2 * f2 * sin(a2));
  let sL = round((seaH(s, 71.9) - .5) * 512.) / 512.; let of0 = dA + .16 * sin(a3); let va = v + dA1 + TAU * .16 * f3 * cos(a3);
  // ---- where on the way that is: whole points in whole numbers, only the rest is a fraction
  let tH = floor(t); let M = i32(tH) * i32(pI); let Nq = M / 4096; let z = dr * (f32(M - Nq * 4096) / 4096. + (t - tH) * pI / 4096. + of0 / h); let zf = floor(z); let f = z - zf;
  let i = at + i32(dr) * Nq + i32(zf); let J = o + beMod(i, n); let rn = f32(beDiv(i, n)); let c = seaPathF(J, f);
  let B = SEA_P[J + 1]; let c2 = (1. - f) * (SEA_P[J] - B).xz + (1. - 3. * f) * (SEA_P[J + 2] - B).xz + f * (SEA_P[J + 3] - B).xz;
  let dl = length(c.d.xz); let T0 = c.d.xz / dl * dr; let S0 = vec2f(T0.y, 0. - T0.x); let ks = dot(c2, S0) / (dl * dl); let du = dr * va / h; let vl = va * dl / h;
  let gw = c.r.x; let lat = (sL + lw) * gw; let lat1 = (sL + lw) * c.r.y * du + gw * lw1;
  let vel = T0 * (vl * (1. - lat * ks)) + S0 * lat1; let lev = length(vel); let H = vel / lev; let q = c.p.xz + S0 * lat;
  // ---- its height, and how steeply it rises: from the place a little before it and a little behind it
  let ex = b.w + .035 * (1. + sin(a4)); let ex1 = .035 * TAU * f4 * cos(a4) / lev * .06; let V1 = c.d.y * du / lev * .06;
  let y0 = adY(q + H * .06, c.p.y + V1, ex + ex1); let y1 = adY(q - H * .06, c.p.y - V1, ex - ex1);
  m.T = normalize(vec3f(H.x, clamp((y0 - y1) / .12, -.6, .6), H.y)); m.kl = clamp(ks / (1. - lat * ks) + gw * lw2 / max(lev * lev, .0025), -2., 2.);
  // ---- its stroke: it is counted by the way it swims, so one stroke takes it the same way at every speed. While the blades push
  // it is a little faster
  let kb = round(v / (sz * (.66 + .14 * seaH(s, 311.9))) * 256.) / 256.; let st = v / kb;
  let qq = mix(AD_Q[J - ${AD_O}], AD_Q[J - ${AD_O} + 1], f); let qn = AD_Q[o - ${AD_O} + n]; let q0 = dr * qq.y - sL * qq.x; let q1 = dr * qn.y - sL * qn.x;
  m.bp = TAU * fract(seaTurns(t, kb, 256.) + fract(of0 / st) + fract(q0 / st) + fract(rn * fract(q1 / st)) + s * 7.3);
  m.mo = w; m.amp = 1. - .94 * w; let sg = .11 * m.amp; let S = 0. - st * sg / TAU * sin(m.bp + .5);
  m.p = vec3f(q.x, .5 * (y0 + y1), q.y) + m.T * S; m.vr = lev / v * (1. - sg * cos(m.bp + .5)); m.bd = v * t + of0 + q0 + rn * q1 + S;
  // ---- it leans into a bend, its hind body bends with it, the spike steers
  m.rb = 0. - clamp(.55 * m.kl, -.42, .42); let kz = m.kl * sz;
  m.tl = vec2f(clamp(1.1 * kz, -.30, .30) + .035 * sin(a2 + 1.), .05 * sin(a4 + .6) + .10 * w); m.fin = vec2f(.06 * sin(a2 + 2.) + .12 * w, clamp(1.3 * kz, -.35, .35) + .05 * sin(a2));
  return m;
}
@vertex fn vsAdelo(i: VI) -> VO {
  var o: VO; let t = g.cam.w; let m = adMove(i.a, i.b, t); let s = i.b.x; let sz = i.b.z; let aux = i.n.w; let far = i.p.y > 4.; let p0 = vec3f(i.p.x, i.p.y - select(0., 8., far), i.p.z);
  // the limbs are worked out for the right side: the left is its mirror
  let sx = select(-1., 1., p0.x >= 0.); var l = p0 * vec3f(sx, 1., 1.); var n = i.n.xyz * vec3f(sx, 1., 1.);
  if (aux > .62 && aux < .73) {
    // a leg: it is held out under the head, gives a little with every stroke, one after the other, and lies back in a glide
    let j = floor((aux * 127. - 78.5) / 3.); let R = array<vec3f, 4>(${AD_LEGS.map((G) => arV3(G.S[0])).join(',')})[i32(j)]; let wl = m.bp - .75 * j - .4 + .3 * sx;
    let a1 = (0. - .10) * sin(wl) * m.amp - .22 * m.mo + .06 * (seaH(s, 5.1 + j + sx) - .5); let a2 = .05 * sin(wl + 1.2) * m.amp + .05 * m.mo; let k = ss(.0, .05, l.x - R.x);
    l = R + arRz(arRy(l - R, a1 * k), a2 * k); n = arRz(arRy(n, a1 * k), a2 * k);
  } else if (aux > .78) {
    // the paddle: it sweeps back with the blade turned broadside to the water and down a little, and comes forward again with the
    // blade lying flat and bent back at its wrist. The way back takes four tenths of a stroke. In a glide both are laid back
    let R = ${arV3(AD.swim)}; let D0 = ${arV3(AD.swimD)}; let B0 = ${arV3(AD.swimB)}; let ph = m.bp + .3 * (1. - cos(m.bp)); let pw = m.amp; var q = l - R; let al = dot(q, D0);
    let lag = (.34 * ss(.2, -.9, sin(ph)) - .12 * ss(-.2, .9, sin(ph))) * pw; let kw = ss(${arF(AD.stalk - 0.006)}, ${arF(AD.wrist)}, al); let W = D0 * ${arF(AD.stalk)};
    q = W + arRy(q - W, (0. - lag) * kw); n = arRy(n, (0. - lag) * kw);
    let tw = 1.35 * ss(-.25, .35, sin(ph)) * pw * ss(${arF(AD.stalk - 0.05)}, ${arF(AD.stalk + 0.012)}, al);
    let dip = (0. - .04) - .17 * sin(ph) * pw - .06 * m.mo; let swp = mix(-.62, .12 + .60 * cos(ph), pw);
    l = R + arRy(arRz(arRk(q, D0, tw), dip), swp); n = arRy(arRz(arRk(n, D0, tw), dip), swp);
  }
  l.x *= sx; n.x *= sx;
  // the hind body bends as an arc and keeps its length; the spike at its end is turned further, as a rudder
  if (l.z < ${arF(AD.hz)} && aux < .18) {
    let sa = ${arF(AD.hz)} - l.z; let sc = min(sa, ${arF(AD.hind)}); let fr = sc / ${arF(AD.hind)}; var q = vec3f(l.x, l.y, sc - sa);
    if (aux > .125) { let kt = ss(0., .02, sa - sc); q = arRy(arRx(q, m.fin.x * kt), m.fin.y * kt); n = arRy(arRx(n, m.fin.x * kt), m.fin.y * kt); }
    let ap = m.tl.y * fr; let ay = m.tl.x * fr; let C = vec3f(sc * ay * .5 * (1. - ay * ay / 12.), sc * ap * .5 * (1. - ap * ap / 12.), ${arF(AD.hz)} - sc * (1. - ap * ap / 6. - ay * ay / 6.));
    l = C + arRy(arRx(q, ap), ay); n = arRy(arRx(n, ap), ay);
  }
  let S0 = normalize(vec3f(m.T.z, 0., 0. - m.T.x)); let U0 = cross(m.T, S0); let cr = cos(m.rb); let sr = sin(m.rb); let S = S0 * cr + U0 * sr; let Up = U0 * cr - S0 * sr;
  let w = dodge(m.p, .55 * sz + 2. * g.fwd.w, .3, 0.) + (S * l.x + Up * l.y + m.T * l.z) * sz;
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = S * n.x + Up * n.y + m.T * n.z; o.op = p0; o.sd = s; o.lt = aux;
  return o;
}
@fragment fn fsAdelo(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let ns = normalize(i.n) * select(-1., 1., ff); let s = i.sd; let lv = i.lt * 127.; let p = i.op; let ax = abs(p.x); let q3 = vec3f(ax, p.y, p.z); let z = zone(i.wp); let fw = length(fwidth(p)); let near = 1. - ss(.0014, .0055, fw); let calm = mix(1., .45, ss(.0016, .0060, fw)); let fine = 1. - ss(.0008, .0024, fw);
  let h1 = seaH(s, 173.7); let h2 = seaH(s, 61.7); let t1 = vn(p * vec3f(11., 11., 8.) + s * 40.); let t2 = vn(p * 37. + s * 17.); let t4 = vn(p * 92. + s * 5.); let t3 = vn(p * 270.);
  let head = step(lv, 3.); let plate = step(3., lv) * step(lv, 16.); let tel = step(16., lv) * step(lv, 26.); let shell = head + plate + tel; let oc = step(29., lv) * step(lv, 35.); let und = step(35., lv) * step(lv, 56.);
  let leg = step(78.5, lv) * step(lv, 90.5); let pad = step(100.5, lv); let blade = step(107.5, lv); let limb = leg + pad;
  var ta = 0.; var sg = 0.; for (var k = 0; k < 12; k++) { let a = AD_ZB[k]; let b = AD_ZB[k + 1]; if (p.z <= a && p.z > b) { ta = (a - p.z) / (a - b); sg = f32(k); } } if (p.z <= AD_ZB[12]) { ta = 1.; sg = 11.; }
  // (a spur reaches back beside the next plate: there it is the rear end of its own)
  let up = ss(-.004, .004, p.y); let ev = q3 - ${arV3(AD.eye)}; let eq = vec2f(dot(ev, ${arV3(AD.ea)}) / ${arF(AD.eA)}, dot(ev, ${arV3(AD.eb)}) / ${arF(AD.eB)});
  let eye = ss(1.04, .82, seaEyeR(eq, ${arF(AD.eK)})) * step(abs(dot(ev, ${arV3(AD.en)})), .016) * head * up;
  // where it is on a limb: jn the neck of a piece, in the gap under the collar before it, col that collar
  let jv = (fract((lv - 78.5) / 3.) * 3. - 1.5) * leg + (lv - 102.) * pad * (1. - blade) + (lv - 109.) * blade + ((lv - 38.) * step(lv, 41.5) + (lv - 45.) * step(41.5, lv) * step(lv, 48.5) + (lv - 52.) * step(48.5, lv)) * und; let jn = sat(jv); let col = sat(0. - jv);
  // ---- its tone: horn and bronze, dark on the back and paler below, clouded at three sizes; no two quite the same
  let base = mix(vec3f(.182, .128, .076), vec3f(.132, .134, .100), h1) * (.76 + .48 * h2); let bk = ss(-.012, .030, p.y);
  var alb = base * mix(1.46, .64, bk) * (1. + (1.05 * (t1 - .5) + .80 * (t2 - .5) + .36 * (t4 - .5)) * calm) * mix(1., .88 + .24 * t3, fine);
  alb = mix(alb, alb * vec3f(1.16, .90, .66), ss(.42, .78, t2 * .6 + t1 * .4) * .7); alb *= 1. + .16 * (h31(vec3f(sg, s * 9., 3.)) - .5) * plate;
  var occ = fiOcc(ns, i.wp, .42); var gl = .15; var thin = .05; let worn = vn(p * vec3f(64., 40., 150.) + s * 23.);
  alb *= mix(vec3f(1.), vec3f(.86, .90, .90), head * up);
  // (the head: a pale worn rim, shade in the furrow inside it and at the foot of the round field that carries the eyes)
  let fu = (p.y - .0085) / .0034; let oe = (length(vec2f(ax / .0475, (p.z - .4263) / .050)) - 1.) / .13; let hu = head * up; occ *= (1. - .34 * hu * exp(0. - fu * fu)) * (1. - .30 * hu * exp(0. - oe * oe) * step(.010, p.y)); alb *= 1. + .30 * hu * ss(.0058, .0030, p.y) * (.5 + worn); alb *= mix(vec3f(1.), vec3f(1.12, .96, .84), plate * ss(5.5, 7.5, sg));
  // the plates: dark where one comes out from under the lip before it, worn pale at its own rear lip; the flanks lighter
  let lap = ss(.20, 0., ta) * plate; occ *= 1. - .55 * lap; alb *= 1. - .22 * lap; let lipn = ss(.84, .98, ta) * plate; alb *= 1. + lipn * ss(.30, .80, worn) * (.30 + .60 * t4); thin += .16 * lipn;
  let hw = select(mix(AD_WF[i32(sg)], AD_WR[i32(sg)], ta), .1, sg < .5 && ta <= 0.); let spur = ss(1.04, 1.16, ax / hw) * plate * step(5.5, sg); let edge = ss(.62, 1., ax / hw) * (1. - spur) * plate + ss(.70, 1., ax / .092) * head; thin += .22 * edge; alb *= 1. + .42 * edge * (.4 + t2);
  // (a spur is the horn of its own plate, ribbed along its length, darker to its tip)
  alb *= mix(1., .95 + .40 * vn(vec3f(ax * 260., p.z * 40., s * 9.)), spur); thin += .10 * spur; occ = mix(occ, fiOcc(ns, i.wp, .42), spur);
  alb *= 1. - .20 * ss(.026, .004, ax) * shell * up;
  // small half-moon scales: on a band of each plate of the back, over the whole of the belly, inside the rims of the head
  let gq = vec2f(p.x * 330., (.5 - p.z) * 330.) + 1.7 * vec2f(t2, t1); let gb = mix(ss(.28, .48, ta) * ss(.99, .84, ta) * mix(.55, .85, 1. - up), ss(.030, .012, p.y) * .6 + .05, head); let gA = arGrain(gq, s + sg, .74 * gb) * (plate + head) * (1. - eye) * fine * ss(.30, .60, abs(ns.y));
  let gB = arGrain(gq * .47 + 3.1, s + 7. + sg, .22) * ss(.35, .55, ta) * ss(.98, .88, ta) * plate * up * step(sg, 6.5) * near * ss(.30, .60, ns.y); alb *= 1. + .20 * gA + .20 * gB;
  // (what is under the head and the belly: between the plates it is dark)
  alb = mix(alb, base * 1.5 * (.72 + .5 * t2 + .3 * (t4 - .5)), und); occ *= mix(1., .66 + .34 * ss(-.014, -.024, p.y), und); occ *= 1. - .6 * und * ss(.008, .002, ax) * ss(.419, .425, p.z) * ss(.472, .461, p.z);
  // ---- the limbs: warmer than the back, the outer half of the blade thin and clear at its rim, dark in every joint
  let rim = ss(.010, .019, abs(dot(q3 - ${arV3(AD.swim)}, ${arV3(AD.swimB)}))) * blade; alb = mix(alb, base * mix(vec3f(1.02, .84, .68), vec3f(1.02, .90, .70), pad) * (.62 + (.60 * t2 + .44 * (t4 - .5)) * calm) * (1. + .40 * rim), limb); thin += limb * (.10 + .10 * blade + .34 * rim);
  let vein = blade * near * (1. - ss(.0, .0022, abs(dot(q3 - ${arV3(AD.swim)}, ${arV3(AD.swimB)}) + .004 * sin(p.x * 60.)))); alb *= 1. - .16 * vein;
  occ *= mix(1., .55 + .45 * ss(.045, .105, ax), leg); alb *= mix(vec3f(1.), vec3f(.94, .80, .62), jn * leg) * (1. - .25 * jn * pad); occ *= 1. - .26 * jn; let bs = dot(q3 - ${arV3(AD.swim)}, ${arV3(AD.swimD)}); occ *= 1. - .50 * blade * ss(.180, .1635, bs) * step(.1630, bs); alb *= 1. + .40 * blade * ss(.150, .161, bs) * step(bs, .1640) * worn; alb *= 1. - .30 * leg * ss(.45, .8, worn); thin *= 1. - .8 * jn;
  // the tail spike: darker, its edges worn
  alb *= mix(vec3f(1.), vec3f(.74, .66, .60), tel * ss(-.185, -.27, p.z)); occ *= 1. - .45 * tel * ss(-.190, -.180, p.z);
  // ---- the eyes: a smooth dark dome, the shell round it a little sunk and dark
  let ring = ss(1.7, 1.05, seaEyeR(eq, ${arF(AD.eK)})) * step(abs(dot(ev, ${arV3(AD.en)})), .016) * head * up; alb *= 1. - .30 * ring;
  alb = mix(alb, vec3f(.030, .026, .020) + alb * .10, max(eye, oc)); gl = mix(gl, .10, max(eye, oc)); thin *= 1. - max(eye, oc);
  let h = ((t2 - .5) * .0034 * (1. - .6 * limb) + (t4 - .5) * .0013 * near + (t3 - .5) * .00035 * fine + .0003 * gA + .0005 * gB + .0004 * blade * near * arGrain(vec2f(p.x * 420., p.z * 420.), s, .4)) * (1. - max(eye, oc)); let N = fiRelief(ns, i.wp, h * .16);
  let c = fiLit(i.wp, N, ns, alb, occ, thin, gl) + arEyeShine(ns, i.wp) * eye;
  return fin(fog(c, i.wp, z));
}
// Its shade on the mud, soft: only under those that swim low over free mud. Three discs: the body, the hind body, the paddles
@vertex fn vsAdShade(i: VI) -> VO {
  var o: VO; o.cp = vec4f(0., 0., -1., 1.); let m = adMove(i.a, i.b, g.cam.w); let sz = i.b.z; let T = normalize(m.T.xz); let S = vec2f(T.y, 0. - T.x); let hh = max(m.p.y - cbFloor(m.p.xz), 0.); let dist = distance(m.p, g.cam.xyz);
  if (dist > 8. || hh > .8) { return o; }
  let k = round(i.n.w * 8.); var ce = vec2f(0., .29); var hw = vec2f(.14, .24); if (k > .5) { ce = vec2f(0., -.10); hw = vec2f(.055, .32); } if (k > 1.5) { ce = vec2f(0., .37); hw = vec2f(.27 + .04 * cos(m.bp) * m.amp, .10); }
  let gr = .5 * hh; let P = m.p.xz + (0. - g.sun.xz) / g.sun.y * hh + (S * (ce.x + i.p.x * (hw.x + gr)) + T * (ce.y + i.p.z * (hw.y + gr))) * sz;
  o.wp = vec3f(P.x, cbFloor(P) + .0022 + .0010 * dist, P.y); o.op = i.p; o.n = vec3f(0., 1., 0.); o.sd = i.b.x; let gap = cbGapS(P + g.sun.xz / g.sun.y * (0. - o.wp.y), g.cam.w);
  o.lt = mix(.62, .50, step(1.5, k)) * mix(.55, 1., gap) / (1. + 3. * hh) * ss(.8, .35, hh) * ss(8., 6., dist) * exp(-.15 * dist); o.cp = g.vp * vec4f(o.wp, 1.);
  return o;
}
@fragment fn fsAdShade(i: VO) -> @location(0) vec4f { return vec4f(0., 0., 0., i.lt * ss(1., .1, length(i.op.xz))); }
`;
function meshAdShade() { const m = new Mesh(); for (let j = 0; j < 3; j++) { const c = m.v(0, 0, 0, j / 8), r = []; for (let k = 0; k < 14; k++) r.push(m.v(sin(k / 14 * TAU), 0, cos(k / 14 * TAU), j / 8)); for (let k = 0; k < 14; k++) m.tri(c, r[k], r[(k + 1) % 14]); } return m.build(); }

// ---------------------------------------------------------------- what it does, in JavaScript
// adMove of the shader once more. (adPlace: only where it is, GK[0..2])
let adPlace = 0;
const adYJ = (x, z, V, ex) => { const y0 = cbFloor(x, z) + V, r = max(-0.46 - y0, 0.03); return y0 + ex / (1 + ex / r); };
const adMove = (a, i) => {
  const t = GK[60], s = a[i + 4], sz = a[i + 6], at = floor(a[i] / 4096), o = a[i] - at * 4096, n = a[i + 1], h = a[i + 2], dr = a[i + 5] < 0 ? -1 : 1, pI = round(abs(a[i + 5]) / h * 4096), v = pI * h / 4096;
  const kc = (196 + floor(Math.fround(seaH(s, 57.1) * 140))) / 4096, P = 1 / kc, cy = t * kc + seaH(s, 131.3), x = cy - floor(cy);
  const xs = 0.17 + 0.20 * seaH(s, 41.3), u1 = x / 0.11, u2 = (x - xs) / 0.11, w = beSJ(u1) - beSJ(u2), ds = 0.42 * v, dA = -ds * P * (0.11 * (beRampJ(u1) - beRampJ(u2)) - x * xs), dA1 = -ds * (w - xs);
  const f1 = 0.022 + 0.013 * seaH(s, 5.3), f2 = 0.055 + 0.02 * seaH(s, 9.7), f3 = 0.017 + 0.01 * seaH(s, 13.9), f4 = 0.030 + 0.02 * seaH(s, 17.3);
  const t1 = t * f1 + seaH(s, 23.7), t2 = t * f2 + seaH(s, 29.3), t3 = t * f3 + seaH(s, 37.9), t4 = t * f4 + seaH(s, 43.1), a1 = TAU * t1, a2 = TAU * t2, a3 = TAU * t3, a4 = TAU * t4;
  const lw = 0.10 * sin(a1) + 0.03 * sin(a2), lw1 = TAU * (0.10 * f1 * cos(a1) + 0.03 * f2 * cos(a2)), lw2 = -TAU * TAU * (0.10 * f1 * f1 * sin(a1) + 0.03 * f2 * f2 * sin(a2));
  const sL = round((seaH(s, 71.9) - 0.5) * 512) / 512, of0 = dA + 0.16 * sin(a3), va = v + dA1 + TAU * 0.16 * f3 * cos(a3);
  const u = at + dr * (t * pI / 4096 + of0 / h), rn = floor(u / n); SK[9] = u - rn * n; const kk = min(floor(SK[9]), n - 1), f = SK[9] - kk; seaAt(o, n);
  const dl = sqrt(SK[3] * SK[3] + SK[5] * SK[5]), Tx = SK[3] / dl * dr, Tz = SK[5] / dl * dr, Sx = Tz, Sz = -Tx, ks = (SK[6] * Sx + SK[8] * Sz) / (dl * dl), du = dr * va / h, gw = SK[10], lat = (sL + lw) * gw, lat1 = (sL + lw) * SK[11] * du + gw * lw1;
  const vf = va * dl / h * (1 - lat * ks), vx = Tx * vf + Sx * lat1, vz = Tz * vf + Sz * lat1, lev = sqrt(vx * vx + vz * vz), Hx = vx / lev, Hz = vz / lev, X = SK[0] + Sx * lat, Z = SK[2] + Sz * lat;
  const ex = a[i + 7] + 0.035 * (1 + sin(a4)); if (adPlace) { GK[0] = X; GK[1] = adYJ(X, Z, SK[1], ex); GK[2] = Z; return; }
  const ex1 = 0.035 * TAU * f4 * cos(a4) / lev * 0.06, V1 = SK[4] * du / lev * 0.06, y0 = adYJ(X + Hx * 0.06, Z + Hz * 0.06, SK[1] + V1, ex + ex1), y1 = adYJ(X - Hx * 0.06, Z - Hz * 0.06, SK[1] - V1, ex - ex1), sl = clamp((y0 - y1) / 0.12, -0.6, 0.6), l = sqrt(1 + sl * sl);
  const kl = clamp(ks / (1 - lat * ks) + gw * lw2 / max(lev * lev, 0.0025), -2, 2), st = v / (round(v / (sz * adStride(s)) * 256) / 256), q = 2 * (o - AD_O + kk), e = 2 * (o - AD_O + n), qx = AD_Q[q] + (AD_Q[q + 2] - AD_Q[q]) * f, qy = AD_Q[q + 1] + (AD_Q[q + 3] - AD_Q[q + 1]) * f;
  const bd = v * t + of0 + dr * qy - sL * qx + rn * (dr * AD_Q[e + 1] - sL * AD_Q[e]), bc = bd / st + s * 7.3, bp = TAU * seaFr(bc), amp = 1 - 0.94 * w, sg = 0.11 * amp, S = -st * sg / TAU * sin(bp + 0.5);
  GK[3] = Hx / l; GK[4] = sl / l; GK[5] = Hz / l; GK[0] = X + GK[3] * S; GK[1] = 0.5 * (y0 + y1) + GK[4] * S; GK[2] = Z + GK[5] * S; GK[6] = kl; GK[7] = lev / v * (1 - sg * cos(bp + 0.5)); GK[8] = bp; GK[9] = amp; GK[10] = w;
  GK[11] = 0.06 * sin(a2 + 2) + 0.12 * w; GK[12] = clamp(1.3 * kl * sz, -0.35, 0.35) + 0.05 * sin(a2); GK[13] = -clamp(0.55 * kl, -0.42, 0.42); GK[14] = bd + S;
  GK[16] = cy; GK[17] = (u1 >= 1) + (u1 >= 2) + (u2 >= 0) + (u2 >= 1); GK[18] = bc; GK[19] = t1; GK[20] = t2; GK[21] = t3; GK[22] = t4; GK[23] = u;
};
// For the checks: tools/motion.mjs (see there for what each part means). What beats is the pair of paddles: the tip of one swings
// 0.14 body lengths and its blade turns by 77 degrees
const adQa = {
  fn: 'adMove', js: seaQaJs(adMove),
  clocks: ['a turn ends and the next begins', 'a turn: it glides, rows again, rows', 'a stroke of the paddles ends', 'the first wave of its wandering', 'the second', 'the wave ahead and back', 'the wave up and down', 'the next point of its way'],
  plain: () => GK[10] < 0.01, round: (a, i) => a[i + 1] * a[i + 2] / abs(a[i + 5]), len: (a, i) => a[i + 1] * a[i + 2], cruise: (a, i) => abs(a[i + 5]), stride: (a, i) => a[i + 6] * adStride(a[i + 4]),
  tail: 0.14, tailDeg: 77, jaw: 0.2, jawDeg: 40, fin: 0.3, keep: { depth: [0.45, 8], beat: 0.15 },
};
// (for tools/turntable.mjs: a time from T on at which it has just begun to row again)
const adNextRow = (a, i, T) => { let was = 1; for (let t = T; t < T + 60; t += 0.1) { GK[60] = t; adMove(a, i); const on = GK[10] < 0.01; if (on && !was) return t; was = on; } return T; };

// ---------------------------------------------------------------- zoo
// One animal: a line from the tip of its tail to its nose, as the shader draws it. Runs every frame, allocates nothing
const zooAdelo = (a, i) => {
  GK[60] = F[TIME]; adMove(a, i); const z = a[i + 6]; for (let q = 0; q < 3; q++) { ZP[q] = GK[q] - 0.5 * z * GK[3 + q]; ZP[3 + q] = z * GK[3 + q]; } ZP[7] = 0.16 * z;
};
const adWhere = (d, o) => { GK[60] = F[TIME]; adPlace = 1; adMove(d, o); adPlace = 0; ZP[0] = GK[0]; ZP[1] = GK[1]; ZP[2] = GK[2]; };
const ADELO = kind({ id: 'adelophthalmus', mesh: () => meshAdelo(), lod: () => meshAdelo(1), lodFrom: 2.6, far: 14, wide: 0.2, where: adWhere, wgsl: S_ARM + S_ADELO, vs: 'vsAdelo', fs: 'fsAdelo' });
const ADSHADE = kind({ glass: 1, mesh: meshAdShade, vs: 'vsAdShade', fs: 'fsAdShade' });
