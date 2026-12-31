// ============================================================================
// carboniferous: Euproops, the small horseshoe crab
// ============================================================================
// Euproops danae (step 5 of docs/briefs/carboniferous-plan.md): mesh, shaders, what it does (in WGSL and again in JavaScript),
// its shade on the mud, where it is for the zoo, and where they live (makeEuproops). Its shed shields are walkers_euproops_shed.js.
// The measures and their sources are in docs/research/carboniferous/euproops.md. All forms below are in millimetres of a grown one
// of 62 mm (EP_MM; the mesh is one unit long): x across, s from the front rim to the rear, y over the lower edge of its rim, which
// is EP_UP over the mud as it walks.
//   Measured or stated there: the head shield 19 long and 42 wide, half a disc with a smooth front, a flat brim round it, the
// cheek spines 14 long; the double arch of the ridges with its notch, a sharp corner at each eye; two free spines 15 long over the
// back; the low ridge in the middle; the back one stiff plate, 17 by 26, of three humps with seven rings, six ribs on each side
// and seven pairs of spines on its flat rim; knobs on its first and third ring, a boss with a thorn on the last; the tail 26 long
// and three-cornered; small claws, four pairs of legs with pincers that hardly reach past the shield, a pushing pair that ends in
// a fan of blades beside the back
//   Estimates: every height (it is found pressed flat), its gills (after the living ones), every colour, and all it does. It walks,
// stops to feed, and now and then swims a short way on its back, as young horseshoe crabs of its size do today (Vosatka 1970): it
// rears up on its tail, goes over in half a loop, swims with all its legs, sinks, lies on its back and rolls over. No source says
// that of Euproops itself.
const EP_MM = 62, EP_UP = 1, epP = (x, y, s) => [x / EP_MM, (y + EP_UP) / EP_MM, 0.5 - s / EP_MM];
// the parts: the shield above and below, the spines over the back, the back above and below, the tail, the simple eyes, the claws,
// the gills (six numbers from gill on); a leg has three, from leg on: its collar, the piece, its neck (arPiece)
const EP_LV = { top: 1, und: 3, over: 6, back: 9, bund: 12, tail: 20, oc: 32, claw: 45, leg: 79, gill: 101 };

// ---------------------------------------------------------------- its form
const EP_C = [0, 15], EP_C2 = [0, 26.5];
// the ridge of the right side: from the notch in the middle over the arch to the eye, and back to the rear edge
const EP_RD = [[0, 8.9], [1.5, 7.7], [3.7, 7.0], [5.9, 7.7], [7.5, 9.5], [6.7, 11.6], [6.2, 14], [6.1, 16.5], [6.5, 19]];
// the ribs of the back: from the furrow beside the middle band to the root of a spine of the rim; those roots, the angle of the
// spine out from the way to the rear, its length and half its width there (the seventh is short and has no rib)
const EP_RIB = [[3.1, 19.6], [3.0, 21.9], [2.8, 24.2], [2.6, 26.4], [2.4, 28.5], [2.3, 30.5]];
const EP_SP = [[12.6, 21.3, 52, 6.0, 0.90], [12.7, 24.5, 42, 5.8, 1.00], [11.8, 27.7, 29, 5.4, 1.15], [10.0, 30.7, 20, 4.9, 1.15], [7.6, 33.2, 15, 4.4, 1.05], [4.8, 35.1, 6, 3.8, 0.90], [2.3, 35.9, 0, 2.0, 0.55]];
const epSeg = (x, s, a, b) => { const dx = b[0] - a[0], ds = b[1] - a[1], u = clamp(((x - a[0]) * dx + (s - a[1]) * ds) / (dx * dx + ds * ds), 0, 1); return hypot(x - a[0] - dx * u, s - a[1] - ds * u); };
const epRidge = (x, s) => { let m = 99; for (let k = 0; k < EP_RD.length - 1; k++) m = min(m, epSeg(abs(x), s, EP_RD[k], EP_RD[k + 1])); return m; };
const epRib = (x, s) => { let m = 99; for (let k = 0; k < 6; k++) m = min(m, epSeg(abs(x), s, EP_RIB[k], EP_SP[k])); return m; };
// how far out a place of the shield is: 0 in its middle, 1 on its rim (toward the rear it is open: there only x counts)
const epQ = (x, s) => pow(pow(abs(x) / 21, 2.05) + pow(max(20 - s, 0) / 20, 2.05), 1 / 2.05);
const EP_F = [[0, 5], [5, 5.4], [7, 6], [9.5, 6.8], [12, 7.3], [15, 7.0], [19, 6.3]];
// its height there: the brim, the cheeks that rise from it in a curve, the nearly level field between the ridges, the ridges, the
// middle ridge. r (how far out on the outline, 0 to 1) is asked only for the keel on which the cheek runs on into its spine
const epTop = (x, s, r = 0) => {
  const q = epQ(x, s), F = arRow(EP_F, s), fr = max(20 - s, 0) / 20 / max(q, 1e-4), t = clamp((0.93 - q) / (0.54 - 0.27 * fr * fr), 0, 1), brim = 0.42 + 0.34 * clamp((1 - q) / 0.10, 0, 1) + 0.14 * exp(-pow((q - 0.975) / 0.02, 2)), d = epRidge(x, s), co = sstep(12, 17.5, abs(x)) * sstep(10, 17, s);
  let y = brim + (F - 0.8) * (1 - 0.35 * co) * pow(sin(PI / 2 * t), 0.9 + 0.95 * pow(1 - t, 3)) + 0.95 * exp(-pow((r - 0.925) / 0.05, 2)) * sstep(16, 18, abs(x)) * sstep(11, 14, s) * (r > 0 ? 1 : 0);
  y += (0.44 * exp(-pow(d / 0.85, 2)) + 0.26 * exp(-pow(d / 1.9, 2))) * sstep(0.95, 0.6, q);
  const w = mix(0.9, 2.6, sstep(8, 16, s)), lobe = sstep(7.8, 11.5, s), ax = abs(x);
  y -= 1.15 * exp(-max(18.7 - 3 * pow(ax / 17.6, 1.25) - s, 0) / 0.55) * sstep(17.4, 15, ax) * sstep(14, 16, s);
  y += lobe * (1.55 * pow(max(1 - pow(ax / w, 2), 0), 0.7) - 0.35 * exp(-pow((ax - w - 0.7) / 0.8, 2)));
  return y;
};
// the back: half its outline, how wide it is inside its flat rim, the height of its side lobes and of its middle band
const EP_RIM = curve([[10.8, 17.7], [12.3, 19.4], [13, 22.4], [12.7, 25.6], [11.5, 28.7], [9.4, 31.6], [6.6, 34.1], [3.6, 35.6], [1.6, 36], [0, 35.5]].map(([x, s]) => [x, s, 0]), 90);
const epWide = (s) => { let k = 0; while (k < 40 && EP_RIM[k + 1][1] < s) k++; const a = EP_RIM[k], b = EP_RIM[k + 1]; return mix(a[0], b[0], clamp((s - a[1]) / (b[1] - a[1]), 0, 1)); };
const EP_PL = [[17.5, 4.7], [26, 4.2], [33, 3.2]], EP_AW = [[19, 2.95], [28, 2.15], [31, 1.9], [33, 2.1], [36, 1.9]], EP_AM = [[17.5, 7.2], [20, 7.4], [24, 7], [28, 6.5], [31, 6.6], [32.2, 7.2], [33, 7.5], [33.7, 6.8], [34.4, 5.4], [35.1, 4.1], [36, 3.0]];
const epBack = (x, s, r) => {
  const ax = abs(x), q = s < EP_C2[1] ? ax / epWide(s) : r, g = clamp((q - 0.3) / 0.56, 0, 1), w = arRow(EP_AW, s), rim = 0.45 + 0.65 * clamp((1 - q) / 0.13, 0, 1);
  const pl = rim + arRow(EP_PL, s) * pow(max(1 - pow(g, 2.2), 0), 0.8) + 0.28 * exp(-pow((q - 0.865) / 0.02, 2)) + 0.30 * exp(-pow(epRib(x, s) / 0.5, 2)) * sstep(1.0, 0.8, q);
  return pl + max(arRow(EP_AM, s) - pl, 0) * pow(max(1 - pow(ax / w, 2), 0), 0.7) - 0.4 * exp(-pow((ax - w - 0.35) / 0.55, 2)) * sstep(0.85, 0.7, q);
};
// The outlines, as points in order round the plate: each where it would be on the smooth outline and where it is, drawn out into
// a spine. Rings further in are the same points nearer the middle (epRing), and a spine fades out of them
const epHalf = (H) => H.concat(H.slice(1, -1).reverse().map(([b, e]) => [[-b[0], b[1]], [-e[0], e[1]]]));
const epOutS = (lo) => {
  const hind = (x) => 18.7 - 3 * pow(x / 17.6, 1.25), H = [], put = (b, e) => H.push([b, e || b]), I = [17.7, hind(17.7)], T = [20.6, 30.4], O = [19.85, 13.2], far = (a, c) => { let r0 = 0, r1 = 30; for (let k = 0; k < 24; k++) { const r = (r0 + r1) / 2; if (epQ(r * a, EP_C[1] - r * c) < 1) r0 = r; else r1 = r; } return r0; };
  for (const x of lo ? [0, 6.5, 12, 16] : [0, 0.7, 1.4, 2.1, 2.8, 3.6, 4.4, 5, 5.45, 5.8, 6.15, 6.5, 6.85, 7.2, 7.6, 8.1, 8.8, 10.2, 11.8, 13.4, 15, 16.3, 17.1]) put([x, hind(x)]);
  put(I);
  const N = lo ? [0.5, 1] : [0.22, 0.45, 0.68, 0.88, 1];
  N.forEach((u) => put([mix(17.8, 20.2, u), hind(mix(17.8, 20.2, u))], [mix(I[0], T[0], u) + 0.55 * sin(u * PI), mix(I[1], T[1], u)]));
  // (the outer side runs on from the round of the front without a corner)
  (lo ? [0.5] : [0.93, 0.84, 0.74, 0.63, 0.52, 0.41, 0.3, 0.2, 0.1, 0]).forEach((u) => { const s = mix(O[1], T[1], u); put([mix(19.85, 20.25, u), mix(13.2, 15.0, u)], [s < 20 ? 21 * pow(1 - pow((20 - s) / 20, 2.05), 1 / 2.05) : 21 - 0.4 * pow((s - 20) / 10.4, 2), s]); });
  for (const f of lo ? [1.72, 1.98, 2.25, 2.55, 2.85, PI] : [1.70, 1.77, 1.84, 1.91, 1.97, 2.03, 2.08, 2.12, 2.155, 2.19, 2.225, 2.26, 2.30, 2.35, 2.41, 2.48, 2.55, 2.62, 2.69, 2.76, 2.83, 2.90, 2.96, 3.02, 3.08, PI]) {
    const c = -cos(f), a = sin(f), k = far(a, c); put([k * a, EP_C[1] - k * c]);
  }
  return epHalf(H);
};
const epOutB = (lo) => {
  const L = [0]; for (let k = 1; k < EP_RIM.length; k++) L.push(L[k - 1] + hypot(EP_RIM[k][0] - EP_RIM[k - 1][0], EP_RIM[k][1] - EP_RIM[k - 1][1]));
  const at = (l) => { let k = 0; while (k < L.length - 2 && L[k + 1] < l) k++; const u = clamp((l - L[k]) / (L[k + 1] - L[k]), 0, 1); return [mix(EP_RIM[k][0], EP_RIM[k + 1][0], u), mix(EP_RIM[k][1], EP_RIM[k + 1][1], u)]; };
  const H = [], put = (b, e) => H.push([b, e || b]); let last = 0;
  for (const x of lo ? [0, 6] : [0, 1.3, 2.6, 4.2, 6, 8, 9.6]) put([x, 17.5]);
  EP_SP.forEach(([x, s, dg, len, w], k) => {
    let l0 = 0, best = 99; for (let l = 0; l < L[L.length - 1]; l += 0.05) { const p = at(l), d = hypot(p[0] - x, p[1] - s); if (d < best) { best = d; l0 = l; } }
    const a = dg * PI / 180, A = at(l0 - w), B = at(l0 + w), M = at(l0), T = [M[0] + len * sin(a), M[1] + len * cos(a)], from = last, to = l0 - w;
    for (const u of lo ? [0.5] : k ? [0.2, 0.5, 0.8] : [0, 0.35, 0.7]) { const p = at(mix(from, to, u)), c = k ? 0.62 * sin(u * PI) : 0, e = hypot(p[0], p[1] - 26.5); put(p, [p[0] * (1 - c / e), 26.5 + (p[1] - 26.5) * (1 - c / e)]); }
    if (!lo) put(A);
    if (!lo) for (const u of [0.42, 0.78]) put(at(l0 - w * (1 - u)), [mix(A[0], T[0], u), mix(A[1], T[1], u)]);
    put(M, T);
    if (!lo) for (const u of [0.78, 0.42]) put(at(l0 + w * (1 - u)), [mix(B[0], T[0], u), mix(B[1], T[1], u)]);
    if (!lo) put(B); last = l0 + w;
  });
  put([0, 35.5]);
  return epHalf(H);
};
// one ring of an outline O round the middle C at the share r of the way out; y(x, s, r): its height there; from: the share from
// which on the spines are drawn out
const epRing = (O, C, r, from, y) => O.map(([b, e]) => { const x = b[0] * r, s = C[1] + (b[1] - C[1]) * r, k = pow(max((r - from) / (1 - from), 0), 1.5); return epP(x + (e[0] - b[0]) * k, y(x, s, r), s + (e[1] - b[1]) * k); });

