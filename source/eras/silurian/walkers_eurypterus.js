// Silurian, step 5 of docs/briefs/silurian-plan.md: the sea scorpion of the mud. Eurypterus tetragonophthalmus,
// 13 to 23 cm: mesh, shaders, what it does (in WGSL and again in JavaScript), its shadow, the puff of mud where
// it takes off and lands, its shed skins, and where it is for the zoo.
// Its outline is measured on Holm 1898, plate 1, figure 1 (the animal from above, put together from the skins
// etched out of the rock of Saaremaa), and checked against Nieszkowski 1858, plates I and II: both are named in
// docs/research/silurian/eurypterus.md, with the figures. Counted there, not from memory: a head shield, twelve
// plates of the trunk (the first six wide, the seventh narrowing, four rings, a last one with a lobe at each
// side of the tail spike) and the tail spike; six pairs of limbs (a pair of small claws under the head, three
// short legs with long spines, a longer slender leg, a paddle). All measures in body lengths: 1 is from the
// front of the head shield to the tip of the tail spike.
// What the plates do not give and is an estimate here: every height (they show the animal pressed flat; the
// heights are after the hunter's, swimmers_erettopterus.js, with a rounder hind body), which legs carry it (the
// last three pairs; the first is held over the mud and rakes it when the animal feeds), how it walked and how
// it swam, how far an eye bulges, and every colour (none is known: a dull olive grey brown, paler below, no
// pattern).
// The mesh: nose at +z, y up from the ground it stands on (the edge of the body EU_Y over it), the head shield
// from z = 0.343 to 0.5, the plates to -0.236, the tail spike to -0.5. Every plate is a piece of its own, as the
// hunter's are; every limb a row of hard pieces with a step at each joint (erPiece there). aux says what a
// vertex belongs to (EU_LV), as whole numbers of 127ths; the four legs are 80, 83, 86 and 89

const EU_LV = { head: 0, terg: 6, post: 13, tel: 19, oc: 32, und: 38, chel: 45, leg: 80, pad: 102, blade: 109 };
const EU_AUX = Object.fromEntries(Object.entries(EU_LV).map(([k, v]) => [k, v / 127]));
// how high the edge of the body is over the ground when it stands, and where along the body it turns on the
// spot: between its legs, which are all under the head
const EU_Y = 0.045, EU_ZC = 0.42;
// where the plates of the trunk begin and end, half their width at the front and at the rear (the rear corners of
// the hind ones stand out: the outline is toothed), how high the back stands over the edge and how deep the
// belly hangs under it
const EU_ZB = [0.343, 0.304, 0.270, 0.233, 0.196, 0.157, 0.115, 0.068, 0.023, -0.030, -0.089, -0.161, -0.236];
const EU_WF = [0.114, 0.117, 0.121, 0.1225, 0.121, 0.116, 0.093, 0.0725, 0.061, 0.052, 0.045, 0.037];
const EU_WR = [0.117, 0.121, 0.1225, 0.121, 0.116, 0.104, 0.077, 0.0625, 0.054, 0.0495, 0.041, 0.034];
const EU_HU = [0.040, 0.041, 0.041, 0.040, 0.038, 0.036, 0.033, 0.030, 0.027, 0.025, 0.022, 0.019];
const EU_HD = [0.026, 0.027, 0.027, 0.026, 0.025, 0.024, 0.023, 0.022, 0.020, 0.018, 0.016, 0.014];
// The limbs, all for one side (x is mirrored for the other). A leg: the line it follows from where it leaves the
// body under the head, out under the edge of the shield, over its knee and down to its foot; where along that
// line its joints are; how thick it is at its root. The first is held over the mud. The paddle: its root, the
// way it points, the way its blade is wide, and how long its stalk is. hz, hind: where the hind body begins to
// bend and how long it is. eye and what follows: see seaEyeAt in swimmers.js
const EU_LEGS = [
  { S: [[0.022, 0.029, 0.470], [0.046, 0.033, 0.497], [0.058, 0.036, 0.526], [0.064, 0.014, 0.548]], J: [0, 0.50, 0.68, 0.84, 1], r: 0.0050 },
  { S: [[0.028, 0.029, 0.452], [0.078, 0.035, 0.474], [0.098, 0.044, 0.500], [0.108, 0.002, 0.518]], J: [0, 0.50, 0.66, 0.82, 1], r: 0.0056 },
  { S: [[0.034, 0.029, 0.432], [0.098, 0.035, 0.443], [0.128, 0.047, 0.455], [0.152, 0.002, 0.463]], J: [0, 0.48, 0.63, 0.77, 0.89, 1], r: 0.0060 },
  { S: [[0.040, 0.029, 0.410], [0.107, 0.035, 0.418], [0.158, 0.050, 0.402], [0.202, 0.002, 0.384]], J: [0, 0.34, 0.46, 0.57, 0.68, 0.79, 0.90, 1], r: 0.0062 },
];
const EU = {
  swim: [0.062, 0.034, 0.372], swimD: [0.9463, 0, -0.3233], swimB: [-0.3233, 0, -0.9463], stalk: 0.146,
  hz: 0.068, hind: 0.304,
  eye: [0, 0, 0], ea: [0, 0, 1], eb: [0, 1, 0], en: [1, 0, 0], eA: 0.0235, eB: 0.0105, eK: -0.8, eH: 0.0066,
};
// The head shield at t (0 at its rear edge, 1 at its front) and at the angle f round it. Its outline is the
// plate's: widest at the rear, the sides drawing in a little, a broad round front. A low dome above, nearly flat
// below, a narrow raised rim along its edge (the plate shows the rim; how high it is is an estimate)
const euHead = (t, f) => {
  const k = pow(max(1 - t * t * t, 0), 0.6), w = 0.112 * (1 - 0.045 * t) * pow(max(1 - pow(t, 3.2), 0), 0.36);
  const hu = 0.040 * (0.86 + 0.14 * sstep(0.9, 0.3, t)) * k, hd = 0.020 * k + 0.002 * (1 - t);
  const c = cos(f), s = sin(f), x = w * Math.sign(c) * pow(abs(c), 0.72);
  const top = hu * pow(max(s, 0), 0.9) + k * (0.0022 * exp(-pow((s - 0.09) / 0.06, 2)) - 0.0018 * exp(-pow((s - 0.27) / 0.08, 2)));
  return [x * (1 + 0.03 * exp(-s * s / 0.0081)), EU_Y + (s >= 0 ? top : -hd * pow(-s, 0.8)), 0.343 + 0.157 * t];
};
// One cross-section of the plate j of the trunk, at u along it (0 at its front, 1 at its rear), sc times its
// size: a closed loop, one point for every angle of F. The first six plates are wide and flat, the hind ones
// rounder. lip (0 to 1): the ring is part of the rear margin, whose corners are drawn back (those of the last
// plate far back and out: the two lobes beside the tail spike)
const euRing = (j, u, sc, F, dy, lip) => {
  const zf = EU_ZB[j], L = zf - EU_ZB[j + 1], w = mix(EU_WF[j], EU_WR[j], clamp(u, 0, 1)) * sc + (j === 11 ? 0.007 * lip : 0);
  const hu = EU_HU[j] * sc, hd = EU_HD[j] * sc, ex = j < 6 ? 0.74 : j < 7 ? 0.80 : 0.88, ep = j < 6 ? 0.10 : j < 11 ? 0.24 : 0.44;
  return F.map((f) => {
    const c = cos(f), s = sin(f), x = w * Math.sign(c) * pow(abs(c), ex) * (1 + 0.04 * exp(-s * s / 0.0081));
    return [x, EU_Y + (s >= 0 ? hu * pow(s, j === 11 ? mix(0.9, 0.42, lip) : 0.9) : -hd * pow(-s, 0.8)) + dy, zf - u * L - lip * L * (ep * pow(abs(c), j === 11 ? 2.4 : 6) - 0.04 * s * s * (s > 0 ? 1 : 0.4))];
  });
};

