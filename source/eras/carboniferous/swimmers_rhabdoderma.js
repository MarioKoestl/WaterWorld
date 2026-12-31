// ============================================================================
// carboniferous: Rhabdoderma, the young coelacanth
// ============================================================================
// Rhabdoderma exiguum (step 4 of docs/briefs/carboniferous-plan.md). The measures are in docs/research/carboniferous/
// rhabdoderma.md with their sources: the outline, the fins and the thread at the tail are taken from the drawing of one young
// fish from this place, 75 mm long (Forey 1981, Palaeontology 24, text-fig. 12), the plates of the head from the skull of a
// grown relative (text-fig. 6). In shares of the whole length, from the tip of the snout to the end of the thread:
//   0.20 deep at 0.30; the head 0.234 long, the eye 0.054 and high up; six fins on fleshy stalks: the pectorals half way up
//   the side, the pelvics at 0.38, the second dorsal fin (the longest) and the anal fin under it; the first dorsal fin has no
//   stalk; 19 rays in the upper lobe of the tail and 18 in the lower; between them the body runs out into a thread, a fifth of
//   the whole length, with tiny rays at its edges. Rays: 13, 15 and 11 in the first dorsal, second dorsal and anal fin,
//   11 in the pectorals and 14 in the pelvics (those two after its relative R. elegans).
// Estimates: how wide the body is (after Latimeria, a little slimmer), how long the stalks are, how far the mouth opens, the
// skin and its colour, and everything about how it moves: that is Latimeria as divers saw it (Fricke and others 1987, 1992),
// carried over to a fish of 6 cm. No source says that the young kept in groups. Left out: the pale flecks of Latimeria and the
// rest of the yolk that some of the smallest still had.
//
// The parts of the mesh, by aux * 127: 0 the skin, 1 the skin of the lower jaw and below, 2 and 3 the inside of the mouth above
// and below, 4 the eye, 5 its rim, 6 (7) the fringe of the thread, 10 (11) first dorsal fin, 12 stalk and 14 (15) fan of the
// second, 16 and 18 (19) the anal fin, 20 and 22 (23) the pectoral, 24 and 26 (27) the pelvic, 28 (29) the upper lobe of the
// tail, 30 (31) the lower one. In brackets: its rays
const RHD = {
  // [s, back, belly, half width, how round it is above and below, height of the widest place]: like BDR.ST
  ST: [[0, .0060, -.0150, .0085, 2, 2, .5], [.006, .0150, -.0265, .0180, 2, 2.1, .5], [.014, .0215, -.0365, .0255, 2, 2.2, .48], [.025, .0285, -.0470, .0320, 2, 2.3, .46], [.05, .0400, -.0650, .0415, 1.95, 2.3, .45], [.075, .0510, -.0750, .0475, 1.9, 2.3, .46], [.10, .0605, -.0820, .0520, 1.9, 2.3, .46], [.135, .0720, -.0905, .0570, 1.95, 2.2, .46],
    [.17, .0810, -.0980, .0600, 2, 2.1, .46], [.21, .0910, -.1005, .0605, 2, 2.1, .46], [.25, .0980, -.1010, .0570, 2, 2, .46], [.30, .1030, -.1010, .0520, 1.95, 2, .48], [.35, .1000, -.0980, .0475, 1.95, 2, .5], [.40, .0940, -.0910, .0430, 1.95, 2, .5], [.45, .0870, -.0820, .0385, 1.95, 2, .5], [.50, .0800, -.0690, .0335, 2, 2, .5],
    [.55, .0700, -.0550, .0285, 2, 2, .5], [.60, .0620, -.0490, .0240, 2, 2, .5], [.65, .0440, -.0360, .0185, 2, 2, .5], [.70, .0270, -.0210, .0125, 2, 2, .5], [.73, .0170, -.0135, .0095, 2, 2, .5], [.77, .0120, -.0084, .0074, 2, 2, .5], [.82, .0112, -.0080, .0060, 2, 2, .5], [.90, .0106, -.0076, .0050, 2, 2, .5], [.96, .0100, -.0070, .0040, 2, 2, .5], [.988, .0084, -.0052, .0028, 2, 2, .5], [1, .0046, -.0012, .0012, 2, 2, .5]],
  sc: 0.045,                                                         // the corner of the mouth
  lip: (s) => -0.0050 - 0.0110 * sstep(0, 0.045, s),                 // the line of the mouth
  edge: (y) => 0.234 - 0.062 * ((y + 0.012) / 0.088) ** 2,           // the hind edge of the gill cover: a wide bow
  pec: [0.255, -0.006], pel: [0.380, -0.088],                        // where the paired fins grow, [s, y]
};
const rhAt = fishKit(new Mesh()).along(RHD.ST);
const rhRaw = (s, a) => { const [T, B, W, nt, nb, q] = rhAt(s), yw = mix(B, T, q), c = cos(a), e = sin(a), n = e >= 0 ? nt : nb, sg = (v) => (v < 0 ? -1 : 1); return [W * sg(c) * pow(abs(c), 2 / n), yw + (e >= 0 ? T - yw : yw - B) * sg(e) * pow(abs(e), 2 / n), 0.5 - s]; };
const RH_EYE = [rhRaw, 0.079, 0.42, 0.0262, 0.0222, 0.0160, 0.0105, 0.0022, [4, 5], 24], RH_EF = fishKit(new Mesh()).eye(...RH_EYE);
// how far a place of a fin is from the point its rays come from, in lengths of the fin (rhFin of the shader): [across, up, z, length]
const RH_FR = (() => { const K = fishKit(new Mesh()), f = ([s, y], k, A, l) => [...K.add([rhRaw(s, 0)[0] * k, y, 0.5 - s], K.nrm(A), l)]; return [[0, 0.093, 0.177, 0.098], [0, 0.099, -0.007, 0.120], [0, -0.079, -0.025, 0.112], [...f(RHD.pec, 0.90, [.60, -.16, -.78], 0.020), 0.092], [...f(RHD.pel, 0.36, [.36, -.56, -.75], 0.014), 0.072]]; })();
function meshRhabdoderma(lo) {
  const m = new Mesh(), K = fishKit(m), at = rhAt, raw = rhRaw, sg = (c) => (c < 0 ? -1 : 1), sc = RHD.sc;
  // the angle at which the line of the mouth runs; behind its corner it goes on as a line of the mesh
  const lipA = (s) => { const u = min(s, sc), [T, B, , nt, nb, q] = at(u), yw = mix(B, T, q), y = RHD.lip(u), a = y < yw ? -Math.asin(min((yw - y) / (yw - B), 1) ** (nb / 2)) : Math.asin(min((y - yw) / (T - yw), 1) ** (nt / 2)); return mix(a, -0.15, sstep(sc, 0.17, s)); };
  // the skin: o along the body, a round it. Where the gill cover ends the lines of the mesh run along its edge; the cover lies a little
  // over the shoulder behind it
  const skin = (o, a) => {
    const p0 = raw(o, a), g = sstep(0.12, 0.222, o) * (1 - sstep(0.246, 0.37, o)), p = raw(o + (RHD.edge(p0[1]) - 0.234) * g, a), d = o - 0.2342;
    const h = (d < 0 ? 0.0036 * exp(d / 0.022) : -0.0034 * exp(-d / 0.0075)) * (1 - sstep(0.040, 0.072, p[1])); p[0] += sg(p[0]) * h * abs(cos(a)); p[1] += 0.5 * h * sin(a);
    // the head: the edge of the lower jaw from the corner of the mouth to under the cheek, the cheek full above it, a hollow before and
    // under the eye, the brow over it, the step of the skull behind that; under the chin the two long plates with a furrow between
    const s = 0.5 - p[2], y = p[1], sd = sg(p[0]), G = (v, c, w) => exp(-(((v - c) / w) ** 2)), jy = -0.0160 - 0.30 * (s - 0.045), on = sstep(0.030, 0.060, s) * (1 - sstep(0.150, 0.185, s));
    let f = -0.0042 * G(y, jy, 0.0050) * on + 0.0030 * G(y, jy - 0.014, 0.010) * on + 0.0030 * G(s, 0.130, 0.026) * G(y, -0.022, 0.018) - 0.0026 * G(s, 0.046, 0.014) * G(y, 0.012, 0.012) + 0.0022 * G(s, 0.084, 0.024) * G(y, 0.043, 0.007);
    f *= abs(cos(a)); p[0] += sd * f;
    if (sin(a) > 0) p[1] += 0.0030 * (sstep(0.108, 0.118, s) - 1) * sstep(0.05, 0.10, s) * abs(sin(a)) + 0.0016 * G(s, 0.021, 0.008);
    else { const u = sstep(0.022, 0.05, s) * (1 - sstep(0.150, 0.180, s)) * sstep(0.55, 0.95, -sin(a)); p[1] += 0.0060 * u * G(p[0], 0, 0.0045) - 0.0016 * u * G(abs(p[0]), 0.014, 0.008) + (sstep(0.150, 0.176, s) - sstep(0.176, 0.192, s)) * -0.0030 * sstep(0.5, 0.95, -sin(a)); }
    // (the flanks, the back and the belly swell where the stalks of the fins begin)
    p[0] += sd * 0.0090 * G(s, 0.264, 0.022) * G(y, -0.008, 0.019) + sd * 0.0050 * G(s, 0.388, 0.018) * G(y, -0.080, 0.016) * abs(cos(a));
    if (sin(a) > 0) p[1] += 0.0125 * G(s, 0.482, 0.021) * exp(-((p[0] / 0.0170) ** 2)) + 0.0045 * G(s, 0.325, 0.040) * exp(-((p[0] / 0.0075) ** 2));
    else p[1] -= 0.0110 * G(s, 0.505, 0.019) * exp(-((p[0] / 0.0150) ** 2)) + 0.0070 * G(s, 0.386, 0.018) * G(abs(p[0]), 0.018, 0.012);
    return p;
  };
  const KU = lo ? 6 : 22, KL = lo ? 5 : 18, NA = KU + KL, ang = (s, k) => { const l = lipA(s); return k <= KU ? mix(l, PI - l, k / KU) : mix(PI - l, TAU + l, (k - KU) / KL); };
  const RS = lo ? [0.02, 0.06, 0.12, 0.20, 0.30, 0.42, 0.52, 0.60, 0.68, 0.74, 0.86, 0.99]
    : [sc, 0.053, 0.063, 0.074, 0.086, 0.10, 0.115, 0.131, 0.147, 0.163, 0.178, 0.192, 0.204, 0.214, 0.2225, 0.2290, 0.2325, 0.2339, 0.2347, 0.2375, 0.2425, 0.250, 0.261, 0.275, 0.292, 0.312, 0.335, 0.36, 0.385, 0.41, 0.435, 0.46, 0.485, 0.51, 0.535, 0.56, 0.585, 0.61, 0.635, 0.66, 0.685, 0.705, 0.722, 0.738, 0.756, 0.78, 0.81, 0.845, 0.88, 0.915, 0.95, 0.975, 0.99, 0.997];
  const rings = RS.map((s) => Array.from({ length: NA }, (_, k) => m.v(...skin(s, ang(s, k)), (k <= KU ? 0 : 1) / 127)));
  K.grid(rings, [1, 0, 0], true, lo ? 4 : 25, 1);
  { const e = m.v(0, 0.0017, -0.5015, 0), Z = rings[rings.length - 1]; for (let k = 0; k < NA; k++) K.tri(Z[k], Z[(k + 1) % NA], e, [0, 0, -1]); }
  if (lo) { const e = m.v(0, -0.006, 0.5, 0); for (let k = 0; k < NA; k++) K.tri(rings[0][k], rings[0][(k + 1) % NA], e, [0, 0, 1]); }
  else {
    // in front of the corner of the mouth the head is two: the snout with the palate under it, the lower jaw with the floor of the mouth
    const S1 = [0.0008, 0.003, 0.007, 0.0125, 0.0195, 0.0275, 0.0365], KP = 9;
    for (const up of [1, 0]) {
      const inner = (s) => { const [T, B] = at(s), y = RHD.lip(s), x = 0.94 * raw(s, lipA(s))[0], h = (up ? 0.5 * (T - y) : 0.42 * (B - y)) * sqrt(max(1 - (s / sc) ** 2, 0)) * sstep(-0.004, 0.010, s); return Array.from({ length: KP - 1 }, (_, i) => { const u = PI * (i + 1) / KP; return m.v((up ? -1 : 1) * x * cos(u), y + h * pow(sin(u), 0.7), 0.5 - s, (up ? 2 : 3) / 127); }); };
      const outer = (s) => Array.from({ length: (up ? KU : KL) + 1 }, (_, k) => m.v(...raw(s, ang(s, up ? k : KU + k)), (up ? 0 : 1) / 127));
      const R = S1.map((s) => [...outer(s), ...inner(s)]), r0 = rings[0]; R.push([...(up ? r0.slice(0, KU + 1) : [...r0.slice(KU), r0[0]]), ...inner(sc)]);
      K.grid(R, [up ? 1 : -1, 0, 0], true, 4, 1);
      const y = RHD.lip(0) + (up ? 0.0045 : -0.0045), c = m.v(0, y, 0.5015, (up ? 0 : 1) / 127), L = R[0]; for (let k = 0; k < L.length; k++) K.tri(L[k], L[(k + 1) % L.length], c, [0, 0, 1]);
    }
  }
  if (lo) for (const sx of [1, -1]) { const p = raw(0.079, 0.42); ball(m, [sx * p[0] * 0.92, p[1], p[2]], [0.013, 0.022, 0.026], 4 / 127, 6, 4); }
  else K.eye(...RH_EYE);
  // --- the fins that stand in the middle
  const mid = (s, y, o) => [o, y, 0.5 - s], back = (s) => at(s)[0], belly = (s) => at(s)[1], F = (R, T, k, o) => K.fan(R, T, lo ? min(k, 5) : k, { M: lo ? 2 : 6, ridge: lo ? 1 : 0.72, cut: lo ? 1 : 0.99, odd: lo ? 0 : 0.06, flare: 2, ...o });
  F([[.290, back(.290) - .010], [.320, back(.320) - .010], [.357, back(.357) - .009]], [[.372, .172], [.398, .188], [.412, .172], [.412, .142], [.396, .112]], 13, { th: [.0034, .0008], aux: 10, put: mid });
  K.stalk([0, .072, 0.5 - .474], K.nrm([0, .60, -.80]), K.nrm([0, .80, .60]), [1, 0, 0], .050, .0205, .0130, 12, lo ? 5 : 12, lo ? 3 : 8);
  F([[.487, .106], [.505, .108], [.517, .099], [.520, .083]], [[.590, .208], [.616, .205], [.622, .168], [.612, .120], [.585, .076]], 15, { th: [.0044, .0008], aux: 14, put: mid });
  K.stalk([0, -.052, 0.5 - .498], K.nrm([0, -.62, -.78]), K.nrm([0, .78, -.62]), [1, 0, 0], .044, .0180, .0115, 16, lo ? 5 : 12, lo ? 3 : 8);
  F([[.507, -.083], [.522, -.086], [.533, -.079], [.536, -.066]], [[.598, -.158], [.625, -.158], [.638, -.138], [.638, -.112], [.620, -.084]], 11, { th: [.0040, .0008], aux: 18, put: mid });
  // the tail: two lobes of single rays that rise from a body which runs to a thread between them
  F([[.575, back(.575) - .008], [.63, back(.63) - .008], [.69, back(.69) - .008], [.735, .0095]], [[.690, .100], [.739, .112], [.775, .099], [.795, .073], [.803, .044], [.790, .020]], 19, { th: [.0036, .0007], aux: 28, put: mid });
  F([[.592, belly(.592) + .008], [.64, belly(.64) + .008], [.70, belly(.70) + .007], [.735, -.0065]], [[.695, -.087], [.739, -.096], [.775, -.080], [.794, -.051], [.797, -.027], [.786, -.013]], 18, { th: [.0036, .0007], aux: 30, put: mid });
  if (!lo) for (const d of [1, -1]) F([[.765, .0018 + .0080 * d], [.87, .0015 + .0076 * d], [.970, .0015 + .0066 * d]], [[.800, .0018 + .0150 * d], [.900, .0015 + .0128 * d], [.992, .0015 + .0098 * d]], 19, { th: [.0008, .0003], aux: 6, put: mid, M: 2, odd: .45 });
  // --- the paired fins: from the place P out, back and a little down (A), the fan standing across that (B)
  const limb = (sx, [s, y], k, A0, B0) => { const P = [sx * raw(s, 0)[0] * k, y, 0.5 - s], A = K.nrm([sx * A0[0], A0[1], A0[2]]), B1 = [sx * B0[0], B0[1], B0[2]], B = K.nrm(K.add(B1, A, -K.dot(B1, A))), N = K.crs(A, B); return [P, A, B, N, (a, b, o) => K.add(K.add(K.add(P, A, a), B, b), N, o)]; };
  for (const sx of [1, -1]) {
    const [P, A, B, N, put] = limb(sx, RHD.pec, 0.90, [.60, -.16, -.78], [.10, 1, .10]);
    K.stalk(P, A, B, N, .038, .0170, .0095, 20, lo ? 5 : 12, lo ? 3 : 8);
    F([[.024, .0145], [.036, .0100], [.040, -.0010], [.034, -.0110], [.022, -.0150]], [[.092, .061], [.112, .048], [.120, .020], [.112, -.012], [.090, -.032]], 11, { th: [.0036, .0007], aux: 22, put });
    const [Q, C, D, E, pvt] = limb(sx, RHD.pel, 0.36, [.36, -.56, -.75], [1, .25, .10]);
    K.stalk(Q, C, D, E, .030, .0130, .0080, 24, lo ? 5 : 10, lo ? 3 : 7);
    F([[.018, .0110], [.028, .0070], [.031, -.0010], [.026, -.0080], [.017, -.0110]], [[.070, .044], [.086, .030], [.090, .006], [.082, -.016], [.066, -.028]], 14, { th: [.0030, .0007], aux: 26, put: pvt });
  }
  return lo ? farMesh(m) : m.build();
}