// the legs of the right side: the line one follows from under the middle of the shield to its foot [x, height over the mud, s], where
// along it its joints are, and how thick it is
const EP_LEGS = [
  { S: [[2.6, 4.0, 9.8], [5.2, 4.3, 9.0], [7.8, 2.4, 8.2], [9.3, 0.2, 7.8]], J: [0, 0.30, 0.55, 0.80, 1], r: 0.40 },
  { S: [[3.0, 4.1, 11.0], [6.9, 5.3, 10.6], [10.8, 3.9, 10.2], [12.9, 0.2, 9.9]], J: [0, 0.30, 0.55, 0.80, 1], r: 0.42 },
  { S: [[3.2, 4.1, 12.7], [7.6, 5.5, 13.0], [11.8, 4.1, 13.6], [14.0, 0.2, 14.0]], J: [0, 0.30, 0.55, 0.80, 1], r: 0.44 },
  { S: [[3.3, 4.1, 14.2], [7.6, 5.5, 15.0], [11.8, 4.0, 16.4], [13.9, 0.2, 17.6]], J: [0, 0.30, 0.55, 0.80, 1], r: 0.46 },
  { S: [[3.2, 4.2, 15.6], [9.0, 5.2, 16.2], [14.0, 3.2, 18.8], [15.9, 0.5, 24.2]], J: [0, 0.26, 0.48, 0.70, 1], r: 0.52 },
];
const epL = ([x, y, s]) => [x / EP_MM, y / EP_MM, 0.5 - s / EP_MM];
const EP = { hinge: epP(0, 3.4, 18.4), tail: epP(0, 1.6, 35.4), eA: 0.72 / EP_MM, eB: 0.46 / EP_MM, eK: -0.2, eH: 0.42 / EP_MM, dir: arUnit([0.62, 0, -0.78]) };

function meshEuproops(lo) {
  const m = new Mesh(), A = Object.fromEntries(Object.entries(EP_LV).map(([k, v]) => [k, v / 127])), mm = 1 / EP_MM;
  seaEyeAt(EP, (x, s) => epP(x, epTop(x, s), s), 7.45, 9.45, 0.5, 0.5);
  const eye = (R) => (lo ? R : R.map((p) => seaEyeLift(p, EP, 0.02)));
  // --- the head shield: one closed shell, thin at its rim, hollow below, with the belly in the middle of the hollow
  {
    const O = epOutS(lo), up = lo ? [0.05, 0.28, 0.48, 0.62, 0.76, 0.87, 1] : [0.05, 0.12, 0.19, 0.26, 0.32, 0.37, 0.41, 0.435, 0.455, 0.472, 0.488, 0.504, 0.52, 0.54, 0.565, 0.60, 0.65, 0.70, 0.75, 0.79, 0.825, 0.85, 0.875, 0.90, 0.93, 0.965, 0.985, 1], dn = lo ? [1, 0.84, 0.4, 0.05] : [1, 0.985, 0.95, 0.9, 0.86, 0.81, 0.72, 0.6, 0.45, 0.28, 0.08];
    const low = (x, s, r) => min(2.6 + 4.2 * sstep(0.45, 0.85, r), epTop(x, s) - mix(0.45, 0.34, sstep(0.9, 1, r)));
    arLoft(m, up.map((r) => eye(epRing(O, EP_C, r, 0.8, epTop))).concat(dn.map((r) => epRing(O, EP_C, r, 0.8, low))), (k) => (k < up.length ? A.top : A.und), true, true);
  }
  // --- the back: a closed plate of its own; its front lies under the rear edge of the shield
  {
    const O = epOutB(lo), up = lo ? [0.05, 0.3, 0.6, 0.85, 1] : [0.05, 0.11, 0.17, 0.23, 0.3, 0.37, 0.44, 0.51, 0.58, 0.65, 0.72, 0.78, 0.83, 0.865, 0.9, 0.95, 1], dn = lo ? [1, 0.8, 0.1] : [1, 0.94, 0.88, 0.8, 0.6, 0.3, 0.06];
    const low = (x, s, r) => min(1.7 + 3 * sstep(0.5, 0.85, r), epBack(x, s, r) - mix(0.5, 0.32, sstep(0.86, 1, r)));
    arLoft(m, up.map((r) => epRing(O, EP_C2, r, 0.86, epBack)).concat(dn.map((r) => epRing(O, EP_C2, r, 0.86, low))), (k) => (k < up.length ? A.back : A.bund), true, true);
  }
  // --- the two spines that run back from the ridges, free over the back; the thorns of the middle ridge and of the boss; the knobs
  for (const sx of [1, -1]) {
    const L = [[6.2, 5.5, 16.6], [6.45, 6.35, 18.4], [6.65, 6.65, 19.8], [6.9, 6.7, 21.6], [7.2, 6.5, 24.5], [7.6, 6.1, 28], [7.9, 5.5, 31.4], [8.05, 5.0, 34]], W = [1.7, 1.45, 0.95, 0.66, 0.52, 0.42, 0.28, 0.04], n = lo ? 4 : 9;
    arLoft(m, L.map(([x, y, s], k) => Array.from({ length: n }, (_, q) => { const f = q / n * TAU, c = cos(f), v = sin(f); return epP(sx * (x + W[k] * c), y + min(W[k], 0.75) * 0.72 * v * (v > 0 ? 1.25 : 0.8), s); })), A.over, true, true);
  }
  if (!lo) {
    arSpine(m, epP(0, epTop(0, 18.2) - 0.35, 18.2), arUnit([0, 0.40, -0.92]), 1.9 * mm, 0.62 * mm, 0.25, A.top, 9);
    arSpine(m, epP(0, 6.7, 33.1), arUnit([0, 0.62, -0.78]), 3.3 * mm, 1.0 * mm, 0.30, A.back, 10);
    for (const s of [18.9, 23.2]) { const R = [[1, -0.12], [0.8, 0.22], [0.5, 0.44], [0.2, 0.52]]; arLoft(m, R.map(([r, h]) => Array.from({ length: 9 }, (_, q) => { const f = q / 9 * TAU; return epP(0.62 * r * cos(f), arRow(EP_AM, s) + h, s + 0.62 * r * sin(f)); })), A.back, false, true); }
    for (const sx of [1, -1]) arLoft(m, [[1, -0.05], [0.7, 0.10], [0.35, 0.16]].map(([r, h]) => Array.from({ length: 7 }, (_, q) => { const f = q / 7 * TAU, x = sx * 0.36 + 0.17 * r * cos(f), s = 8.1 + 0.17 * r * sin(f); return epP(x, epTop(x, s) + h, s); })), A.oc, false, true);
  }
  // --- the tail: three-cornered, one edge up, swollen where it sits in the back, running out in a needle
  {
    const V = lo ? [0, 0.3, 1] : [-0.05, 0, 0.04, 0.09, 0.16, 0.28, 0.45, 0.65, 0.85, 1], W = [[-0.05, 1.35], [0, 1.6], [0.04, 1.5], [0.10, 1.12], [0.3, 0.84], [0.7, 0.42], [1, 0.04]], n = lo ? 3 : 12;
    arLoft(m, V.map((v) => { const w = arRow(W, v); return Array.from({ length: n }, (_, q) => { const f = q / n * TAU + PI / 2, k = 1 / (cos(((f - PI / 2 + PI * 7) % (TAU / 3)) - PI / 3) * 0.6 + 0.4) * 0.62; return epP(w * 1.25 * k * cos(f), 1.45 - 0.35 * v + w * k * 0.95 * sin(f), 35.0 + 27 * v); }); }), A.tail, true, true);
  }
  // --- the limbs
  const U = [0, 1, 0];
  for (const sx of [1, -1]) EP_LEGS.forEach((G, j) => {
    const S = G.S.map((p) => { const q = epL(p); return [q[0] * sx, q[1], q[2]]; }), lv = EP_LV.leg + 3 * j;
    if (lo) { if (j > 2) arTube(m, curve(S, 4), (k) => G.r * 1.1 * mm * (k > 3 ? 0.4 : 1), 4, lv / 127); if (j < 4) return; }
    const C = curve(S, 40), P = G.J.map((f) => C[round(f * 40)]); let up = [0.31, 0.9, 0.3];
    if (!lo) for (let k = 0; k < 4; k++) {
      const t = arUnit(arSub(P[k + 1], P[k])), a = arUnit(arCrs(up, t)), b = arCrs(t, a), r = G.r * mm * [2.05, 1.65, 1.22, 0.92][k]; up = b;
      if (k < 3 || j === 4) arPiece(m, P[k], P[k + 1], a, b, (u) => { const w = 0.86 + 0.26 * sin(PI * pow(u, 0.8)) - 0.10 * u; return [r * w, r * 0.9 * w]; }, lv, 9, { col: 0, neck: 0.75, bow: 0.09 });
      else {
        // (the pincers: a palm that swells and runs out in the fixed finger, and beside it the finger that moves)
        const M = [0, 1, 2].map((q) => mix(P[3][q], P[4][q], 0.42)), T = [0, 1, 2].map((q) => P[4][q] + b[q] * 0.10 * mm), Q = [0, 1, 2].map((q) => P[4][q] + a[q] * 0.42 * mm);
        arPiece(m, P[3], T, a, b, (u) => [r * (1.15 + 0.35 * sin(u * PI)), r * 0.95], lv, 7, { end: 'tip' });
        arPiece(m, [0, 1, 2].map((q) => M[q] + a[q] * 0.32 * mm), Q, a, b, () => [r * 0.62, r * 0.55], lv, 5, { end: 'tip' });
      }
    }
    if (j === 4) {
      // (the pushing leg: five blades spread like the fingers of a hand, flat on the mud)
      const F = epL([15.9 * sx, 0.42, 24.0]); F[0] = P[4][0]; F[1] = P[4][1]; F[2] = P[4][2];
      for (const [an, l] of lo ? [[-0.4, 5], [0.35, 5]] : [[-0.72, 4.3], [-0.34, 5.3], [0.02, 5.6], [0.38, 5.2], [0.76, 4.2]]) {
        const w = an + 0.16, d = [sin(w) * sx, -0.03, -cos(w)], s = [cos(w) * sx, 0, sin(w)];
        arPiece(m, F, [0, 1, 2].map((q) => F[q] + d[q] * l * mm), s, U, (u) => [(0.30 + 0.34 * sin(PI * pow(u, 0.7))) * mm, 0.13 * mm], lv, lo ? 4 : 7, { end: 'tip' });
      }
    }
  });
  if (!lo) {
    for (const sx of [1, -1]) {
      // (the first pieces of the legs, in a ring round the mouth)
      EP_LEGS.forEach((G, j) => { const p = G.S[0], n = 9; arLoft(m, [[0, 0.5], [0.15, 0.95], [0.5, 1.05], [0.85, 0.85], [1, 0.4]].map(([u, f]) => Array.from({ length: n }, (_, q) => { const a = q / n * TAU, x = mix(0.7, p[0] + 1.1, u), s = mix(11.2 + 0.6 * j, p[2] - 0.2, u); return epL([sx * x, 3.55 + 0.85 * f * sin(a), s + 1.0 * f * cos(a)]); })), A.und, true, true); });
      // (the small claws in front of it)
      const a = epL([0.8 * sx, 3.6, 10.0]), b = epL([1.1 * sx, 2.9, 8.4]); arPiece(m, a, b, [1, 0, 0], arUnit([0, 1, -0.4]), () => [0.34 * mm, 0.32 * mm], EP_LV.claw, 6, {});
      for (const e of [1, -1]) arPiece(m, b, epL([(1.15 + 0.22 * e) * sx, 2.5, 7.0]), [1, 0, 0], arUnit([0, 1, -0.3]), () => [0.19 * mm, 0.17 * mm], EP_LV.claw, 5, { end: 'tip' });
    }
    // --- below the back: the cover plate and five pairs of gill plates, lapping like tiles, each split in the middle
    for (let k = 0; k < 6; k++) {
      const s0 = 19.0 + 2.15 * k, w = [8.6, 8.4, 8.0, 7.3, 6.3, 5.1][k], n = 20;
      arLoft(m, [[0, 0.80, 0.5], [0.12, 0.94, 0.8], [0.4, 1, 1], [0.7, 0.93, 0.9], [0.9, 0.70, 0.6], [1, 0.45, 0.25]].map(([u, f, h]) => Array.from({ length: n }, (_, q) => { const a = q / n * TAU, c = cos(a), x = w * f * Math.sign(c) * pow(abs(c), 0.8), cut = exp(-x * x / 0.5); return epP(x, 1.55 - 0.95 * u - 0.02 * x * x * (1 - u) * 0.3 + 0.17 * h * sin(a) * (1 - 0.7 * cut), s0 + 4.4 * u * (1 - 0.35 * cut) + 0.012 * x * x); })), (EP_LV.gill + k) / 127, true, true);
    }
  }
  return lo ? farMesh(m) : m.build();
}
meshEuproops(1);   // (sets EP.eye for the shader below)