function meshEurypterus(lo) {
  const m = new Mesh(), A = EU_AUX, LV = EU_LV;
  const unit = (v) => { const l = hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], crs = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  // --- the eyes. Kidney-shaped, on the upper side of the shield, their middles 43 % of its length from its front
  // and half way from the midline to its edge, the hollow side toward the midline, 0.047 long and 0.019 wide
  // (measured on Holm's plate; "tetragonophthalmus" is "four-cornered eye"). The shield itself rises to a low
  // dome there (seaEyeAt and seaEyeLift in swimmers.js): no piece of its own, no rim, no line
  seaEyeAt(EU, euHead, 0.57, 1.17, 0.03, 0.06);
  const hp = (t, f) => (lo ? euHead(t, f) : seaEyeLift(euHead(t, f), EU));
  // --- the head shield: one closed shell. Where the eyes are, its points stand closer (FH, TH)
  const F0 = erAng(lo ? 14 : 26), band = Array.from({ length: 14 }, (_, k) => 0.99 + k * 0.028);
  const FH = lo ? F0 : F0.filter((f) => !(f > 0.96 && f < 1.384) && !(f > PI - 1.384 && f < PI - 0.96)).concat(band, band.map((f) => PI - f)).sort((a, b) => a - b);
  const TH = lo ? [0, 0.35, 0.65, 0.85, 0.95, 0.998] : [0, 0.1, 0.2, 0.3].concat(Array.from({ length: 20 }, (_, k) => 0.405 + k * 0.0175), [0.80, 0.86, 0.91, 0.945, 0.97, 0.985, 0.998]);
  erLoft(m, [FH.map((f) => { const p = euHead(0, f); return [p[0] * 0.92, EU_Y + (p[1] - EU_Y) * 0.90 - 0.001, 0.3455]; })].concat(TH.map((t) => FH.map((f) => hp(t, f)))), A.head, true, true);
  // --- the two simple eyes: side by side on the midline between the compound eyes, on a small node (the plate)
  if (!lo) {
    const hy = (x, z) => { const t = (z - 0.343) / 0.157, w = 0.112 * (1 - 0.045 * t) * pow(max(1 - pow(t, 3.2), 0), 0.36); return euHead(t, Math.acos(min(pow(abs(x) / w, 1 / 0.72), 1)))[1]; };
    const oz = 0.4325, nb = (x, z) => { const r2 = min(x * x / 1.0e-4 + (z - oz) * (z - oz) / 0.8e-4, 1); return 0.0019 * (1 - r2) * (1 - r2) - 0.0005 * r2 * r2; };
    erLoft(m, [1, 0.82, 0.62, 0.42, 0.22].map((r) => Array.from({ length: 16 }, (_, k) => { const x = 0.0100 * r * cos(k / 16 * TAU), z = oz + 0.0089 * r * sin(k / 16 * TAU); return [x, hy(x, z) + nb(x, z), z]; })), A.head, false, true);
    for (const sx of [1, -1]) erLoft(m, [1, 0.72, 0.4].map((r) => Array.from({ length: 10 }, (_, k) => { const x = 0.0036 * sx + 0.0024 * r * cos(k / 10 * TAU), z = oz + 0.0004 + 0.0024 * r * sin(k / 10 * TAU); return [x, hy(x, z) + nb(x, z) + 0.0009 * pow(1 - r * r, 0.7) - 0.0002, z]; })), A.oc, false, true);
  }
  // --- the twelve plates of the trunk, each from a front that is drawn in under the lip of the plate before it to
  // a rear lip with a thickness. The lip lies on the plate behind it, a step of a third of a millimetre on the back
  // of a large animal: when it stood out by twice that, every plate ended in a hoop that stood over the back
  // (Mario, 2026-12-29)
  for (let j = 0; j < 12; j++) {
    const F = erAng(lo ? (j < 7 ? 12 : 8) : j < 7 ? 24 : 16);
    const T = lo ? [[-0.2, 0.93, -0.002, 0], [0, 0.974, 0, 0], [1, 1.006, 0.0003, 1], [0.9, 0.955, -0.001, 1]]
      : [[-0.22, 0.93, -0.0020, 0], [-0.02, 0.972, -0.0006, 0], [0.3, 0.994, 0, 0], [0.75, 1.001, 0.0001, 0.5], [0.95, 1.006, 0.0003, 1], [0.99, 1.002, 0.0001, 1], [1.0, 0.990, -0.0004, 1], [0.92, 0.958, -0.0012, 1]];
    erLoft(m, T.map(([u, sc, dy, lip]) => euRing(j, u, sc, F, dy, lip)), j < 7 ? A.terg : A.post, true, true);
  }
  // --- the tail spike: out from under the last plate, straight, tapering evenly to a point; it droops to the
  // ground. Its cross-section is Holm's (1898, page 53: four-edged, "like a railway rail, but upside down"): the
  // upper side broad and hollow as a gutter between two sharp edges that stand out as wings, the under side a
  // third as wide at the root and one keel towards the tip. 0.036 wide at the root (measured on his plate 1); how
  // deep it is, is an estimate. The saw teeth of its edges (a millimetre and less) are not built
  {
    const V = lo ? [0, 0.15, 0.5, 0.85, 1] : [0, 0.04, 0.12, 0.25, 0.4, 0.55, 0.7, 0.82, 0.92, 0.98, 1];
    const Q = lo ? [[1, 0], [0.4, -0.15], [-0.4, -0.15], [-1, 0], [-0.3, -0.9], [0.3, -0.9]]
      : [[1, 0], [0.62, -0.10], [0.3, -0.19], [0, -0.22], [-0.3, -0.19], [-0.62, -0.10], [-1, 0], [-0.55, -0.32], [-0.33, -0.78], [0, -1], [0.33, -0.78], [0.55, -0.32]];
    erLoft(m, V.map((v) => Q.map(([px, py]) => {
      const a = (0.0175 * (1 - v) + 0.0008) * (0.62 + 0.38 * sstep(0, 0.1, v)), b = 0.011 * pow(1 - v, 0.8) + 0.001;
      return [a * px * (py < -0.5 ? 1 - 0.75 * v : 1), mix(EU_Y, 0.012, pow(v, 1.3)) + 0.6 * b + 1.5 * b * py, -0.226 - 0.274 * v];
    })), A.tel, true, true);
  }
  const X = [1, 0, 0], Y = [0, 1, 0];
  for (const sx of [1, -1]) {
    // --- four legs. Each a row of hard pieces, straight from joint to joint, thinner from piece to piece, the
    // last one a point. The first three carry long spines on their under side (the plate: "long spines"; two to
    // a piece is an estimate), the fourth is longer and has none. Their first pieces are flat lobes on the under
    // side of the head that run in to the mouth
    EU_LEGS.forEach((G, j) => {
      const S = G.S.map((p) => [p[0] * sx, p[1], p[2]]);
      if (lo) { erTube(m, curve(S, 6), (k) => 1.42 * mix(G.r, G.r * 0.4, k / 6) * (k > 5 ? 0.4 : 1), 5, (LV.leg + 3 * j) / 127); return; }
      const C = curve(S, 40), J = G.J.map((f) => C[round(f * 40)]), np = J.length - 1;
      let up = [0.31, 0.9, 0.3];
      for (let k = 0; k < np; k++) {
        const t = unit(sub(J[k + 1], J[k])), a = unit(crs(up, t)), b = crs(t, a), r = 1.42 * mix(G.r, G.r * 0.46, k / (np - 1)); up = b;
        erPiece(m, J[k], J[k + 1], a, b, (u) => { const sw = k < np - 1 ? 1 + 0.2 * sstep(0.45, 1, u) : 1; return [r * 0.86 * sw, r * sw]; }, LV.leg + 3 * j, 8, { end: k === np - 1 ? 'tip' : '' });
        // a pair of long spines at the far end of every piece after the first, one to the front and one to the
        // rear, the rear one the stronger, bent a little down (Holm 1898, page 14); 1.5 to 2 times as long as the
        // leg is thick (measured on his plates 3 and 4). Round, from a small base
        if (j < 3 && k > 0 && k < np - 1) for (const e of [1, -1]) {
          const h = (j === 0 ? 0.017 : 0.025) * (1 - 0.1 * k) * (e < 0 ? 1 : 0.8), rb = 0.30 * r, aux = (LV.leg + 3 * j) / 127;
          const o = [0, 1, 2].map((q) => J[k][q] + (J[k + 1][q] - J[k][q]) * 0.84 - b[q] * r * 0.5 + a[q] * e * r * 0.55);
          const d = unit([0, 1, 2].map((q) => 0.5 * t[q] - 0.5 * b[q] + 0.75 * e * a[q])), e1 = unit(crs(d, b)), e2 = crs(d, e1);
          const ring = (s, rr, dn) => Array.from({ length: 5 }, (_, i) => m.v(...[0, 1, 2].map((q) => o[q] + d[q] * h * s + rr * (cos(i / 5 * TAU) * e1[q] + sin(i / 5 * TAU) * e2[q]) - (q === 1 ? dn : 0)), aux));
          const R0 = ring(0, rb, 0), R1 = ring(0.5, rb * 0.6, 0.05 * h), tip = m.v(o[0] + d[0] * h, max(o[1] + d[1] * h - 0.15 * h, 0.003), o[2] + d[2] * h, aux);
          for (let i = 0; i < 5; i++) { const i2 = (i + 1) % 5; m.quad(R0[i], R0[i2], R1[i2], R1[i]); m.tri(R1[i], R1[i2], tip); }
        }
      }
    });
    // --- the paddle: three broad short pieces beyond the edge of the shield and an oval blade of two, with a
    // small last piece in a notch at its tip (the plate). Drawn lying flat; the shader rows with it
    const D = EU.swimD, B = EU.swimB, U = [0, 1, 0];
    const at = (s, e = 0) => [(EU.swim[0] + D[0] * s + B[0] * e) * sx, EU.swim[1], EU.swim[2] + D[2] * s + B[2] * e], Bm = [B[0] * sx, B[1], B[2]];
    if (lo) {
      const SW = [[-0.004, 0.006, 0.005], [0.03, 0.0135, 0.0078], [0.09, 0.016, 0.007], [0.146, 0.0165, 0.006], [0.165, 0.021, 0.0048], [0.215, 0.028, 0.0038], [0.262, 0.022, 0.003], [0.283, 0.003, 0.001]];
      erLoft(m, SW.map(([s, wb, wn]) => erOval(at(s), Bm, U, wb, wn, 6, s > EU.stalk + 0.004 ? -0.4 : 0)), (k) => (SW[k][0] > EU.stalk + 0.001 ? A.blade : A.pad), true, true);
    } else {
      [[-0.004, 0.037, 0.0125, 0.0135, 0.0080], [0.035, 0.070, 0.0135, 0.0150, 0.0074], [0.068, 0.106, 0.0150, 0.0170, 0.0068], [0.104, 0.149, 0.0168, 0.0185, 0.0062]]
        .forEach(([s0, s1, w0, w1, th]) => erPiece(m, at(s0), at(s1), Bm, U, (u) => [mix(w0, w1, u), th * (1 - 0.08 * u)], LV.pad, 10, { col: 0.45 }));
      erPiece(m, at(0.146), at(0.216), Bm, U, (u) => [mix(0.0160, 0.0320, sstep(0, 0.85, u)), mix(0.0052, 0.0038, u)], LV.blade, 16, { egg: -0.4, col: 0.45 });
      erPiece(m, at(0.213), at(0.283), Bm, U, (u) => [0.0325 * pow(max(1 - pow(u, 2.6), 0), 0.55) + 0.0004, 0.0036 * (1 - 0.6 * u) * pow(max(1 - pow(u, 4), 0), 0.5) + 0.0003], LV.blade, 16, { end: 'round', egg: -0.4 });
      erPiece(m, at(0.268, -0.004), at(0.284, -0.005), Bm, U, (u) => [0.0052 * pow(max(1 - pow(u, 3), 0), 0.5) + 0.0004, 0.0022], LV.blade, 8, { end: 'round' });
      // --- the first pieces of the limbs (coxae): flat plates on the under side of the head that lap like roof
      // tiles and run in to the mouth; those of the paddles are two broad plates that cover its rear half
      // (Nieszkowski 1858, plate II; Holm 1898, plate 2, where one is 0.088 by 0.10). How thick they are is an
      // estimate. Pi: its end at the mouth, Po: where the leg comes out of it; wi, wo: its half widths there
      const coxa = (Pi, Po, wi, wo, th, n) => {
        const t = unit(sub(Po, Pi)), Bv = unit(crs([0, 0.95, -0.31], t)), Uv = crs(t, Bv);
        erLoft(m, [-0.03, 0, 0.12, 0.35, 0.65, 0.9, 1, 1.03].map((u) => {
          const g = pow(max(1 - pow(abs(2 * u - 1), 6), 0), 0.5);
          return erOval([0, 1, 2].map((q) => Pi[q] + (Po[q] - Pi[q]) * u), Bv, Uv, mix(wi, wo, sstep(0, 1, u)) * (0.35 + 0.65 * g), th * (0.4 + 0.6 * g), n);
        }), A.und, true, true);
      };
      EU_LEGS.forEach((G, j) => coxa([0.0035 * sx, 0.0236 - 0.0006 * j, 0.449 - 0.011 * j], [(G.S[0][0] + 0.010) * sx, 0.0268, G.S[0][2] - 0.001], 0.0052, 0.0098, 0.0030, 10));
      coxa([0.0050 * sx, 0.0226, 0.392], [0.078 * sx, 0.0300, 0.368], 0.0200, 0.0300, 0.0042, 14);
      // --- a small claw under the front of the head (chelicera), of two pieces
      erPiece(m, [0.008 * sx, 0.0265, 0.476], [0.009 * sx, 0.0225, 0.493], [sx, 0, 0], unit(crs(unit([0.001 * sx, -0.004, 0.017]), [sx, 0, 0])), () => [0.0030, 0.0030], LV.chel, 6, {});
      erPiece(m, [0.009 * sx, 0.0228, 0.492], [0.009 * sx, 0.0195, 0.506], [sx, 0, 0], unit(crs(unit([0, -0.0033, 0.014]), [sx, 0, 0])), () => [0.0024, 0.0024], LV.chel, 6, { end: 'tip' });
    }
  }
  // --- the plate behind the mouth (metastoma): an oval, between the roots of the paddles (Nieszkowski, plate II)
  if (!lo) erLoft(m, [[-0.03, 0.0040], [0, 0.0100], [0.12, 0.0165], [0.35, 0.0205], [0.6, 0.0195], [0.85, 0.0140], [1, 0.0070], [1.03, 0.0030]].map(([t, w]) => erOval([0, 0.0198, 0.407 - 0.077 * t], X, Y, w, 0.0022 * min(w / 0.010, 1), 14)), A.und, true, true);
  return m;
}

// ---------------------------------------------------------------- shaders
// The figures of its motion (all estimates: how it walked and swam is in no fossil). v0, v1: its pace, in body
// lengths a second; rp: the way a turn on the spot counts for, by its angle; ta: the seconds in which it sets out
// and stops; tl: those in which lifted feet are put down where it stands; lam: about a step; be: the share of a
// step a foot is on the ground; lf: how high a foot is lifted; bend: the way over which the hind body follows a
// turn; w0, wc: its shortest stop and what each class adds (no two neighbours are of one class, and 7 wc apart
// two stops are of one class again: see makeEurypterus below).
// A flight takes tf seconds: it crouches until t0, sets off over tr, swims, slows down from t1 over tr1 and has
// landed at tland; its way is tq times its speed. It rises over d1 body lengths of its way and sinks over the
// last d2; dc, cr: the crouch and the way over which it is left; dip: how far it gives at the knees as it lands.
// pause: what a flight adds to the corner it starts from (tf, twice tl and ta). A round without flights takes
// as long as one with two: its four stops are each half a pause longer
const EUF = { v0: 0.18, v1: 0.10, rp: 0.5, ta: 0.35, tl: 0.25, lam: 0.13, be: 0.65, lf: 0.022, bend: 0.5, w0: 1.1, wc: 0.25,
  tf: 6.15, t0: 0.45, tr: 0.9, t1: 4.30, tr1: 1.3, tland: 5.6, tq: 4.05, d1: 2.2, d2: 3.0, dc: 0.4, cr: 0.012, dip: 0.010, zp: 0.2, far: 22 };