// ---------------------------------------------------------------- shaders
const S_RHAB = /*wgsl*/`
const RH_EC = vec3f(${RH_EF.c.map((v) => v.toFixed(5)).join(', ')});   // (its right eye: the middle of the ball and the way it looks)
const RH_EA = vec3f(${RH_EF.n.map((v) => v.toFixed(5)).join(', ')});
fn rhFin(e2: f32, q: vec3f) -> f32 { // how far out on its fin a place is: 0 where the rays come from, 1 at their tips
  let f = i32(e2); if (f >= 28) { return sat((abs(q.y - .002) - .055 + .32 * max(.5 - q.z - .60, 0.)) / .055); } if (f < 10) { return .6; }
  var c = vec4f(${RH_FR[0].map((v) => v.toFixed(4)).join(', ')}); if (f == 14) { c = vec4f(${RH_FR[1].map((v) => v.toFixed(4)).join(', ')}); } if (f == 18) { c = vec4f(${RH_FR[2].map((v) => v.toFixed(4)).join(', ')}); } if (f == 22) { c = vec4f(${RH_FR[3].map((v) => v.toFixed(4)).join(', ')}); } if (f == 26) { c = vec4f(${RH_FR[4].map((v) => v.toFixed(4)).join(', ')}); }
  return length(vec3f(abs(q.x), q.yz) - c.xyz) / c.w;
}
// An instance: a.x where the round of its group begins in SEA_P plus 4096 times the point of it at which the middle of the group
// is at time 0, a.y how many points the round has, a.z the metres from one to the next, a.w how far one may be from the middle
// of its group; b.x the seed of the animal, b.y how fast its group moves on (m/s; below 0: the other way round), b.z its length
// in metres, b.w 32 times how many the group is plus its number in it, plus the seed of the group (below 1).
//
// What one does at the time t: rhMove here, and again in JavaScript below (change one, change the other). All of it is an
// estimate after Latimeria. Its time is cut into turns of 4.5 to 9 s. In each it goes from one place in the water (rhSpot: k is
// the number of the turn) to the next in a short glide, the tail working, the paired fins laid back; then it hovers, its nose
// more or less down, one time in seven nearly on its head, held by its fins, which go one by one: a pectoral with the pelvic of the
// other side, the second dorsal and the anal fin a quarter of a stroke behind them. Before the next glide it turns to where that leads.
fn rhSpot(a: vec4f, b: vec4f, k: i32, kI: i32) -> vec3f {
  let s = b.x; let at = i32(a.x) / 4096; let o = i32(a.x) - at * 4096; let n = i32(a.y); let dr = sign(b.y); let gs = fract(b.w); let jn = i32(floor(b.w)); let j = f32(jn % 32);
  let pI = i32(round(abs(b.y) / a.z * 4096.)); let M = beDiv(k * pI, kI); let z = (j + .5 - .5 * f32(jn / 32)) * .075 + .05 * (beR(k, s, 2u) - .5);
  let sm = dr * ((f32(k * pI - M * kI) - seaH(s, 131.3) * f32(pI)) / f32(kI) + z / a.z); let fs = floor(sm);
  let c = seaPathF(o + beMod(at + i32(dr) * M + i32(fs), n), sm - fs); let l = normalize(c.d.xz + vec2f(1e-5, 0.)) * dr;
  // its lane: no two that are near each other in the group have the same
  let az = 2.39996 * j + TAU * gs + .5 * (beR(k, s, 3u) - .5); let R = c.r.x * (.50 + .46 * fract(.618034 * j + gs)); let q = R * cos(az);
  return c.p + vec3f(l.y * q, R * sin(az), 0. - l.x * q);
}
fn rhQ1(x: f32) -> f32 { let u = sat(x); return 30. * u * u * (1. - u) * (1. - u); }
// p its middle, T the way it heads, kl how far it is bent, vr its speed (m/s), bp the phase of its tail, amp how hard that beats, mo how
// far its mouth is open, fin the stroke of the paired fins and that a quarter later, rb how far it leans over, bd the metres of
// this turn, hv 1 where it hovers and 0 in a glide
struct RhMove { p: vec3f, T: vec3f, kl: f32, vr: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32, hv: f32 }
fn rhMove(a: vec4f, b: vec4f, t: f32) -> RhMove {
  var m: RhMove; let s = b.x; let sz = b.z; let kI = 455 + i32(floor(seaH(s, 57.1) * 455.)); let kc = f32(kI) / 4096.; let c0 = seaH(s, 131.3); let Tk = 1. / kc;
  let x = fract(seaTurns(t, kc, 1024.) + c0); let k = i32(round(t * kc + c0 - x));
  let G0 = rhSpot(a, b, k, kI); let G1 = rhSpot(a, b, k + 1, kI); let G2 = rhSpot(a, b, k + 2, kI); let D = G1 - G0; let E = G2 - G1; let L = max(length(D), .002);
  // ---- the glide: quickly into it, slowly out of it. y: how much of it is over
  let ya = clamp((1.4 + 8. * L) * kc, .15, .55); let y = x / ya; let y1 = min(y, 1.); let e = 1. - y1; let q = 1. - e * e * e * (1. + 3. * y1); m.vr = L * 12. * y1 * e * e / (ya * Tk);
  let f1 = .06 + .06 * seaH(s, 5.3); let f2 = .09 + .07 * seaH(s, 9.7); let a1 = fiOsc(t, f1, seaH(s, 23.7)); let a2 = fiOsc(t, f2, seaH(s, 29.3));
  m.p = G0 + D * q + vec3f(.0045 * sin(a1), .0035 * sin(a2), .0045 * cos(a1));
  // ---- the way it heads: along the glide; then it looks to a side, its nose down; then it turns to the next
  let u1 = (x - ya) / .22; let u2 = (x - .66) / .34; let w1 = seaQ(u1); let w2 = seaQ(u2);
  let g0 = atan2(D.x, D.z); let g1 = atan2(E.x, E.z) - g0; let dg = g1 - TAU * round(g1 / TAU); let es = 2.3 * (beR(k, s, 4u) - .5); let g = g0 + es * (w1 - w2) + dg * w2;
  let hd = step(beR(k, s, 6u), .15); let ps = mix(.04 - .60 * beR(k, s, 5u), -1.05, hd); let p0 = .85 * clamp(atan2(D.y, length(D.xz)), -1.1, 1.1); let p1 = .85 * clamp(atan2(E.y, length(E.xz)), -1.1, 1.1);
  let pt = mix(mix(p0, ps, w1), p1, w2); m.T = vec3f(cos(pt) * sin(g), sin(pt), cos(pt) * cos(g));
  m.kl = clamp(.34 * kc * (es * (rhQ1(u1) / .22 - rhQ1(u2) / .34) + dg * rhQ1(u2) / .34), -.6, .6) + hd * .5 * sign(es) * w1 * (1. - w2);
  // ---- its tail beats in the glide, once for 0.62 to 0.74 of its length; its fins stroke all the time, wide where it hovers
  let v1 = 6.75 * y1 * e * e; m.amp = .85 * beS(1.35 * v1 - .35); m.bd = L * q; m.bp = TAU * fract(m.bd / (sz * (.62 + .12 * seaH(s, 311.9))) + s * 7.3);
  m.hv = 1. - beS(y / .12) * (1. - beS((y - .55) / .45)); let fw = .16 + .84 * m.hv; let fp = fiOsc(t, (256. + floor(seaH(s, 71.9) * 400.)) / 1024., seaH(s, 37.9)); m.fin = fw * vec2f(sin(fp), cos(fp));
  m.mo = .30 + .20 * sin(fiOsc(t, .45 + .3 * seaH(s, 83.1), 0.)); m.rb = .06 * m.fin.x - .22 * m.kl;
  return m;
}
fn rhPose(p0: vec3f, id: i32, m: RhMove) -> vec3f {
  var p = p0; let sd = sign(p.x + 1e-6); let s0 = .5 - p.z;
  if (id == 1 || id == 3) { // the lower jaw sinks, the throat with it
    let dp = -.016 - p.y; let w = select(ss(.13, .045, s0) * ss(0., .022, dp), 1., s0 < .045); p = beRot(p, -.016, .455, .30 * m.mo * w); }
  if (id < 2) { p.x += sd * .0026 * (m.mo - .2) * 2. * ss(.14, .225, s0) * step(s0, .2346) * step(-.075, p.y) * ss(.07, .04, p.y); }   // the gill covers, in turn with it
  if (id == 10 || id == 11) { p = beRot(p, .098, .210, -.55 * (1. - m.hv)); p.x += .10 * m.fin.y * max(p.y - .10, 0.); }
  else if (id >= 12 && id < 16) { let r = max(p.y - .068, 0.); let a = 0. - m.fin.y * (.36 + 2.6 * r); p = fiTurn(p, vec3f(0., .068, 0.), vec3f(0., 0., 1.), 0. - a); p.x += .22 * m.fin.x * max(s0 - .52, 0.); }
  else if (id >= 16 && id < 20) { let r = max(-.050 - p.y, 0.); let a = 0. - m.fin.y * (.36 + 2.6 * r); p = fiTurn(p, vec3f(0., -.050, 0.), vec3f(0., 0., 1.), a); p.x += .22 * m.fin.x * max(s0 - .53, 0.); }
  else if (id >= 20 && id < 24) { // the pectoral fins: up and down, one against the other, the blade turned with the stroke; in a glide laid to the side
    let P = vec3f(sd * ${(rhRaw(RHD.pec[0], 0)[0] * 0.90).toFixed(4)}, ${RHD.pec[1].toFixed(4)}, ${(0.5 - RHD.pec[0]).toFixed(4)}); let d = length(p - P); let A = normalize(vec3f(sd * .60, -.16, -.78));
    p = fiTurn(p, P, A, sd * .55 * m.fin.y * sd * ss(.0, .06, d)); p = fiTurn(p, P, vec3f(0., 0., 1.), .62 * m.fin.x * (.7 + 4. * d)); p = fiTurn(p, P, vec3f(0., 1., 0.), sd * .46 * (1. - m.hv)); }
  else if (id >= 24 && id < 28) {
    let P = vec3f(sd * ${(rhRaw(RHD.pel[0], 0)[0] * 0.36).toFixed(4)}, ${RHD.pel[1].toFixed(4)}, ${(0.5 - RHD.pel[0]).toFixed(4)}); let d = length(p - P); let A = normalize(vec3f(sd * .36, -.56, -.75));
    p = fiTurn(p, P, A, .50 * m.fin.y * ss(.0, .05, d)); p = fiTurn(p, P, normalize(vec3f(.0, .75, -.56)), 0. - .50 * m.fin.x * (.7 + 4. * d)); p = fiTurn(p, P, vec3f(1., 0., 0.), -.42 * (1. - m.hv)); }
  // the wave that runs down its tail in a glide; the thread trails after it, and sways a little always
  let s = .5 - p.z; let u = max(s - .40, 0.) / .60; let A = .004 + .098 * u * u; let k = 6.6; let ph = m.bp - k * (s - .4); let ut = max(s - .72, 0.) / .28;
  let X = m.amp * A * sin(ph) + .020 * ut * ut * (m.fin.x + .6 * sin(ut * 3. + m.fin.y * 1.5)); let th = m.amp * (.327 * u * sin(ph) - A * k * cos(ph));
  p = vec3f(X + p.x * cos(th), p.y, p.z + p.x * sin(th));
  p = fiBow(p, m.kl); let cr = cos(m.rb); let sr = sin(m.rb); return vec3f(p.x * cr - p.y * sr, p.y * cr + p.x * sr, p.z);
}
@vertex fn vsRhab(i: VI) -> VO {
  var o: VO; let far = i.p.y > 4.; let p0 = vec3f(i.p.x, i.p.y - select(0., 8., far), i.p.z); let id = i32(round(i.n.w * 127.)); let sz = i.b.z;
  let m = rhMove(i.a, i.b, g.cam.w); let p = rhPose(p0, id, m); var n = i.n.xyz;
  if (far) { n = rhPose(p0 + i.n.xyz * .01, id, m) - p; }
  else { let a = normalize(cross(i.n.xyz, select(vec3f(0., 1., 0.), vec3f(1., 0., 0.), abs(i.n.y) > .7))); let b = cross(i.n.xyz, a); n = cross(rhPose(p0 + a * .002, id, m) - p, rhPose(p0 + b * .002, id, m) - p); }
  n = normalize(n); let T = m.T; let S = normalize(vec3f(T.z, 0., 0. - T.x)); let U = cross(T, S);
  let w = dodge(m.p, .7 * sz + 2. * g.fwd.w, .6, 0.) + (S * p.x + U * p.y + T * p.z) * sz;
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = S * n.x + U * n.y + T * n.z; o.op = p0; o.sd = i.b.x; o.lt = f32(id);
  return o;
}
@fragment fn fsRhab(i: VO) -> @location(0) vec4f {
  let id = i.lt; let ns = normalize(i.n); let s = i.sd; let q = i.op; let st = .5 - q.z; let z = zone(i.wp); let fw = length(fwidth(q)); let near = 1. - ss(.003, .010, fw);
  let h1 = seaH(s, 173.7); let h2 = seaH(s, 61.7); let t1 = vn(q * vec3f(8., 10., 7.) + s * 40.); let t2 = vn(q * vec3f(30., 30., 22.) + s * 17.); let t3 = vn(q * 170.); let t4 = vn(q * vec3f(75., 75., 60.) + s * 5.);
  // its colour is not known: a dull grey brown, darker on the back, the belly pale, clouded at three sizes
  let e2 = floor(id * .5 + .001) * 2.; let stk = (e2 > 11.5 && e2 < 12.5) || (e2 > 15.5 && e2 < 16.5) || (e2 > 19.5 && e2 < 20.5) || (e2 > 23.5 && e2 < 24.5);
  let base = mix(vec3f(.185, .182, .175), vec3f(.235, .200, .165), h1) * (.70 + .60 * h2); let up = ss(-.080, .070, select(max(q.y, -.050 * ss(.25, .20, st) - .2 * ss(.20, .25, st)), clamp(q.y, -.022, .055), id > 9.)); let cl = (.66 + .42 * t1 + .30 * t2) * (.86 + .28 * t4);
  var alb = base * mix(vec3f(2.05, 1.95, 1.80), vec3f(.58), up) * cl; var thin = .12; var gl = .10; var h = (t4 - .5) * .0014; var occ = fiOcc(ns, i.wp, .30);
  if (id < 3.5 || stk) {
    let se = .234 - .062 * (q.y + .012) * (q.y + .012) / .007744; let d = st - se; let hd = ss(.004, -.004, d) * step(id, 9.);
    // the scales of the trunk, thin and small: rows from the back down, each scale a little over the next
    // (counted round the body by the angle, in soft skin that shows them here more and there less)
    let cs = vec2f(st / .0125 + .5 * (t2 - .5), (atan2(q.y, 1.8 * abs(q.x)) * .062 + .05 * st) / .0135 + .4 * (t1 - .5)); let ab = atan2(q.y, 1.8 * abs(q.x)); let r1 = floor(cs.x); let c1 = vec2f(fract(cs.x), cs.y + .5 * (r1 - 2. * floor(r1 * .5))); let fy = fract(c1.y) - .5; let ed = c1.x - .80 + 1.1 * fy * fy; let hs = h31(vec3f(r1, floor(c1.y), s * 9.));
    let sf = (1. - hd) * near * ss(.74, .60, st) * (.45 + .65 * t2) * max(ss(-1.45, -1.05, ab), step(9., id)) * mix(ss(.0, .05, d), .7, step(9., id)); let ln = ss(-.5, .05, ed) * ss(.24, .05, ed);
    alb *= mix(1., (.94 + .12 * hs) * (1. - mix(.22, .08, up) * ln), sf); h += sf * (.0005 + .0005 * hs) * mix(1., .45, ss(.1, .8, ns.y)) * (ss(-.8, -.05, ed) - ss(-.05, .20, ed));
    // the head: bare plates with a few small knobs, faint seams between them; dark under the edge of the gill cover
    let kc = floor(q.zy * 120. + s * 7.); let kn = ss(.34, .10, length(fract(q.zy * 120. + s * 7.) - .3 - .4 * vec2f(h31(vec3f(kc, 1.)), h31(vec3f(kc, 2.))))) * step(.72, h31(vec3f(kc, 3.))) * hd * near * ss(.066, .046, abs(q.y + .012)) * ss(.014, .030, abs(q.x)); h += .00016 * kn; alb *= 1. - .05 * kn;
    let wv = .006 * (t2 - .5); let pl = min(abs(st - .150 + .35 * (q.y + .01) * (q.y + .01) / .05 + wv), min(abs(st - .118 + wv) + max(q.y + .02, 0.), abs(q.y + .052 + .10 * (st - .1) + wv) + max(.05 - st, 0.))); let sm = ss(.0050 + fw, .0004, pl) * hd * ss(.045, .02, q.y) * (.1 + 1.1 * t2); alb *= 1. - .16 * sm; h -= .0011 * sm;
    let gd = ss(-.0010, .0010, d) * ss(.018, .002, d) * ss(.074, .045, q.y) * step(id, 9.) * mix(.45, 1., ss(.010, .003, fw)); occ *= 1. - (.10 + .80 * t1) * gd; alb = mix(alb, alb * vec3f(.80, .62, .55), gd * .6); alb *= 1. + .10 * ss(-.016, -.001, d) * hd * ss(.074, .045, q.y);
    // the lips, thick and a little darker, and the fold that runs down from the corner of the mouth
    let ly = q.y + .0050 + .0110 * ss(.0, .045, st); let lp = exp(-pow(ly / .0052, 2.)) * ss(.056, .044, st) * hd; h += .0010 * lp; alb *= 1. - .16 * lp; let lf = exp(-pow((st - .049 + .30 * (q.y + .016)) / (.0026 + .5 * fw), 2.)) * ss(-.042, -.030, q.y) * ss(-.010, -.018, q.y) * hd; h -= .0010 * lf; alb *= 1. - .16 * lf;
    // the line of the sense organ, a faint row of pores at half its height
    let ll = exp(-pow((q.y - .010 + .012 * ss(.3, .7, st)) / (.0022 + fw), 2.)) * (1. - hd) * ss(.74, .66, st) * ss(.30, .6, t3); alb *= 1. - .24 * ll;
    let mk = ss(1.25, 2., id) * step(id, 9.); alb = mix(alb, vec3f(.13, .060, .045), mk); occ *= 1. - .86 * mk; h *= 1. - mk;
    thin += .30 * ss(.70, .78, st); occ *= 1. - .22 * ss(.012, .0, length(q.yz - vec2f(RH_EC.y, RH_EC.z)) - .026) * step(st, .2);
  } else if (id < 4.5) {
    let ax = vec3f(RH_EA.x * sign(q.x), RH_EA.yz); let on = normalize(q - vec3f(RH_EC.x * sign(q.x), RH_EC.yz)); let rr = acos(clamp(dot(on, ax), -1., 1.)); let ir = vn(on * 9. + s * 7.);
    alb = mix(vec3f(.014, .013, .013), vec3f(.200, .165, .105) * (.45 + .9 * ir), ss(.52, .62, rr)) * mix(1., .40, ss(.92, 1.25, rr)); gl = .11; thin = 0.; h = 0.; occ = mix(.85, .4, ss(.95, 1.4, rr));
  } else if (id < 5.5) { alb *= .95; occ *= .95; }
  else {
    // (the stalks are flesh with scales like the trunk.) The fins: where they begin the flesh of the stalk still covers them; then thin skin
    // between thin rays that are cut into joints in their outer two thirds, clearer to the edge
    {
      let v = id - e2; let r = rhFin(e2, q); let o = ss(.25, .50, r + .25 * (t2 - .5)); let ry = mix(.28, ss(mix(.46, .60, r), .97, v) * (.50 + .8 * t2), ss(.0060, .0020, fw)); let jt = vn(q * vec3f(20., 260., 260.)); let fl = ss(.52, .22, r + .3 * (t2 - .5)) * step(9., id);
      let fc = base * mix(vec3f(1.02, .97, .89), vec3f(.76, .73, .68), ry) * (.70 + .30 * t1 + .30 * t2 + .10 * jt * o); alb = mix(fc, alb, fl); thin = mix(mix(.60, .92, r) * mix(1., .55, ry), .12, fl); h = mix((.0004 * ry + (jt - .5) * .0003) * near, h, fl); }
  }
  let N = fiRelief(ns, i.wp, h * .065);
  return fin(fog(fiLit(i.wp, N, ns, alb, occ, thin, gl), i.wp, z));
}
`;