// ---------------------------------------------------------------- how it moves
// The figures of its motion (all estimates). In body lengths of the whole animal and in seconds. Walking: rp the way a turn on the
// spot counts for, by its angle; ta the time in which it sets out and stops; tl that in which lifted feet are put down; lam about a
// step; be the share of a step a foot is on the ground; lf how high it is lifted; w0, wc: its shortest stop and what each class
// adds (no two neighbours are of one class, and seven classes apart two stops are of one class again: makeEuproops).
// Swimming: TA it rears up until it stands on its tail; rl the radius of its half loop, a1 the angle it goes round it; V its pace;
// stl the way of a stroke; tr0, tr1 it gets to its pace and glides out; vs how fast it sinks; tR it rolls over and gets its feet
// down. zc, yc: the place in the body it turns about (EP_ZC along it, EP_YC over the mud)
const EP_ZC = 0.25, EP_YC = 5 / EP_MM, EPF = { rp: 0.5, ta: 0.45, tl: 0.3, lam: 0.13, be: 0.65, lf: 0.015, w0: 1.5, wc: 0.3, TA: 1.3, rl: 0.42, a1: 1.152, V: 1.42, stl: 0.6, tr0: 0.6, tr1: 2.2, vs: 0.6, tR: 2.9, tS: 1.2, far: 9 };
// what of it can touch the mud, in whichever way it is turned: how far out, how high over the place it turns about, how far ahead of it
const EP_TOUCH = [[0, 1, 0], [13.9, 1, 5], [19.8, 1, 13], [21, 1, 20], [20.6, 1.1, 30.4], [13, 1.1, 24], [0, 9.9, 12.5], [10, 8.1, 12], [16, 5, 12.5], [0, 10.4, 35.3], [8, 6.2, 34], [0, 1.1, 35.5]].map(([x, y, s]) => [x / EP_MM, y / EP_MM - EP_YC, 0.5 - s / EP_MM - EP_ZC]);
// how high the place it turns about has to be over the mud: pitched up by th, rolled by ro, its tail raised by tp
const epSup = (th, ro, tp) => {
  const c = cos(th), s = sin(th), cr = c * cos(ro), sr = abs(c * sin(ro)); let h = -((-0.032 + 0.435 * sin(tp)) * cr + (-0.321 - 0.435 * cos(tp)) * s);
  for (let k = 0; k < EP_TOUCH.length; k++) { const q = EP_TOUCH[k], v = sr * q[0] - cr * q[1] - s * q[2]; if (v > h) h = v; }
  return h;
};
EPF.h0 = epSup(PI / 2, 0, 0); EPF.s1 = EPF.rl * EPF.a1; EPF.x1 = EPF.rl * (1 - cos(EPF.a1)); EPF.h1 = EPF.h0 + EPF.rl * sin(EPF.a1); EPF.sl = cos(EPF.a1); EPF.kx = 1 - sin(EPF.a1);