EUF.pause = EUF.tf + 2 * EUF.tl + EUF.ta;
// (how large the round of one of a gathering is against a whole one)
EUF.feed = 0.36;
meshEurypterus(1);   // (sets EU.eye for the shader below)
const S_EURY = /*wgsl*/`
const EU_HIP = array<vec3f, 4>(${EU_LEGS.map((G) => erV3(G.S[0])).join(',')});
const EU_FT = array<vec3f, 4>(${EU_LEGS.map((G) => erV3(G.S[3])).join(',')});
const EU_PH = array<f32, 4>(0., .67, .33, 0.);
const EU_ZB = array<f32, 13>(${EU_ZB.map(erF).join(',')});
// What one animal is, from its instance. a = where the middle of its round is (x, y, z) and how far it gets from
// there; b = the angle of the way it flies, how far it flies (metres; 0: never), its length, and four things in
// one number: its seed (the fraction), its class (0 to 6), 8 more if it walks its round the other way and 16
// more if it is one of a gathering. Its round is a four-sided figure of its own, about three body lengths
// across (one of a gathering: EUF.feed of that, so that they can feed side by side): two sides along the way it
// flies and two across it. w, g: the corners (-w.x, -g.x), (-w.y, g.y), (w.z, g.y), (w.w, -g.x); f0, f2: the angles of
// the first and the third side; tr, d: the way of the turn at each corner and the length of the side after it;
// dw: how long it stands at each corner; S: the way of a round, C: its seconds; lam: a step (a round is a whole
// number of them); P: the pause of a flight; two: it flies in two rounds of four, not in one; hf: how high it
// flies; nst: the strokes of a flight
struct EuW { sd: f32, L: f32, dir: f32, b0: f32, RL: f32, v: f32, w: vec4f, g: vec2f, f0: f32, f2: f32, tr: vec4f, d: vec4f, dw: vec4f, S: f32, C: f32, lam: f32, P: f32, two: f32, hf: f32, nst: f32 };
fn euOf(a: vec4f, b: vec4f) -> EuW {
  var w: EuW; let c00 = floor(b.w); let fe = step(15.5, c00); let c0 = c00 - 16. * fe; let mir = step(7.5, c0); let c = c0 - 8. * mir; let s = b.w - c00;
  let rs = 1. - ${erF(1 - EUF.feed)} * fe;
  w.sd = s; w.L = b.z; w.dir = 1. - 2. * mir; w.b0 = b.x; w.RL = b.y / b.z;
  w.v = ${erF(EUF.v0)} + ${erF(EUF.v1)} * seaH(s, 7.3);
  w.w = rs * (vec4f(.7) + vec4f(seaH(s, 11.1), seaH(s, 13.7), seaH(s, 17.3), seaH(s, 19.9)));
  w.g = rs * (vec2f(.6) + .8 * vec2f(seaH(s, 23.1), seaH(s, 29.3)));
  let gg = w.g.x + w.g.y;
  w.f0 = atan2(gg, w.w.x - w.w.y); w.f2 = atan2(0. - gg, w.w.w - w.w.z);
  w.tr = ${erF(EUF.rp)} * vec4f(3.1415927 - w.f0, w.f0, 0. - w.f2, 3.1415927 + w.f2);
  w.d = vec4f(length(vec2f(w.w.x - w.w.y, gg)), w.w.y + w.w.z, length(vec2f(w.w.w - w.w.z, gg)), w.w.x + w.w.w);
  w.P = select(0., ${erF(EUF.pause)}, b.y > 0.);
  w.dw = vec4f(${erF(EUF.w0)} + ${erF(EUF.wc)} * c) + ${erF(7 * EUF.wc)} * step(vec4f(.5), vec4f(seaH(s, 31.7), seaH(s, 37.9), seaH(s, 41.3), seaH(s, 43.1))) + .02 * vec4f(seaH(s, 47.7), seaH(s, 49.1), seaH(s, 51.9), seaH(s, 55.3));
  w.S = w.tr.x + w.tr.y + w.tr.z + w.tr.w + w.d.x + w.d.y + w.d.z + w.d.w;
  w.C = w.dw.x + w.dw.y + w.dw.z + w.dw.w + w.S / w.v + ${erF(4 * EUF.ta)} + 2. * w.P;
  w.lam = w.S / round(w.S / ${erF(EUF.lam)});
  w.two = step(.6, seaH(s, 53.3)); w.hf = .30 + .15 * seaH(s, 59.9); w.nst = round(w.RL / (1.6 + .6 * seaH(s, 61.1)));
  return w;
}
// how far through a flight it is, tau seconds into it: 0 before it sets off, 1 from when it has landed
fn euQn(tau: f32) -> f32 {
  if (tau >= ${erF(EUF.tland)}) { return 1.; }
  return (${erF(EUF.tr)} * seaQ0((tau - ${erF(EUF.t0)}) / ${erF(EUF.tr)}) - ${erF(EUF.tr1)} * seaQ0((tau - ${erF(EUF.t1)}) / ${erF(EUF.tr1)})) / ${erF(EUF.tq)};
}
// Where it is in its round at the time t. k: the corner it was at last; x: the seconds since it stopped there,
// dw: how long it stands; y: the seconds since it went on; s: the way it has walked in this round, turns and
// all; vr: how fast it walks (1: at its pace); up: how much its steps lift its feet (0 while it stands and
// before it flies: then all of them are on the ground); e: how much it feeds (0 to 1). It stands, turns on the
// spot, and walks the side to the next corner. At the second and the fourth corner of a round with flights it
// flies before it walks on: fly 1, tau the seconds into the flight (below 0 before it), sf the way of the round
// at which it flies. off: how much of the length of its flight it is away from its round (the first flight
// takes it there, the second back)
struct EuT { k: i32, x: f32, dw: f32, y: f32, s: f32, vr: f32, up: f32, e: f32, tau: f32, fly: f32, off: f32, sf: f32 };
fn euTime(t: f32, w: EuW) -> EuT {
  var o: EuT;
  // (four rounds are one turn of its clock, a whole number of 131072ths a second: exact for hours, and the same
  // number here and in the zoo)
  let kr = round(32768. / w.C) / 131072.;
  let X = 4. * fract(seaTurns(t, kr, 131072.) + seaH(w.sd, 67.3)); let rn = floor(X); let T = (X - rn) * w.C;
  let fr = w.P > 0. && (rn == 0. || (rn == 2. && w.two > .5));
  let ex = select(.5 * w.P, 0., fr); let ta = ${erF(EUF.ta)}; let tl = ${erF(EUF.tl)};
  var k = 0; var t0 = 0.; var sk = 0.; var u = 0.; var us = 0.;
  for (var q = 0; q < 3; q++) {
    u += w.dw[q] + ex + (w.tr[q] + w.d[q]) / w.v + ta + select(0., w.P, fr && q == 1);
    us += w.tr[q] + w.d[q];
    if (T < u) { break; }
    k = q + 1; t0 = u; sk = us;
  }
  let P = select(0., w.P, fr && (k == 1 || k == 3));
  let dw = w.dw[k] + ex; let x = T - t0; let y = x - dw;
  let mA = w.tr[k] / w.v + ta; let mB = w.d[k] / w.v + ta; let yB = mA - ta + P;
  o.s = sk + w.v * ta * (seaQ0(y / ta) - seaQ0((y - mA) / ta + 1.) + seaQ0((y - yB) / ta) - seaQ0((y - yB - mB) / ta + 1.));
  o.vr = seaQ(y / ta) - seaQ((y - mA) / ta + 1.) + seaQ((y - yB) / ta) - seaQ((y - yB - mB) / ta + 1.);
  let yp = y - mA;
  o.up = (1. - ss(0., tl, x) * (1. - ss(dw - tl, dw, x))) * (1. - step(.5, P) * ss(0., tl, yp) * (1. - ss(P - ta - tl, P - ta, yp)));
  let r1 = clamp(.3 * dw, .3, 1.1);
  o.e = ss(.1, .1 + r1, x) * (1. - ss(dw - r1 - .05, dw - .05, x)) * (.5 + .5 * ss(1., 3., dw));
  o.k = k; o.x = x; o.dw = dw; o.y = y; o.tau = yp - tl; o.fly = step(.5, P); o.sf = sk + w.tr[k];
  o.off = 0.;
  if (fr) { let qn = euQn(o.tau); if (k == 1) { o.off = qn; } else if (k == 2) { o.off = 1.; } else if (k == 3) { o.off = 1. - qn; } }
  return o;
}
fn euWrap(d: f32) -> f32 { return d - TAU * round(d / TAU); }
// Where it is after the way s of its round, without its flights: along the way it flies and across it, in body
// lengths from the middle of its round, and the angle it heads in. At a corner it turns first (always to the
// same side), then it walks the side; it sets out while the last of the turn is still under way
fn euPose(s: f32, w: EuW) -> vec3f {
  var r = s - w.S * floor(s / w.S); var k = 0; var u = 0.;
  for (var q = 0; q < 3; q++) { let e = w.tr[q] + w.d[q]; if (r < u + e) { break; } u += e; k = q + 1; }
  r -= u;
  let cx = vec4f(0. - w.w.x, 0. - w.w.y, w.w.z, w.w.w); let cy = vec4f(0. - w.g.x, w.g.y, w.g.y, 0. - w.g.x); let hh = vec4f(w.f0, 0., w.f2, -3.1415927);
  let tr = w.tr[k]; let d = w.d[k]; let H = hh[k];
  let B = max(min(.3, 1.5 * min(tr, d)), .001); let go = B * seaQ0((r - tr) / B + .5);
  return vec3f(cx[k] + go * cos(H), cy[k] + go * sin(H), H + (tr / ${erF(EUF.rp)}) * (1. - ss(0., tr, r)));
}
// that, on the ground of the world: x and z in body lengths from the middle of its round, and the angle it heads in
fn euAt(s: f32, w: EuW) -> vec3f {
  let p = euPose(s, w); let c0 = cos(w.b0); let s0 = sin(w.b0); let z = w.dir * p.y;
  return vec3f(c0 * p.x - s0 * z, s0 * p.x + c0 * z, w.b0 + w.dir * p.z);
}
// a point f of the body (x across, z ahead of where it turns) as it is when the animal stands at B, seen from A
fn euTo(A: vec3f, B: vec3f, f: vec2f) -> vec2f {
  let q = B.xy + f.x * vec2f(sin(B.z), 0. - cos(B.z)) + f.y * vec2f(cos(B.z), sin(B.z)) - A.xy;
  return vec2f(dot(q, vec2f(sin(A.z), 0. - cos(A.z))), dot(q, vec2f(cos(A.z), sin(A.z))));
}
// Where a foot is (in the body: x, height, z) when the animal has walked s and stands at P. f: where it is at
// rest, ph: how far it is ahead in its step. On the ground it stays where it was set down. Lifted, it swings
// from where it left the ground to where it will be set down (as the walkers of the Cambrian do)
fn euStep(s: f32, P: vec3f, f: vec2f, ph: f32, w: EuW, lf: f32) -> vec3f {
  let lam = w.lam; let be = ${erF(EUF.be)}; let p = fract(s / lam + ph);
  if (p < be) { let q = euTo(P, euAt(s + (.5 * be - p) * lam, w), f); return vec3f(q.x, 0., q.y); }
  let s0 = s - (p - be) * lam; let s1 = s + (1. - p) * lam;
  let a = euTo(euAt(s0, w), euAt(s0 - .5 * be * lam, w), f);
  let b = euTo(euAt(s1, w), euAt(s1 + .5 * be * lam, w), f);
  let q = (p - be) / (1. - be); let e = q * q * (3. - 2. * q);
  return vec3f(mix(a.x, b.x, e), lf * sin(3.1415927 * q), mix(a.y, b.y, e));
}
// What one animal is doing at the time t: euMove here, and again in JavaScript below (change one, change the
// other). It walks its round on six legs, stands at every corner and feeds there, the nose to the mud and the
// first legs raking; now and then it crouches, kicks off with its paddles, swims a metre or three just over the
// mud, straight ahead, and lands with its legs spread: it gives at the knees and walks on.
// p: the place it turns about, between its legs (x and z in the world; y: how high the edge of its body there
// is over the ground, in metres), T: the way it heads, P: where it stands in its round (euAt), o: how far its
// flights have taken it from there (body lengths), kl: how far its hind body is bent to follow a turn, bp: the
// phase of its steps or, as it flies, of its strokes, amp: how much it steps or rows, mo: how much it feeds,
// fin.x: how far the tail spike is raised, fin.y: how far the hind body is bent to the side, bd: the body
// lengths it has gone. fl: the way it has flown, the way it has still to fly, how high it flies (all in body
// lengths) and its pitch; tau, af: the seconds into a flight, and 1 at a corner with one; hb: how far the body
// is raised; pw, sp: how hard the paddles row and the phase of their stroke
struct EuMove { p: vec3f, T: vec3f, P: vec3f, o: vec2f, s: f32, vr: f32, up: f32, e: f32, kl: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32, fl: vec4f, tau: f32, af: f32, hb: f32, pw: f32, sp: f32 };
fn euMove(a: vec4f, b: vec4f, t: f32) -> EuMove {
  var m: EuMove; let w = euOf(a, b); let q = euTime(t, w); let sd = w.sd;
  let Q = euAt(q.s, w); m.P = Q; m.s = q.s; m.vr = q.vr; m.up = q.up; m.e = q.e; m.tau = q.tau; m.af = q.fly;
  m.o = q.off * w.RL * vec2f(cos(w.b0), sin(w.b0));
  var th = 0.; var ampF = 0.; var st = 0.; var hq = 0.; m.hb = 0.; m.fl = vec4f(0.);
  if (q.fly > .5) {
    let tau = q.tau; let qn = euQn(tau); let fq = w.RL * qn; let fr = w.RL * (1. - qn);
    hq = w.hf * (seaQ(fq / ${erF(EUF.d1)}) - seaQ(1. - fr / ${erF(EUF.d2)})) - ${erF(EUF.cr)} * seaQ(tau / .3) * (1. - seaQ(fq / ${erF(EUF.dc)}));
    th = .8 * atan(w.hf * (seaQ1(fq / ${erF(EUF.d1)}) / ${erF(EUF.d1)} - seaQ1(1. - fr / ${erF(EUF.d2)}) / ${erF(EUF.d2)}));
    let tl = tau - ${erF(EUF.tland)};
    m.hb = hq - ${erF(EUF.dip)} * seaQ((tl + .05) / .2) * (1. - seaQ((tl - .15) / .35));
    m.fl = vec4f(fq, fr, hq, th);
    ampF = seaQ((tau - .3) / .3) * (1. - seaQ((tau - ${erF(EUF.t1 + 0.3)}) / .8));
    st = w.nst * qn;
  }
  let flying = q.fly > .5 && q.tau >= 0. && q.tau < ${erF(EUF.tf)};
  m.bp = TAU * fract(select(q.s / w.lam, st, flying)); m.amp = q.vr + ampF; m.pw = ampF; m.sp = TAU * fract(st);
  m.kl = euWrap(euAt(q.s + ${erF(EUF.bend / 2)}, w).z - euAt(q.s - ${erF(EUF.bend / 2)}, w).z);
  m.mo = q.e * (.7 + .3 * sin(TAU * seaTurns(t, 819. / 1024., 1024.) + sd * 40.));
  let lev = sat(hq / w.hf);
  m.fin = vec2f(.03 + .03 * sin(TAU * (seaTurns(t, 157. / 4096., 4096.) + seaH(sd, 30.1))) + .16 * lev,
    clamp(-.9 * m.kl, -.5, .5) * (1. - lev) + .04 * sin(TAU * (seaTurns(t, 131. / 4096., 4096.) + seaH(sd, 20.3))));
  m.rb = 0.; m.bd = q.s + m.fl.x;
  let ct = cos(th);
  m.T = vec3f(cos(Q.z) * ct, sin(th), sin(Q.z) * ct);
  m.p = vec3f(a.x + w.L * (Q.x + m.o.x), w.L * (${erF(EU_Y)} + m.hb), a.z + w.L * (Q.y + m.o.y));
  return m;
}
// a point l of the body (x across, y up from the ground, z ahead, in lengths) when it stands at P: along x of the
// world, up, and along z, from the middle of its round; and a direction
fn euLay(P: vec3f, l: vec3f) -> vec3f { let z = l.z - ${erF(EU_ZC)}; return vec3f(P.x + l.x * sin(P.z) + z * cos(P.z), l.y, P.y - l.x * cos(P.z) + z * sin(P.z)); }
fn euDir(P: vec3f, n: vec3f) -> vec3f { return vec3f(n.x * sin(P.z) + n.z * cos(P.z), n.y, n.z * sin(P.z) - n.x * cos(P.z)); }
// A place of the mesh as the animal holds itself (in the body: x, the height over the ground, z), and its normal
struct EuSkin { l: vec3f, n: vec3f };
fn euSkin(ip: vec3f, nr: vec4f, t: f32, w: EuW, m: EuMove) -> EuSkin {
  let sg = select(-1., 1., ip.x >= 0.); var l = ip * vec3f(sg, 1., 1.); var n = nr.xyz * vec3f(sg, 1., 1.); let lv = nr.w * 127.; let sd = w.sd;
  var wl = 0.; var D = vec3f(0.);
  if (lv > 78.5 && lv < 90.5) {
    // A leg (worked out for one side, the other is its mirror). wl: how much of the way of its foot a place on it
    // goes along, from nothing where it leaves the body to all of it at the foot. ft: where its foot is, x and z
    // in the body and how high over where it is at rest
    let j = i32(floor((lv - 78.5) / 3.)); let H = EU_HIP[j]; let F = EU_FT[j]; let hf = F - H;
    wl = sat(dot(l - H, hf) / dot(hf, hf)); wl = wl * wl * (3. - 2. * wl);
    var ft = vec3f(F.x, 0., F.z);
    if (j > 0) {
      let st = euStep(m.s, m.P, vec2f(sg * F.x, F.z - ${erF(EU_ZC)}), EU_PH[j] + .25 - .25 * sg, w, ${erF(EUF.lf)} * m.up);
      ft = vec3f(sg * st.x, st.y, st.z + ${erF(EU_ZC)});
    } else {
      // (the first leg is held over the mud; as the animal feeds it rakes the mud)
      let rk = TAU * seaTurns(t, 819. / 1024., 1024.) + sd * 40. + sg * 1.1;
      ft = vec3f(F.x + .006 * m.e * cos(rk), (0. - .011) * m.e * (.6 + .4 * sin(rk)), F.z + .012 * m.e * sin(rk));
    }
    if (m.af > .5) {
      // As it flies. A foot stays where it stands until it is lifted (the body moves on over it), then the leg
      // is drawn in under the edge of the body and trails; before it lands the legs are spread, and each foot is
      // held out to where it will stand before it comes down there. No two legs at the same moment
      let tj = m.tau - .03 * f32(j) - .01 * (sg + 1.);
      let kT = seaQ((tj - ${erF(EUF.t0 + 0.07)}) / .45); let kL = seaQ((tj - ${erF(EUF.tland - 0.9)}) / .65);
      let lift = seaQ((tj - ${erF(EUF.t0)}) / .14) * (1. - seaQ((tj - ${erF(EUF.tland - 0.35)}) / .3));
      let spr = seaQ((tj - ${erF(EUF.tland - 1.6)}) / .6);
      let fp = F.xz + mix(vec2f(-.012, -.060), vec2f(.026, .010), spr) * select(1., .5, j == 0);
      let xz = mix(mix(vec2f(ft.x, ft.z - m.fl.x), fp, kT), vec2f(ft.x, ft.z + m.fl.y), kL);
      // (a foot is raised by no more than this: a knee raised further comes up through the shield over it. And
      // it does not go down with the body as that crouches before it kicks off: it would go into the mud)
      ft = vec3f(xz.x, ft.y + (max(m.fl.z, 0.) + mix(.006, .004, spr)) * lift, xz.y);
    }
    D = vec3f(ft.x - F.x, ft.y, ft.z - F.z);
  } else if (lv > 100.5) {
    // A paddle. Walking, it is held out to the side, the blade lying flat. Flying, it rows: it sweeps back with
    // the blade turned broadside to the water and comes forward again with the blade flat (as the hunter's). Near
    // the ground it is held a little higher and the blade is turned less, so that it does not dig into the mud.
    // It is never raised so far that its end stands over the back (0.075 over the edge of the body at the least;
    // the root of the paddle is at 0.034 and it is 0.283 long: 0.13 at the most)
    let R = ${erV3(EU.swim)}; let D0 = ${erV3(EU.swimD)};
    let ph = m.sp + .3 * (1. - cos(m.sp)); let pw = sat(m.pw); let low = (1. - ss(.04, .22, m.hb)) * pw;
    let q = l - R;
    let tw = 1.45 * ss(-.25, .35, sin(ph)) * sat(m.pw * 1.6) * (1. - .6 * low) * ss(${erF(EU.stalk - 0.003)}, ${erF(EU.stalk + 0.003)}, dot(q, D0));
    let sw = .04 * sin(TAU * (seaTurns(t, 211. / 4096., 4096.) + seaH(sd, 5.1)) + sg);
    let sp = sin(ph); let dip = ((0. - .165) * sp - .045 * sp * sp) * pw * (1. - low) + low * (.05 + .03 * max(0. - sp, 0.)); let swp = mix(sw - .06, .07 + .61 * cos(ph), pw);
    l = R + erRy(erRz(erRk(q, D0, tw), dip), swp); n = erRy(erRz(erRk(n, D0, tw), dip), swp);
  }
  l.x *= sg; n.x *= sg; D.x *= sg;
  // the hind body: it bends as an arc, to the side after a turn and up a little as it flies, and keeps its
  // length; the tail spike at its end is raised further
  let zh = ${erF(EU.hz)};
  if (l.z < zh && lv < 26.) {
    let sa = zh - l.z; let sc = min(sa, ${erF(EU.hind)}); let fr = sc / ${erF(EU.hind)};
    var q = vec3f(l.x, l.y - ${erF(EU_Y)}, sc - sa);
    if (lv > 16.) { q = erRx(q, .7 * m.fin.x); n = erRx(n, .7 * m.fin.x); }
    let ap = .5 * m.fin.x * fr; let ay = m.fin.y * fr;
    let C = vec3f(sc * ay * .5 * (1. - ay * ay / 12.), sc * ap * .5 * (1. - ap * ap / 12.), zh - sc * (1. - ap * ap / 6. - ay * ay / 6.));
    l = C + erRy(erRx(q, ap), ay) + vec3f(0., ${erF(EU_Y)}, 0.); n = erRy(erRx(n, ap), ay);
  }
  // all of it: raised as it flies, the nose up as it rises and down as it sinks; feeding, the nose to the mud. A
  // leg goes with the body where it leaves it, and with its foot at its end: a foot on the ground stays there
  let th = m.fl.w - .045 * m.e; let c = cos(th); let s = sin(th); let y = l.y - ${erF(EU_Y)}; let z = l.z - ${erF(EUF.zp)};
  let bl = vec3f(l.x, ${erF(EU_Y)} + m.hb + y * c + z * s, ${erF(EUF.zp)} + z * c - y * s);
  return EuSkin(mix(bl, l, wl) + D * wl, vec3f(n.x, n.y * c + n.z * s, n.z * c - n.y * s));
}
// (for the checks: where the place q of the mesh is, in body lengths from the middle of the round, y from the ground)
fn euFoot(a: vec4f, b: vec4f, t: f32, q: vec4f) -> vec3f {
  let m = euMove(a, b, t); let k = euLay(m.P, euSkin(q.xyz, vec4f(0., 1., 0., q.w), t, euOf(a, b), m).l);
  return vec3f(k.x + m.o.x, k.y, k.z + m.o.y);
}
// The ground is the one floor of this era (sgFloor): every place of the body is as high over it as the mesh
// says, so the animal lies along a slope, and a foot that keeps its place keeps its height. It gives way to the
// viewer along the ground. From 3 m short of where its kind is drawn no more it shrinks away
@vertex fn vsEury(i: VI) -> VO {
  var o: VO;
  let t = g.cam.w; let w = euOf(i.a, i.b); let m = euMove(i.a, i.b, t); let L = w.L;
  let k = euSkin(i.p, i.n, t, w, m);
  let fs = 1. - ss(${erF(EUF.far - 3)}, ${erF(EUF.far - 0.3)}, distance(g.cam.xyz, i.a.xyz) - i.a.w);
  let pv = m.P.xy + m.o; let cm = euLay(m.P, vec3f(0., 0., .15));
  let c0 = i.a.xz + L * (cm.xz + m.o); let cc = vec3f(c0.x, sgFloor(c0) + L * (${erF(EU_Y)} + m.hb), c0.y);
  let gv = (dodge(cc, .30 * L + 2. * g.fwd.w, 1., .06 * L) - cc).xz;
  let q = euLay(m.P, k.l);
  let xz = i.a.xz + L * pv + L * fs * (q.xz - m.P.xy) + gv;
  let wp = vec3f(xz.x, sgFloor(xz) + L * fs * q.y, xz.y);
  let cg = c0 + gv; let gc = sgFloor(cg);
  let gx = (sgFloor(cg + vec2f(.05, 0.)) - gc) / .05; let gz = (sgFloor(cg + vec2f(0., .05)) - gc) / .05;
  let nw = euDir(m.P, k.n);
  o.cp = g.vp * vec4f(wp, 1.); o.wp = wp; o.n = vec3f(nw.x - gx * nw.y, nw.y, nw.z - gz * nw.y); o.op = i.p; o.sd = w.sd; o.lt = i.n.w;
  return o;
}
// The skin. No colour is known and none is shown as known: a dull olive grey brown, paler below, every animal a
// shade of its own, no pattern; uneven at three sizes, as the hunter's shell is (fsEret has the reasons). The
// relief: small half-moon scales (the skins of Saaremaa show them; Nieszkowski draws them on the plates of the
// under side), larger and closer in a band across the rear half of every plate of the back (Holm's plate shows a
// row of larger scales there; a ruled row of bumps reads as rivets, so they stand where they like), and the
// fine grain of a shell. The eyes: seaEyeTone and seaEyeShine in swimmers.js. A shed skin (sd above 5): the same,
// pale and dull, with nothing in it
// A raised grain of the shell at q (cells of one unit; q.y grows to the rear): each sits where it likes in its
// cell and has a size of its own, and of all cells only the share fill has one. A low drop, long before its top
// and steep behind it: 0 to 1
fn euGrain(q: vec2f, sd: f32, fill: f32) -> f32 {
  let c = floor(q); let f = q - c;
  let h = hs(c.x * 7.31 + c.y * 13.17 + sd); let h2 = fract(h * 57.31 + .37); let h3 = fract(h * 113.7 + .71);
  let d = f - vec2f(.34 + .32 * h2, .40 + .26 * h3);
  let r = length(vec2f(d.x / (.15 + .10 * h), d.y / select(.30, .12, d.y > 0.)));
  return step(fract(h * 31.7), fill) * sat(1. - r * r);
}
@fragment fn fsEury(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let ns = normalize(i.n) * select(-1., 1., ff);
  let dead = step(5., i.sd); let sd = fract(i.sd); let lt = i.lt; let lv = lt * 127.; let p = i.op; let ax = abs(p.x); let yb = p.y - ${erF(EU_Y)};
  let h1 = hs(sd * 7.); let h2 = hs(sd * 23.);
  let tg = textureSample(tD, sR, vec2f(p.z * 31. + p.x * 17., p.y * 29. + p.x * 23.) + sd);
  let fw = fwidth(p.z) + fwidth(p.x) + fwidth(p.y);
  let fine = ss(.004, .0012, fw);
  let head = step(lv, 3.); let plate = step(3., lv) * step(lv, 16.); let tel = step(16., lv) * step(lv, 26.);
  let oc = step(29., lv) * step(lv, 35.); let und = step(35., lv) * step(lv, 48.5);
  let leg = step(78.5, lv) * step(lv, 90.5); let pad = step(100.5, lv); let blade = step(107.5, lv);
  let shell = head + plate + tel;
  let q3 = vec3f(ax, p.y, p.z);
  let ev = q3 - ${erV3(EU.eye)}; let eq = vec2f(dot(ev, ${erV3(EU.ea)}), dot(ev, ${erV3(EU.eb)}));
  // (from afar the outline of the eye is all there is to see of it: there the tone ends at a shorter fade)
  let eye = ss(1.03, mix(.72, .88, ss(.0010, .0045, fw)), seaEyeR(eq / vec2f(${erF(EU.eA)}, ${erF(EU.eB)}), ${erF(EU.eK)})) * step(abs(dot(ev, ${erV3(EU.en)})), .012) * head;
  let jv = (fract((lv - 78.5) / 3.) * 3. - 1.5) * leg + (lv - 102.) * pad * (1. - blade) + (lv - 109.) * blade + ((lv - 38.) * step(lv, 41.5) + (lv - 45.) * step(41.5, lv)) * und;
  let jn = sat(jv); let col = sat(0. - jv);
  var ta = 0.; var sg = 0.; var tz = 0.;
  for (var k = 0; k < 12; k++) { let a = EU_ZB[k]; let b = EU_ZB[k + 1]; if (p.z <= a && p.z > b) { ta = (a - p.z) / (a - b); sg = f32(k); tz = a - p.z; } }
  if (p.z <= EU_ZB[12] && plate > .5) { ta = 1.; sg = 11.; tz = EU_ZB[11] - p.z; }
  let up = ss(-.003, .002, yb);
  let dv = clamp(yb / .022, -1., 1.);
  let fnz = fbm(p * 60. + vec3f(sd * 13.), 2);
  let cl1 = fbm(p * 7. + vec3f(sd * 17.), 3);
  let cl2 = fbm(p * 34. + vec3f(sd * 7.), 3);
  let cl3 = fbm(p * 15. + vec3f(sd * 29.), 3);
  let gr = fbm(p * 310. + vec3f(sd * 9.), 2);
  let tv = (-.236 - p.z) / .264;
  let q0 = vec2f(atan2(p.x, yb + .035) * 10., mix(mix(tz * 110. + sg * 7.7, (.5 - p.z) * 110., head), tv * 22., tel)) + 1.6 * (vec2f(fbm(p * 21. + vec3f(sd * 3.), 2), fbm(p * 21. + vec3f(41. + sd * 3.), 2)) - .5);
  let band = ss(.38, .58, ta) * ss(.86, .70, ta) * plate;
  let dens = mix(mix(ss(.88, .62, ta) * ss(0., .07, ta), ss(.006, .024, yb), head), ss(.6, .25, tv) * ss(0., .06, tv), tel) * (1. - .5 * ss(.4, 1., ax / .11));
  let fq = fwidth(q0.x) + fwidth(q0.y);
  // Grains and scales after Holm (1898, plates 1 and 5) and Schmidt (in Holm): no half-moons. The head shield is
  // smooth in its middle and carries fine raised grains before and between the eyes and inside its side rims;
  // every plate of the back a band of small raised scales that point to the rear, the first six a row of larger
  // thorn scales near the rear edge (four to six); the plates of the under side small scales
  let hw = max(ss(.415, .45, p.z) * ss(.075, .05, ax), ss(.082, .098, ax) * ss(.43, .40, p.z));
  let gA = euGrain(q0 * vec2f(1.5, .75), sd * 7.1 + sg * 3.3, mix(.55 * band, .7 * hw, head) * up + .5 * plate * (1. - up) + .3 * tel);
  let gB = euGrain(vec2f(q0.x * .62 + sg * 3.1, (ta - .80) / .24 + .5), sd * 5.3 + sg * 1.7, .7) * step(abs(ta - .80), .12) * plate * up * step(sg, 5.5);
  let moon = (.55 * gA * ss(.30, .14, fq * 1.5) * ss(.30, .65, abs(ns.y)) + 2.2 * gB * ss(.30, .14, fq * .62)) * shell * (1. - eye);
  // no lenses: Holm looked for facets on this eye under the microscope and found none ("Die Augenfläche scheint
  // vollkommen glatt", 1898, page 8; docs/research/silurian/eurypterus.md). A smooth dark dome with the light
  // moving over it, where the hunter's eye has facets one can count
  let lens = 0.; let lf = 0.;
  // (no relief where the skin is seen edge on: there its slopes are finer than a pixel and show as a raster)
  let gz = ss(.08, .35, abs(dot(ns, normalize(g.cam.xyz - i.wp))));
  let rh = (.0007 * moon + (.0005 * (gr - .5) + .0004 * (fnz - .5)) * fine * (1. - eye - oc)
    + (.0014 * (cl2 - .5) + .0022 * (cl3 - .5) * shell) * (1. - eye - oc) + .0010 * ss(0., .10, ta) * plate * (1. - up)) * gz;
  let n = skinRelief(ns, i.wp, rh);
  var alb = mix(vec3f(.335, .315, .225), mix(vec3f(.225, .205, .135), vec3f(.262, .236, .150), h2), up);
  alb *= 1. + .22 * (hs(sg * 3.7 + sd * 9.) - .5) * plate;
  // (the head shield a shade paler than the plates, the tail spike darker: its skin is the thickest)
  alb *= 1. + .10 * head - .22 * tel;
  let c1 = ss(.32, .68, cl1); let c2 = ss(.36, .64, cl2); let c3 = ss(.34, .66, cl3);
  alb *= mix(.64, 1.32, c1) * mix(vec3f(.93, .97, 1.), vec3f(1.08, 1., .88), c1) * mix(.76, 1.20, c3);
  // (a plate is darkest at its front, in the shade of the lip before it, and paler to its rear lip; the back is
  // darkest along its middle: shade, not a pattern)
  alb *= mix(1., mix(.78, 1.14, ss(.08, .92, ta)), plate * up) * (1. - .18 * ss(.07, .01, ax) * up * shell);
  alb = skinTone(alb, p * 3., dv * .5, 1., sd);
  alb *= (.96 + .08 * tg.g) * (.86 + .28 * gr) * (.90 + .20 * h1);
  alb *= 1. - .14 * moon;
  let lap = ss(.15, 0., ta) * plate;
  alb = mix(alb, vec3f(.150, .135, .090), .4 * lap) * (1. - .50 * lap);
  alb *= 1. + (.10 * ss(.80, .99, ta) * plate + .26 * ss(.3495, .3435, p.z) * head * up) * (.15 + .7 * c2);
  alb *= 1. + .22 * ss(.006, 0., abs(yb)) * (head + plate);
  alb *= 1. - .22 * (1. - up) * ss(.09, .02, ax) * shell;
  // (the plates of the under side lap as those of the back do: each dark where it comes out from under the one before)
  alb *= mix(1., mix(.70, 1.14, ss(.03, .45, ta)), plate * (1. - up));
  // the under side of the head, the legs and the paddles: a little paler and yellower than the back, dark where
  // they come out from under the body and to their tips; the spines darkest at their points
  alb = mix(alb, vec3f(.270, .240, .155) * (.70 + .6 * cl1) * (.9 + .2 * h1) * (.62 + .38 * ss(.012, .024, p.y) + .2 * ss(.016, .006, p.y)), und);
  // (the mouth: a dark slit between the inner ends of the plates of the legs)
  alb *= 1. - .65 * und * ss(.007, .002, ax) * ss(.400, .415, p.z) * ss(.462, .448, p.z);
  alb = mix(alb, vec3f(.235, .208, .128) * mix(.78, 1.20, c1) * (1. - .26 * ss(.085, .055, ax) * step(p.z, .5)) * (1. - .30 * ss(.016, .0, p.y)), leg);
  let rim = ss(.014, .031, abs(dot(q3 - ${erV3(EU.swim)}, ${erV3(EU.swimB)}))) * blade;
  alb = mix(alb, vec3f(.252, .226, .140) * mix(.76, 1.22, c1) * (.9 + .2 * h1) * (1. + .30 * rim), pad);
  alb *= mix(1., mix(.74, 1.24, ss(.36, .64, fbm(p * 95. + vec3f(sd * 3.), 2))), sat(leg + pad + und));
  // every joint of a limb: the neck of a piece lies in the gap under the collar of the piece before it, dark and
  // dull; the collar itself is worn pale
  // (less on the short broad pieces of a paddle, where dark gaps so close together would be stripes)
  let jd = 1. - .55 * pad;
  alb = mix(alb, vec3f(.095, .082, .055), .6 * jn * jd) * (1. - .62 * jn * jd) * (1. + .08 * col * jd);
  alb *= mix(.70, 1.26, c2) * (1. - .15 * ss(.34, .06, wor(p * 240. + vec3f(sd * 5.))) * ss(.0016, .0006, fw));
  // a shed skin: pale, a little see-through, without the dark of an eye
  alb = mix(alb, (vec3f(.50, .47, .37) * (.90 + .2 * c1) * (.93 + .14 * c3) * (1. - .15 * lap) + .10 * alb) * (1. - .3 * jn), dead);
  // (its inside, seen through a tear or at a broken end: a dark hollow)
  alb *= mix(1., select(.36, 1., ff), dead);
  let ey = eye * (1. - .45 * dead);
  alb = seaEyeTone(alb, ey, lens, lf, cl1);
  alb = mix(alb, vec3f(.045, .040, .034), oc * (1. - .7 * dead));
  let thin = (.5 * rim + .25 * leg + .12 * tel) * (1. - jn) + .45 * dead;
  let c = skinLive(alb, n, ns, i.wp, thin, mix(fnz * .3, .9, oc * (1. - dead)), .15 * oc * (1. - dead)) + seaEyeShine(ns, i.wp, lens, lf) * ey;
  // (a shed skin is torn and lies half under the mud: what a noise of the place says is gone, more of it at its
  // edges and at the open front of a trunk)
  if (dead > .5 && fbm(vec3f(i.wp.x, sd, i.wp.z) * 24., 3) < .36 + .25 * ss(.322, .343, p.z) * plate + .10 * ss(.012, 0., abs(yb)) * shell) { discard; }
  return fin(fog(c, i.wp, zone(i.wp)));
}
// The shadow of a shed skin: a dark edge round what lies there (the discs of meshEuShadow: one under the trunk,
// one under the head shield where that lies; none for what is not there)
@vertex fn vsEuHuskShadow(i: VI) -> VO {
  var o: VO;
  let L = i.b.z; let sd = i.b.w; let kd = i.b.y; let k = round(i.n.w * 8.);
  o.cp = vec4f(0., 0., 2., 1.); o.wp = vec3f(0.); o.n = vec3f(0., 1., 0.); o.op = i.p; o.sd = 0.; o.lt = 0.;
  if (k > 1.5 || (k < .5 && kd > 2.5) || (k > .5 && kd > 1.5 && kd < 2.5)) { return o; }
  var l = vec3f(i.p.x * .16, 0., .05 + i.p.z * .25);
  if (k > .5) {
    l = vec3f(i.p.x * .16, 0., .32 + i.p.z * .13);
    if (kd > .5 && kd < 1.5) { l += vec3f(.10 * (fract(sd * 3.3) - .5), 0., .07 + .08 * fract(sd * 5.1)); }
  }
  let az = i.b.x;
  let fs = 1. - ss(${erF(EUF.far - 3)}, ${erF(EUF.far - 0.3)}, distance(g.cam.xyz, i.a.xyz));
  let xz = i.a.xz + L * fs * vec2f(l.x * sin(az) + l.z * cos(az), l.z * sin(az) - l.x * cos(az)) - g.sun.xz / g.sun.y * (L * .012);
  let wp = vec3f(xz.x, sgFloor(xz) + .004, xz.y);
  o.cp = g.vp * vec4f(wp, 1.); o.wp = wp; o.sd = 1.5; o.lt = .1;
  return o;
}
// Its shadow on the mud: five soft discs (under the trunk, under the head and the legs, under the hind body and
// the tail spike, under each paddle: aux, in eighths), sharp and dark while it is on the ground, moved away
// from the sun as far as the animal is over the ground, fainter and wider as it flies (as the shadows of the
// stones: S_SHADE in world.js). The mesh: discs of the radius 1, aux 0 and 1
@vertex fn vsEuShadow(i: VI) -> VO {
  var o: VO;
  let t = g.cam.w; let w = euOf(i.a, i.b); let m = euMove(i.a, i.b, t); let L = w.L; let k = round(i.n.w * 8.);
  let hgt = ${erF(EU_Y)} + max(m.hb, 0.); let wide = 1. + .9 * sat(m.hb / .4);
  var ce = vec3f(0., 0., .20); var hx = .105; var hz = .17;
  if (k > .5) { ce = vec3f(0., 0., .43); hx = .15; hz = .10; }
  if (k > 1.5) { ce = vec3f(0., 0., -.20); hx = .045; hz = .30; }
  if (k > 2.5) { ce = vec3f(select(-.20, .20, k < 3.5), 0., .325); hx = .11; hz = .036; }
  let l = ce + vec3f(i.p.x * hx * wide, 0., i.p.z * hz);
  let q = euLay(m.P, l);
  let cm = euLay(m.P, vec3f(0., 0., .15)); let c0 = i.a.xz + L * (cm.xz + m.o); let cc = vec3f(c0.x, sgFloor(c0) + L * hgt, c0.y);
  let gv = (dodge(cc, .30 * L + 2. * g.fwd.w, 1., .06 * L) - cc).xz;
  let xz = i.a.xz + L * (q.xz + m.o) + gv - g.sun.xz / g.sun.y * (L * hgt);
  let wp = vec3f(xz.x, sgFloor(xz) + .004, xz.y);
  o.cp = g.vp * vec4f(wp, 1.); o.wp = wp; o.n = vec3f(0., 1., 0.); o.op = i.p; o.sd = (1. - .65 * sat(m.hb / .4)) * select(1., .5, k > 2.5); o.lt = max(sat(m.hb / .4), select(0., .6, k > 2.5));
  return o;
}
@fragment fn fsEuShadow(i: VO) -> @location(0) vec4f {
  let a = .56 * i.sd * (1. - ss(mix(.6, .25, i.lt), 1., length(i.op.xz))) * shadow1(i.wp + vec3f(0., .25, 0.)) * ss(${erF(EUF.far - 4)}, ${erF(EUF.far - 10)}, distance(i.wp, g.cam.xyz));
  return vec4f(fog(vec3f(0.), i.wp, zone(i.wp)) * a, a);
}
// The puff of lime mud where one kicks off and where it lands (an estimate, as the plan says). Six soft clouds
// to an animal, always turned to the viewer; aux: which. Where nothing was stirred up in the last seconds there
// is none. Milky, paler than the mud it comes from, low and wide. A cloud begins a fifth of a body length across, rises a little, grows, thins out and goes with the
// current of this sea (DRIFT of water.js), for four and a half seconds
@vertex fn vsEuPuff(i: VI) -> VO {
  var o: VO;
  let t = g.cam.w; let w = euOf(i.a, i.b); let q = euTime(t, w); let L = w.L; let j = round(i.n.w * 8.);
  let al = q.tau - ${erF(EUF.tland - 0.05)}; let ak = q.tau - ${erF(EUF.t0 + 0.05)};
  let age = select(ak, al, al >= 0.) - .07 * j;
  o.cp = vec4f(0., 0., 2., 1.); o.wp = vec3f(0.); o.n = vec3f(0., 1., 0.); o.op = i.p; o.sd = 0.; o.lt = 0.;
  if (q.fly < .5 || age < 0. || age > 4.5) { return o; }
  // (where it was then: at the corner, before or after its flight)
  let P = euAt(q.sf, w); let far = select(select(1., 0., al >= 0.), select(0., 1., al >= 0.), q.k == 1);
  let h3 = vec3f(hs(j * 3.1 + w.sd * 91.), hs(j * 7.7 + w.sd * 37.), hs(j * 5.3 + w.sd * 53.));
  let c = euLay(P, vec3f((.12 + .16 * h3.x) * select(-1., 1., fract(j * .5) < .25), 0., .25 + (h3.y - .5) * .8));
  let xz = i.a.xz + L * (c.xz + far * w.RL * vec2f(cos(w.b0), sin(w.b0)));
  let u = age / 4.5; let r = L * (.10 + .09 * h3.z) * (1. + 2.6 * sqrt(u));
  let ce = vec3f(xz.x, sgFloor(xz) + r * .42 + L * .16 * (1. - exp(-1.3 * age)) * (.6 + .8 * h3.z), xz.y) + DRIFT * vec3f(1., 0., 1.) * (age * (.5 + .5 * sat(age / 1.2)));
  let V = normalize(ce - g.cam.xyz); let rt = normalize(cross(vec3f(0., 1., 0.), V)); let up = cross(V, rt);
  let wp = ce + (rt * (i.p.x * 1.45) + up * (i.p.y * .72)) * r;
  o.cp = g.vp * vec4f(wp, 1.); o.wp = wp;
  o.sd = ss(0., .12, u) * (1. - u) * (1. - u) * (.5 + .5 * h3.y) * select(.7, 1., al >= 0.); o.lt = h3.z;
  return o;
}
@fragment fn fsEuPuff(i: VO) -> @location(0) vec4f {
  let r2 = dot(i.op.xy, i.op.xy); let z = zone(i.wp); let vv = vol(i.wp);
  let nz = fbm(vec3f(i.op.xy * 2.3, i.lt * 9.), 3);
  let a = .66 * i.sd * sat(1. - r2) * sat(1. - r2) * (.30 + 1.4 * nz) * ss(.02, .10, distance(i.wp, g.cam.xyz));
  let c = vec3f(.76, .74, .66) * (sunE(i.wp.y, z) * (.70 * shadow1(i.wp)) + amb(i.wp, vec3f(0., 1., 0.), vv.g, z));
  return vec4f(min(max(fog(c, i.wp, z), vec3f(0.)), vec3f(40.)) * a, a);
}
// A shed skin on the mud (rule L10 of docs/briefs/era-silurian.md): the same mesh pressed flat, the legs splayed
// on the ground, pale, without life; fsEury draws it (sd above 5). Many are broken: with the head shield pushed
// off forward and turned, as a sea scorpion leaves its skin; the trunk alone; the head shield alone.
// a = where it lies and how large it is (the engine's reach), b = the angle it lies at, how it is broken (0 to
// 3), its length, its seed
@vertex fn vsEuHusk(i: VI) -> VO {
  var o: VO;
  let L = i.b.z; let sd = i.b.w; let kd = i.b.y; let lv = i.n.w * 127.;
  let hd = step(lv, 3.) + step(29., lv) * step(lv, 35.); let limb = step(35., lv);
  o.cp = vec4f(0., 0., 2., 1.); o.wp = vec3f(0.); o.n = vec3f(0., 1., 0.); o.op = i.p; o.sd = sd + 10.; o.lt = i.n.w;
  if ((kd > 1.5 && kd < 2.5 && hd + limb > .5) || (kd > 2.5 && hd < .5)) { return o; }
  var l = vec3f(i.p.x, .004 + .70 * i.p.y, i.p.z - .1); var n = normalize(vec3f(i.n.x, i.n.y * 1.4, i.n.z));
  // (nothing holds a shed skin straight: the hind body lies bent to one side, every limb where it fell)
  let dz = max(-.032 - l.z, 0.); l.x += (fract(sd * 9.7) - .5) * .9 * dz * dz;
  if (lv > 78.) {
    let jl = select(floor((lv - 78.5) / 3.), 9., lv > 100.5);
    l.z += (hs(jl * 5.1 + sign(i.p.x) * 2.3 + sd * 77.) - .5) * .7 * max(abs(i.p.x) - .035, 0.);
  }
  if (kd > .5 && kd < 1.5 && hd + limb > .5) {
    let a = 1.1 * (fract(sd * 7.7) - .5); let c = cos(a); let s = sin(a); let q = vec2f(l.x, l.z - .33);
    l = vec3f(q.x * c - q.y * s + .10 * (fract(sd * 3.3) - .5), l.y + .004, q.x * s + q.y * c + .40 + .08 * fract(sd * 5.1));
    n = vec3f(n.x * c - n.z * s, n.y, n.x * s + n.z * c);
  }
  let P = vec3f(0., 0., i.b.x);
  let fs = 1. - ss(${erF(EUF.far - 3)}, ${erF(EUF.far - 0.3)}, distance(g.cam.xyz, i.a.xyz));
  let xz = i.a.xz + L * fs * vec2f(l.x * sin(P.z) + l.z * cos(P.z), l.z * sin(P.z) - l.x * cos(P.z));
  let wp = vec3f(xz.x, sgFloor(xz) + L * fs * l.y + .0015, xz.y);
  o.cp = g.vp * vec4f(wp, 1.); o.wp = wp; o.n = euDir(P, n);
  return o;
}
`;