// ---------------------------------------------------------------- what it does, in JavaScript
// rhSpot and rhMove of the shader once more. rhSpotJ: into RG at the place o. (rhPlace: only where it is, GK[0..2], for rhWhere)
let rhPlace = 0;
const RG = new Float64Array(9), RHM = new Float64Array(5), rhQ1J = (x) => { const u = x < 0 ? 0 : x > 1 ? 1 : x; return 30 * u * u * (1 - u) * (1 - u); };
const rhSpotJ = (a, i, k, kI, o) => {
  const s = a[i + 4], at = floor(a[i] / 4096), n = a[i + 1], h = a[i + 2], dr = a[i + 5] < 0 ? -1 : 1, jn = floor(a[i + 7]), gs = a[i + 7] - jn, j = jn % 32, pI = round(abs(a[i + 5]) / h * 4096), M = floor(k * pI / kI);
  const z = (j + 0.5 - 0.5 * floor(jn / 32)) * 0.075 + 0.05 * (beR(k, s, 2) - 0.5), sm = dr * ((k * pI - M * kI - seaH(s, 131.3) * pI) / kI + z / h), fs = floor(sm), J = beMod(at + dr * M + fs, n);
  SK[9] = J + sm - fs; seaAt(a[i] - at * 4096, n); const lx = SK[3] + 1e-5, l = dr / sqrt(lx * lx + SK[5] * SK[5]);
  const az = 2.39996 * j + TAU * gs + 0.5 * (beR(k, s, 3) - 0.5), R = SK[10] * (0.50 + 0.46 * seaFr(0.618034 * j + gs)), q = R * cos(az);
  RG[o] = SK[0] + SK[5] * l * q; RG[o + 1] = SK[1] + R * sin(az); RG[o + 2] = SK[2] - lx * l * q;
};
const rhMove = (a, i) => {
  const t = GK[60], s = a[i + 4], sz = a[i + 6], kI = 455 + floor(Math.fround(seaH(s, 57.1) * 455)), kc = kI / 4096, cy = t * kc + seaH(s, 131.3), k = floor(cy), x = cy - k;
  rhSpotJ(a, i, k, kI, 0); rhSpotJ(a, i, k + 1, kI, 3); if (!rhPlace) rhSpotJ(a, i, k + 2, kI, 6);
  const Dx = RG[3] - RG[0], Dy = RG[4] - RG[1], Dz = RG[5] - RG[2], Ex = RG[6] - RG[3], Ey = RG[7] - RG[4], Ez = RG[8] - RG[5], L = max(sqrt(Dx * Dx + Dy * Dy + Dz * Dz), 0.002);
  const ya = clamp((1.4 + 8 * L) * kc, 0.15, 0.55), y = x / ya, y1 = min(y, 1), e = 1 - y1, q = 1 - e * e * e * (1 + 3 * y1), t1 = t * (0.06 + 0.06 * seaH(s, 5.3)) + seaH(s, 23.7), t2 = t * (0.09 + 0.07 * seaH(s, 9.7)) + seaH(s, 29.3);
  GK[0] = RG[0] + Dx * q + 0.0045 * sin(TAU * t1); GK[1] = RG[1] + Dy * q + 0.0035 * sin(TAU * t2); GK[2] = RG[2] + Dz * q + 0.0045 * cos(TAU * t1); if (rhPlace) return;
  const u1 = (x - ya) / 0.22, u2 = (x - 0.66) / 0.34, w1 = seaQ(u1), w2 = seaQ(u2), g0 = atan2(Dx, Dz), g1 = atan2(Ex, Ez) - g0, dg = g1 - TAU * round(g1 / TAU), es = 2.3 * (beR(k, s, 4) - 0.5), g = g0 + es * (w1 - w2) + dg * w2;
  const hd = beR(k, s, 6) <= 0.15 ? 1 : 0, ps = hd ? -1.05 : 0.04 - 0.60 * beR(k, s, 5), p0 = 0.85 * clamp(atan2(Dy, sqrt(Dx * Dx + Dz * Dz)), -1.1, 1.1), p1 = 0.85 * clamp(atan2(Ey, sqrt(Ex * Ex + Ez * Ez)), -1.1, 1.1), pa = p0 + (ps - p0) * w1, pt = pa + (p1 - pa) * w2;
  GK[3] = cos(pt) * sin(g); GK[4] = sin(pt); GK[5] = cos(pt) * cos(g);
  const kl = clamp(0.34 * kc * (es * (rhQ1J(u1) / 0.22 - rhQ1J(u2) / 0.34) + dg * rhQ1J(u2) / 0.34), -0.6, 0.6) + hd * 0.5 * (es < 0 ? -1 : 1) * w1 * (1 - w2), hv = 1 - beSJ(y / 0.12) * (1 - beSJ((y - 0.55) / 0.45)), fw = 0.16 + 0.84 * hv;
  const st = sz * (0.62 + 0.12 * seaH(s, 311.9)), bc = L * q / st + s * 7.3, fc = t * (256 + floor(Math.fround(seaH(s, 71.9) * 400))) / 1024 + seaH(s, 37.9), mc = t * (0.45 + 0.3 * seaH(s, 83.1));
  GK[6] = kl; GK[7] = L * 12 * y1 * e * e / (ya / kc); GK[8] = TAU * seaFr(bc); GK[9] = 0.85 * beSJ(1.35 * 6.75 * y1 * e * e - 0.35); GK[10] = 0.30 + 0.20 * sin(TAU * mc); GK[11] = fw * sin(TAU * fc); GK[12] = fw * cos(TAU * fc); GK[13] = 0.06 * GK[11] - 0.22 * kl; GK[14] = L * q;
  GK[16] = cy; GK[17] = (y >= 0.12) + (y >= 0.55) + (y >= 1) + (u1 >= 1) + (u2 >= 0); GK[18] = bc; GK[19] = fc; GK[20] = mc; GK[21] = t1; GK[22] = t2;
  RHM[0] = hv; RHM[1] = y; RHM[2] = L; RHM[3] = hd; RHM[4] = st;
};
// For the checks: tools/motion.mjs (see there for what each part means). Like the shrimps it has no round to swim: ten minutes
const rhQa = {
  fn: 'rhMove', list: () => seaPick(RHAB.data, RHAB.data.length / 8, 13), js: seaQaJs(rhMove),
  clocks: ['a turn ends and the next begins', 'a turn: it glides, slows down, hovers, turns', 'a beat of its tail ends', 'a stroke of its fins ends', 'a breath ends', 'the first wave of its drifting', 'the second'],
  plain: () => RHM[1] > 0.12 && RHM[1] < 0.55, round: () => 600, len: () => 1e9, cruise: () => 0.06, stride: (a, i) => a[i + 6] * (0.62 + 0.12 * seaH(a[i + 4], 311.9)),
  tail: 0.1, tailDeg: 40, jaw: 0.045, jawDeg: 17, fin: 0.12, keep: { depth: [0.08, 8], beat: 0.15 },
};
// For the pictures of tools/turntable.mjs --qa (its list holds groups): like bdOf, bdOne, bdNext and bdGroupAt
const rhOf = (a, i) => { const d = RHAB.data; let b = 0, z = 0; for (let j = 0; j < d.length; j += 8) if (d[j] === a[i] && d[j + 6] > z) { z = d[j + 6]; b = j; } return b; };
const rhOne = (a, i) => { const d = RHAB.data, j = rhOf(a, i), z = d[j + 6]; GK[60] = F[TIME]; rhMove(d, j); for (let q = 0; q < 3; q++) { ZP[q] = GK[q] - 0.5 * z * GK[3 + q]; ZP[3 + q] = z * GK[3 + q]; } ZP[7] = 0.2 * z; return z; };
const rhNext = (a, i, T) => { const d = RHAB.data, j = rhOf(a, i); for (let t = T; t < T + 60; t += 0.1) { GK[60] = t; rhMove(d, j); if (RHM[1] < 0.05) return t; } return T; };
const rhGroupAt = (a, i, T, o) => { const s = F[TIME]; F[TIME] = T; rhMid(a, i); F[TIME] = s; const l = sqrt(SK[3] * SK[3] + SK[5] * SK[5]) * (a[i + 5] < 0 ? -1 : 1); o[0] = ZP[0]; o[1] = ZP[1]; o[2] = ZP[2]; o[3] = SK[3] / l; o[4] = 0; o[5] = SK[5] / l; o[6] = 1.1; };