// ---------------------------------------------------------------- shaders
const S_EUPRO = /*wgsl*/`
const EP_HIP = array<vec3f, 5>(${EP_LEGS.map((G) => arV3(epL(G.S[0]))).join(',')});
const EP_FT = array<vec3f, 5>(${EP_LEGS.map((G) => arV3(epL([G.S[3][0], 0, G.S[3][2]]))).join(',')});
const EP_PH = array<f32, 5>(0., .22, .44, .66, .36);
const EP_TC = array<vec3f, ${EP_TOUCH.length}>(${EP_TOUCH.map(arV3).join(',')});
// What one animal is, from its instance. a.x, a.z: the middle of its round; a.y: how many rounds it makes in 131072 seconds (a whole
// number: so the clock is the same here and in the zoo); a.w how far it may walk from there; b.x the angle its round is turned by, b.y the metres it swims at a time (0:
// it never does), b.z its length, b.w three things in one number: its seed (the fraction), its class (0 to 6), and 8 more if it
// goes round the other way.
// Its round is a four-sided figure of its own, two to three body lengths across: the corners (-w.x, -g.x), (-w.y, g.y), (w.z, g.y),
// (w.w, -g.x), its first and third side parallel. f0: the angle of the first side; dl, tr: how far it turns at each corner and the way
// that counts for; d: the sides; dw: how long it stands at each corner; S: the way of a round, v its pace, C the seconds; lam a step.
// One that swims does it at the second corner and at the fourth, the first time away and the second time back: it lands turned
// round, and so turns there the other way. Sg: the way it swims, V its pace, st its stroke, hc how high it gets, lh over which way;
// tc: when it stops working its legs, ts: when it begins to sink, tn: how long that takes, tl: it lies on its back, tR: it begins to
// roll over, P: it stands again (seconds from when it rears up)
struct EpW { sd: f32, L: f32, dir: f32, b0: f32, w: vec4f, g: vec2f, f0: f32, dl: vec4f, tr: vec4f, d: vec4f, dw: vec4f, v: f32, C: f32, lam: f32, fl: bool, P: f32, Sg: f32, V: f32, st: f32, hc: f32, lh: f32, tc: f32, ts: f32, tn: f32, tl: f32, tR: f32 };
fn epHgt(s: f32, w: EpW) -> f32 {
  if (s < ${arF(EPF.s1)}) { return ${arF(EPF.h0)} + ${arF(EPF.rl)} * sin(s / ${arF(EPF.rl)}); }
  return (${arF(EPF.h1)} + (w.hc - ${arF(EPF.h1)}) * (1. - exp((${arF(EPF.s1)} - s) / w.lh))) * (1. - .45 * ss(.45, 1., s / w.Sg));
}
fn epFar(s: f32, w: EpW) -> f32 {
  if (s < ${arF(EPF.s1)}) { return ${arF(EPF.rl)} * (1. - cos(s / ${arF(EPF.rl)})); }
  return ${arF(EPF.x1)} + s - ${arF(EPF.s1)} - ${arF(EPF.kx)} * w.lh * (1. - exp((${arF(EPF.s1)} - s) / w.lh));
}
fn epOf(a: vec4f, b: vec4f) -> EpW {
  var w: EpW; let c0 = floor(b.w); let mir = step(7.5, c0); let c = c0 - 8. * mir; let s = b.w - c0;
  w.sd = s; w.L = b.z; w.dir = 1. - 2. * mir; w.b0 = b.x; w.fl = b.y > 0.;
  let rs = .75 + .5 * seaH(s, 7.9); let de = rs * .5 * (seaH(s, 13.7) - .5); let wx = rs * (.6 + .5 * seaH(s, 11.1)); let wz = rs * (.7 + .5 * seaH(s, 17.3));
  w.w = vec4f(wx, wx + de, wz, wz + de); w.g = rs * (vec2f(.45) + .5 * vec2f(seaH(s, 23.1), seaH(s, 29.3)));
  let gg = w.g.x + w.g.y; w.f0 = atan2(gg, 0. - de); let fb = select(0. - w.f0, 3.1415927 - w.f0, w.fl);
  w.dl = vec4f(w.f0 - 3.1415927, fb, w.f0 - 3.1415927, fb); w.tr = ${arF(EPF.rp)} * abs(w.dl);
  let sd = length(vec2f(gg, de)); w.d = vec4f(sd, w.w.y + w.w.z, sd, w.w.x + w.w.w);
  w.dw = vec4f(${arF(EPF.w0)} + ${arF(EPF.wc)} * c) + ${arF(7 * EPF.wc)} * step(vec4f(.5), vec4f(seaH(s, 31.7), seaH(s, 37.9), seaH(s, 41.3), seaH(s, 43.1))) + .02 * vec4f(seaH(s, 47.7), seaH(s, 49.1), seaH(s, 51.9), seaH(s, 55.3));
  w.P = 0.; w.Sg = 1.; w.V = 1.; w.st = 1.; w.hc = 1.; w.lh = 1.; w.tc = 0.; w.ts = 0.; w.tn = 1.; w.tl = 0.; w.tR = 0.;
  if (w.fl) {
    w.Sg = b.y / w.L; w.V = ${arF(EPF.V)} * (.92 + .16 * seaH(s, 61.1)); w.st = w.Sg / round(w.Sg / ${arF(EPF.stl)}); w.hc = 2.7 + 4.3 * seaH(s, 59.9); w.lh = (w.hc - ${arF(EPF.h1)}) / ${arF(EPF.sl)};
    w.tc = w.Sg / w.V + ${arF((EPF.tr0 - EPF.tr1) / 2)}; w.ts = ${arF(EPF.TA + 0.6)} + w.tc; w.tn = clamp(epHgt(w.Sg, w) / ${arF(EPF.vs)}, 1.8, 6.); w.tl = w.ts + w.tn; w.tR = w.tl + 1.2 + 3.5 * seaH(s, 71.3); w.P = w.tR + ${arF(EPF.tR)};
  }
  let S = w.tr.x + w.tr.y + w.tr.z + w.tr.w + w.d.x + w.d.y + w.d.z + w.d.w;
  w.C = 131072. / a.y; w.v = S / (w.C - w.dw.x - w.dw.y - w.dw.z - w.dw.w - ${arF(4 * EPF.ta)} - 2. * w.P); w.lam = S / round(S / ${arF(EPF.lam)});
  return w;
}
// Where it is in its round at the time t. k: the corner it was at last; x: the seconds since it stopped there, y: since it went on;
// sk: the way of the round up to that corner, r: the way since, turn and all; vr: how fast it walks (1: at its pace); up: how much its
// steps lift its feet; e: how much it feeds; sw: this corner is one it swims at, tau: the seconds since it reared up there (below 0
// before that), af: it is turned as it will land
struct EpT { k: i32, x: f32, y: f32, sk: f32, r: f32, vr: f32, up: f32, e: f32, sw: bool, tau: f32, af: bool };
fn epTime(t: f32, w: EpW, kr: f32) -> EpT {
  var o: EpT; let T = fract(seaTurns(t, kr / 131072., 131072.) + seaH(w.sd, 67.3)) * w.C; let ta = ${arF(EPF.ta)}; let tl = ${arF(EPF.tl)};
  var k = 0; var t0 = 0.; var sk = 0.; var u = 0.; var us = 0.;
  for (var q = 0; q < 3; q++) { u += w.dw[q] + (w.tr[q] + w.d[q]) / w.v + ta + select(0., w.P, q == 1); us += w.tr[q] + w.d[q]; if (T < u) { break; } k = q + 1; t0 = u; sk = us; }
  o.sw = w.fl && (k == 1 || k == 3); let dw = w.dw[k]; let G = dw + select(0., w.P, o.sw); let x = T - t0; let y = x - G; let m = (w.tr[k] + w.d[k]) / w.v + ta;
  o.k = k; o.x = x; o.y = y; o.sk = sk; o.r = w.v * ta * (beRamp(y / ta) - beRamp((y - m) / ta + 1.)); o.vr = beS(y / ta) - beS((y - m) / ta + 1.);
  o.up = 1. - ss(0., tl, x) * (1. - ss(G - tl, G, x)); let r1 = clamp(.3 * dw, .3, 1.1);
  o.e = ss(.1, .1 + r1, x) * (1. - ss(dw - r1 - .05, dw - .05, x)); o.tau = x - dw; o.af = !o.sw || o.tau > ${arF(EPF.TA + EPF.tS)};
  return o;
}
// The way r from the corner k on: it turns on the spot, then it walks the side; it sets out while the last of the turn is under way
fn epSide(k: i32, r: f32, w: EpW) -> vec3f {
  let cx = vec4f(0. - w.w.x, 0. - w.w.y, w.w.z, w.w.w); let cy = vec4f(0. - w.g.x, w.g.y, w.g.y, 0. - w.g.x); let hh = vec4f(w.f0, 0., w.f0 - 3.1415927, -3.1415927);
  let tr = w.tr[k]; let d = w.d[k]; let H = hh[k]; let B = max(min(.3, 1.5 * min(tr, d)), .001); let go = B * beRamp((r - tr) / B + .5);
  return vec3f(cx[k] + go * cos(H), cy[k] + go * sin(H), H - w.dl[k] * (1. - ss(0., tr, r)));
}
// Where it stands, the way r after (or before) the corner q.k, on the ground of the world: x and z in body lengths from the middle of
// its round, and the angle it heads in. What it walked before it swam and after it does not go together: there the way ends
fn epAt(r: f32, q: EpT, w: EpW) -> vec3f {
  var k = q.k; var s = r; let ln = w.tr[k] + w.d[k]; let pk = (k + 3) % 4; let nk = (k + 1) % 4;
  if (!q.af) { k = pk; s = w.tr[pk] + w.d[pk] + min(r, 0.); }
  else if (r < 0.) { if (q.sw) { s = 0.; } else { k = pk; s = w.tr[pk] + w.d[pk] + r; } }
  else if (r > ln) { if (w.fl && (nk & 1) == 1) { s = ln; } else { k = nk; s = r - ln; } }
  let p = epSide(k, s, w); let c0 = cos(w.b0); let s0 = sin(w.b0); let z = w.dir * p.y;
  return vec3f(c0 * p.x - s0 * z, s0 * p.x + c0 * z, w.b0 + w.dir * p.z);
}
// a point f of the body (x across, z ahead of where it turns) as it is when the animal stands at B, seen from A
fn epTo(A: vec3f, B: vec3f, f: vec2f) -> vec2f {
  let q = B.xy + f.x * vec2f(sin(B.z), 0. - cos(B.z)) + f.y * vec2f(cos(B.z), sin(B.z)) - A.xy;
  return vec2f(dot(q, vec2f(sin(A.z), 0. - cos(A.z))), dot(q, vec2f(cos(A.z), sin(A.z))));
}
// Where a foot is (in the body: x, height, z) as it stands at P. f: where it is at rest, ph: how far it is ahead in its step. On the
// ground it stays where it was set down; lifted, it swings from where it left the ground to where it will be set down
fn epStep(q: EpT, P: vec3f, f: vec2f, ph: f32, w: EpW, lf: f32) -> vec3f {
  let lam = w.lam; let be = ${arF(EPF.be)}; let p = fract((q.sk + q.r) / lam + ph);
  if (p < be) { let v = epTo(P, epAt(q.r + (.5 * be - p) * lam, q, w), f); return vec3f(v.x, 0., v.y); }
  let s0 = q.r - (p - be) * lam; let s1 = q.r + (1. - p) * lam;
  let a = epTo(P, epAt(s0 - .5 * be * lam, q, w), f); let b = epTo(P, epAt(s1 + .5 * be * lam, q, w), f);
  let u = (p - be) / (1. - be); let e = u * u * (3. - 2. * u);
  return vec3f(mix(a.x, b.x, e), lf * sin(3.1415927 * u), mix(a.y, b.y, e));
}
fn epSup(th: f32, ro: f32, tp: f32) -> f32 {
  let c = cos(th); let s = sin(th); let cr = c * cos(ro); let sr = abs(c * sin(ro)); var h = 0. - ((.435 * sin(tp) - .032) * cr + (-.321 - .435 * cos(tp)) * s);
  for (var k = 0; k < ${EP_TOUCH.length}; k++) { let q = EP_TC[k]; h = max(h, sr * q.x - cr * q.y - s * q.z); }
  return h;
}
// What one does at the time t: epMove here, and again in JavaScript below (change one, change the other).
// p: the place it turns about (x and z in the world; y: how high over the mud, in metres), T: the way its nose points, P: where it stands in its round,
// o: how far its swimming has taken it from there, kl: how far the back is folded against the shield, vr: how fast it walks,
// bp: the phase of its steps or, as it swims, of its strokes, amp: how much it steps or strokes, mo: how far it is turned over, fin:
// the tail, up and to the side, rb: its bank, bd: the metres it has gone; th, ro: pitch and roll, h: how high it is, in body lengths,
// tau, pw, sp: the seconds since it reared up, how hard its legs work and the phase of that
struct EpMove { p: vec3f, T: vec3f, P: vec3f, o: vec2f, kl: f32, vr: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32, th: f32, ro: f32, h: f32, pw: f32, sp: f32 };
fn epMove(a: vec4f, b: vec4f, t: f32) -> EpMove { let w = epOf(a, b); return epDo(a, w, epTime(t, w, a.y), t); }
fn epDo(a: vec4f, w: EpW, q: EpT, t: f32) -> EpMove {
  var m: EpMove; let sd = w.sd; m.P = epAt(q.r, q, w); m.vr = q.vr; m.amp = q.vr; m.pw = 0.; m.sp = 0.; m.th = 0.; m.ro = 0.; m.kl = 0.; var h = ${arF(EP_YC)}; var sig = 0.; let tau = q.tau;
  let c1 = TAU * (seaTurns(t, 157. / 4096., 4096.) + seaH(sd, 30.1)); let c2 = TAU * (seaTurns(t, 331. / 4096., 4096.) + seaH(sd, 20.3));
  var tp = .035 + .03 * sin(c1); var ty = .10 * sin(c2); let fl = q.sw && tau > 0. && tau < w.P;
  if (q.sw) {
    let tA = tau - ${arF(EPF.TA)}; sig = w.V * (${arF(EPF.tr0)} * beRamp(tA / ${arF(EPF.tr0)}) - ${arF(EPF.tr1)} * beRamp((tA - w.tc) / ${arF(EPF.tr1)}));
    m.pw = beS(tA / .4) * (1. - beS((tA - w.tc) / .9)); m.sp = TAU * fract(sig / w.st);
    if (!q.af) { m.th = 1.5707963 * beS(tau / ${arF(EPF.TA)}) + min(sig / ${arF(EPF.rl)}, ${arF(EPF.a1)}); }
    else {
      m.th = ${arF(PI / 2 - EPF.a1)} * (1. - beS((tau - w.ts + .3) / (w.tn + .3))); let tR = tau - w.tR;
      m.ro = select(-1., 1., seaH(sd, 83.1) > .5) * (.5 * beS(tR / .5) - .95 * beS((tR - .5) / .6) + 3.5915927 * beS((tR - 1.15) / 1.25) - 3.1415927);
    }
    let rest = beS((tau - w.tl + .5) / .8) * (1. - beS((tR0(tau, w) - .3) / .9)); m.kl = .32 * rest + .07 * m.pw * (1. + cos(m.sp));
    let air = beS(tA / .5) * (1. - beS((tau - w.P + .5) / .5)); tp = mix(tp, .10 + .06 * sin(c1), air); ty = ty * (1. + 1.5 * air) + .45 * rest * sin(2. * c2) * (1. - ss(0., .5, tR0(tau, w)));
    if (fl) { let up = epSup(m.th, m.ro, tp); h = max(max(up, ${arF(EP_YC)}), select(0., mix(epHgt(sig, w), up, beS((tau - w.ts) / w.tn)), tA >= 0.)); m.bp = m.sp; m.amp = m.pw; }
  }
  if (!fl) { m.bp = TAU * fract((q.sk + q.r) / w.lam); let e = q.e * (.7 + .3 * sin(2. * c2)); m.th = 0. - .035 * e; m.kl = .06 * e * sin(c1 * 2.); tp += .05 * e; }
  var x = 0.; if (w.fl) { let xE = epFar(w.Sg, w); x = select(select(select(xE - epFar(sig, w), xE, q.k == 2), epFar(sig, w), q.k == 1), 0., q.k == 0); }
  let ud = w.b0 + w.dir * (w.f0 - 3.1415927); m.o = x * vec2f(cos(ud), sin(ud));
  // (as it turns on the spot its tail comes after it)
  ty += .22 * q.vr * w.dir * sign(w.dl[q.k]) * (1. - ss(w.tr[q.k] * .6, w.tr[q.k] + .2, q.r)) * ss(0., .15, q.r);
  m.fin = vec2f(tp, ty); m.h = h; let ct = cos(m.th); m.T = vec3f(cos(m.P.z) * ct, sin(m.th), sin(m.P.z) * ct); m.mo = .5 - .5 * ct * cos(m.ro); m.rb = .5 * sin(m.ro) * ct;
  m.p = vec3f(a.x + w.L * (m.P.x + m.o.x), w.L * h, a.z + w.L * (m.P.y + m.o.y)); m.bd = q.r + sig;
  return m;
}
fn tR0(tau: f32, w: EpW) -> f32 { return tau - w.tR; }
// A place of the mesh as the animal holds itself, from the place it turns about: x across, the height over the mud, z ahead, and its normal
struct EpSkin { l: vec3f, n: vec3f };
fn epSkin(ip: vec3f, nr: vec4f, t: f32, w: EpW, q: EpT, m: EpMove) -> EpSkin {
  let sg = select(-1., 1., ip.x >= 0.); var l = ip * vec3f(sg, 1., 1.); var n = nr.xyz * vec3f(sg, 1., 1.); let lv = nr.w * 127.; let sd = w.sd; var hold = 0.; var gl = vec3f(0.);
  if (lv > 77.5 && lv < 94.5) {
    // A leg, worked out for the right side. On the ground its foot is where epStep says, and a place on it goes along the more the
    // nearer to the foot it is. Swimming, all of them stroke together, the last pair a little ahead: back with the leg stretched, forward again folded
    let j = i32(floor((lv - 77.5) / 3.)); let H = EP_HIP[j]; let F = EP_FT[j]; let hf = F - H; var wl = sat(dot(l - H, hf) / dot(hf, hf)); wl = wl * wl * (3. - 2. * wl); let fj = f32(j);
    let st = epStep(q, m.P, vec2f(sg * F.x, F.z - ${arF(EP_ZC)}), EP_PH[j] + .25 - .25 * sg, w, ${arF(EPF.lf)} * q.up); var D = vec3f(sg * st.x - F.x, st.y, st.z + ${arF(EP_ZC)} - F.z);
    if (j == 0) { let rk = 2. * TAU * (seaTurns(t, 331. / 4096., 4096.) + seaH(sd, 20.3)) + sg * 1.3; D += q.e * vec3f(-.03 + .012 * cos(rk), .010 + .010 * sin(rk), .014 * sin(rk)); }
    gl = l + D * wl; hold = wl;
    if (q.sw && q.tau > 0.) {
      hold *= max(1. - beS((q.tau - .10 - .05 * fj - .02 * sg) / .45), beS((q.tau - w.P + .55 - .03 * fj - .015 * sg) / .45));
      let ph = m.sp + select(.12 * fj, .9, j == 4) + .12 * sg; let id = TAU * seaTurns(t, 1331. / 4096., 4096.) + 1.7 * fj + 2.1 * sg + 40. * sd; let air = beS((q.tau - .3) / .6) * (1. - beS((q.tau - w.P + .6) / .5));
      let fd = air * mix(.55 + .25 * sin(id * 1. + 1.), ss(-.2, .8, 0. - sin(ph)), m.pw); let sw = air * mix(.16 * sin(id), select(.62, .5, j == 4) * cos(ph) + .05, m.pw);
      var v = l - H; let far = ss(0., .12, length(v)); v = vec3f(v.x * (1. - .40 * fd * far), v.y - .035 * (1. - fd) * far * air, v.z); l = H + arRy(v, sw * far); n = arRy(n, sw * far);
    }
    gl.x *= sg;
  }
  l.x *= sg; n.x *= sg;
  if ((lv > 7.5 && lv < 26.) || lv > 100.) {
    // the back with its gills: folded against the shield at their joint; the gills open and close; the tail at its root
    let J = ${arV3(EP.hinge)}; let R = ${arV3(EP.tail)};
    if (lv > 100.) { let k = lv - 101.; let z0 = ${arF(0.5 - 19 / EP_MM)} - k * ${arF(2.15 / EP_MM)}; let a = 0. - .10 - .34 * (.5 + .5 * sin(m.sp + select(.6, 3.4, k > 3.5))) * m.pw - .05 * sin(TAU * seaTurns(t, 911. / 4096., 4096.) + sd * 31. + .5 * k); let P0 = vec3f(0., ${arF(3.15 / EP_MM)}, z0); let v = vec3f(l.x, l.y - P0.y, l.z - P0.z); l = P0 + arRx(v, a); n = arRx(n, a); }
    if (lv > 15.) { l = R + arRy(arRx(l - R, m.fin.x), m.fin.y); n = arRy(arRx(n, m.fin.x), m.fin.y); }
    l = J + arRx(l - J, 0. - m.kl); n = arRx(n, 0. - m.kl);
  }
  // all of it: rolled and pitched about the place it turns about; a foot on the ground stays there
  let v = arRz(vec3f(l.x, l.y - ${arF(EP_YC)}, l.z - ${arF(EP_ZC)}), m.ro); let c = cos(m.th); let s = sin(m.th); let nn = arRz(n, m.ro);
  // (nor does a leg that has let go get into the mud: it is lifted off it before it moves away, and set down from above)
  var bl = vec3f(v.x, m.h + v.y * c + v.z * s, v.z * c - v.y * s); if (lv > 77.5 && lv < 94.5) { bl.y = max(bl.y, .006); gl.y += .10 * hold * (1. - hold); }
  return EpSkin(mix(bl, vec3f(gl.x, gl.y, gl.z - ${arF(EP_ZC)}), hold), vec3f(nn.x, nn.y * c + nn.z * s, nn.z * c - nn.y * s));
}
fn epLay(P: vec3f, l: vec3f) -> vec3f { return vec3f(l.x * sin(P.z) + l.z * cos(P.z), l.y, l.z * sin(P.z) - l.x * cos(P.z)); }
// (for the checks: where the place q of the mesh is, in body lengths from the middle of its round, y from the ground)
fn epFoot(a: vec4f, b: vec4f, t: f32, p: vec4f) -> vec3f {
  let w = epOf(a, b); let q = epTime(t, w, a.y); let m = epDo(a, w, q, t); let k = epLay(m.P, epSkin(p.xyz, vec4f(0., 1., 0., p.w), t, w, q, m).l); return vec3f(k.x + m.P.x + m.o.x, k.y, k.z + m.P.y + m.o.y);
}
// The ground is the one floor of this era (cbFloor), as a plane under the middle of the animal: it is far too small for the mud to bend
// under it. It gives way to the viewer along the ground, and shrinks away in the last three metres in which its kind is drawn
@vertex fn vsEupro(i: VI) -> VO {
  var o: VO; let t = g.cam.w; let w = epOf(i.a, i.b); let q = epTime(t, w, i.a.y); let m = epDo(i.a, w, q, t); let L = w.L; let far = i.p.y > 4.; let p0 = vec3f(i.p.x, i.p.y - select(0., 8., far), i.p.z);
  let k = epSkin(p0, i.n, t, w, q, m); let c0 = m.p.xz; let gc = cbFloor(c0); let gr = vec2f(cbFloor(c0 + vec2f(.05, 0.)) - gc, cbFloor(c0 + vec2f(0., .05)) - gc) / .05;
  let cc = vec3f(c0.x, gc + m.p.y, c0.y); let fs = 1. - ss(${arF(EPF.far - 3)}, ${arF(EPF.far - 0.3)}, distance(g.cam.xyz, cc)); let gv = (dodge(cc, .5 * L + 2. * g.fwd.w, 1., .1 * L) - cc).xz;
  let v = L * fs * epLay(m.P, k.l); let xz = v.xz + gv; let nw = epLay(m.P, k.n);
  o.wp = vec3f(c0.x + xz.x, gc + dot(gr, xz) + v.y, c0.y + xz.y); o.cp = g.vp * vec4f(o.wp, 1.); o.n = vec3f(nw.x - gr.x * nw.y, nw.y, nw.z - gr.y * nw.y); o.op = p0; o.sd = w.sd; o.lt = i.n.w;
  return o;
}
const EP_RD = array<vec2f, ${EP_RD.length}>(${EP_RD.map((p) => arVec(...p)).join(',')});
const EP_RIB = array<vec4f, 6>(${EP_RIB.map(([x, s], k) => arVec(x, s, EP_SP[k][0], EP_SP[k][1])).join(',')});
fn epSeg(p: vec2f, a: vec2f, b: vec2f) -> f32 { let d = b - a; return length(p - a - d * sat(dot(p - a, d) / dot(d, d))); }
@fragment fn fsEupro(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let ns = normalize(i.n) * select(-1., 1., ff); let sd = i.sd; let lv = i.lt * 127.; let z = zone(i.wp); let p = i.op; let q = vec2f(abs(p.x), .5 - p.z) * ${arF(EP_MM)}; let y = p.y * ${arF(EP_MM)};
  let fw = length(fwidth(p)) * ${arF(EP_MM)}; let near = 1. - ss(.12, .5, fw); let fine = 1. - ss(.05, .2, fw);
  let top = step(lv, 1.5); let und = step(1.5, lv) * step(lv, 4.5); let over = step(4.5, lv) * step(lv, 7.5); let back = step(7.5, lv) * step(lv, 10.5); let bund = step(10.5, lv) * step(lv, 15.); let tail = step(15., lv) * step(lv, 26.);
  let oc = step(29., lv) * step(lv, 35.); let claw = step(40., lv) * step(lv, 50.); let leg = step(77.5, lv) * step(lv, 94.5); let gill = step(100., lv); let limb = leg + claw; let below = und + bund;
  let jv = (fract((lv - 77.5) / 3.) * 3. - 1.5) * leg + (lv - 45.) * claw; let jn = sat(jv); let col = sat(0. - jv);
  let h1 = seaH(sd, 173.7); let h2 = seaH(sd, 61.7); let t1 = vn(p * 9. + sd * 40.); let t2 = vn(p * 31. + sd * 17.); let t4 = vn(p * 90. + sd * 5.); let t3 = vn(p * 260.);
  // ---- where on it: its ridges, its ribs, its rims
  var rd = 99.; for (var k = 0; k < ${EP_RD.length - 1}; k++) { rd = min(rd, epSeg(q, EP_RD[k], EP_RD[k + 1])); }
  var rb = 99.; for (var k = 0; k < 6; k++) { rb = min(rb, epSeg(q, EP_RIB[k].xy, EP_RIB[k].zw)); }
  let qs = pow(pow(q.x / 21., 2.05) + pow(max(20. - q.y, 0.) / 20., 2.05), .4878); let brim = ss(.84, .875, qs) * top; let aw = mix(2.95, 2.1, ss(19., 29., q.y)); let mid = ss(aw + .5, aw - .1, q.x) * back;
  let rim = ss(1.75, 1.05, y - ${arF(EP_UP)}) * back;
  // ---- its tone: horn, brown to olive, no two alike; clouded at three sizes, darker in every furrow, paler where it stands up and is worn
  let base = mix(vec3f(.166, .116, .062), vec3f(.126, .118, .074), h1) * (.78 + .46 * h2);
  var alb = base * (1. + .95 * (t1 - .5) + .70 * (t2 - .5) + .34 * (t4 - .5)) * mix(1., .90 + .20 * t3, fine); alb = mix(alb, alb * vec3f(1.18, .88, .62), ss(.45, .8, .6 * t2 + .4 * t1) * .6);
  var occ = fiOcc(ns, i.wp, .40); var gl = .16; var thin = .06; let calm = 1. - ss(.30, 1.1, fw);
  // (from further off its parts are three quiet masses: the shield, the redder back, the dark tail)
  alb *= mix(vec3f(1.), vec3f(.95, .96, .92), top); alb *= mix(vec3f(1.), mix(vec3f(.98, .94, .86), vec3f(1.05, .88, .72), ss(20., 33., q.y)), back); var h = 0.;
  let kd = exp(0. - rd * rd / .30) * top * (1. - brim) * calm; let kf = (exp(0. - (rd - 1.5) * (rd - 1.5) / .5)) * top * (1. - brim) * calm; alb *= 1. + .42 * kd * (.45 + t4) - .24 * kf; occ *= 1. - .22 * kf; h += .20 * kd;
  // (the middle ridge of the shield with the furrow beside it, and in the field between the ridges the faint lobes: six pairs)
  let lw = mix(.9, 2.6, ss(8., 16., q.y)); let lob = top * ss(7.8, 11., q.y); let fur = exp(0. - (q.x - lw - .6) * (q.x - lw - .6) / .5) * lob; alb *= 1. - .30 * fur; occ *= 1. - .25 * fur;
  let fl = lob * ss(lw + .8, lw + 1.6, q.x) * ss(1.2, 2., rd) * step(q.x, 6.6) * (.5 - .5 * cos(TAU * ((q.y - 9.) / 1.7 + .10 * q.x + .3 * t2))); h -= .10 * fl * near; alb *= 1. - .10 * fl * near;
  // (the brim: thin, clear at its edge, a dark line of shade where the vault rises from it)
  let st = exp(0. - (qs - .855) * (qs - .855) / .000324) * top; alb *= 1. + .16 * brim * (.2 + 1.2 * t2) * calm - .05 * st; occ *= 1. - .10 * st; thin += (.10 + .22 * calm) * brim * ss(.86, 1., qs);
  // (the back: ribs that run on into the spines of the rim, the rings of the middle band, the flat rim)
  let ri = exp(0. - rb * rb / .16) * back * (1. - mid); let rg = back * (1. - mid) * (1. - rim) * ss(.5, 1.1, rb); alb *= 1. + (.28 * ri * (.45 + t4) - .16 * rg) * (.25 + .75 * calm); occ *= 1. - .14 * rg; h += .22 * ri;
  let kr = (q.y - 19.6) / mix(2.3, 2.05, ss(19., 31., q.y)); let rf = fract(kr); let ring = mix(.35, 1., calm) * mix(.6, 1.2, t2) * mid * exp(0. - pow(min(rf, 1. - rf) / (.055 + .13 * t2), 2.)) * step(17.8, q.y) * step(q.y, 32.); alb *= 1. - .40 * ring; occ *= 1. - .35 * ring; h -= .22 * ring; let side = back * exp(0. - (q.x - aw - .35) * (q.x - aw - .35) / .144) * step(q.y, 33.); alb *= 1. - .34 * side; occ *= 1. - .30 * side;
  alb *= 1. + .20 * rim * (.2 + 1.2 * t2) * calm; thin += (.12 + .24 * calm) * rim; alb *= 1. + .16 * mid * (.4 + t4);
  // (under the rear edge of the shield the back lies in its shade)
  let lap = back * ss(20.2, 18.4, q.y); occ *= 1. - .55 * lap; alb *= 1. - .2 * lap; let hind = top * ss(17.6, 18.9, q.y + .152 * q.x) * (1. - brim); alb *= 1. + .20 * hind * (.4 + t2); thin += .1 * hind;
  // the free spines, the tail, the spines of the rim: horn, ribbed along, darker to the point
  alb = mix(alb, base * (.92 + .5 * (t4 - .5) + .4 * (t2 - .5)) * mix(1.15, .55, ss(19., 34., q.y)), over); thin += .08 * over;
  alb = mix(alb, base * (.86 + .6 * (t2 - .5) + .4 * (t4 - .5)) * mix(1.05, .80, ss(35., 50., q.y)) * (1. + .30 * exp(0. - q.x * q.x / .05) * ss(1.6, 2.4, y)), tail); occ *= 1. - .30 * tail * ss(37., 35.4, q.y);
  // below: pale and dull, in the shade of the vault, darkest round the mouth and between the plates of the gills
  alb = mix(alb, mix(base, vec3f(.215, .175, .110), .55) * (.70 + .5 * (t2 - .5) + .34 * (t4 - .5)), below); occ *= 1. - .52 * below * ss(1.7, 4.6, y); occ *= 1. - .55 * und * exp(0. - q.x * q.x / .5) * ss(10., 10.8, q.y) * ss(15.2, 14., q.y);
  let gk = lv - 101.; let gu = (q.y - 19. - 2.15 * gk) / 4.4; alb = mix(alb, vec3f(.205, .150, .098) * (.8 + .5 * (t2 - .5) + .3 * (t4 - .5)) * (1. - .12 * fract(gk * .5) * 2.), gill); thin += .45 * gill * ss(.5, 1., gu); occ *= 1. - .68 * gill * ss(.62, .2, gu); alb *= 1. + .35 * gill * ss(.80, .97, gu); alb *= 1. - .4 * gill * exp(0. - q.x * q.x / .06);
  // the legs: paler and redder than the back, dark in every joint and at the points of the pincers
  alb = mix(alb, base * vec3f(1.42, 1.16, .90) * (1. + .5 * (t2 - .5) + .36 * (t4 - .5)), limb); alb *= 1. - .30 * jn; occ *= 1. - .35 * jn; thin += .16 * limb * (1. - jn);
  // (a spine of the rim: darker to its point; and all of it is darker close to the mud, a little of which clings to it)
  let beyond = ss(12.5, 17.5, length(vec2f(q.x, q.y - 26.5))) * back * ss(20., 22., q.y); alb *= 1. - .42 * beyond; let foot = ss(1.5, .4, y) * (top + back + below); occ *= 1. - .35 * foot; alb = mix(alb, vec3f(.090, .066, .040), .40 * foot * ss(.35, .7, t2));
  // ---- the eyes: smooth dark domes on the corners of the ridges
  let q3 = vec3f(abs(p.x), p.y, p.z); let ev = q3 - ${arV3(EP.eye)}; let eq = vec2f(dot(ev, ${arV3(EP.ea)}) / ${arF(EP.eA)}, dot(ev, ${arV3(EP.eb)}) / ${arF(EP.eB)}); let er = seaEyeR(eq, ${arF(EP.eK)}); let on = step(abs(dot(ev, ${arV3(EP.en)})), .02) * top;
  let eye = ss(1.08, .84, er) * on; let ey = max(eye, oc); alb *= 1. - .32 * ss(1.9, 1.1, er) * on; alb = mix(alb, vec3f(.030, .025, .019) + alb * .10, ey); gl = mix(gl, .10, ey); thin *= 1. - ey; h *= 1. - ey;
  h += ((t2 - .5) * .22 + (t4 - .5) * .10 * near + (t3 - .5) * .03 * fine) * (1. - ey) * (1. - .5 * limb);
  let N = fiRelief(ns, i.wp, h * .00085); let c = fiLit(i.wp, N, ns, alb, occ, thin, gl) + arEyeShine(ns, i.wp) * eye;
  return fin(fog(c, i.wp, z));
}
// Its shade on the mud: two soft discs, under the shield and under the back: dark and close while it is on the ground, fainter,
// wider and moved away from the sun as it swims
@vertex fn vsEpShade(i: VI) -> VO {
  var o: VO; o.cp = vec4f(0., 0., -1., 1.); let w = epOf(i.a, i.b); let m = epDo(i.a, w, epTime(g.cam.w, w, i.a.y), g.cam.w); let L = w.L; let c0 = m.p.xz; let gc = cbFloor(c0); let cc = vec3f(c0.x, gc + m.p.y, c0.y); let dist = distance(cc, g.cam.xyz);
  if (dist > 7.) { return o; }
  let hh = max(m.h - ${arF(EP_YC)}, 0.) * L; let k = step(.06, i.n.w); let up = abs(m.T.y); let ct = select(-1., 1., cos(m.th) >= 0.); let gr = .8 * hh / L;
  let ce = mix(.075, -.075, k) * ct * (1. - up); let hw = mix(vec2f(.45, .32), vec2f(.34, .30), k) * vec2f(1., 1. - .6 * up) + vec2f(gr);
  let P = c0 + (dodge(cc, .5 * L + 2. * g.fwd.w, 1., .1 * L) - cc).xz - g.sun.xz / g.sun.y * (hh + .0055) + L * epLay(m.P, vec3f(i.p.x * hw.x, 0., ce + i.p.z * hw.y)).xz;
  o.wp = vec3f(P.x, cbFloor(P) + .0016 + .0010 * dist, P.y); o.op = i.p; o.n = vec3f(0., 1., 0.); o.sd = w.sd; let gap = cbGapS(P - g.sun.xz / g.sun.y * o.wp.y, g.cam.w);
  o.lt = mix(.66, .56, k) * mix(.7, 1., gap) / (1. + 14. * hh) * ss(.5, .2, hh) * ss(7., 5., dist); o.cp = g.vp * vec4f(o.wp, 1.);
  return o;
}
@fragment fn fsEpShade(i: VO) -> @location(0) vec4f { return vec4f(0., 0., 0., i.lt * ss(1., .50, length(i.op.xz))); }
`;
function meshEpShade() { const m = new Mesh(); for (let j = 0; j < 2; j++) { const c = m.v(0, 0, 0, j / 8), r = []; for (let k = 0; k < 14; k++) r.push(m.v(sin(k / 14 * TAU), 0, cos(k / 14 * TAU), j / 8)); for (let k = 0; k < 14; k++) m.tri(c, r[k], r[(k + 1) % 14]); } return m.build(); }