// ---------------------------------------------------------------- what it does, in JavaScript
// euOf, euTime, euAt and euMove of the shader once more: change one, change the other (node tools/motion.mjs
// silurian says whether they agree). They run in every frame and allocate nothing: what they hand to each other
// lies in EK. 0 its seed, 1 its length, 2 which way round, 3 the angle of the way it flies, 4 how far it flies
// (body lengths), 5 its pace, 6..9 and 10, 11 the corners of its round, 12, 13 the angles of two of its sides,
// 14..17 the way of the turn at each corner, 18..21 the sides, 22..25 how long it stands at each, 26 the way of a
// round, 27 its seconds, 28 a step, 29 the pause of a flight, 30 it flies in two rounds of four, 31 how high it
// flies, 32 the strokes of a flight. From euTimeAt, for the scene time in 40: 41 the corner, 42 the seconds since
// it stopped there, 43 how long it stands, 44 the seconds since it went on, 45 the way walked, 46 vr, 47 up, 48 e,
// 49 the seconds into a flight, 50 a corner with a flight, 51 how much of its flight it is away, 52 its turns of
// four rounds, 53 the round of the four, 54 the seconds of its turn at the corner, 55 when it walks on, 56 the
// seconds of the side, 57 the way since the corner, 58 that of the turn, 59 the way of the round at the corner.
// euAtAt: the way in 61 gives x, z (body lengths from the middle of the round) and the heading in 62..64, and in
// 65 how far along the side it is
const EK = new Float64Array(80);
const euOfAt = (a, i) => {
  const E = EK, c00 = floor(a[i + 7]), fe = c00 > 15.5 ? 1 : 0, c0 = c00 - 16 * fe, mir = c0 > 7.5 ? 1 : 0, c = c0 - 8 * mir, s = a[i + 7] - c00, rs = fe ? EUF.feed : 1;
  E[0] = s; E[1] = a[i + 6]; E[2] = 1 - 2 * mir; E[3] = a[i + 4]; E[4] = Math.fround(a[i + 5] / a[i + 6]);
  E[5] = EUF.v0 + EUF.v1 * seaH(s, 7.3);
  E[6] = rs * (0.7 + seaH(s, 11.1)); E[7] = rs * (0.7 + seaH(s, 13.7)); E[8] = rs * (0.7 + seaH(s, 17.3)); E[9] = rs * (0.7 + seaH(s, 19.9));
  E[10] = rs * (0.6 + 0.8 * seaH(s, 23.1)); E[11] = rs * (0.6 + 0.8 * seaH(s, 29.3));
  const gg = E[10] + E[11];
  E[12] = atan2(gg, E[6] - E[7]); E[13] = atan2(-gg, E[9] - E[8]);
  E[14] = EUF.rp * (PI - E[12]); E[15] = EUF.rp * E[12]; E[16] = -EUF.rp * E[13]; E[17] = EUF.rp * (PI + E[13]);
  E[18] = hypot(E[6] - E[7], gg); E[19] = E[7] + E[8]; E[20] = hypot(E[9] - E[8], gg); E[21] = E[6] + E[9];
  E[29] = a[i + 5] > 0 ? EUF.pause : 0;
  const base = EUF.w0 + EUF.wc * c, far = 7 * EUF.wc;
  E[22] = base + (seaH(s, 31.7) >= 0.5 ? far : 0) + 0.02 * seaH(s, 47.7); E[23] = base + (seaH(s, 37.9) >= 0.5 ? far : 0) + 0.02 * seaH(s, 49.1);
  E[24] = base + (seaH(s, 41.3) >= 0.5 ? far : 0) + 0.02 * seaH(s, 51.9); E[25] = base + (seaH(s, 43.1) >= 0.5 ? far : 0) + 0.02 * seaH(s, 55.3);
  E[26] = E[14] + E[15] + E[16] + E[17] + E[18] + E[19] + E[20] + E[21];
  E[27] = E[22] + E[23] + E[24] + E[25] + E[26] / E[5] + 4 * EUF.ta + 2 * E[29];
  E[28] = E[26] / round(E[26] / EUF.lam);
  E[30] = seaH(s, 53.3) >= 0.6 ? 1 : 0; E[31] = 0.30 + 0.15 * seaH(s, 59.9); E[32] = round(E[4] / (1.6 + 0.6 * seaH(s, 61.1)));
};
const euQnAt = (tau) => (tau >= EUF.tland ? 1 : (EUF.tr * seaQ0((tau - EUF.t0) / EUF.tr) - EUF.tr1 * seaQ0((tau - EUF.t1) / EUF.tr1)) / EUF.tq);
const euTimeAt = () => {
  const E = EK, C = E[27], ta = EUF.ta, tl = EUF.tl, v = E[5], lap = E[40] * (round(32768 / C) / 131072) + seaH(E[0], 67.3), X = 4 * (lap - floor(lap)), rn = floor(X), T = (X - rn) * C;
  const fr = E[29] > 0 && (rn === 0 || (rn === 2 && E[30] > 0.5)), ex = fr ? 0 : 0.5 * E[29];
  let k = 0, t0 = 0, sk = 0, u = 0, us = 0;
  for (let q = 0; q < 3; q++) { u += E[22 + q] + ex + (E[14 + q] + E[18 + q]) / v + ta + (fr && q === 1 ? E[29] : 0); us += E[14 + q] + E[18 + q]; if (T < u) break; k = q + 1; t0 = u; sk = us; }
  const P = fr && (k === 1 || k === 3) ? E[29] : 0, dw = E[22 + k] + ex, x = T - t0, y = x - dw, mA = E[14 + k] / v + ta, mB = E[18 + k] / v + ta, yB = mA - ta + P;
  const r = v * ta * (seaQ0(y / ta) - seaQ0((y - mA) / ta + 1) + seaQ0((y - yB) / ta) - seaQ0((y - yB - mB) / ta + 1)), yp = y - mA, r0 = 0.3 * dw, r1 = r0 < 0.3 ? 0.3 : r0 > 1.1 ? 1.1 : r0;
  E[41] = k; E[42] = x; E[43] = dw; E[44] = y; E[45] = sk + r;
  E[46] = seaQ(y / ta) - seaQ((y - mA) / ta + 1) + seaQ((y - yB) / ta) - seaQ((y - yB - mB) / ta + 1);
  E[47] = (1 - sstep(0, tl, x) * (1 - sstep(dw - tl, dw, x))) * (1 - (P > 0 ? sstep(0, tl, yp) * (1 - sstep(P - ta - tl, P - ta, yp)) : 0));
  E[48] = sstep(0.1, 0.1 + r1, x) * (1 - sstep(dw - r1 - 0.05, dw - 0.05, x)) * (0.5 + 0.5 * sstep(1, 3, dw));
  E[49] = yp - tl; E[50] = P > 0 ? 1 : 0;
  const qn = fr ? euQnAt(E[49]) : 0;
  E[51] = !fr ? 0 : k === 1 ? qn : k === 2 ? 1 : k === 3 ? 1 - qn : 0;
  E[52] = lap; E[53] = rn; E[54] = mA; E[55] = yB; E[56] = mB; E[57] = r; E[58] = E[14 + k]; E[59] = sk;
  // (the flights it has made: in the rounds of four before, in the rounds of this four, and in this round)
  E[66] = floor(lap) * (E[29] > 0 ? (E[30] > 0.5 ? 4 : 2) : 0) + (E[29] > 0 && rn > 0 ? 2 : 0) + (E[29] > 0 && rn > 2 && E[30] > 0.5 ? 2 : 0) + (!fr ? 0 : k === 1 ? qn : k === 2 ? 1 : k === 3 ? 1 + qn : 0);
};
const euAtAt = () => {
  const E = EK, S = E[26]; let r = E[61] - S * floor(E[61] / S), k = 0, u = 0;
  for (let q = 0; q < 3; q++) { const e = E[14 + q] + E[18 + q]; if (r < u + e) break; u += e; k = q + 1; }
  r -= u;
  const cx = k === 0 ? -E[6] : k === 1 ? -E[7] : k === 2 ? E[8] : E[9], cy = k === 0 || k === 3 ? -E[10] : E[11], H = k === 0 ? E[12] : k === 1 ? 0 : k === 2 ? E[13] : -PI;
  const tr = E[14 + k], d = E[18 + k], b = 1.5 * (tr < d ? tr : d), B = b > 0.3 ? 0.3 : b < 0.001 ? 0.001 : b, go = B * seaQ0((r - tr) / B + 0.5);
  const px = cx + go * cos(H), z = E[2] * (cy + go * sin(H)), c0 = cos(E[3]), s0 = sin(E[3]);
  E[62] = c0 * px - s0 * z; E[63] = s0 * px + c0 * z; E[64] = E[3] + E[2] * (H + tr / EUF.rp * (1 - sstep(0, tr, r)));
  E[65] = go; for (let q = 0; q < k; q++) E[65] += E[18 + q];
};
// The animal at i of the list a, at the scene time GK[60], into GK (see GK in swimmers.js): GK[0], GK[2] the
// place it turns about, GK[1] how high the edge of its body is over the ground there (metres: the height of the
// ground is sgFloor), GK[3..5] the way it heads, GK[10] how much it feeds, GK[11] how far the tail spike is
// raised, GK[12] how far the hind body is bent to the side, GK[14] the metres it has gone. Its clocks from GK[16]
// on: its rounds, its stops (whole where it stops), the same for where it goes on, its steps, the strokes of its
// paddles, and the three slow turns of its pose
const euMove = (a, i) => {
  const E = EK, t = GK[60]; euOfAt(a, i); E[40] = t; euTimeAt();
  const L = E[1], sd = E[0], s = E[45], tau = E[49], fly = E[50] > 0.5, RL = E[4];
  E[61] = s + EUF.bend / 2; euAtAt(); let dk = E[64]; E[61] = s - EUF.bend / 2; euAtAt(); dk -= E[64]; dk -= TAU * round(dk / TAU);
  E[61] = s; euAtAt();
  let th = 0, ampF = 0, st = 0, hq = 0, hb = 0, fq = 0;
  if (fly) {
    const qn = euQnAt(tau), fr = RL * (1 - qn), tl = tau - EUF.tland; fq = RL * qn;
    hq = E[31] * (seaQ(fq / EUF.d1) - seaQ(1 - fr / EUF.d2)) - EUF.cr * seaQ(tau / 0.3) * (1 - seaQ(fq / EUF.dc));
    th = 0.8 * atan2(E[31] * (seaQ1(fq / EUF.d1) / EUF.d1 - seaQ1(1 - fr / EUF.d2) / EUF.d2), 1);
    hb = hq - EUF.dip * seaQ((tl + 0.05) / 0.2) * (1 - seaQ((tl - 0.15) / 0.35));
    ampF = seaQ((tau - 0.3) / 0.3) * (1 - seaQ((tau - EUF.t1 - 0.3) / 0.8)); st = E[32] * qn;
  }
  const inF = fly && tau >= 0 && tau < EUF.tf, steps = s / E[28], lev = clamp(hq / E[31], 0, 1), ct = cos(th), ox = E[51] * RL * cos(E[3]), oz = E[51] * RL * sin(E[3]);
  const rake = t * 819 / 1024, c1 = t * 157 / 4096 + seaH(sd, 30.1), c2 = t * 131 / 4096 + seaH(sd, 20.3);
  GK[0] = a[i] + L * (E[62] + ox); GK[1] = L * (EU_Y + hb); GK[2] = a[i + 2] + L * (E[63] + oz);
  GK[3] = cos(E[64]) * ct; GK[4] = sin(th); GK[5] = sin(E[64]) * ct;
  GK[6] = dk; GK[7] = E[46]; GK[8] = TAU * seaFr(inF ? st : steps); GK[9] = E[46] + ampF;
  GK[10] = E[48] * (0.7 + 0.3 * sin(TAU * rake + sd * 40));
  GK[11] = 0.03 + 0.03 * sin(TAU * c1) + 0.16 * lev; GK[12] = clamp(-0.9 * dk, -0.5, 0.5) * (1 - lev) + 0.04 * sin(TAU * c2);
  GK[13] = 0;
  const rounds = floor(E[52]) * 4 + E[53], side = E[18] + E[19] + E[20] + E[21], mm = E[54] + E[56] - EUF.ta + (fly ? E[29] : 0);
  GK[14] = L * (rounds * side + E[65] + E[66] * RL);
  GK[16] = 4 * E[52]; GK[17] = rounds * 4 + E[41] + E[42] / (E[43] + mm); GK[18] = rounds * 4 + E[41] + 1 + E[44] / (E[43] + mm);
  GK[19] = rounds * round(E[26] / E[28]) + steps; GK[20] = E[32] * E[66]; GK[21] = rake; GK[22] = c1; GK[23] = c2;
};
// For the checks. tools/motion.mjs (see there for what each part means). The place the tool follows is the one
// the animal turns about; its height is counted from the ground (ground, floorFn). What beats: a foot swings 0.04
// to either side of where it is at rest, and the tip of a paddle 0.12 (the larger counts); the first legs and the
// head dip as it feeds (a jaw of 0.09 that turns by 12 degrees), the tail spike is a fin of 0.26. feet: the six
// feet it walks on (the tips of the legs 83, 86 and 89), as the walkers of the Cambrian have them
const euQa = {
  list: () => EURY.data, fn: 'euMove', js: seaQaJs(euMove), ground: (x, z) => sgFloor(x, z), floorFn: 'sgFloor',
  clocks: ['a round ends', 'it stops at a corner', 'it goes on from a corner', 'a step ends', 'a stroke of the paddles ends', 'a turn of its raking legs ends', 'a turn of the sway of its tail spike ends', 'a turn of the sway of its hind body ends'],
  plain: () => EK[44] > EK[55] + EUF.ta && EK[57] > EK[58] + 0.15 && EK[44] < EK[55] + EK[56] - EUF.ta,
  stands: () => EK[42] < EK[43], turns: () => EK[44] >= 0 && EK[57] < EK[58],
  round: (a, i) => { euOfAt(a, i); return 131072 / round(32768 / EK[27]); },
  len: (a, i) => { euOfAt(a, i); return a[i + 6] * (EK[18] + EK[19] + EK[20] + EK[21]); }, cruise: (a, i) => { euOfAt(a, i); return a[i + 6] * EK[5]; },
  stride: (a, i) => { euOfAt(a, i); return a[i + 6] * EK[28]; }, corners: () => 4,
  tail: 0.12, tailDeg: 80, jaw: 0.09, jawDeg: 12, fin: 0.26,
  keep: { depth: [0.5, 7], beat: 0.15 },
  feet: { fn: 'euFoot', be: EUF.be, clock: 17, pts: [1, 2, 3].flatMap((j) => [1, -1].map((sg) => [sg * EU_LEGS[j].S[3][0], EU_LEGS[j].S[3][1], EU_LEGS[j].S[3][2], (EU_LV.leg + 3 * j) / 127, [0, 0.67, 0.33, 0][j] + 0.25 - 0.25 * sg])) },
};
// tools/turntable.mjs --qa: the scene time at or after T from which the animal at i walks straight on for 2.5 s,
// and the one at which its next flight begins
const euNextWalk = (a, i, T) => { for (let t = T; t < T + 900; t += 0.1) { GK[60] = t; euMove(a, i); if (euQa.plain() && EK[55] + EK[56] - EUF.ta - EK[44] > 2.5) return t; } return T; };
const euNextFlight = (a, i, T) => { for (let t = T; t < T + 1800; t += 0.2) { GK[60] = t; euMove(a, i); if (EK[50] > 0.5 && EK[49] > -0.6 && EK[49] < 0) return t - EK[49]; } return T; };