// ---------------------------------------------------------------- zoo
// A group: the middle of it on its round, a line along the way there. Runs every frame, allocates nothing
const rhMid = (a, i) => {
  const at = floor(a[i] / 4096), n = a[i + 1], h = a[i + 2], u = at + (a[i + 5] < 0 ? -1 : 1) * F[TIME] * round(abs(a[i + 5]) / h * 4096) / 4096;
  SK[9] = u - n * floor(u / n); seaAt(a[i] - at * 4096, n); ZP[0] = SK[0]; ZP[1] = SK[1]; ZP[2] = SK[2];
};
const zooRhabdoderma = (a, i) => { rhMid(a, i); const k = 0.2 / sqrt(SK[3] * SK[3] + SK[4] * SK[4] + SK[5] * SK[5]); for (let q = 0; q < 3; q++) { ZP[3 + q] = SK[3 + q] * k; ZP[q] -= ZP[3 + q] / 2; } ZP[7] = min(0.25, SK[10] + 0.03); };
// where one is, for the engine's choice between its two meshes: the middle of its group, and its own place where that is near
const RHW = new Float64Array(6);
const rhWhere = (d, o) => {
  if (RHW[0] !== d[o] || RHW[1] !== F[TIME]) { rhMid(d, o); RHW[0] = d[o]; RHW[1] = F[TIME]; RHW[2] = ZP[0]; RHW[3] = ZP[1]; RHW[4] = ZP[2]; const x = ZP[0] - F[CX], y = ZP[1] - F[CY], z = ZP[2] - F[CZ]; RHW[5] = x * x + y * y + z * z; }
  if (RHW[5] < 6) { GK[60] = F[TIME]; rhPlace = 1; rhMove(d, o); rhPlace = 0; ZP[0] = GK[0]; ZP[1] = GK[1]; ZP[2] = GK[2]; return; }
  ZP[0] = RHW[2]; ZP[1] = RHW[3]; ZP[2] = RHW[4];
};
const RHAB = kind({ id: 'rhabdoderma', mesh: () => meshRhabdoderma(), lod: () => meshRhabdoderma(1), lodFrom: 1.1, far: 8, wide: 0.06, where: rhWhere, wgsl: S_RHAB, vs: 'vsRhab', fs: 'fsRhab' });