// ---------------------------------------------------------------- what it does, in JavaScript
// epOf, epTime, epAt and epMove of the shader once more: change one, change the other (node tools/motion.mjs carboniferous says
// whether they agree). They run in every frame and allocate nothing: what they hand to each other lies in EK. 0 its seed, 1 its
// length, 2 which way round, 3 the angle its round is turned by, 4..7 and 8, 9 its corners, 10 the angle of the first side, 11..14 how
// far it turns at each corner, 15..18 the way that counts for, 19..22 the sides, 23..26 how long it stands at each, 27 its pace, 28 the
// seconds of a round, 29 a step, 30 it swims, 31 what that takes, 32 the way it swims, 33 its pace there, 34 a stroke, 35 how high it
// gets, 36 over which way, 37 to 41 tc, ts, tn, tl, tR of the shader, 42 the way of a round. From epTimeAt, for the scene time in GK[60]:
// 43 the corner, 44 and 45 the seconds since it stopped there and since it went on, 46 the way of the round up to it, 47 the way since,
// 48 vr, 49 up, 50 e, 51 a corner it swims at, 52 the seconds since it reared up, 53 turned as it will land, 54 its rounds, 55 the
// seconds from this stop to the next. 57..59: where epAtAt says it stands, 60 how far along the side
const EK = new Float64Array(64);
const epHgtJ = (s) => { const E = EK; if (s < EPF.s1) return EPF.h0 + EPF.rl * sin(s / EPF.rl); return (EPF.h1 + (E[35] - EPF.h1) * (1 - exp((EPF.s1 - s) / E[36]))) * (1 - 0.45 * sstep(0.45, 1, s / E[32])); };
const epFarJ = (s) => (s < EPF.s1 ? EPF.rl * (1 - cos(s / EPF.rl)) : EPF.x1 + s - EPF.s1 - EPF.kx * EK[36] * (1 - exp((EPF.s1 - s) / EK[36])));
const epOfAt = (a, i) => {
  const E = EK, c0 = floor(a[i + 7]), mir = c0 > 7.5 ? 1 : 0, c = c0 - 8 * mir, s = a[i + 7] - c0, fl = a[i + 5] > 0, rs = 0.75 + 0.5 * seaH(s, 7.9), de = rs * 0.5 * (seaH(s, 13.7) - 0.5), wx = rs * (0.6 + 0.5 * seaH(s, 11.1)), wz = rs * (0.7 + 0.5 * seaH(s, 17.3));
  E[0] = s; E[1] = a[i + 6]; E[2] = 1 - 2 * mir; E[3] = a[i + 4]; E[4] = wx; E[5] = wx + de; E[6] = wz; E[7] = wz + de; E[8] = rs * (0.45 + 0.5 * seaH(s, 23.1)); E[9] = rs * (0.45 + 0.5 * seaH(s, 29.3));
  const gg = E[8] + E[9]; E[10] = atan2(gg, -de); E[11] = E[13] = E[10] - PI; E[12] = E[14] = fl ? PI - E[10] : -E[10]; for (let q = 0; q < 4; q++) E[15 + q] = EPF.rp * abs(E[11 + q]);
  E[19] = E[21] = hypot(gg, de); E[20] = E[5] + E[6]; E[22] = E[4] + E[7]; const base = EPF.w0 + EPF.wc * c, far = 7 * EPF.wc;
  E[23] = base + (seaH(s, 31.7) >= 0.5 ? far : 0) + 0.02 * seaH(s, 47.7); E[24] = base + (seaH(s, 37.9) >= 0.5 ? far : 0) + 0.02 * seaH(s, 49.1); E[25] = base + (seaH(s, 41.3) >= 0.5 ? far : 0) + 0.02 * seaH(s, 51.9); E[26] = base + (seaH(s, 43.1) >= 0.5 ? far : 0) + 0.02 * seaH(s, 55.3);
  E[30] = fl ? 1 : 0; E[31] = 0; E[32] = E[33] = E[34] = E[35] = E[36] = E[39] = 1; E[37] = E[38] = E[40] = E[41] = 0;
  if (fl) {
    E[32] = a[i + 5] / E[1]; E[33] = EPF.V * (0.92 + 0.16 * seaH(s, 61.1)); E[34] = E[32] / round(E[32] / EPF.stl); E[35] = 2.7 + 4.3 * seaH(s, 59.9); E[36] = (E[35] - EPF.h1) / EPF.sl; E[37] = E[32] / E[33] + (EPF.tr0 - EPF.tr1) / 2; E[38] = EPF.TA + 0.6 + E[37];
    const n = epHgtJ(E[32]) / EPF.vs; E[39] = n < 1.8 ? 1.8 : n > 6 ? 6 : n; E[40] = E[38] + E[39]; E[41] = E[40] + 1.2 + 3.5 * seaH(s, 71.3); E[31] = E[41] + EPF.tR;
  }
  E[42] = E[15] + E[16] + E[17] + E[18] + E[19] + E[20] + E[21] + E[22]; E[28] = 131072 / a[i + 1]; E[27] = E[42] / (E[28] - E[23] - E[24] - E[25] - E[26] - 4 * EPF.ta - 2 * E[31]); E[29] = E[42] / round(E[42] / EPF.lam);
};
const epTimeAt = (kr) => {
  const E = EK, ta = EPF.ta, tl = EPF.tl, v = E[27], lap = GK[60] * (kr / 131072) + seaH(E[0], 67.3), T = (lap - floor(lap)) * E[28]; let k = 0, t0 = 0, sk = 0, u = 0, us = 0;
  for (let q = 0; q < 3; q++) { u += E[23 + q] + (E[15 + q] + E[19 + q]) / v + ta + (q === 1 ? E[31] : 0); us += E[15 + q] + E[19 + q]; if (T < u) break; k = q + 1; t0 = u; sk = us; }
  const sw = E[30] > 0 && (k === 1 || k === 3), dw = E[23 + k], G = dw + (sw ? E[31] : 0), x = T - t0, y = x - G, m = (E[15 + k] + E[19 + k]) / v + ta, r0 = 0.3 * dw, r1 = r0 < 0.3 ? 0.3 : r0 > 1.1 ? 1.1 : r0;
  E[43] = k; E[44] = x; E[45] = y; E[46] = sk; E[47] = v * ta * (beRampJ(y / ta) - beRampJ((y - m) / ta + 1)); E[48] = beSJ(y / ta) - beSJ((y - m) / ta + 1); E[49] = 1 - sstep(0, tl, x) * (1 - sstep(G - tl, G, x));
  E[50] = sstep(0.1, 0.1 + r1, x) * (1 - sstep(dw - r1 - 0.05, dw - 0.05, x)); E[51] = sw ? 1 : 0; E[52] = x - dw; E[53] = !sw || E[52] > EPF.TA + EPF.tS ? 1 : 0; E[54] = lap; E[55] = G + m;
};
const epSideAt = (k, r) => {
  const E = EK, tr = E[15 + k], d = E[19 + k], H = k === 0 ? E[10] : k === 1 ? 0 : k === 2 ? E[10] - PI : -PI, b = 1.5 * (tr < d ? tr : d), B = b > 0.3 ? 0.3 : b < 0.001 ? 0.001 : b, go = B * beRampJ((r - tr) / B + 0.5);
  const px = (k === 0 ? -E[4] : k === 1 ? -E[5] : k === 2 ? E[6] : E[7]) + go * cos(H), z = E[2] * ((k === 0 || k === 3 ? -E[8] : E[9]) + go * sin(H)), c0 = cos(E[3]), s0 = sin(E[3]);
  E[57] = c0 * px - s0 * z; E[58] = s0 * px + c0 * z; E[59] = E[3] + E[2] * (H - E[11 + k] * (1 - sstep(0, tr, r))); E[60] = go;
};
// The animal at i of the list a, at the scene time GK[60], into GK (see GK in swimmers.js): GK[0], GK[2] the place it turns about,
// GK[1] how high that is over the mud (metres: the height of the mud is cbFloor), GK[3..5] the way its nose points, GK[6] how far
// its back is folded, GK[10] how far it is turned over, GK[11] and GK[12] its tail, GK[14] the metres it has gone. Its clocks from GK[16]
// on: its rounds, its stops (whole where it stops), the same for where it goes on or swims off, its steps, the strokes of its legs, the two slow
// turns of its pose, where it has gone over, and where it walks on (after it has landed, if it swam)
const epMove = (a, i) => {
  const E = EK, t = GK[60], kr = a[i + 1]; epOfAt(a, i); epTimeAt(kr); const L = E[1], sd = E[0], k = E[43], sw = E[51] > 0.5, tau = E[52], tR = tau - E[41], PF = E[31];
  if (E[53] > 0.5) epSideAt(k, E[47]); else epSideAt((k + 3) % 4, E[15 + (k + 3) % 4] + E[19 + (k + 3) % 4]);
  const px = E[57], pz = E[58], H = E[59], go = E[53] > 0.5 ? E[60] : 0, k1 = t * 157 / 4096 + seaH(sd, 30.1), k2 = t * 331 / 4096 + seaH(sd, 20.3), c1 = TAU * k1, c2 = TAU * k2; let sig = 0, pw = 0, sp = 0, th = 0, ro = 0, kl = 0, h = EP_YC, tp = 0.035 + 0.03 * sin(c1), ty = 0.10 * sin(c2), bp = 0, amp = E[48];
  const fl = sw && tau > 0 && tau < PF;
  if (sw) {
    const tA = tau - EPF.TA; sig = E[33] * (EPF.tr0 * beRampJ(tA / EPF.tr0) - EPF.tr1 * beRampJ((tA - E[37]) / EPF.tr1)); pw = beSJ(tA / 0.4) * (1 - beSJ((tA - E[37]) / 0.9)); sp = TAU * seaFr(sig / E[34]);
    if (E[53] < 0.5) { const q = sig / EPF.rl; th = PI / 2 * beSJ(tau / EPF.TA) + (q < EPF.a1 ? q : EPF.a1); } else { th = (PI / 2 - EPF.a1) * (1 - beSJ((tau - E[38] + 0.3) / (E[39] + 0.3))); ro = (seaH(sd, 83.1) > 0.5 ? 1 : -1) * (0.5 * beSJ(tR / 0.5) - 0.95 * beSJ((tR - 0.5) / 0.6) + (PI + 0.45) * beSJ((tR - 1.15) / 1.25) - PI); }
    const rest = beSJ((tau - E[40] + 0.5) / 0.8) * (1 - beSJ((tR - 0.3) / 0.9)), air = beSJ(tA / 0.5) * (1 - beSJ((tau - PF + 0.5) / 0.5)); kl = 0.32 * rest + 0.07 * pw * (1 + cos(sp)); tp = mix(tp, 0.10 + 0.06 * sin(c1), air); ty = ty * (1 + 1.5 * air) + 0.45 * rest * sin(2 * c2) * (1 - sstep(0, 0.5, tR));
    if (fl) { const up = epSup(th, ro, tp); h = up > EP_YC ? up : EP_YC; if (tA >= 0) { const g = mix(epHgtJ(sig), up, beSJ((tau - E[38]) / E[39])); if (g > h) h = g; } bp = sp; amp = pw; }
  }
  const steps = (E[46] + E[47]) / E[29];
  if (!fl) { bp = TAU * seaFr(steps); const e = E[50] * (0.7 + 0.3 * sin(2 * c2)); th = -0.035 * e; kl = 0.06 * e * sin(c1 * 2); tp += 0.05 * e; }
  let x = 0; if (E[30] > 0 && k > 0) { const xE = epFarJ(E[32]); x = k === 2 ? xE : k === 1 ? epFarJ(sig) : xE - epFarJ(sig); }
  const ud = E[3] + E[2] * (E[10] - PI); ty += 0.22 * E[48] * E[2] * Math.sign(E[11 + k]) * (1 - sstep(E[15 + k] * 0.6, E[15 + k] + 0.2, E[47])) * sstep(0, 0.15, E[47]);
  const ct = cos(th); GK[0] = a[i] + L * (px + x * cos(ud)); GK[1] = L * h; GK[2] = a[i + 2] + L * (pz + x * sin(ud)); GK[3] = cos(H) * ct; GK[4] = sin(th); GK[5] = sin(H) * ct; GK[6] = kl; GK[7] = E[48]; GK[8] = bp; GK[9] = amp; GK[10] = 0.5 - 0.5 * ct * cos(ro); GK[11] = tp; GK[12] = ty; GK[13] = 0.5 * sin(ro) * ct;
  const rounds = floor(E[54]), n = round(E[32] / EPF.stl), on = (k > 0 ? E[19] : 0) + (k > 1 ? E[20] : 0) + (k > 2 ? E[21] : 0) + go, sm = E[30] > 0 ? E[32] * 2 * rounds + (k === 1 ? sig : k === 2 ? E[32] : k === 3 ? E[32] + sig : 0) : 0;
  GK[14] = L * (rounds * (E[19] + E[20] + E[21] + E[22]) + on + sm);
  GK[16] = E[54]; GK[17] = rounds * 4 + k + E[44] / E[55]; GK[18] = rounds * 4 + k + 1 + (sw ? tau : E[45]) / E[55]; GK[19] = rounds * round(E[42] / E[29]) + steps; GK[20] = E[30] > 0 ? sm / E[34] : 0; GK[21] = k1; GK[22] = k2; GK[23] = rounds * 4 + k + 1 + (tau - EPF.TA - EPF.tS) / E[55]; GK[24] = rounds * 4 + k + 1 + E[45] / E[55];
};
// (for tools/wood.mjs: where that is in the world)
const epReal = (a, i) => { epMove(a, i); GK[1] += cbFloor(GK[0], GK[2]); };
// For the checks: tools/motion.mjs (see there for what each part means). What beats: a foot swings 0.04 to either side, a leg that strokes
// 0.15; the back folds about its joint, 0.6 behind the front. feet: the eight feet it walks on (the pair in front feels about as it feeds)
const epQa = {
  list: () => EUPRO.data, fn: 'epMove', js: seaQaJs(epMove), ground: (x, z) => cbFloor(x, z), floorFn: 'cbFloor',
  clocks: ['a round ends', 'it stops at a corner', 'it goes on from a corner or swims off', 'a step ends', 'a stroke of its legs ends', 'a turn of the sway of its tail ends', 'a turn of its feeding ends', 'it has gone over on its back', 'it walks on where it has landed'],
  plain: () => EK[48] > 0.999 && EK[47] > EK[15 + EK[43]] + 0.2, stands: () => EK[45] < 0 && !(EK[51] > 0.5 && EK[52] > 0), turns: () => EK[45] >= 0 && EK[47] < EK[15 + EK[43]],
  round: (a, i) => 131072 / a[i + 1], len: (a, i) => { epOfAt(a, i); return a[i + 6] * (EK[19] + EK[20] + EK[21] + EK[22]); }, cruise: (a, i) => { epOfAt(a, i); return a[i + 6] * EK[27]; }, stride: (a, i) => { epOfAt(a, i); return a[i + 6] * EK[29]; }, corners: () => 4,
  tail: 0.15, tailDeg: 40, jaw: 0.1, jawDeg: 20, fin: 0.42, keep: { depth: [0.05, 9], beat: 0.15 },
  feet: { fn: 'epFoot', be: EPF.be, clock: 17, pts: [1, 2, 3, 4].flatMap((j) => [1, -1].map((sg) => { const S = EP_LEGS[j].S[3]; return [sg * S[0] / EP_MM, 0, 0.5 - S[2] / EP_MM, (EP_LV.leg + 3 * j) / 127, [0, 0.22, 0.44, 0.66, 0.36][j] + 0.25 - 0.25 * sg]; })) },
};
// (for tools/turntable.mjs: the time from T on at which the animal at i walks straight on for a while, and the one at which it rears up to swim)
const epNextWalk = (a, i, T) => { for (let t = T; t < T + 900; t += 0.1) { GK[60] = t; epMove(a, i); if (epQa.plain() && (EK[19 + EK[43]] - EK[60]) / EK[27] > 1.6) return t; } return T; };
const epNextSwim = (a, i, T) => { for (let t = T; t < T + 400; t += 0.2) { GK[60] = t; epMove(a, i); if (EK[51] > 0.5 && EK[52] > -0.5 && EK[52] < 0) return t - EK[52]; } return T; };