// ---------------------------------------------------------------- zoo
// One animal: its middle into ZP (as vsEury draws it: the place it turns about, the way it heads, the ground
// under it, and how it gives way to the viewer along the ground); and a line from the tip of its tail spike to
// the front of its head shield. Runs every frame, allocates nothing
const euMid = (a, i) => {
  GK[60] = F[TIME]; euMove(a, i);
  const z = a[i + 6], ct = sqrt(1 - GK[4] * GK[4]), cs = GK[3] / ct, sn = GK[5] / ct, e = (0.15 - EU_ZC) * z;
  ZP[0] = GK[0] + e * cs; ZP[2] = GK[2] + e * sn; ZP[1] = sgFloor(ZP[0], ZP[2]) + GK[1]; ZH[0] = 0.06 * z; ZH[1] = 0.30 * z; zooDodge(1);
  ZP[1] = sgFloor(ZP[0], ZP[2]) + GK[1]; ZP[3] = cs; ZP[5] = sn;
};
const zooEurypterus = (a, i) => {
  euMid(a, i);
  const z = a[i + 6], cs = ZP[3], sn = ZP[5];
  ZP[0] -= 0.65 * z * cs; ZP[2] -= 0.65 * z * sn; ZP[3] = z * cs; ZP[5] = z * sn; ZP[7] = 0.12 * z;
  // (the line lies along the ground under it: a level line would dip into the mud at one end where the mud slopes)
  ZP[1] = sgFloor(ZP[0], ZP[2]) + GK[1]; ZP[4] = sgFloor(ZP[0] + ZP[3], ZP[2] + ZP[5]) + GK[1] - ZP[1];
};
// for the engine's choice between the near and the far mesh: where the animal is, if it can be near enough to
// the viewer for that to matter (one that flies is metres from the middle of its round), else that middle
const euWhere = (d, o) => {
  const dx = d[o] - F[CX], dy = d[o + 1] - F[CY], dz = d[o + 2] - F[CZ], r = 3.4 + d[o + 3];
  if (dx * dx + dy * dy + dz * dz > r * r) { ZP[0] = d[o]; ZP[1] = d[o + 1]; ZP[2] = d[o + 2]; return; }
  euMid(d, o);
};