// ---------------------------------------------------------------- zoo
// One animal: a line from the tip of its tail to its front, as the shader draws it. Runs every frame, allocates nothing
// (its line goes with the slope of the mud under it, as the animal does)
const zooEuproops = (a, i) => {
  GK[60] = F[TIME]; epMove(a, i); const z = a[i + 6], x0 = GK[0] - 0.7 * z * GK[3], z0 = GK[2] - 0.7 * z * GK[5]; ZP[0] = x0; ZP[2] = z0; ZP[3] = 0.95 * z * GK[3]; ZP[5] = 0.95 * z * GK[5];
  ZP[1] = cbFloor(x0, z0) + max(GK[1] - 0.7 * z * GK[4], 0.004); ZP[4] = cbFloor(x0 + ZP[3], z0 + ZP[5]) + max(GK[1] + 0.25 * z * GK[4], 0.004) - ZP[1]; ZP[7] = 0.36 * z;
};
// For the engine, which asks for all 600 in every frame: one that never swims is never further from the middle of its round than the
// fourth float of its instance; only for the others it is worked out where they are, and only within 13 m: from further off none comes into view (EPF.far and its way
// are less). EPY: the height of the mud at each
let EPY = null, EPYD = null;
const epWhere = (d, o) => {
  if (EPYD !== d) { EPYD = d; EPY = new Float64Array(d.length / 8); for (let i = 0; i < d.length; i += 8) EPY[i / 8] = cbFloor(d[i], d[i + 2]); }
  const dx = d[o] - F[CX], dz = d[o + 2] - F[CZ];
  if (d[o + 5] > 0 && dx * dx + dz * dz < 169) { GK[60] = F[TIME]; epMove(d, o); ZP[0] = GK[0]; ZP[1] = cbFloor(GK[0], GK[2]) + GK[1]; ZP[2] = GK[2]; } else { ZP[0] = d[o]; ZP[1] = EPY[o / 8]; ZP[2] = d[o + 2]; }
};
const EUPRO = kind({ id: 'euproops', mesh: () => meshEuproops(), lod: () => meshEuproops(1), lodFrom: 1.1, far: EPF.far, wide: 0.06, where: epWhere, wgsl: S_EUPRO, vs: 'vsEupro', fs: 'fsEupro' });
const EPSHADE = kind({ glass: 1, mesh: meshEpShade, vs: 'vsEpShade', fs: 'fsEpShade' });

// ---------------------------------------------------------------- where they live (load time only)
// Rooms: the ground something needs, told by how far it reaches in 16 directions (EPD) from a middle: h[k] metres in the direction
// k. Two rooms are apart if one of the 16 directions separates them (the Silurian's walkers_eurypterus.js has them too)
const EPD = new Float64Array(32); for (let k = 0; k < 16; k++) { EPD[k * 2] = cos(k * TAU / 16); EPD[k * 2 + 1] = sin(k * TAU / 16); }
const rooms = (cell) => {
  const M = new Map(), key = (i, j) => i * 65536 + j, each = (x, z, r, f) => { const i1 = floor((x + r) / cell), j1 = floor((z + r) / cell); for (let i = floor((x - r) / cell); i <= i1; i++) for (let j = floor((z - r) / cell); j <= j1; j++) if (f(key(i, j))) return true; return false; };
  const apart = (o, x, z, h) => { const dx = o.x - x, dz = o.z - z; for (let k = 0; k < 16; k++) if (dx * EPD[k * 2] + dz * EPD[k * 2 + 1] >= h[k] + o.h[k ^ 8]) return true; return false; };
  const all = [];
  return {
    all,
    free: (o) => !each(o.x, o.z, o.r, (k) => { const l = M.get(k); if (l) for (const p of l) if (hypot(p.x - o.x, p.z - o.z) < o.r + p.r && !apart(p, o.x, o.z, o.h)) return true; return false; }),
    put: (o) => { all.push(o); each(o.x, o.z, o.r, (k) => { let l = M.get(k); if (!l) M.set(k, l = []); l.push(o); return false; }); return o; },
  };
};
// a room from points [x, z, radius] in metres
const roomOf = (P) => {
  const h = new Float64Array(16).fill(-1e9); for (const [x, z, r] of P) for (let k = 0; k < 16; k++) { const v = x * EPD[k * 2] + z * EPD[k * 2 + 1] + r; if (v > h[k]) h[k] = v; }
  const x = (h[0] - h[8]) / 2, z = (h[4] - h[12]) / 2; let r = 0; for (let k = 0; k < 16; k++) { h[k] -= x * EPD[k * 2] + z * EPD[k * 2 + 1]; r = max(r, h[k]); } return { x, z, h, r };
};
// the ground one animal (a: its instance) walks over: part 0 where its first and fourth side lie, 1 the second and the third, which one that
// swims walks where it has landed; all four for one that never does
const EP_REACH = [[0, 0.225, 0.03], [0.24, 0.15, 0.03], [0.33, 0, 0.03], [0.33, -0.23, 0.02], [0.27, -0.24, 0.04], [0.12, -0.72, 0.02]];
const epRoom = (a, part, x, z) => {
  epOfAt(a, 0); const E = EK, L = E[1], P = [], fl = E[30] > 0, ud = E[3] + E[2] * (E[10] - PI), xE = fl && part ? epFarJ(E[32]) : 0;
  for (const k of fl ? (part ? [1, 2] : [3, 0]) : [0, 1, 2, 3]) for (let n = 0; n < 9; n++) { epSideAt(k, (E[15 + k] + E[19 + k]) * n / 8); const px = x + L * (E[57] + xE * cos(ud)), pz = z + L * (E[58] + xE * sin(ud)), c = cos(E[59]), s = sin(E[59]); for (const [u, v, r] of EP_REACH) for (const e of [u, -u]) P.push([px + L * (e * s + v * c), pz + L * (v * s - e * c), L * r + 0.004]); }
  // (and where it swims off, as long as it is so low that it could touch another)
  if (fl) { const k = part ? 2 : 0; epSideAt(k, E[15 + k] + E[19 + k]); for (let s = 0; s < E[32] / 2 && epHgtJ(s) < 1; s += 0.1) { const f = part ? xE - epFarJ(s) : epFarJ(s); P.push([x + L * (E[57] + f * cos(ud)), z + L * (E[58] + f * sin(ud)), 0.37 * L + 0.004]); } }
  return roomOf(P);
};
// About 600, where their fossils say: at the river mouth, in the channel that leads to it and along the shore with its litter; not among
// the anemones, and hardly one further out (of 97 counted ones, 94 are from the fresh side of this place: docs/research/carboniferous/
// euproops.md). In loose gatherings with single ones between. One in five swims now and then, to a second place 1 to 2.4 m away and back. Nothing
// lies in or on another: every animal has its own ground (rooms), and its way through the water keeps off the wood. W: wood(x, z, up): how
// far the next wood is from a place that high over the mud; ok(x, z): may one be there; near(x, z, r): is a test pose nearer than r
function makeEuproops(W) {
  const R = rooms(0.3), T = new Float32Array(8), A = [], half = (v, d) => abs(v - floor(v) - 0.5) < d;
  const lives = (x, z) => { const s = x - cbShoreX(z); return min(1, 0.85 * sstep(0.52, 0.86, cbLitterAt(x, z)) * sstep(20, 12, s) + 0.9 * cbPlume(x, z) * sstep(24, 14, s) + 0.5 * cbChan(x, z) * sstep(16, 8, s)); };
  // (first those that swim, 130 of them, while there is room for their two places; then the others between them)
  let nS = 0; for (let i = 0; i < 90000 && A.length < 600; i++) {
    const sw = nS < 130 && i < 40000, far = !sw && i % 60 === 0, x = far ? rr(-6, 14) : rr(-27.4, -6), z = rr(-31, 31), y = cbFloor(x, z), u = rnd(), sd0 = rnd(), mir = rnd() < 0.5 ? 1 : 0, b = TAU * rnd(), big = rnd(), g = rnd(), way = rnd(), pace = rnd();
    if (y > -0.5 || (far ? u > 0.06 : u > lives(x, z) * (0.05 + 1.2 * sstep(0.44, 0.6, fbm(x * 0.62, 7.5, z * 0.62, 2)))) || esBedAt(x, z) > 0 || !W.ok(x, z)) continue;
    // (two in three are grown, 52 to 68 mm with the tail; the others 25 to 50)
    const L = Math.fround(g < 0.67 ? mix(0.052, 0.068, big) : mix(0.026, 0.05, sqrt(big))); let sd = round((0.02 + 0.96 * sd0) * 262144) / 262144; let Sg = sw ? Math.fround((L / 0.062) * mix(1.1, 2.4, way)) : 0;
    // (the steps of a round and the strokes of a way are rounded to whole numbers: where that is a near thing, the way or the seed takes the next one)
    if (sw && half(Sg / L / EPF.stl, 2e-3)) Sg = Math.fround(Sg * 1.004);
    for (let n = 0; n < 99; n++, sd += 1 / 262144) { T.set([x, 1000, z, 0, b, Sg, L, 8 * mir + sd]); epOfAt(T, 0); if (!half(EK[42] / EPF.lam, 1e-3)) break; }
    // (one that swims is set down in one of six directions: the first in which its way through the water is free, and there is room at its end)
    const land = () => {
      const Q = epRoom(T, 1, x, z); if (cbFloor(Q.x, Q.z) > -0.5 || esBedAt(Q.x, Q.z) > 0 || !W.ok(Q.x, Q.z) || !R.free(Q) || W.near(Q.x, Q.z, 0.5) || W.wood(Q.x, Q.z) < Q.r + 0.02) return null;
      epOfAt(T, 0); const ud = EK[3] + EK[2] * (EK[10] - PI); epSideAt(0, EK[15] + EK[19]); const X0 = x + L * EK[57], Z0 = z + L * EK[58]; let qx = 0, qz = 0, qh = 0, free = 0;
      for (let k = 0; k <= 10; k++) { const s = EK[32] * k / 10, f = L * epFarJ(s), px = X0 + f * cos(ud), pz = Z0 + f * sin(ud), h = L * epHgtJ(s); if (cbFloor(px, pz) + h > -0.2 || (h < 0.2 && esBedAt(px, pz) > 0.05)) return null; if (hypot(px - qx, pz - qz, h - qh) < 0.8 * free) continue; free = W.wood(px, pz, h) - 0.8 * L - 0.03; if (free < 0) return null; qx = px; qz = pz; qh = h; }
      return Q;
    };
    if (W.near(x, z, 0.5)) continue; let H = null, Q = null, turn = b;
    for (let n = 0; n < (sw ? 6 : 1); n++) { turn = Math.fround(b + n * TAU / 6); T[4] = turn; const r = epRoom(T, 0, x, z); if (R.free(r) && W.wood(r.x, r.z) > r.r + 0.02 && (!sw || (Q = land()))) { H = r; break; } }
    if (!H) continue; R.put(H); if (Q) { R.put(Q); nS++; } A.push({ x, z, L, b: turn, mir, sd, Sg, v: mix(0.17, 0.29, pace), cl: 0 });
  }
  // --- the classes: none of the three nearest of an animal shares its own, so no two neighbours ever stop and go on together
  const nb = A.map(() => new Set()); A.forEach((p, i) => { A.map((q, j) => [hypot(p.x - q.x, p.z - q.z), j]).filter((q) => q[1] !== i).sort((a, c) => a[0] - c[0]).slice(0, 4).forEach(([, j]) => { nb[i].add(j); nb[j].add(i); }); });
  A.map((_, k) => k).sort((p, q) => nb[q].size - nb[p].size || p - q).forEach((k) => { const used = new Set([...nb[k]].map((j) => A[j].cl)); let c = 1 + k % 7, n = 0; while (used.has(c) && n < 7) { c = c % 7 + 1; n++; } A[k].cl = c; });
  const d = new Float32Array(A.length * 8);
  A.forEach((o, k) => { d.set([o.x, 1000, o.z, 2.6 * o.L, o.b, o.Sg, o.L, o.cl - 1 + 8 * o.mir + o.sd], k * 8); epOfAt(d, k * 8); const st = EK[23] + EK[24] + EK[25] + EK[26] + 4 * EPF.ta + 2 * EK[31]; d[k * 8 + 1] = round(131072 / (st + EK[42] / o.v)); });
  return { data: d, rooms: R, lives };
}