// ---------------------------------------------------------------- what is drawn with it
function meshEuShadow() {
  const m = new Mesh(), N = 16;
  for (const e of [0, 1, 2, 3, 4]) { const c = m.v(0, 0, 0, e / 8), ring = []; for (let k = 0; k < N; k++) ring.push(m.v(cos(k / N * TAU), 0, sin(k / N * TAU), e / 8)); for (let k = 0; k < N; k++) m.tri(c, ring[(k + 1) % N], ring[k]); }
  return m;
}
function meshEuPuff() {
  const m = new Mesh();
  for (let j = 0; j < 6; j++) { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map((p) => m.v(p[0], p[1], 0, j / 8)); m.quad(q[0], q[1], q[2], q[3]); }
  return m;
}

// ---------------------------------------------------------------- where they live (load time only)
// About 1,500 on the mud of the lagoon and on the 15 m beyond the edge of the sea, thinning out there: most of
// them in loose gatherings of 10 to 40 where they feed, single ones between, and their shed skins in the same
// places (Mario, 2026-12-29: 400 spread evenly were one to every five square metres, and the lagoon looked
// empty). ok(x, z, r): may something of the radius r stand there (makeWorld knows the stones, the test poses and
// the flight path). view: a place (x, z) that a test pose looks at: a gathering of 28 is set there first.
// real(x, z): the height of the ground as it is drawn there (NaN where there is none).
// One of a gathering walks a small round (EUF.feed of a whole one) and needs 1.35 of its length round its
// middle; a single one walks a whole round and needs 2.8. Seven in ten of the single ones and one in five of a
// gathering look for a free lane to fly along, with a second place of that size at its end; the others never
// fly. An animal looks for its lane as soon as it has its place, so that those that come after it leave the
// lane free: when all the places were given out first, the mud was full and not one of 366 found a lane.
// The class of an animal says how long it stands (EUF.wc): no two that are among each other's three nearest are
// of one class, so no two neighbours ever stop and go on together (tools/motion.mjs counts it).
// Returns the instances, the skins, and what the next kind needs to keep out of their way (free, put, mud; off:
// how far the drawn ground is from the formula at a place, 9 where that is not known)
function makeEurypterus(thin, ok, view, real) {
  const A = [], pts = new Map(), key = (x, z) => floor(x / 1.5) * 4096 + floor(z / 1.5);
  const put = (x, z, r, who) => { const k = key(x, z); if (!pts.has(k)) pts.set(k, []); pts.get(k).push(x, z, r, who); };
  const free = (x, z, r, who) => {
    for (let e = -1; e < 2; e++) for (let n = -1; n < 2; n++) { const l = pts.get(key(x + e * 1.5, z + n * 1.5)); if (l) for (let q = 0; q < l.length; q += 4) if (l[q + 3] !== who && hypot(x - l[q], z - l[q + 1]) < r + l[q + 2]) return false; }
    return true;
  };
  // (only where the floor of the formula is the floor that is drawn. Round rock the drawn ground is lumpy and
  // higher (tools/ways.mjs found animals 10 cm under it there): where rock is within three metres, the drawn
  // ground itself is asked (real, kept for squares of 10 cm), and a place counts where it is the formula to 2 mm
  // at 25 points under it (4 mm on squares of 25 cm let one animal sink 5 mm into a lump). Without real: no rock within three metres. In x inside the box of
  // ERA.qaFloor. In z they also stand on the 15 m beyond the edge of the sea, thinning out: ways.mjs measures
  // every one of them against the drawn ground)
  const FL = new Map();
  const off = (x, z) => {
    const i = floor(x * 10), j = floor(z * 10), k = i * 65536 + j; let v = FL.get(k);
    if (v === undefined) { const y = real ? real((i + 0.5) / 10, (j + 0.5) / 10) : NaN; v = y === y ? y - sgFloor((i + 0.5) / 10, (j + 0.5) / 10) : 9; FL.set(k, v); }
    return v;
  };
  const mud = (x, z, r) => {
    for (let e = 0; e < 5; e++) { const px = x + (e ? r * cos(e * TAU / 4) : 0), pz = z + (e ? r * sin(e * TAU / 4) : 0); if (sgRock(px, pz) > 0 || sgFloor(px, pz) > -0.6 || px - sgReefX(pz) > -7.5 || px - sgShoreX(pz) < 1.5 || px < -29.5 || abs(pz) > 50) return false; }
    let near = false; for (let k = 0; k < 24 && !near; k++) { const q = r + 1 + k % 3; near = sgRock(x + q * cos(k * PI / 6), z + q * sin(k * PI / 6)) > 0; }
    if (!near) return true;
    if (!real) return false;
    for (let e = 0; e < 25; e++) { const q = e ? (e > 16 ? r : e > 8 ? 0.75 * r : 0.4 * r) : 0, a = e * TAU / 8 + (e > 8 && e < 17 ? PI / 8 : 0); if (abs(off(x + q * cos(a), z + q * sin(a))) > 0.002) return false; }
    return true;
  };
  // --- the lane of one that flies, and the second place at its end
  const lane = (o, k) => {
    const RL = (2.4 + rnd()) * EUF.tq, R = Math.fround(o.L * RL);
    for (let t = 0; t < 16; t++) {
      const b = TAU * rnd(), ux = cos(b), uz = sin(b), ex = o.x + R * ux, ez = o.z + R * uz; let good = mud(ex, ez, o.r) && ok(ex, ez, o.r) && free(ex, ez, o.r, k);
      for (let d = 0.4; good && d < R; d += 0.3) good = sgRock(o.x + d * ux, o.z + d * uz) <= 0 && sgFloor(o.x + d * ux, o.z + d * uz) < -0.6 && (!real || off(o.x + d * ux, o.z + d * uz) < 0.006) && ok(o.x + d * ux, o.z + d * uz, 0.3) && free(o.x + d * ux, o.z + d * uz, 0.3, k);
      if (!good) continue;
      o.b = b; o.R = R; put(ex, ez, o.r, k); for (let d = 0.4; d < R; d += 0.3) put(o.x + d * ux, o.z + d * uz, 0.3, k);
      break;
    }
  };
  // --- one animal: fe 1 for one of a gathering
  const add = (x, z, fe) => {
    const L = 0.13 + 0.10 * (0.5 * rnd() + 0.5 * rnd()), r = (fe ? 1.35 : 2.8) * L;
    if (!mud(x, z, r) || !ok(x, z, r) || !free(x, z, r, -1)) return false;
    const o = { x, z, L, r, fe, sd: 0.02 + 0.96 * rnd(), mir: rnd() < 0.5 ? 1 : 0, b: TAU * rnd(), R: 0, cl: -1 };
    put(x, z, r, A.length); A.push(o);
    if (rnd() < (fe ? 0.2 : 0.7)) lane(o, A.length - 1);
    return true;
  };
  // --- the gatherings: n animals within a round place, closer together toward its middle. G keeps them (x, z,
  // radius, how many came to stand) for the skins
  const G = [], gR = (n) => 0.28 * sqrt(n) + 0.22;
  const gath = (x, z, n) => {
    const R = gR(n); let got = 0;
    for (let t = 0; t < n * 14 && got < n; t++) { const f = TAU * rnd(), q = R * pow(rnd(), 0.6); if (add(x + q * cos(f), z + q * sin(f), 1)) got++; }
    G.push([x, z, R, got]);
  };
  if (view) gath(view[0], view[1], 28);
  for (let tries = 0; tries < 30000 && A.length < 1290; tries++) {
    const x = -33 + 33 * rnd(), z = -52 + 104 * rnd(), n = 10 + floor(31 * pow(rnd(), 1.5)), R = gR(n);
    if (rnd() > thin(x, z) || !mud(x, z, 0.8) || !ok(x, z, 0.8)) continue;
    let clear = true; for (const g of G) if (hypot(x - g[0], z - g[1]) < R + g[2] + 0.45) { clear = false; break; }
    if (clear) gath(x, z, n);
  }
  // --- the single ones between them
  for (let tries = 0; tries < 60000 && A.length < 1500; tries++) {
    const x = -33 + 33 * rnd(), z = -52 + 104 * rnd();
    if (rnd() <= thin(x, z)) add(x, z, 0);
  }
  // --- the shed skins: whole, with the head shield pushed off, the trunk alone, the head shield alone. One to
  // every three animals of a gathering lies in it or at its rim, and about a hundred lie between the gatherings
  const husks = [];
  const husk = (x, z) => {
    if (!mud(x, z, 0.3) || !ok(x, z, 0.2) || !free(x, z, 0.14, -1)) return false;
    const h = rnd(); put(x, z, 0.14, -2);
    husks.push(x, sgFloor(x, z), z, 0.4, TAU * rnd(), h < 0.35 ? 0 : h < 0.65 ? 1 : h < 0.85 ? 2 : 3, 0.12 + 0.11 * rnd(), 0.02 + 0.96 * rnd());
    return true;
  };
  for (const g of G) for (let k = 0, n = round(0.33 * g[3]), got = 0; k < n * 20 && got < n; k++) { const f = TAU * rnd(), q = 1.2 * g[2] * sqrt(rnd()); if (husk(g[0] + q * cos(f), g[1] + q * sin(f))) got++; }
  for (let tries = 0, got = 0; tries < 20000 && got < 110; tries++) { const x = -33 + 33 * rnd(), z = -52 + 104 * rnd(); if (rnd() <= thin(x, z) && husk(x, z)) got++; }
  // (those that fly come first, the largest of them first: tools/turntable.mjs --pick 0 shows a flight)
  A.sort((p, q) => (q.R > 0 ? 1 : 0) - (p.R > 0 ? 1 : 0) || q.L - p.L);
  // --- their classes
  const nb = A.map(() => new Set());
  A.forEach((o, k) => {
    const d = [1e9, 1e9, 1e9], w = [-1, -1, -1];
    for (let j = 0; j < A.length; j++) if (j !== k) { let e = hypot(o.x - A[j].x, o.z - A[j].z), i = j; for (let q = 0; q < 3; q++) if (e < d[q]) { const te = d[q], ti = w[q]; d[q] = e; w[q] = i; e = te; i = ti; } }
    for (const j of w) if (j >= 0) { nb[k].add(j); nb[j].add(k); }
  });
  let clash = 0;
  A.map((_, k) => k).sort((p, q) => nb[q].size - nb[p].size).forEach((k) => { const used = new Set([...nb[k]].map((j) => A[j].cl)); let c = k % 7, n = 0; while (used.has(c) && n < 7) { c = (c + 1) % 7; n++; } if (used.has(c)) clash++; A[k].cl = c; });
  if (clash) console.warn('eurypterus: ' + clash + ' neighbours share a class');
  // --- their seeds: no two that come near each other walk in step (rule 5 of docs/briefs/motion-plan.md). Every
  // clock of an animal comes from its seed and seaH is a straight line in it, so two seeds that are nearly one
  // give two animals that do the same at the same time: a seed is drawn again until it is its own, by 0.0003
  // (two seconds of the clock of its rounds), among those within 8 m
  A.forEach((o, k) => {
    for (let n = 0; n < 200; n++) {
      let own = true;
      for (let j = 0; j < k && own; j++) { const q = A[j]; if (abs(q.sd - o.sd) < 3e-4 && hypot(q.x - o.x, q.z - o.z) < 8) own = false; }
      if (own) break;
      o.sd = 0.02 + 0.96 * rnd();
    }
  });
  const data = new Float32Array(A.length * 8);
  A.forEach((o, k) => data.set([o.x, sgFloor(o.x, o.z), o.z, (o.fe ? 1.8 : 3.2) * o.L + o.R, o.b, o.R, o.L, o.cl + 8 * o.mir + 16 * o.fe + o.sd], k * 8));
  return { data, husks: new Float32Array(husks), free, put, mud, off, gatherings: G };
}
