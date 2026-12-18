// ============================================================================
// devonian: Titanichthys
// ============================================================================
// A giant filter-feeding arthrodire, about 4 m. Its mesh, its paths, its shaders and, for the zoo, where it is at a
// time. world.js lists it as a kind and gives it its instances. What it shares with the other animals of this era is
// in swimmers.js. Second version (docs/briefs/qa/devonian.md, section T): built on the frame of the Dunkleosteus as
// Mario passed it (head and trunk two pieces with the gill cover over the opening between them, a far mesh, a long
// path of its own through most of the sea, the living skin and light of S_SEA), with its own measures: a broad flat
// head twice as wide as long, a mouth that is a scoop, slender jaw bones without any tooth, a long low dorsal fin.
//
// Sources: BR2017 (Boyle and Ryan 2017, head and trunk armour of Titanichthys), C2020 (Coatham and others 2020, the
// lower jaw and how it fed), J2022 (Jobbins and others 2022, Amazichthys trinajsticae: the nearest arthrodire with a
// whole body outline, used for everything behind the armour), E2023 (length about 4.1 m). The measures and what is
// an estimate: docs/research/devonian/titanichthys.md.
//
// The mesh is one unit long, nose at +z, y up. s is the distance from the snout in body lengths: z = 0.5 - s.
//
// aux (what a vertex is; the shaders read it). Head and trunk share no vertex: the head lifts
//    0      skin of the trunk and the tail. Armour or naked skin is decided per pixel from the place on the body
//    0.10   skin of the head: moves with the head
//    0.25   skin of the lower jaw and the throat: moves with the head, and in front of the jaw joint with the jaw
//    0.41 to 0.535   fins: (52 + 16 c) / 127, where c runs from the front edge of the fin (0) to its rear edge (1).
//           finSkin of S_SEA needs it for the thin, uneven rear edge
//    0.65 to 1   the gill opening: skin that goes in under the rear edge of the gill cover (1) and comes out again to
//           the front rim of the trunk armour (0.65). From 0.70 to 0.95 the number says how far a vertex goes with the
//           head, so the opening is pulled wide when the head lifts
//   -0.25   inside of the mouth and of the filter basket, upper half (moves with the head)
//   -0.40   inside of the mouth and of the filter basket, lower half (moves with the jaw); the cheeks between
//   -0.70   the bones of the lower jaw (move with the jaw)
//   -0.85   the ring of bone round the eye
//   -1      the eye ball

// ---------------------------------------------------------------- the body: stations from snout to tail stalk
// [s, back (y of the top), belly (y of the bottom), half width, roundness, height of the widest place]
// Head: BR2017 gives the head shield about twice as wide as long (length / width 0.50 to 0.54; one 1116 mm wide), low and
// only slightly arched. At a length of about 4.1 m (E2023) that is 0.27 wide and 0.14 long: a broad, flat head with a
// blunt, wide snout. Behind the armour the body of Amazichthys (J2022): deepest about 0.29 of the length there, 0.25
// here (estimate: Titanichthys is broad, not deep), no narrow tail stalk. Widths and the outline between the numbers:
// estimates. The mouth is drawn shut here; the shaders open it
const TITAN_ST = [
  [0.000, -0.004, -0.024, 0.030, 2.4, 0.55],
  [0.010, 0.011, -0.038, 0.075, 2.6, 0.57],
  [0.025, 0.018, -0.050, 0.100, 2.8, 0.58],
  [0.050, 0.028, -0.062, 0.118, 3.0, 0.58],
  [0.080, 0.038, -0.074, 0.126, 3.0, 0.57],
  [0.115, 0.049, -0.088, 0.130, 2.9, 0.56],
  [0.150, 0.0625, -0.101, 0.132, 2.8, 0.54],
  [0.175, 0.0725, -0.111, 0.133, 2.6, 0.52],
  [0.210, 0.0870, -0.122, 0.132, 2.4, 0.50],
  [0.250, 0.1025, -0.130, 0.131, 2.3, 0.48],
  [0.290, 0.114, -0.132, 0.127, 2.2, 0.47],
  [0.330, 0.118, -0.128, 0.121, 2.2, 0.47],
  [0.380, 0.114, -0.120, 0.112, 2.1, 0.48],
  [0.440, 0.104, -0.106, 0.100, 2.0, 0.49],
  [0.500, 0.092, -0.090, 0.088, 2.0, 0.50],
  [0.560, 0.080, -0.072, 0.075, 2.0, 0.50],
  [0.620, 0.068, -0.054, 0.062, 2.0, 0.50],
  [0.680, 0.058, -0.038, 0.050, 2.0, 0.50],
  [0.740, 0.050, -0.024, 0.038, 2.0, 0.50],
  [0.790, 0.046, -0.014, 0.028, 2.0, 0.50],
  [0.830, 0.044, 0.002, 0.020, 2.0, 0.50],
  [0.860, 0.041, 0.024, 0.011, 2.0, 0.50],
  [0.875, 0.038, 0.034, 0.004, 2.0, 0.50],
];
// the five numbers of a station at any s, rounded off between the stations
const titanSt = (s) => {
  const ST = TITAN_ST; let i = 0; while (i < ST.length - 2 && ST[i + 1][0] <= s) i++;
  const a = ST[max(i - 1, 0)], b = ST[i], c = ST[i + 1], d = ST[min(i + 2, ST.length - 1)], h = c[0] - b[0], u = clamp((s - b[0]) / h, 0, 1), o = [];
  for (let q = 1; q < 6; q++) {
    const m1 = (c[q] - a[q]) / (c[0] - a[0]) * h, m2 = (d[q] - b[q]) / (d[0] - b[0]) * h;
    o.push((2 * u * u * u - 3 * u * u + 1) * b[q] + (u * u * u - 2 * u * u + u) * m1 + (3 * u * u - 2 * u * u * u) * c[q] + (u * u * u - u * u) * m2);
  }
  return o;
};

// far: the simpler mesh for an animal far away (world.js draws it beyond 15 m)
function meshTitanichthys(far = 0) {
  const m = new Mesh(), at = titanSt;
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const gs = (x, w) => exp(-(x / w) * (x / w));                              // a bump of width w
  const sp = (x, k) => 0.5 * (x + sqrt(x * x + k * k));                      // max(x, 0), rounded
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const pos = (i) => [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]];
  // a band of faces between two rows of vertices
  const band = (A, B, flip) => { for (let k = 0; k < A.length - 1; k++) flip ? m.quad(A[k], B[k], B[k + 1], A[k + 1]) : m.quad(A[k], A[k + 1], B[k + 1], B[k]); };
  // bands between rows of vertices, the way round that makes their faces look the way of `want` (at column k0 of row q0)
  const bands = (rows, want, k0 = 0, q0 = 0) => {
    const a = pos(rows[q0][k0]), nA = crs(sub(pos(rows[q0][k0 + 1]), a), sub(pos(rows[q0 + 1][k0]), a)), flip = dot(nA, want) < 0;
    for (let q = 0; q < rows.length - 1; q++) band(rows[q], rows[q + 1], flip);
  };
  const A_HEAD = 13 / 127, A_JAW = 32 / 127, A_WT = 83 / 127, A_WH = 1;

  // ---------------------------------------------------------------- the lines of the head (the shader has the same)
  // The corner of the mouth far back, under the rear of the head (BR2017: the lower jaw bone about 610 mm in an animal
  // whose head shield is 1116 mm wide, that is 0.15 of the length along the bowed rim of the jaw). The joint of the jaw
  // a little behind it. The eye small, at the front corner of the head right under the edge of the roof (the mounted
  // skull at the Wyoming Dinosaur Center, tools/out/ref/titanichthys/: an estimate from a photograph)
  const S_C = 0.125, S_CL = 0.150, CAP = 0.014, EYE_S = 0.046, EYE_Y = 0.002;
  const mouthY = (s) => -0.012 - 0.040 * pow(clamp(s / S_C, 0, 1), 1.1);     // the line of the closed mouth, from the side
  // Where head and trunk armour meet, at height y: the rear edge of the gill cover. Furthest back half way up the
  // side; it runs forward below, under the throat, and a little forward above, where it is the rear edge of the roof:
  // there the head shield is 0.141 long, 0.52 of its width (BR2017: 0.50 to 0.54)
  const cleftS = (y) => S_CL - 0.30 * sp(-0.025 - y, 0.012) - 0.14 * sp(y, 0.012);
  // above the joint of the two shields there is no opening at all (tight = 1); it is widest low on the side (low = 1)
  const tight = (y) => sm(-0.012, 0.022, y), low = (y) => sm(0.020, -0.040, y) * (1 - 0.5 * sm(-0.080, -0.100, y));
  // the edge of the roof of the head: a line along the side, over the eye and the cheek
  const ridgeY = (s) => 0.004 + 0.22 * s - 0.45 * s * s;
  // The lower jaw: narrower than the skull over it, so that its rim lies inside the upper lip (most in front) and,
  // behind the snout, a little above the upper lip's edge: shut, the mouth is one line, the upper lip over the lower
  // jaw (jdrop). Its tip bent down and set back a little under the snout (BR2017 and C2020: the front of the jaw bone curves down and
  // inward; a basking shark has the snout over the jaw in the same way)
  const jawX = (s) => 1 - 0.030 * (1 - sm(S_C - 0.030, S_C, s)) - 0.17 * (1 - sm(0.004, 0.070, s));
  const jdrop = (s) => 0.004 * sm(0.020, 0.060, s) - 0.005 * (1 - sm(0, 0.030, s)), jawF = (s) => -0.006 * (1 - sm(0, 0.060, s));
  // where the plates of the armour are, at s and height y, on the head (hd) or the trunk: the head shield above the
  // lip; the trunk armour to its rear rim (the median dorsal plate ends at 0.30: BR2017, 518 to 544 mm) and the plates
  // of the belly. The shader has the same map
  const armour = (s, y, hd) => {
    if (hd) return sm(0.006, 0.014, s) * sm(0.006, 0.014, y - mouthY(s));
    const [T, B] = at(s), v = clamp((y - B) / (T - B), 0, 1);
    return max(sm(0, 0.005, max(0.25 + 0.45 * y, 0.17) - s), sm(0.13, 0.15, s) * (1 - sm(0.34, 0.37, s)) * (1 - sm(0.07, 0.11, v)));
  };
  // The forms of the head and the armour: how far the skin stands out (+) or is sunk (-) at s and height y. ax: how far
  // from the middle. The plates are thin (BR2017: 1 to 10 mm), so they stand out of the skin by little. The roof of the
  // head stands out over the cheek along its edge; the cheek plate under and behind the eye swells a little; the orbit
  // is a hollow with a rim; the lips are soft and round; the rear edge of the gill cover is a lip over the opening. On
  // the trunk: the keel of the plate of the back, the rise of the back into the dorsal fin, the shoulder the pectoral
  // fin grows out of (so no fin stands on the body like a part stuck on)
  const feat = (s, y, ax, hd, side) => {
    const arm = armour(s, y, hd);
    let d = 0.0015 * arm;
    if (!hd) {
      const T = at(s)[0];
      if (y > 0.04) d += 0.0030 * gs(ax, 0.010) * sm(0.16, 0.20, s) * (1 - sm(0.27, 0.31, s));
      if (y > 0.5 * T) d += 0.0045 * gs(ax, 0.016) * sm(0.28, 0.33, s) * (1 - sm(0.50, 0.55, s));
      d += 0.0060 * exp(-pow((s - 0.245) / 0.050, 2) - pow((y + 0.082) / 0.024, 2));
      return d;
    }
    const my = mouthY(s), g = cleftS(y), lipS = sm(0.004, 0.016, s) * sm(S_C + 0.012, S_C - 0.004, s);
    if (side > 0 || (!side && y > my - 0.004)) {
      const yR = ridgeY(s), de = hypot(s - EYE_S, y - EYE_Y);
      d += 0.0035 * sm(yR - 0.008, yR, y) * sm(0.020, 0.045, s) * sm(g - 0.004, g - 0.040, s);
      d += 0.0020 * gs(y - yR, 0.0055) * sm(0.020, 0.040, s) * sm(g - 0.004, g - 0.040, s);
      const cp = sm(0.058, 0.070, s) * sm(g - 0.010, g - 0.024, s) * sm(my + 0.008, my + 0.018, y) * sm(yR - 0.006, yR - 0.016, y);
      d += 0.0018 * cp + 0.0016 * exp(-pow((s - 0.100) / 0.035, 2) - pow((y - my - 0.035) / 0.022, 2));
      d += -0.0030 * gs(de, 0.0075) + 0.0024 * gs(de - 0.0098, 0.0032);
      d += 0.0030 * gs(y - my - 0.0050, 0.0050) * lipS;
      d += 0.0010 * sm(g - 0.030, g - 0.003, s) * arm * (1 - tight(y));
    } else d += 0.0026 * gs(my - y - 0.0050, 0.0050) * lipS;
    return d;
  };
  // a point on the skin: s along the body, a around it (0 the right flank, PI / 2 the back). hd: of the head or of the
  // trunk (without it: by the side of the cleft it is on). side: 1 of the skull, -1 of the lower jaw
  const cap = (s) => s < CAP ? pow(max(1 - pow(1 - s / CAP, 2.2), 0), 1 / 2.2) : 1;
  const skin = (s, a, hd, side = 0) => {
    const [T, B, W, n, q] = at(s), ym = B + (T - B) * q, c = cos(a), sn = sin(a);
    let x = W * (c < 0 ? -1 : 1) * pow(abs(c), 2 / n), y = sn >= 0 ? ym + (T - ym) * pow(sn, 2 / n) : ym - (ym - B) * pow(-sn, 2 / n);
    const d = feat(s, y, abs(x), hd === undefined ? s < cleftS(y) : hd, side), r = hypot(x, y - ym) || 1; x += x / r * d; y += (y - ym) / r * d;
    // the lateral keels (J2022): a thickening of the flank from just behind the pelvic fins to the base of the tail fin,
    // 0.24 long and up to 0.054 high in Amazichthys. Part of the one skin, a soft ridge along the middle of each side
    x += (x < 0 ? -1 : 1) * 0.012 * sm(0.54, 0.62, s) * (1 - sm(0.82, 0.875, s)) * exp(-pow((y - (T + B) / 2) / 0.013, 2));
    // the tip of the snout: blunt, rounded off to the front end of the line of the mouth
    const f = cap(s), y0 = mouthY(0);
    return [x * f, y0 + (y - y0) * f, 0.5 - s];
  };
  // the angle at which the right flank is at height y
  const angY = (s, y) => { let lo = -PI / 2, hi = PI / 2; for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; skin(s, mid)[1] < y ? lo = mid : hi = mid; } return (lo + hi) / 2; };
  // the right flank at s and height y, moved in by `inset`
  const flank = (s, y, inset = 0) => { const p = skin(s, angY(s, y)); return [p[0] - inset, p[1], p[2]]; };
  // which way is out, level, at the skin (right flank)
  const outAt = (s, a0, side = 0) => {
    const a = a0 + 0.05 * side, e = 1e-3, n = crs(sub(skin(s, a + e, true, side), skin(s, a - e, true, side)), sub(skin(s + e, a, true, side), skin(max(s - e, 1e-4), a, true, side)));
    const o = nrm([n[0], 0, n[2]]); return o[0] < 0 ? [-o[0], 0, -o[2]] : o;
  };

  // ---------------------------------------------------------------- the rings of the skin
  // A ring is not a flat cut through the body: its place g along the body is shifted by the height, so that one ring
  // lies exactly on the rear edge of the gill cover (which runs down and FORWARD), and the rings before and behind it
  // follow. There the skin ends: the head has a rear rim and the trunk armour a front rim. Above their joint the two
  // rims lie on each other, below it the opening is between them.
  // Each ring is an upper arc (MU steps, from the right corner of the mouth over the back to the left) and a lower arc
  // (ML steps, back under the belly). They part at the line of the mouth. As far as the mouth goes, the two arcs have
  // ends of their own, so that the mouth can open; behind it they share them
  const MU = far ? 20 : 44, ML = far ? 14 : 30, MP = far ? 6 : 14, WV = far ? 2 : 5, RS = [], rings = [];
  const warpW = (g) => g < S_CL ? sm(0.02, S_CL, g) : 1 - sm(S_CL, 0.32, g);
  const GAP = 0.0008, WIDE = 0.0006;                                           // the opening: GAP wide at the least, GAP + WIDE low on the side
  const sOf = (g, y) => g + (cleftS(y) - S_CL) * warpW(g) + (g > S_CL ? (WIDE * low(y) - GAP * tight(y)) * (1 - sm(S_CL, S_CL + 0.04, g)) : 0);
  // the point of ring g at angle a, and its s
  const ringPt = (g, a, side = 0) => { const hd = g <= S_CL; let s = g, p = null; for (let k = 0; k < 8; k++) { p = skin(max(s, 1e-5), a, hd, side); s = sOf(g, p[1]); } p = skin(max(s, 1e-5), a, hd, side); p.push(max(s, 1e-5)); return p; };
  // the angle at which ring g meets the line of the mouth
  const splitA = (g, side = 0) => { let lo = -PI / 2, hi = PI / 2; for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2, p = ringPt(g, mid, side); p[1] < mouthY(p[3]) ? lo = mid : hi = mid; } return (lo + hi) / 2; };
  if (far) RS.push(0.0003, 0.003, 0.008, 0.016, 0.026, 0.038, 0.050, 0.064, 0.078, 0.092, 0.106, 0.118, 0.130, 0.141, S_CL, S_CL + GAP, 0.17, 0.19, 0.22, 0.25, 0.28, 0.31, 0.34, 0.37, 0.40, 0.44, 0.48, 0.52, 0.56, 0.60, 0.64, 0.68, 0.72, 0.76, 0.80, 0.83, 0.86, 0.868);
  else {
    for (const g of [0.00005, 0.0002, 0.0005, 0.0010, 0.0018, 0.0030, 0.0045, 0.0062, 0.0080]) RS.push(g);
    for (let k = 3; k <= 33; k++) RS.push(k * 0.004);
    RS.push(0.136, 0.140, 0.144, 0.147, S_CL - 0.0006, S_CL, S_CL + GAP, S_CL + GAP + 0.0006);
    for (let k = 1; k <= 11; k++) RS.push(0.152 + k * 0.004);
    for (let k = 1; k <= 41; k++) RS.push(0.196 + k * 0.005);
    for (let k = 1; k <= 46; k++) RS.push(0.40 + k * 0.01);
    RS.push(0.868);
  }
  // more points near the ends of an arc (the lips), fewer over the back and under the belly
  const dense = (t, e) => t - e * sin(TAU * t) / TAU;
  const aT = splitA(S_CL);
  let HR = null, TR = null;
  for (const g of RS) {
    const hd = g <= S_CL + 1e-9, a0 = hd ? splitA(g, 1) : aT, p0 = ringPt(g, a0, hd ? 1 : 0), split = hd && p0[3] < S_C - 1e-6, aL = split ? splitA(g, -1) : a0, U = [], L = [], R = { g, s: p0[3], split, a0, U, L };
    const eU = 0.5 * (1 - sm(0.20, 0.36, g)), eL = 0.4 * (1 - sm(0.20, 0.36, g));
    for (let k = 0; k <= MU; k++) { const q = ringPt(g, a0 + (PI - 2 * a0) * dense(k / MU, eU), hd ? 1 : 0); U.push(m.v(q[0], q[1], q[2], hd ? A_HEAD : 0)); }
    for (let k = 0; k <= ML; k++) {
      if (!split && (k === 0 || k === ML)) { L.push(k ? U[0] : U[MU]); continue; }
      const q = ringPt(g, PI - aL + (PI + 2 * aL) * dense(k / ML, eL), hd ? -1 : 0), s = q[3];
      L.push(hd ? m.v(q[0] * jawX(s), q[1] + jdrop(s), q[2] + jawF(s), A_JAW) : m.v(q[0], q[1], q[2], 0));
    }
    rings.push(R);
    if (abs(g - S_CL) < 1e-9) HR = R; if (HR && !TR && g > S_CL + 1e-9) TR = R;
  }
  // ---------------------------------------------------------------- the inside of the mouth
  // Its roof a vault and its floor a deep trough: the lower jaw is a bowl, not a lid. Each a half oval that begins a
  // lip's thickness inside the edge of the skin. Low ridges across the roof
  const SR = rings.filter((R) => R.split), capF = (s) => 0.5 + 0.5 * cap(s);
  const lipT = (s) => 0.0045 * capF(s) * (0.04 + 0.96 * sm(S_C - 0.0005, S_C - 0.014, s));
  SR.forEach((R, j) => {
    const { U, L, a0, s } = R, [xr, yu, zu] = pos(U[0]), [xl, yl, zl] = pos(L[ML]), T = pos(U[MU / 2])[1], B = pos(L[ML / 2])[1]; R.pal = []; R.flo = [];
    // (which way is out, at the edge of the lower jaw: square to that edge as it runs from ring to ring)
    const eA = pos(SR[max(j - 1, 0)].L[ML]), eB = pos(SR[min(j + 1, SR.length - 1)].L[ML]), on = nrm([eA[2] - eB[2], 0, eB[0] - eA[0]]);
    const ou = outAt(s, a0, 1), ol = on[0] < 0 ? [-on[0], 0, -on[2]] : on, t = lipT(s);
    const xu = max(xr - ou[0] * t, 0.15 * xr), zui = zu - ou[2] * t, xo = max(xl - ol[0] * t, 0.15 * xl), zli = zl - ol[2] * t;
    const rib = 1 - 0.04 * (0.5 + 0.5 * cos(TAU * s / 0.020)) * sm(0.020, 0.035, s);
    for (let k = 0; k <= MP; k++) { const th = PI * k / MP; R.pal.push(m.v(xu * cos(th), yu + 0.62 * (T - yu) * pow(sin(th), 0.8) * rib, zui, -0.25)); }
    for (let k = 0; k <= MP; k++) { const th = PI * k / MP; R.flo.push(m.v(-xo * cos(th), yl - 0.55 * (yl - B) * pow(sin(th), 0.9), zli, -0.40)); }
    R.ol = ol;
  });
  // The lips: soft skin, round. From the edge of the skin E the surface goes round to the edge I of the roof or the
  // floor of the mouth. Vertices of their own (the first on E, the last on I), so that no pixel gets an aux between
  // skin and the inside of the mouth
  const lipTop = {}, lipTip = {};
  for (const sx of [1, -1]) for (const up of [true, false]) {
    const dn = up ? -1 : 1, NL = far ? 2 : 4, rows = []; for (let q = 0; q <= NL; q++) rows.push([]);
    for (const R of SR) {
      const E = pos(up ? (sx > 0 ? R.U[0] : R.U[MU]) : (sx > 0 ? R.L[ML] : R.L[0])), I = pos(up ? (sx > 0 ? R.pal[0] : R.pal[MP]) : (sx > 0 ? R.flo[MP] : R.flo[0])), h = 0.45 * lipT(R.s);
      for (let q = 0; q <= NL; q++) { const ph = PI * q / NL, w = 0.5 - 0.5 * cos(ph); rows[q].push(m.v(mix(E[0], I[0], w), mix(E[1], I[1], w) + dn * h * sin(ph), mix(E[2], I[2], w), up ? A_HEAD : A_JAW)); }
    }
    bands(rows, [0, dn, 0], min(6, SR.length - 2), NL >> 1);
    if (!up && sx > 0) lipTop.rows = rows;
    (lipTip[up] = lipTip[up] || []).push(rows.map((r) => r[0]));
  }
  // (and round the tip of the snout, from the right lip to the left one, so there is no hole in front)
  for (const up of [true, false]) bands(lipTip[up], [0, 0, 1], 1, 0);
  // The cheeks: on each side a curtain of skin from the edge of the roof to the edge of the floor, from 0.045 to the
  // corner of the mouth, hanging in towards the middle. Shut, it is folded away inside the lips; open, it is stretched
  // between them, because each of its rows goes a part of the way with the jaw (its aux says how far). So nobody looks
  // through between jaw and head (T3). Its first and last row ARE the edges of roof and floor, and its free edge in
  // front is drawn back in the middle, so the corner of the open mouth is round
  const webEnd = {};
  for (const right of [true, false]) {
    const rows = []; for (let v = 0; v <= WV; v++) rows.push([]);
    for (const R of SR) {
      if (R.s < 0.022) continue;
      const iu = right ? R.pal[0] : R.pal[MP], il = right ? R.flo[MP] : R.flo[0], pu = pos(iu), pl = pos(il), sg = right ? -1 : 1;
      const f = 0.55 + 0.45 * sm(0.022, 0.090, R.s), bk = 0.018 * (1 - sm(0.022, 0.090, R.s));
      rows[0].push(iu); rows[WV].push(il);
      for (let v = 1; v < WV; v++) { const u = v / WV, bl = sin(PI * u); rows[v].push(m.v(mix(pu[0], pl[0], u) + sg * 0.011 * bl * f, mix(pu[1], pl[1], u), mix(pu[2], pl[2], u) - bk * bl, -0.25 - 0.15 * u)); }
    }
    for (let v = 0; v < WV; v++) band(rows[v], rows[v + 1], right);
    webEnd[right] = rows.map((r) => r[r.length - 1]);
  }
  let js = 0;
  for (let j = 0; j < rings.length - 1; j++) {
    const A = rings[j], B = rings[j + 1];
    if (A === HR) continue;                                                  // the cleft: no skin from the head to the trunk
    band(A.U, B.U, true); band(A.L, B.L, true);
    if (B.split) { band(A.pal, B.pal, false); band(A.flo, B.flo, false); js = j + 1; }
  }
  {
    // the tip of the snout: both halves of the mouth close to a point of their own
    const A = rings[0], pa = pos(A.pal[0]), pb = pos(A.flo[0]), pu = m.v(0, mouthY(0), 0.5, A_HEAD), pl = m.v(0, mouthY(0) + jdrop(0), 0.5 + jawF(0), A_JAW), pp = m.v(0, pa[1], pa[2], -0.25), pf = m.v(0, pb[1], pb[2], -0.40);
    for (let k = 0; k < MU; k++) m.tri(pu, A.U[k], A.U[k + 1]);
    for (let k = 0; k < ML; k++) m.tri(pl, A.L[k], A.L[k + 1]);
    for (let k = 0; k < MP; k++) { m.tri(pp, A.pal[k + 1], A.pal[k]); m.tri(pf, A.flo[k + 1], A.flo[k]); }
    // The filter basket: roof, cheeks and floor go on behind the corner of the mouth as one wide throat, back to the
    // gills (s = 0.20), with five gill arches as hoops in its wall. On them the shader draws rakers, a comb that holds
    // back the plankton. Behind the last arch it narrows to the gullet and ends in a point in the dark, so that one
    // looks into a throat and not at a wall. Nothing of the gills of Titanichthys is preserved (C2020): five arches
    // with rakers, as in a basking shark, are an estimate. Its roof moves with the head, its floor with the jaw
    const C = rings[js], D = rings[js + 1];
    {
      const wr = webEnd[true], wl = webEnd[false], T0 = C.pal.slice(), ang = [], dl = 0.30, N = far ? 6 : 26, S1 = 0.200, S2 = 0.262;
      for (let j = 0; j <= MP; j++) ang.push(dl + (PI - 2 * dl) * j / MP);
      for (let v = 1; v < WV; v++) { T0.push(wl[v]); ang.push(PI - dl + 2 * dl * v / WV); }
      for (let j = 0; j <= MP; j++) { T0.push(C.flo[j]); ang.push(PI + dl + (PI - 2 * dl) * j / MP); }
      for (let v = WV - 1; v > 0; v--) { T0.push(wr[v]); ang.push(TAU - dl + 2 * dl * (WV - v) / WV); }
      const P0 = T0.map(pos), xr = P0[0][0], ymc = (P0[0][1] + P0[MP + WV][1]) / 2, hu = pos(C.pal[MP / 2])[1] - ymc, hl = ymc - pos(C.flo[MP / 2])[1], sC = 0.5 - P0[0][2];
      const arch = (s) => 1 - 0.14 * [0.138, 0.150, 0.162, 0.174, 0.186].reduce((a, g) => a + exp(-pow((s - g) / 0.0032, 2)), 0);
      const T = [T0];
      for (let k = 1; k <= N; k++) {
        const u = k / N, s = sC + (S2 - sC) * u, ub = clamp((s - sC) / (S1 - sC), 0, 1), ug = sm(S1, S2, s), yc = ymc + 0.010 * ub + 0.012 * ug, a = far ? 1 : arch(s);
        const w = mix(mix(xr, 0.062, pow(ub, 0.8)), 0.012, ug), up = mix(mix(hu, 0.036, ub), 0.012, ug), lo = mix(mix(hl, 0.032, ub), 0.012, ug), rd = sm(0, 0.30, ub), ring = [];
        for (let j = 0; j < T0.length; j++) {
          const sn = sin(ang[j]), cx = w * cos(ang[j]), cy = yc + (sn >= 0 ? up : lo) * sn;
          ring.push(m.v(mix(P0[j][0], cx, rd) * a, yc + (mix(P0[j][1], cy, rd) - yc) * a, 0.5 - s, m.aux[T0[j]]));
        }
        T.push(ring);
      }
      const n2 = T0.length;
      for (let k = 0; k < N; k++) for (let e = 0; e < n2; e++) { const e2 = (e + 1) % n2; m.quad(T[k][e], T[k][e2], T[k + 1][e2], T[k + 1][e]); }
      const E = T[N], ce = m.v(0, ymc + 0.022, 0.5 - S2 - 0.020, -0.25);
      for (let e = 0; e < n2; e++) { const e2 = (e + 1) % n2; m.tri(E[e], E[e2], ce); }
    }
    // the corners of the mouth: skin between the two lips and the first whole ring
    m.tri(C.U[0], C.L[ML], D.U[0]); m.tri(C.L[0], C.U[MU], D.U[MU]);
    // the end of the tail stalk (inside the tail fin)
    const E = rings[rings.length - 1], [T, B] = at(E.s), pe = m.v(0, (T + B) / 2, 0.5 - E.s - 0.004, 0);
    for (let k = 0; k < MU; k++) m.tri(pe, E.U[k + 1], E.U[k]);
    for (let k = 0; k < ML; k++) m.tri(pe, E.L[k + 1], E.L[k]);
  }

  // ---------------------------------------------------------------- the bones of the lower jaw
  // No blades and no teeth (C2020, BR2017). On each side one bone, the inferognathal, along the rim of the lower jaw
  // from near its tip to the corner of the mouth. Its section after Fig. 1 of C2020 (tools/out/ref/titanichthys/): at
  // the rear a blade that is tall and narrow from side to side, in front a thicker, nearly round rod, bent down and
  // inward with the jaw. It lies in the lip of the lower jaw, leaning in with the wall of the jaw so that it stays
  // under the skin: only its upper edge shows, and only in the front third
  // (how much of it showed in life is not known: an estimate). The plates of the upper jaw are left out: one is known,
  // 16 % as long as this bone and half a millimetre thick (BR2017)
  let boneLen = 0;
  {
    const rows = lipTop.rows, NL = rows.length - 1, S0 = 0.008, S1 = 0.1245;
    for (const sx of [1, -1]) {
      const V = [], use = SR.map((R, j) => j).filter((j) => SR[j].s >= S0 && SR[j].s <= S1); let last = null;
      for (const j of use) {
        const s = SR[j].s, E = pos(rows[0][j]), I = pos(rows[NL][j]), top = pos(rows[NL >> 1][j])[1], o = SR[j].ol;
        const f = 0.25 + 0.75 * sm(S0, S0 + 0.006, s) * (1 - sm(S1 - 0.010, S1, s)), u = sm(0.030, 0.100, s);
        const hv = mix(0.0034, 0.0060, u) * f, hw = mix(0.0030, 0.0013, u) * f, lean = 1.1 * hv * u, ex = -0.0024 + 0.0036 * (1 - sm(0.028, 0.062, s));
        const c = [mix(E[0], I[0], 0.55), top + ex - hv, mix(E[2], I[2], 0.55)], ring = [];
        for (let e = 0; e < 8; e++) { const w = e / 8 * TAU; const d = cos(w) * hw + (sin(w) - 1) * lean; ring.push(m.v(sx * (c[0] + o[0] * d), c[1] + sin(w) * hv, c[2] + o[2] * d, -0.70)); }
        V.push(ring);
        if (sx > 0) { if (last) boneLen += hypot(c[0] - last[0], c[1] - last[1], c[2] - last[2]); last = c; }
      }
      const a0 = pos(V[1][0]), fn = crs(sub(pos(V[2][0]), a0), sub(pos(V[1][1]), a0)), fl = fn[0] * sx > 0;
      for (let k = 0; k < V.length - 1; k++) for (let e = 0; e < 8; e++) { const e2 = (e + 1) % 8; fl ? m.quad(V[k][e], V[k][e2], V[k + 1][e2], V[k + 1][e]) : m.quad(V[k][e], V[k + 1][e], V[k + 1][e2], V[k][e2]); }
      for (const [k, front] of [[0, true], [V.length - 1, false]]) {
        const P = V[k].map(pos), tip = m.v(P.reduce((a, p) => a + p[0] / 8, 0), P.reduce((a, p) => a + p[1] / 8, 0), P.reduce((a, p) => a + p[2] / 8, 0), -0.70);
        for (let e = 0; e < 8; e++) { const e2 = (e + 1) % 8; front === fl ? m.tri(V[k][e2], V[k][e], tip) : m.tri(V[k][e], V[k][e2], tip); }
      }
    }
  }
  // ---------------------------------------------------------------- the gill opening
  // Under the rear edge of the gill cover. No slit: from that edge the skin goes in under it (deepest right under the
  // edge, so the edge is a lip with shade under it) and comes out again, in a slope, to the trunk armour behind. The
  // gill arches are low ribs in that slope. Deepest and widest low on the side, nothing over the back. The skin of the
  // slope is a sleeve between head and trunk: its aux says how far each row goes with the head, so the opening is
  // pulled wide when the head lifts and the covers flare in a feeding run (T3: the water has to leave)
  {
    const loop = (R) => R.U.concat(R.L.slice(1, ML)), H = loop(HR), Tn = loop(TR), NS = far ? 3 : 8, rows = [];
    for (let k = -1; k <= NS + 1; k++) rows.push([]);
    for (let j = 0; j < H.length; j++) {
      const ph = pos(H[j]), pt = pos(Tn[j]), [T, B, , , q] = at(0.5 - ph[2]), ym = B + (T - B) * q;
      const din = nrm([-ph[0], ym - ph[1], 0]), dp = 0.004 * (1 - tight(ph[1])) * (0.55 + 0.45 * low(ph[1]));
      rows[0].push(m.v(ph[0], ph[1], ph[2], A_WH));
      for (let k = 0; k <= NS; k++) {
        const u = k / NS, e = dp * (1 - sm(0.08, 1, u)) * (1 - 0.10 * (0.5 - 0.5 * cos(TAU * (u + 0.05 * sin(7 * u + 30 * ph[1])) * 5)) * sin(PI * u));
        rows[k + 1].push(m.v(ph[0] + (pt[0] - ph[0]) * u + din[0] * e, ph[1] + (pt[1] - ph[1]) * u + din[1] * e, ph[2] + (pt[2] - ph[2]) * u, (89 + 32 * (1 - u)) / 127));
      }
      // (its last row lies a little under the front rim of the trunk armour: no seam to see there)
      const gp = sub(pt, ph), db = nrm([gp[0], gp[1], gp[2] - 0.004]);
      rows[NS + 2].push(m.v(pt[0] + 0.003 * db[0] + 0.0008 * din[0], pt[1] + 0.003 * db[1] + 0.0008 * din[1], pt[2] + 0.003 * db[2], A_WT));
    }
    for (const r of rows) r.push(r[0]);
    for (let k = 0; k < rows.length - 1; k++) band(rows[k], rows[k + 1], true);
  }

  // ---------------------------------------------------------------- the eyes
  // Small: BR2017 gives a ring of bone about 35 mm across with an opening of 13 mm. At 4.1 m that is 0.0085 and 0.0032.
  // The orbit is a shallow hollow with a rim (in the skin, above). In it the ring, standing out of the skin as a low
  // crest that falls in to the eye; in the ring the ball, a dome. Iris and pupil are drawn by the shader
  const EYE = [];
  for (const sx of [1, -1]) {
    const a = angY(EYE_S, EYE_Y), e = 1e-3, [T, B, , , q] = at(EYE_S), ym = B + (T - B) * q;
    // where the skin would be without the hollow, and which way is out there
    const base = (s, an) => { const p = skin(s, an, true, 1), d = 0.0030 * gs(hypot(s - EYE_S, p[1] - EYE_Y), 0.0075), r = hypot(p[0], p[1] - ym); return [p[0] * (1 + d / r), p[1] + (p[1] - ym) * d / r, p[2]]; };
    const c = base(EYE_S, a), t1 = nrm(sub(base(EYE_S + e, a), base(EYE_S - e, a))), n0 = nrm(crs(sub(base(EYE_S, a + e), base(EYE_S, a - e)), t1)), n1 = n0[0] < 0 ? n0.map((v) => -v) : n0, n = nrm([n1[0] + 0.3, n1[1], n1[2]]), t2 = nrm(crs(n, t1));
    const P = (r, b, h, aux) => m.v(sx * (c[0] + (t1[0] * cos(b) + t2[0] * sin(b)) * r + n[0] * h), c[1] + (t1[1] * cos(b) + t2[1] * sin(b)) * r + n[1] * h, c[2] + (t1[2] * cos(b) + t2[2] * sin(b)) * r + n[2] * h, aux);
    // the ring: [radius, height over the skin], from its buried outer edge over the crest in to the ball
    const RG = [[0.00440, -0.0014], [0.00432, -0.0004], [0.00410, 0.0000], [0.00360, 0.0004], [0.00295, 0.0003], [0.00235, -0.0001], [0.00190, -0.0007], [0.00165, -0.0013]], NB = far ? 10 : 32, rows = [];
    for (const [r, h] of RG) { const row = []; for (let j = 0; j <= NB; j++) { const b = j / NB * TAU; row.push(P(r * (1 + 0.04 * sin(3 * b + 1) + 0.02 * sin(5 * b)), b, h > 0 ? h * (1 + 0.45 * sin(2 * b + 2) + 0.3 * sin(5 * b + 1)) : h, -0.85)); } rows.push(row); }
    for (let k = 0; k < rows.length - 1; k++) band(rows[k], rows[k + 1], sx > 0);
    // the ball: part of a sphere of radius 0.0026, its rim 0.0013 under the skin
    const RB = 0.0026, RE = 0.00175, h0 = -0.0013 - sqrt(RB * RB - RE * RE), brow = [];
    for (let k = 1; k <= 5; k++) { const r = RE * k / 5, row = []; for (let j = 0; j <= NB; j++) row.push(P(r, j / NB * TAU, h0 + sqrt(RB * RB - r * r), -1)); brow.push(row); }
    const top = P(0, 0, h0 + RB, -1);
    for (let j = 0; j < NB; j++) sx > 0 ? m.tri(top, brow[0][j + 1], brow[0][j]) : m.tri(top, brow[0][j], brow[0][j + 1]);
    for (let k = 0; k < 4; k++) band(brow[k + 1], brow[k], sx > 0);
    if (sx > 0) EYE.push(c, n, [c[0] + n[0] * h0, c[1] + n[1] * h0, c[2] + n[2] * h0]);
  }

  // ---------------------------------------------------------------- fins
  // A fin is living tissue, as on a shark (T1b): two skins from its front edge LE to its rear edge TE, as points from
  // root to tip, with a section like that of a wing between them: thick and fleshy at the root, where it swells out
  // into the body, thin at the rear edge, which is a little uneven. th(t) is half its thickness. The root lies inside
  // the body. The aux of a vertex says how far it is from the front edge (0) to the rear edge (1)
  const wing = (LE, TE, th, N0 = 12, id = 1) => {
    const N = far ? max(5, N0 >> 1) : N0, le = curve(LE, N), te = curve(TE, N), C = far ? [0, 0.08, 0.3, 0.62, 1] : [0, 0.025, 0.09, 0.20, 0.34, 0.50, 0.66, 0.82, 0.93, 1], NC = C.length - 1, rs = []; let n = null;
    for (let k = 0; k <= N; k++) {
      // (the rear edge is not a ruled line: a little in and out from place to place)
      const a = le[k], w = k > 0 && k < N ? 1 - 0.035 * ihash(k, id, 61) : 1, c = sub(te[k], a).map((v) => v * w), sp = sub(le[min(k + 1, N)], le[max(k - 1, 0)]); let nn = nrm(crs(c, sp));
      if (hypot(c[0], c[1], c[2]) < 1e-4 || (n && dot(nn, n) < 0.5)) nn = n; n = nn;
      const h = th(k / N), ring = [], P = (q, sg) => { const f = sg * h * 2.598 * sqrt(C[q]) * (1 - C[q]); return m.v(a[0] + c[0] * C[q] + n[0] * f, a[1] + c[1] * C[q] + n[1] * f, a[2] + c[2] * C[q] + n[2] * f, (52 + 16 * C[q]) / 127); };
      for (let q = 0; q <= NC; q++) ring.push(P(q, 1));
      for (let q = NC - 1; q > 0; q--) ring.push(P(q, -1));
      rs.push(ring);
    }
    // which way round: the face next to the upper side must look the way of n
    const q0 = pos(rs[0][2]), fn = crs(sub(pos(rs[0][3]), q0), sub(pos(rs[1][2]), q0)), n1 = nrm(crs(sub(te[0], le[0]), sub(le[1], le[0]))), flip = dot(fn, n1) < 0, M = 2 * NC;
    for (let k = 0; k < N; k++) for (let e = 0; e < M; e++) { const e2 = (e + 1) % M; flip ? m.quad(rs[k][e], rs[k + 1][e], rs[k + 1][e2], rs[k][e2]) : m.quad(rs[k][e], rs[k][e2], rs[k + 1][e2], rs[k + 1][e]); }
  };
  const V = (s, x, y) => [x, y, 0.5 - s], mir = (P) => P.map((p) => [-p[0], p[1], p[2]]);
  const top = (s) => at(s)[0], bot = (s) => at(s)[1];
  // pectoral fins, after Amazichthys (J2022): longer than high (0.14 by 0.08 of the length), with a broadly rounded tip.
  // E2024 puts the start of the pectoral fin of Amazichthys at 0.231 of the length. Low on the flank, pointing back,
  // out and 30 degrees down (estimate). PX0: where its root is, from the middle (the shader has the number)
  const PX0 = flank(0.215, -0.080)[0] - 0.024;
  {
    const D = (d) => [PX0 + d * 0.80, -0.080 - d * 0.46];
    const P = (s, d) => { const q = D(d); return V(s, q[0], q[1]); };
    const LE = [P(0.200, 0), P(0.225, 0.040), P(0.255, 0.080), P(0.295, 0.110), P(0.335, 0.124), P(0.360, 0.120)];
    const TE = [P(0.292, 0), P(0.302, 0.030), P(0.320, 0.060), P(0.342, 0.088), P(0.358, 0.108), P(0.362, 0.118)];
    const th = (t) => 0.0095 * pow(1 - t, 0.7) + 0.0014 + 0.012 * exp(-t / 0.10);
    wing(LE, TE, th, 16, 4); wing(mir(LE), mir(TE), th, 16, 5);
  }
  // pelvic fins: small, halfway between the end of the belly armour and the start of the lateral keel (J2022)
  {
    const r0 = flank(0.440, bot(0.440) + 0.022, 0.012), r1 = flank(0.495, bot(0.495) + 0.020, 0.012);
    const LE = [r0, V(0.465, r0[0] + 0.012, bot(0.465) - 0.012), V(0.492, r0[0] + 0.020, bot(0.492) - 0.030)], TE = [r1, V(0.502, r0[0] + 0.014, bot(0.502) - 0.008), V(0.497, r0[0] + 0.020, bot(0.497) - 0.028)];
    const th = (t) => 0.0055 * (1 - t) + 0.0011 + 0.005 * exp(-t / 0.12);
    wing(LE, TE, th, 10, 6); wing(mir(LE), mir(TE), th, 10, 7);
  }
  // dorsal fin: one, long and low with a rounded rear edge, beginning near the rear end of the median dorsal plate
  // (J2022: 0.21 long and 0.10 high in Amazichthys). No anal fin (J2022: none apparent)
  // Low: its front edge rises slowly, the highest place near the rear, then the rounded rear edge (0.21 long, 0.075 high)
  wing([V(0.296, 0, top(0.296) - 0.014), V(0.340, 0, top(0.340) + 0.018), V(0.385, 0, top(0.385) + 0.042), V(0.425, 0, top(0.425) + 0.060), V(0.455, 0, top(0.455) + 0.071), V(0.478, 0, top(0.478) + 0.075)],
    [V(0.524, 0, top(0.524) - 0.014), V(0.523, 0, top(0.523) + 0.020), V(0.516, 0, top(0.516) + 0.045), V(0.503, 0, top(0.503) + 0.062), V(0.490, 0, top(0.490) + 0.072), V(0.480, 0, top(0.480) + 0.075)], (t) => 0.0090 * pow(1 - t, 0.6) + 0.0013 + 0.008 * exp(-t / 0.10), 18, 3);
  // tail fin, after Amazichthys (J2022): heterocercal, unusually high for a placoderm (0.38 of the length in the holotype),
  // the upper lobe longer than the lower one (220 against 160 mm), both with rounded tips. The roots of both lobes run
  // inside the tail stalk, along its back and its belly, and meet at the notch (0.872), where the stalk ends in a point
  // inside the fin
  const thT = (t) => 0.0100 * pow(1 - t, 0.6) + 0.0015 + 0.006 * exp(-t / 0.10);
  wing([V(0.770, 0, top(0.770) - 0.004), V(0.812, 0, 0.088), V(0.855, 0, 0.122), V(0.900, 0, 0.155), V(0.945, 0, 0.180), V(0.982, 0, 0.196), V(1.000, 0, 0.196)],
    [V(0.872, 0, 0.036), V(0.888, 0, 0.068), V(0.910, 0, 0.102), V(0.934, 0, 0.136), V(0.958, 0, 0.165), V(0.982, 0, 0.186), V(0.999, 0, 0.192)], thT, 20, 1);
  wing([V(0.770, 0, bot(0.770) + 0.004), V(0.800, 0, -0.022), V(0.830, 0, -0.058), V(0.860, 0, -0.096), V(0.890, 0, -0.128), V(0.915, 0, -0.150), V(0.932, 0, -0.156)],
    [V(0.872, 0, 0.036), V(0.876, 0, 0.004), V(0.884, 0, -0.036), V(0.896, 0, -0.076), V(0.909, 0, -0.112), V(0.922, 0, -0.142), V(0.933, 0, -0.154)], thT, 20, 2);
  m.dbg = { EYE, PX0, boneLen, at, skin, angY, cleftS, mouthY, ringPt, HR, TR };   // for the tools that look at the mesh; the page does not read it
  return m;
}

// ---------------------------------------------------------------- where they swim (qa/devonian.md, T6)
// Each one roams most of the sea on a long closed path of its own, made as the paths of the Dunkleosteus (dunkWay in
// its file): a ring of waypoints, the smooth curve they span, and points at equal steps along that curve. Those
// points are the path as it is swum: the control points of a uniform cubic B-spline, so place, heading and bend never
// jump, and a metre swum is a metre along it. The shader has the points as a table (TITAN_WGSL, spliced into
// S_TITANICHTHYS), zooTitanichthys reads the same numbers (TITAN_P).
// The waypoints: twice round the middle of the sea, once far out and once nearer in (the nearer round lies off the
// middle). No tight turn anywhere: this is a slow, steady giant. Its depth: one long wave a round with a shorter one
// on it, between 4.5 and 21.5 m: a filter feeder keeps to the upper water (an estimate).
// The seeds in TITAN_WAYS were searched for: with them each path is 400 to 700 m long, stays within 110 m of the
// middle, bends no tighter than 4.3 body lengths, climbs no steeper than 1 in 6, comes within 9 to 17 m of the first
// test pose once a round, and keeps 6 m from the flight path and 8 m from the other test poses.
// After a change to the poses, the flight path or the numbers here, look again: node tools/ways.mjs devonian
// seed, K: how many waypoints, turn: 1 or -1, the way round
const titanWay = (seed, K, turn) => {
  const rn = (k) => ihash(seed, k, 131);
  const rA = 68 + 24 * rn(99), rB = 24 + 16 * rn(100), p2 = TAU * rn(101), ob = TAU * rn(102), od = 20 * rn(103), b0 = TAU * rn(104);
  let W = [];
  for (let k = 0; k < K; k++) {
    const b = b0 + turn * 2 * TAU * (k + 0.5 * (rn(k) - 0.5)) / K, e = 0.5 - 0.5 * cos(TAU * k / K);
    const r = min((rA + (rB - rA) * e) * (1 + 0.14 * (1 - e) * cos(2 * b + p2)) + 18 * (rn(k + 30) - 0.5), 104 - od * e);
    W.push([r * cos(b) + od * e * cos(ob), r * sin(b) + od * e * sin(ob)]);
  }
  // its depth, by the way along the corners: one long wave and a shorter one
  const cum = [0]; for (let k = 0; k < K; k++) { const a = W[k], b = W[(k + 1) % K]; cum.push(cum[k] + hypot(b[0] - a[0], b[1] - a[1])); }
  const p1 = TAU * rn(97), p3 = TAU * rn(98);
  W = W.map((p, k) => { const q = TAU * cum[k] / cum[K]; return [p[0], -13 + 6.3 * sin(q + p1) + 2.2 * sin(3 * q + p3), p[1]]; });
  // the smooth closed curve these span (a uniform cubic B-spline), in small steps, each with the length up to it
  const D = [], M = 48; let L = 0;
  for (let k = 0; k <= K * M; k++) {
    const f = k % M / M, g = 1 - f, w = [g * g * g / 6, (3 * f * f * f - 6 * f * f + 4) / 6, (3 * (f + f * f - f * f * f) + 1) / 6, f * f * f / 6], p = [0, 0, 0];
    for (let c = 0; c < 4; c++) for (let e = 0; e < 3; e++) p[e] += w[c] * W[(floor(k / M) + c) % K][e];
    if (k) L += hypot(p[0] - D[k - 1][0], p[1] - D[k - 1][1], p[2] - D[k - 1][2]);
    D.push([p[0], p[1], p[2], L]);
  }
  // points at equal steps along it, about 4.5 m apart and rounded to the centimetre: the path. The first three once
  // more at its end, so that the last piece needs no wrapping
  const n = round(L / 4.5), h = L / n, P = [];
  for (let k = 0, j = 0; k < n + 3; k++) {
    const d = (k % n) * h; if (k === n) j = 0; while (D[j + 1][3] < d) j++;
    const u = (d - D[j][3]) / (D[j + 1][3] - D[j][3]);
    for (let e = 0; e < 3; e++) P.push(round((D[j][e] + (D[j + 1][e] - D[j][e]) * u) * 100) / 100);
  }
  return { P, n, h };
};
// The two: body length in metres (T5: 4.1 m, E2023, and a smaller one of 3.6 m, an estimate), then seed, waypoints
// and way round of its path. Of each: o, where its points begin in TITAN_P; n, how many they are; h, the metres from
// one to the next; pass, how far along the path it is nearest to the first test pose
const TITAN_WAYS = [[4.1, 14100, 12, -1], [3.6, 5045, 13, 1]].map(([size, seed, K, turn]) => ({ size, ...titanWay(seed, K, turn) }));
const TITAN_P = new Float32Array(TITAN_WAYS.flatMap((w) => w.P));
const TITAN_WGSL = TITAN_WAYS.map((w) => Array.from({ length: w.n + 3 }, (_, k) => 'vec3f(' + w.P.slice(k * 3, k * 3 + 3).join(',') + ')').join(',')).join(',');
// What the motion needs between calls (nothing in a frame allocates). 0 to 8: the path at a point, see titanAt. From
// 10 on: the clocks, see titanClocks
const TK = new Float64Array(20);
// The path that begins at o in TITAN_P and has n points, at TK[9] (0 to n, in points): its place into TK[0..2], the
// way it goes there (by TK[9]) into TK[3..5] and how it bends (twice by TK[9]) into TK[6..8]. titanPath of the shader
const titanAt = (o, n) => {
  let k = floor(TK[9]); if (k > n - 1) k = n - 1;
  const f = TK[9] - k, e = 1 - f, j = (o + k) * 3, P = TITAN_P;
  const b0 = e * e * e / 6, b1 = (3 * f * f * f - 6 * f * f + 4) / 6, b2 = (3 * (f + f * f - f * f * f) + 1) / 6, b3 = f * f * f / 6;
  const d0 = -e * e / 2, d1 = (3 * f * f - 4 * f) / 2, d2 = (2 * f + 1 - 3 * f * f) / 2, d3 = f * f / 2;
  for (let q = 0; q < 3; q++) {
    const A = P[j + q], B = P[j + 3 + q], C = P[j + 6 + q], D = P[j + 9 + q];
    TK[q] = b0 * A + b1 * B + b2 * C + b3 * D; TK[3 + q] = d0 * A + d1 * B + d2 * C + d3 * D; TK[6 + q] = e * A + (3 * f - 2) * B + (1 - 3 * f) * C + f * D;
  }
};
{ // where each path begins in the table, and where it passes the first test pose
  let o = 0; const v = ERA.views[0];
  for (const w of TITAN_WAYS) {
    w.o = o; o += w.n + 3; w.pass = 0;
    for (let k = 0, best = 1e9; k < w.n * 8; k++) { TK[9] = k / 8; titanAt(w.o, w.n); const d = hypot(TK[0] - v[0], TK[1] - v[1] + 45, TK[2] - v[2]); if (d < best) { best = d; w.pass = k / 8 * w.h; } }
  }
}
// back and belly of the body every 0.05 from the snout, for the shader (titanTB)
const TITAN_TB = [0, 1].map((q) => Array.from({ length: 18 }, (_, k) => titanSt(k * 0.05)[q].toFixed(4)).join(','));

// ---------------------------------------------------------------- shaders
const S_TITANICHTHYS = /*wgsl*/`
// ============================================================================
// Titanichthys, second version (docs/briefs/qa/devonian.md, section T). It needs what W_ANIM gives every animal
// (ss, sat, hs, vn, fbm, wor, zone, fog, fin) and S_SEA (dodge, skinRelief, skinTone, skinLive, eyeIris, finSkin,
// finGlow, finPx), which comes with the first kind of the era in world.js. All its functions carry the prefix titan: the
// shaders of an era share one module.
// s is the distance from the snout in body lengths (s = .5 - z of the rest position), y its height.
// ============================================================================
// Instance: a.x = where its path begins in TITAN_P, a.y = how many points the path has, a.z = the metres from one
// point to the next, a.w = how far along the path it is at time 0, in metres. b.x = seed, b.y = cruising speed in
// m/s (the sign is the direction), b.z = length in metres, b.w = seed2. The path, the distance along it and the
// clocks are repeated in zooTitanichthys and titanClocks: change one, change the other.

// where they swim: the points of titanWay (see there), one path after the other
const TITAN_P = array<vec3f, ${TITAN_P.length / 3}>(${TITAN_WGSL});
struct TitanAt { p: vec3f, d: vec3f, c: vec3f }
// The path that begins at o in TITAN_P and has n points, at u (0 to n, in points): its place p, the way it goes there
// d (by u) and how it bends c (twice by u). A uniform cubic B-spline over the points: none of the three ever jumps
fn titanPath(o: i32, n: f32, u: f32) -> TitanAt {
  let k = clamp(floor(u), 0., n - 1.); let f = u - k; let e = 1. - f; let j = o + i32(k);
  let A = TITAN_P[j]; let B = TITAN_P[j + 1]; let C = TITAN_P[j + 2]; let D = TITAN_P[j + 3];
  var r: TitanAt;
  r.p = (e * e * e * A + (3. * f * f * f - 6. * f * f + 4.) * B + (3. * (f + f * f - f * f * f) + 1.) * C + f * f * f * D) / 6.;
  r.d = .5 * ((3. * f * f - 4. * f) * B + (2. * f + 1. - 3. * f * f) * C + f * f * D - e * e * A);
  r.c = e * A + (3. * f - 2.) * B + (1. - 3. * f) * C + f * D;
  return r;
}
// The lines of the head, the same as in the mesh. max(x, 0), rounded
fn titanSp(x: f32, k: f32) -> f32 { return .5 * (x + sqrt(x * x + k * k)); }
// where head and trunk armour meet, at height y: the rear edge of the gill cover
fn titanCleft(y: f32) -> f32 { return .150 - .30 * titanSp(0. - .025 - y, .012) - .14 * titanSp(y, .012); }
// the line of the shut mouth, from the snout to its corner (s = .125)
fn titanMouthY(s: f32) -> f32 { return 0. - .012 - .040 * pow(sat(s / .125), 1.1); }
// the edge of the roof of the head
fn titanRidge(s: f32) -> f32 { return .004 + .22 * s - .45 * s * s; }
// back (x) and belly (y) of the body at s, every 0.05 from the snout: the stations of the mesh
fn titanTB(s: f32) -> vec2f {
  var T = array<f32, 18>(${TITAN_TB[0]});
  var B = array<f32, 18>(${TITAN_TB[1]});
  let f = clamp(s * 20., 0., 16.999); let k = i32(f); let u = f - f32(k);
  return vec2f(mix(T[k], T[k + 1], u), mix(B[k], B[k + 1], u));
}
fn titanSeg(p: vec2f, a: vec2f, b: vec2f) -> f32 { let pa = p - a; let ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)); }
// a line of half width w at distance d. Where a pixel is wider than the line, the line gets wider and fainter instead of flickering
fn titanLine(d: f32, w: f32, fw: f32) -> f32 { let ww = max(w, 1.2 * fw); let q = d / ww; return exp(0. - q * q) * (w / ww); }
// is a detail of size p still larger than a pixel?
fn titanNear(p: f32, fw: f32) -> f32 { return 1. - ss(.2 * p, .5 * p, fw); }
fn titanGs(x: f32, w: f32) -> f32 { let q = x / w; return exp(0. - q * q); }
// an old scratch: a bent stroke round c, ln long each way, in the direction an. x: how far p is from it, y: 1 in its
// middle, 0 at its ends
fn titanScar(p: vec2f, c: vec2f, an: f32, ln: f32, bend: f32) -> vec2f {
  let d = p - c; let ca = cos(an); let sa = sin(an);
  let u = (d.x * ca + d.y * sa) / ln; let w = d.y * ca - d.x * sa;
  return vec2f(abs(w - bend * ln * (1. - u * u)) + ln * max(abs(u) - 1., 0.), sat(1. - u * u));
}
// How far a point of the armour is from the nearest seam between two plates. p: (s, y) on the flank, q: (s, |x|) seen
// from above, xm: how far it is from the middle of the animal. hd: on the head, roof: on the roof of the head or the
// back of the trunk, vent: on the plates of the belly. Schematic, a few lines after the plates BR2017 names: on the
// roof the middle line and the edge of the plates of the side; behind the eye the frame of the cheek plate; on the
// trunk the outline of the median dorsal plate (to 0.30) and the line between the plates of the side; the belly in a
// left and a right half
fn titanSeams(p: vec2f, q: vec2f, xm: f32, hd: f32, roof: f32, vent: f32) -> f32 {
  var dH = titanSeg(p, vec2f(.064, .004), vec2f(.122, 0. - .004));
  dH = min(dH, titanSeg(p, vec2f(.104, .000), vec2f(.122, 0. - .036)));
  var dR = xm + max(.050 - q.x, 0.) + max(q.x - .136, 0.);
  dR = min(dR, titanSeg(q, vec2f(.026, .052), vec2f(.078, .074)));
  dR = min(dR, titanSeg(q, vec2f(.078, .074), vec2f(.140, .094)));
  dR = min(dR, titanSeg(q, vec2f(.078, .000), vec2f(.078, .074)));
  var dT = titanSeg(p, vec2f(.236, .040), vec2f(.214, 0. - .020));
  dT = min(dT, titanSeg(p, vec2f(.214, 0. - .020), vec2f(.208, 0. - .062)));
  var dB = titanSeg(q, vec2f(.160, .074), vec2f(.240, .080));
  dB = min(dB, titanSeg(q, vec2f(.240, .080), vec2f(.300, .004)));
  var d = mix(mix(dT, dB, roof), mix(dH, dR, roof), hd);
  d = min(d, xm + .05 * (1. - vent));
  return d;
}
// a positive angle turns the nose DOWN
fn titanRotY(p: vec3f, pivot: vec3f, angle: f32) -> vec3f {
  let d = p - pivot; let ca = cos(angle); let sa = sin(angle);
  return pivot + vec3f(d.x, d.y * ca - d.z * sa, d.y * sa + d.z * ca);
}
fn titanRotN(nn: vec3f, angle: f32) -> vec3f { let ca = cos(angle); let sa = sin(angle); return vec3f(nn.x, nn.y * ca - nn.z * sa, nn.y * sa + nn.z * ca); }

// where in its cycle feeding run number k of the animal with seed s begins, as a part of the cycle: 0.05 to 0.35,
// scattered (the golden ratio spreads the places; the sine shakes them). Small numbers only, so it gives the same in
// f32 as in the f64 of zooTitanichthys
fn titanRun(k: f32, s: f32) -> f32 { return .05 + .3 * fract(.618034 * k + .37 * sin(2.3 * k + 9. * s) + 3.1 * s); }
// the distance covered under a speed that rises as a smoothstep from 0 to 1 over x = 0 to 1 (the integral of it)
fn titanRamp(x: f32) -> f32 { return select(select(x - .5, x * x * x - .5 * x * x * x * x, x < 1.), 0., x <= 0.); }

@vertex fn vsTitanichthys(i: VI) -> VO {
  var o: VO;
  let t = g.cam.w; let s = i.b.x; let sz = i.b.z;
  let v0 = abs(i.b.y); let dr = sign(i.b.y);
  // ---- how far it has swum (T6, 2). It cruises at its own pace (b.y, 0.7 to 0.9 m/s) with the mouth nearly shut;
  // the speed swells and ebbs a little (two slow waves, 6 and 4 %, its own for each animal: it stays within 0.7 to 0.9)
  let f1 = .031 + .02 * fract(s * 7.31); let f2 = .083 + .03 * fract(s * 3.17);
  let q1 = f1 * t + 6.3 * fract(s * 5.13); let q2 = f2 * t + 6.3 * fract(s * 9.71);
  var dist = v0 * (t + .06 / f1 * sin(q1) + .04 / f2 * sin(q2));
  var vr = 1. + .06 * cos(q1) + .04 * cos(q2);       // speed in cruising speeds
  // ---- the feeding run (titanichthys-feeding.md). Its time is cut into cycles of 50 to 70 s, one run in each, at a
  // place in the cycle that changes from cycle to cycle (titanRun): the runs start 35 s to 90 s apart, never on a
  // beat. A run: over 3 s it speeds up by vb (0.2 to 0.4 m/s) and opens its mouth wide, sieves for 12 to 25 s, shuts
  // its mouth and slows down again over 3.5 s. Mario wanted it faster while it feeds; a basking shark feeds slower
  // than it cruises (Sims 2000), so this is a choice, not a finding. tau: seconds since this run began (below 0: not
  // yet in this cycle). Every run adds the same distance, so the distance needs no sum over the runs before
  let hPer = 50. + 20. * fract(s * 13.7);
  let hc = t / hPer + fract(s * 2.9); let hk = floor(hc);
  let tau = fract(hc) * hPer - hPer * titanRun(hk, s);
  let tf = 12. + 13. * fract(s * 5.9); let vb = .2 + .2 * fract(s * 8.3);
  let te = 3. + tf;                                   // the run ends: the mouth shuts, it slows down
  dist += vb * (hk * (te + .25) + 3. * titanRamp(tau / 3.) - 3.5 * titanRamp((tau - te) / 3.5));
  vr += vb * (ss(0., 3., tau) - ss(te, te + 3.5, tau)) / v0;
  let feed = ss(.5, 2.5, tau) * (1. - ss(te, te + 1., tau));
  let push = ss(0., 1., tau) * (1. - ss(2.5, 4., tau));      // the tail drives harder as it speeds up
  // ---- where on its path, and which way it faces (T6, 1 and 4). Its path is a table (titanPath), and a metre swum
  // is a metre along it, so the speed over the ground is the speed the tail beats for. T: the way it goes, with the
  // slope of the path: its nose follows it up and down. kl: how sharply the path turns, per body length (+ toward S)
  let live = abs(i.b.y) >= .001;
  let pn = select(8., i.a.y, live);                  // (a dead one has no path: any piece of one, see below)
  var pu = (dr * dist + i.a.w) / (pn * select(1., i.a.z, live)); pu = (pu - floor(pu)) * pn;
  let pt = titanPath(select(0, i32(i.a.x), live), pn, pu);
  let P = pt.p; let dl = length(pt.d);
  let T = pt.d / dl * dr;
  let S = normalize(cross(vec3f(0., 1., 0.), T)); let Up = cross(T, S);
  let kl = clamp(dot(pt.c, S) / (dl * dl) * sz, -.4, .4);
  var l = i.p; var n = i.n.xyz;
  let lt = i.n.w;
  // ---- the mouth of a filter feeder (C2020: gaping ram feeding, as a basking shark). In a run it stands wide open;
  // every 8 to 12 s it closes most of the way for a moment, as if to swallow, and opens again. After the run it
  // swallows twice. Between the runs it is nearly shut and only breathes: a little wider every 5 to 7 s, more for
  // half a minute after a run
  let swPer = 8. + 4. * hs(s + .13);
  let swT = fract((tau - 2.) / swPer + .5) * swPer;
  let sw = ss(0., .6, swT) * (1. - ss(1.4, 2.6, swT));
  let gape = feed * (1. - .70 * sw) * (.95 + .05 * sin(6.2831853 * fract(.4 * t + 3.2 * s)));
  let cq = (tau - te - 1.2) / 1.5;
  let cw = sin(3.14159 * sat(fract(cq) / .6));
  let gulp = (.25 - .08 * floor(cq)) * cw * cw * step(0., cq) * step(cq, 1.999);
  let bq = fract(t / (5. + 2. * fract(s * 4.3)) + fract(s * 8.9));
  let bc = .5 - .5 * cos(6.2831853 * bq);
  let tA = select(tau, fract(hc) * hPer + hPer * (1. - titanRun(hk - 1., s)), tau < te);   // since the last run began
  let br = (.03 + .05 * (1. - ss(4., 30., tA - te))) * bc * bc;
  let mo = max(gape, max(gulp, br));
  let sR = .5 - i.p.z;
  // ---- head and jaw. Everything of the head goes with the skull, which lifts a little about its joint with the
  // trunk armour (y .058, s .143); the sleeve of the gill opening goes a part of the way, as its aux says, so the
  // opening gapes, widest below. The lower jaw, its bones, the floor of the mouth and a part of each cheek drop about
  // the joint of the jaw (y -.058, s .132): 34 degrees wide open, 1 at rest (C2020 and reports: it could not shut its
  // mouth completely). Open, the floor of the mouth and the throat sag: a bowl, not a lid. In a run the gill covers
  // flare, and a little with every breath
  let isFin = step(.4, lt) * step(lt, .60);
  let gillW = sat((lt * 127. - 89.) / 32.) * step(.63, lt);
  let wH = max(step(lt, -.13) + step(.05, lt) * step(lt, .35), gillW);
  let webW = sat((0. - .25 - lt) / .15) * step(-.47, lt) * step(lt, -.13);
  let isJaw = sat(step(abs(lt - .25), .04) + step(abs(lt + .70), .04) + webW);
  let wJ = isJaw * (1. - ss(.055, .130, sR));
  let jawA = (.004 + .56 * mo) * wJ;
  let headA = (0. - .01 - .07 * mo) * wH;
  let bowl = sat(step(abs(lt - .25), .04) + step(abs(lt + .40), .04)) * ss(.020, .070, sR) * (1. - ss(.092, .122, sR));
  l.y -= .018 * mo * bowl * (1. - sat(l.x * l.x / .0144));
  l = titanRotY(l, vec3f(0., -.058, .368), jawA);
  l.x *= 1. + (.10 * feed + .025 * bc * bc) * wH * ss(.085, .125, sR) * (1. - ss(.152, .170, sR)) * ss(.045, -.030, i.p.y);
  l = titanRotY(l, vec3f(0., .058, .357), headA);
  n = titanRotN(titanRotN(n, jawA), headA);
  // ---- the tail beat (T6, 3): one beat per half body length swum, so it beats faster when it swims faster: the
  // large one once in about 2.6 s. A little wider as it speeds up and while it pushes its open mouth through the water
  let amp = (.90 + .10 * min(vr, 1.6)) * (1. + .05 * push + .03 * feed);
  let bp = 6.2831853 * fract(dist / (.50 * sz) + s * 4.77);
  // ---- the pectoral fins turn about a hinge at their root (+ up and out): they trim by a few degrees with the turn
  // (the fin on the inside goes down) and with a slow drift of their own. In a run they stand out further: they hold
  // the body steady against the pull of the open mouth
  let sx = select(-1., 1., i.p.x >= 0.);
  let pw = isFin * (1. - ss(.38, .42, sR)) * ss(.10, .14, abs(i.p.x));
  let up = .05 * (1. - .5 * feed) * sin(6.2831853 * fract(t / 23. + s)) - clamp(1.2 * kl, -.20, .20) * sx + .18 * feed;
  let fa = sx * up * pw;
  let hg = vec2f(sx * .10, -.08); let dq = l.xy - hg;
  l = vec3f(hg + vec2f(dq.x * cos(fa) - dq.y * sin(fa), dq.x * sin(fa) + dq.y * cos(fa)), l.z);
  n = vec3f(n.x * cos(fa) - n.y * sin(fa), n.x * sin(fa) + n.y * cos(fa), n.z);
  // ---- the body. The front, head and armour, is one stiff piece: it only swings as a whole against the tail, by 2.5
  // degrees each way (recoil). The wave runs back from behind the armour (0.38), its wavelength about one body
  // length, and behind the stalk it falls back further: the tail fin lags behind the stalk. Its tip sweeps 0.15 body
  // lengths from side to side when it cruises, up to 0.17 in a run. In a turn the rear half lies along the curve
  let yr = .044 * amp * sin(bp - .9);
  let u = max(0., .12 - l.z); let uf = max(0., 0. - .30 - l.z);
  let wv = bp + 6. * l.z - 12. * uf * uf;
  let Aw = TITAN_AW * amp;
  let zc = l.z;
  l.x += yr * (zc - .1) + Aw * u * u * sin(wv) + .9 * kl * u * u;
  let sl = yr + Aw * ((6. + 24. * uf) * u * u * cos(wv) - 2. * u * sin(wv)) - 1.8 * kl * u;
  n = vec3f(n.x + sl * n.z, n.y, n.z - sl * n.x);
  // ---- it banks into the turn, by up to 10 degrees
  let rb = 0. - .175 * tanh(5. * kl * min(vr, 1.4));
  l = vec3f(l.x * cos(rb) - l.y * sin(rb), l.x * sin(rb) + l.y * cos(rb), l.z);
  n = vec3f(n.x * cos(rb) - n.y * sin(rb), n.x * sin(rb) + n.y * cos(rb), n.z);
  let w = dodge(P, sz + 4. * g.fwd.w, 0., 0.) + (S * l.x + Up * l.y + T * l.z) * sz;
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = S * n.x + Up * n.y + T * n.z; o.op = i.p; o.sd = s; o.lt = lt;
  // ---- dead on the floor (devonian-remains.md): b.y = 0.0001 marks an animal that lies still on its left side on the
  // mud, at a.xyz (world.js has raised a.y so that it is sunk in by a fifth of its width), turned by a.w
  if (abs(i.b.y) < .001) {
    let Td = vec3f(sin(i.a.w), 0., cos(i.a.w)); let Sd = vec3f(0., 1., 0.); let Ud = cross(Td, Sd);
    let pd = i.p;
    let wd = i.a.xyz + (Sd * pd.x + Ud * pd.y + Td * pd.z) * i.b.z;
    o.cp = g.vp * vec4f(wd, 1.); o.wp = wd; o.n = Sd * i.n.x + Ud * i.n.y + Td * i.n.z; o.sd = i.b.x + 10.;
  }
  return o;
}

// The surface (T1). One tone for bone and skin: dark slate grey above, passing softly into a paler belly, no pattern
// (the colour of the living animal is not known: a choice, and plainly not the brown of the Dunkleosteus). The plates
// are thin: they show as low steps in the mesh and as fine, shallow seams in the relief, less than on the
// Dunkleosteus. A few old scratches, placed by the seed and different on the two sides. The fins are finSkin of S_SEA.
// The eye is the one glossy thing
@fragment fn fsTitanichthys(i: VO, @builtin(front_facing) ff: bool) -> FinPx {
  let ns = normalize(i.n) * select(-1., 1., ff);
  let lt = i.lt; let sd = i.sd; let op = i.op; let se = fract(sd);
  let ax = abs(op.x); let y = op.y; let s = .5 - op.z; let sgn = step(0., op.x);
  let fw = max(fwidth(op.x), max(fwidth(op.y), fwidth(op.z)));        // how much of the body one pixel covers
  // ---- parts by aux
  let hull = step(-.13, lt) * step(lt, .35); let fins = step(.4, lt) * step(lt, .60); let gillP = step(.63, lt);
  let mouthP = step(-.47, lt) * step(lt, -.13); let boneP = step(-.78, lt) * step(lt, -.47);
  let ringP = step(-.92, lt) * step(lt, -.78); let ballP = step(lt, -.92);
  // (a cheek has two sides: seen from outside it is skin, from inside the mouth it is flesh)
  let cheekOut = step(-.395, lt) * step(lt, -.255) * step(.5 - op.z, .127) * select(0., 1., ff == TITAN_CHEEK);
  let mouthIn = mouthP * (1. - cheekOut);
  let hd = step(.05, lt) * hull; let jawK = ss(.13, .22, lt) * hull; let trunkK = hull - hd;
  let tb = titanTB(s); let v = sat((y - tb.y) / (tb.x - tb.y));        // v: 0 at the belly, 1 at the back
  let my = titanMouthY(s);
  // (what needs the change from pixel to pixel is worked out here, before anything is decided by the part)
  let gwc = sat((lt * 127. - 89.) / 32.);                             // in the gill opening: 1 under the cover, 0 at the trunk
  // (and how far the skin is pulled out of its shape at rest there: the area of a pixel on it now against at rest.
  // About 1 is not at all; an animal is about 3.85 m)
  let gst = length(cross(dpdx(i.wp), dpdy(i.wp))) / max(length(cross(dpdx(op), dpdy(op))) * 14.8, 1e-12);
  let deep = ss(0., .25, s);
  // ---- the fins (T1b): where on a fin a pixel is. fc: from its front edge (0) to its rear edge (1), from the mesh.
  // ft: from its root (0) to its tip (1), and fr: a number that stays the same along a ray; both from the outline of
  // each fin (the rays fan out from a point inside the body). fid: which fin
  let fc = sat((lt * 127. - 52.) / 16.);
  let isTail = step(.74, s); let isDor = (1. - isTail) * step(ax, .03) * step(.03, y);
  let isPec = (1. - isTail) * (1. - isDor) * step(s, .41);
  let pd = ((ax - TITAN_PX0) * .80 - (y + .080) * .46) / .8516;
  let tq = vec2f(s - .80, y - .036); let tr = length(tq);
  let ftT = sat((tr - .05) / (mix(.183, .206, ss(-.02, .09, y))));
  let ftD = sat((y - tb.x) / .078 + .08);
  let ftP = sat(pd / .124);
  let ftV = sat((tb.y + .020 - y) / .048);
  let ft = mix(mix(mix(ftV, ftP, isPec), ftD, isDor), ftT, isTail);
  let frT = atan2(tq.y, tq.x) * 55.;
  let frD = atan2(y + .08, s - .25) * 70.;
  let frP = atan2(pd + .045, s - .15) * 60.;
  let frV = atan2(tb.y + .03 - y, s - .425) * 40.;
  let fr = mix(mix(mix(frV, frP, isPec), frD, isDor), frT, isTail);
  let fid = mix(mix(mix(6., 4., isPec), 3., isDor), mix(2., 1., step(.036, y)), isTail) + sgn * (1. - isDor) * (1. - isTail);
  let frw = fwidth(fr) * fins; let fcw = fwidth(lt) * 7.94;
  // ---- where the armour is: the same map as in the mesh
  let rimS = max(.25 + .45 * y, .17);
  let vent = ss(.13, .15, s) * (1. - ss(.34, .37, s)) * (1. - ss(.07, .11, v));
  let headArm = ss(.006, .014, s) * ss(.006, .014, y - my) * hd * (1. - jawK);
  let trunkArm = max(ss(0., .005, rimS - s), vent) * trunkK;
  let armP = sat(headArm + trunkArm); let skinP = hull - armP;
  // ---- noise at three sizes. The finest only where a pixel is small enough to show it
  let big = fbm(op * 6. + se * 11., 3); let mid = fbm(op * 28. + se * 3., 3);
  let n4 = titanNear(.004, fw); let n2 = titanNear(.002, fw);
  var fine = .5;
  if (n2 > .01) { fine = fbm(op * 190. + se * 7., 2); }
  // ---- the tone: each animal its own slate grey, the belly paler, the change soft and a little uneven
  let hue = fract(se * 5.3);
  let BACK = mix(vec3f(.066, .080, .098), vec3f(.088, .093, .100), hue) * (.86 + .28 * hs(se * 23.));
  let BELLY = vec3f(.345, .365, .360);
  let BONE = vec3f(.40, .38, .31);
  // (a fin is dark on its upper side and paler below, as the body is: by the way its skin faces)
  // (and round the mouth the skin is as dark as the head above it: the lips are no pale band)
  let lipB = (1. - ss(0., .032, abs(y - my))) * ss(.135, .045, s) * step(lt, .35);
  let vt = mix(mix(mix(sat((y + .075) / .115), v, ss(.04, .16, s)) + .30 * lipB, .62, cheekOut), sat(.62 + 1.5 * ns.y), fins);
  var alb = mix(BELLY, BACK, ss(.16, .60, vt + .16 * (big - .5)));
  alb = skinTone(alb, op * 5., clamp(vt * 2.4 - .9, -1., 1.), 1., se);
  alb *= .80 + .40 * mid;
  // bone and skin: one tone, each its own surface, both faint. Bone under thin skin has a grain of shallow pits (as
  // on the head of a sturgeon); the naked skin has fine wrinkles that run down the flank
  let nG = titanNear(.012, fw);
  var g1 = .5;
  if (nG > .01) { g1 = fbm(op * 90. + se * 3., 3); }
  let pitB = ss(.58, .30, g1);
  let wr = vn(vec3f(s * 210. + 2.5 * sin(y * 31.) + 3. * mid, y * 27., ax * 27.) + se);
  let wrK = ss(.38, .70, fbm(op * 4.3 + se * 17., 2));
  alb = mix(alb * (.94 + .12 * wr * nG * wrK), alb * 1.07 * (1. - .16 * pitB * nG), armP);
  alb *= .90 + .20 * fine * n2;
  let bodyK = hull + fins + cheekOut;
  // (from very near: a fine matte grain, on bone and skin alike)
  var grain = .5;
  let n1 = titanNear(.0009, fw);
  if (n1 > .01) { grain = fbm(op * 640. + se * 3., 2); }
  alb *= 1. + .08 * (grain - .5) * n1;
  var hgt = (.0010 * (g1 - .5) * armP + .0010 * (wr - .5) * wrK * (bodyK - armP)) * nG + (.0006 * (fine - .5) * n2 + .0003 * (grain - .5) * n1) * bodyK; var ao = 1.;
  // ---- the seams between the plates: few, fine and shallow, each a groove that bends, deeper in places and nearly
  // grown over in others. No drawn line: it is relief with a little shade in it
  let wob = vec2f(fbm(op * 7. + se * 5., 3), fbm(op * 7. + 7.3 + se * 5., 3)) - .5;
  let p2 = vec2f(s, y) + .016 * wob; let pt = vec2f(s, ax) + .016 * wob;
  let yR = titanRidge(s);
  let roof = mix(ss(.55, .75, v), ss(yR - .004, yR + .004, y), hd);
  let dS = titanSeams(p2, pt, abs(op.x + .016 * wob.y), hd, roof, vent * trunkK);
  let gw = .5 + .5 * vn(op * 40. + se * 21.);
  let sw = .0032 + .0020 * gw; let sww = max(sw, 2.5 * fw);
  let grown = .30 + .70 * ss(.34, .62, fbm(op * 13. + se * 9., 2));
  let groove = exp(0. - (dS / sww) * (dS / sww)) * (sw / sww) * armP * grown;
  hgt -= .0004 * groove;
  ao *= 1. - .06 * groove;
  alb *= 1. - .06 * titanGs(dS, .012) * armP;                         // the plates are a little darker toward their rims
  ao *= 1. - .16 * titanGs(s - rimS - .004, .005) * trunkK * (1. - vent);   // shade behind the rear rim of the trunk armour
  // ---- shade where the forms of the head meet: in the orbit, under the edge of the roof, on the lower jaw under
  // the upper lip
  let de = length(vec2f(s, y) - vec2f(.046, .002));
  ao *= 1. - .34 * (1. - ss(.0045, .0095, de)) * hd;
  ao *= 1. - .24 * titanGs(y - yR + .008, .0055) * ss(.030, .050, s) * hd * (1. - jawK);
  ao *= 1. - .45 * ss(.0055, .0005, my - y) * step(y, my + .002) * jawK * ss(.138, .118, s);
  // ---- a few old scratches (T1): thin, pale, each its own place, length and direction, not on every animal alike
  let p3 = vec2f(s, y) + .004 * wob;
  var scr = 0.;
  if (hull * n4 > .01) {
  for (var k = 0; k < 4; k++) {
    let q = se * 31. + f32(k) * 7.13 + sgn * 3.7;
    let c = vec2f(.06 + .50 * hs(q), .14 * hs(q + 1.3) - .06);
    let sc = titanScar(p3, c, (hs(q + 2.9) - .5) * 1.6 + .4, .010 + .024 * hs(q + 4.1), (hs(q + 5.3) - .5) * .5);
    scr = max(scr, titanLine(sc.x, .0007, fw) * sqrt(sc.y) * (.35 + .65 * hs(q + 6.7)) * step(.3, hs(q + 8.1)));
  }
  }
  scr *= hull * n4;
  alb *= 1. + .22 * scr; hgt -= .0003 * scr;
  // ---- the naked skin: soft swells, folds where the tail stalk bends, folds along the throat
  hgt += .0010 * (big - .5) * skinP;
  let fold = vn(vec3f(s * 80., y * 6., ax * 6.) + se);
  hgt += .0008 * (fold - .5) * ss(.50, .60, s) * skinP * titanNear(.012, fw);
  let tf = vn(vec3f(s * 12., ax * 85., y * 20.) + se * 3.);
  let thr = jawK * ss(.010, .030, my - y) * titanNear(.012, fw);
  hgt += .0012 * (tf - .5) * thr; ao *= 1. - .14 * ss(.55, .30, tf) * thr;
  // the lips: soft skin, a little paler and smoother than the head
  let lipK = hull * (1. - ss(.003, .010, abs(y - my))) * ss(.134, .122, s);
  alb = mix(alb, alb * 1.10 + vec3f(.004), .55 * lipK);
  // what lies inside the line of the shut mouth is dark: the top of the lower lip, which the upper lip covers, and
  // the outer side of the cheeks, which are folded in behind the lips. (No shadow falls into so narrow a place)
  alb *= 1. - max(.50 * jawK * ss(my + .0015, my + .0045, y) * ss(.134, .122, s), .08 * cheekOut);
  // the nostrils: two small pits on each side of the snout
  let dn = min(length(vec2f(s, y) - vec2f(.0070, .0020)) + .0005, length(vec2f(s, y) - vec2f(.0125, .0080)));
  let nos = (1. - ss(.0012, .0022, dn)) * hd * (1. - jawK);
  hgt -= .0012 * nos; alb *= 1. - .55 * nos;
  // ---- the fins (T1b): the skin of the body runs on over the root, then the fin's own surface
  var thin = 0.; var cov = 1.; var own = 0.;
  if (fins > .5) {
    let f = finSkin(alb, BACK * .80, vec2f(ft, fc), vec2f(fr, frw), fcw, op, se, fid);
    hgt = hgt * (1. - f.own) + f.hgt; alb = f.alb; thin = f.thin; cov = f.cov; own = f.own;
    ao *= 1. - .07 * (1. - ss(0., .22, ft));                           // a fold of shade where it leaves the body
  }
  // ---- inside the mouth and the filter basket (T3): wet flesh. Grey skin just inside the lips, then a mottled grey
  // pink with fine dark veins (the skin just inside the lips is dark, so the shut mouth is a dark line), folds along the floor and the roof, low ridges across the roof; darker the deeper it
  // goes; at the back five gill arches, dull red with fine filaments, each with a comb of pale rakers in front
  // (an estimate after basking sharks: nothing of it is preserved). Behind them the gullet, falling off into the dark
  var mao = 1.;
  if (mouthIn > .5) {
    let dl = abs(y - my);
    let mot = fbm(op * 45. + se * 5., 3);
    var inner = mix(vec3f(.40, .23, .21), vec3f(.26, .11, .10), ss(.35, .70, mot));
    inner = mix(alb * .42, inner, ss(.000, .016, s + .010 * (mid - .5)) * ss(.004, .030, dl + .004 * step(.02, s) + step(.126, s)));
    let cheekIn = step(-.395, lt) * step(lt, -.255) * step(s, .127);
    inner = mix(inner, vec3f(.150, .085, .078) * (.8 + .4 * mot), cheekIn);
    let vein = 0.;
    let rug = vn(vec3f(s * 7., y * 70., ax * 70.) + se);   // folds along the mouth
    var pap = 0.;
    // (no papillae: from a metre they read as print)
    let ridge = 0.;
    var gill = 0.; var rake = 0.;
    for (var k = 0; k < 5; k++) {
      let ga = .138 + .012 * f32(k);
      gill += titanGs(s - ga, .0030) * (.6 + .4 * vn(vec3f(f32(k) * 3.1, ax * 30., se)));
      rake += ss(ga - .010, ga - .003, s) * (1. - ss(ga - .0015, ga, s));          // the comb in front of each arch
    }
    let ang = atan2(y + .040, op.x);
    let fil = .5 + .5 * cos(ang * 160. + 3. * mot);                                            // gill filaments
    let comb = ss(.30, .80, .5 + .5 * cos(ang * 230. + 5. * mot)) * sat(rake) * (.5 + .7 * vn(vec3f(ang * 20., s * 200., se))) * n2;
    inner = mix(inner, vec3f(.36, .060, .050) * (.65 + .6 * fil * titanNear(.0015, fw)), sat(gill) * ss(.12, .135, s));
    inner = mix(inner * (1. - .30 * sat(rake) * (1. - comb)), vec3f(.30, .26, .22), .55 * comb);   // dark gaps between the rakers
    inner *= (1. + .25 * ridge) * (.90 + .16 * rug) * (1. + .25 * pap);
    inner *= mix(1., .40, pow(ss(0., .12, s), .8)) * (1. - .78 * ss(.105, .200, s)) * (1. - .96 * ss(.205, .262, s));
    alb = inner * (.88 + .24 * mid);
    hgt = (.0009 * rug + .0006 * pap + .0014 * comb + .0010 * sat(gill) * fil - .0006 * vein);
    // how much light from around reaches the inside: less the deeper, less in the folds and between the rakers
    mao = mix(.95, .50, deep) * (.88 + .12 * rug) * (1. - .25 * sat(rake) * (1. - comb));
  }
  // ---- the gill opening (T2, T3). No gap, no line and no band: skin that goes in under the rear edge of the gill
  // cover and comes out again to the trunk. It lies in the shade of that edge: one soft shadow, darkest right under
  // it and gone before the trunk, and only where the opening is. Where the sleeve is pulled wide (a feeding run), the
  // gill arches show in it as dim red swellings, uneven
  var gwd = 0.; var gop = 0.;
  if (gillP > .5) {
    let tightS = ss(0. - .012, .022, y); let lowS = ss(.020, 0. - .040, y) * (1. - .5 * ss(0. - .080, 0. - .100, y));
    let opn = (1. - tightS) * (.55 + .45 * lowS);
    let wallH = step(.9535, lt);
    let wide = ss(1.5, 1.9, gst) * (1. - wallH) * step(.701, lt) * opn;
    let under = max(.9 * wallH, ss(.10, .95, gwc));
    var gcol = alb * (1. - (.48 + .14 * ss(1.15, 1.9, gst)) * under * opn);
    let gwa = gwc + .10 * sin(7. * gwc + 30. * y) + .16 * (mid - .5);
    let arch = ss(.15, .85, .5 + .5 * cos(6.2831853 * 2.6 * gwa)) * (.55 + .45 * vn(op * 24. + se));
    gcol = mix(gcol, mix(vec3f(.045, .020, .019), vec3f(.200, .070, .060), arch * (1. - .5 * gwc)), wide);
    gwd = wide; gop = 1. - tightS;
    alb = gcol;
  }
  // ---- the bones of the lower jaw: bare bone, matte, stained, a little paler along its upper edge where it is worn.
  // No tooth, no cusp, no blade (C2020)
  if (boneP > .5) {
    let stain = fbm(op * 60. + se * 9. + sgn * 3., 2);
    let st1 = vn(vec3f(s * 160. + 4. * mid, y * 300., ax * 160.) + se * 3.);
    var bone = mix(BONE * vec3f(.30, .27, .22), BONE * .52, ss(.25, .75, stain));
    bone *= (.85 + .30 * st1 * n4) * (.80 + .40 * mid);
    alb = bone; hgt = .0004 * (st1 - .5) * n4;
  }
  // ---- the eye (T4). Round it the ring of bone under thin skin: a little paler than the skin, with faint uneven
  // lines from the ball outwards, darker where it falls in to the ball. The ball: a dark eye, a round black pupil in
  // a narrow iris (eyeIris of S_SEA)
  if (ringP + ballP > .5) {
    let EC = TITAN_EC; let EN = TITAN_EN; let BC = TITAN_BC;
    let ep = vec3f(ax, y, op.z); let eo = ep - EC;
    let e1 = normalize(cross(EN, vec3f(0., 1., 0.))); let e2 = cross(EN, e1);
    let er = length(eo - EN * dot(eo, EN)); let ea = atan2(dot(eo, e2), dot(eo, e1));
    let rl = vn(vec3f(cos(ea) * 7., sin(ea) * 7., er * 500.) + se * 5.);
    let rad = vn(vec3f(ea * 5. + 2. * rl, er * 90., se * 9.));
    var rc = (alb * 1.30 + vec3f(.008, .008, .007)) * (.82 + .36 * rl) * (1. - .18 * (rad - .5) * n2);
    rc *= .45 + .55 * ss(.0019, .0031, er);
    alb = mix(alb, rc, ringP);
    hgt += (.0003 * (rl - .5) + .0002 * (rad - .5)) * ringP * n2;
    let bn = normalize(ep - BC);
    var ic = eyeIris(bn, EN, se, .52) * .40;                           // a dark eye
    ic *= 1. - .45 * ss(.55, .72, acos(sat(dot(bn, EN))));
    alb = mix(alb, ic, ballP);
  }
  // ---- shade in the creases, both the colour and the light from around
  alb *= .55 + .45 * ao;
  // ---- dead on the floor (devonian-remains.md): duller and darker, black mud settled on what faces up
  let deadF = step(5., i.sd); let deadUp = ss(.15, .75, normalize(i.n).y);
  alb = mix(alb, mix(alb * .55, vec3f(.030, .028, .024) * (.8 + .4 * vn(i.wp * 6.)), .85 * deadUp), deadF);
  // ---- light: the living light of S_SEA. The relief is in body lengths: times the size of the animal, about.
  // Inside the mouth and the gill opening there is no rim of light from the water, and the light comes from nowhere
  // in particular. A fin is matte: no highlight on it at all, and its thin parts let a little light through
  let n = skinRelief(ns, i.wp, hgt * 3.85);
  let Vw = normalize(g.cam.xyz - i.wp);
  let inn = sat(mouthIn + .5 * gillP * gop);     // (where the opening is shut, its skin is lit as any skin)
  let fnz = fbm(op * 9. + se * 13., 2);
  let nI = normalize(mix(n, Vw, max(.8 * mouthIn, .85 * gwd)));
  let hl = mix((.30 + .25 * armP) * (.45 + fnz) * (1. - inn) * (1. - ballP) * (1. - boneP), -.5, fins);
  var c = skinLive(alb, nI, normalize(mix(ns, Vw, max(inn, .6 * fins))), i.wp, 0., hl, 1.2 * ballP * (1. - deadF));
  c += finGlow(alb, ns, i.wp, thin * (1. - deadF));
  // (the light from all round that water gives, so the shaded side is not black under the lit back)
  c += alb * amb(i.wp, vec3f(nI.x, .6, nI.z), vol(i.wp).g, zone(i.wp)) * .62 * (1. - inn);
  // (into the open mouth the light of the water comes from in front)
  c += alb * amb(i.wp, vec3f(0., .7, 0.), vol(i.wp).g, zone(i.wp)) * 1.1 * mouthIn;
  c *= mix(1., mao, mouthIn);
  return finPx(fog(c, i.wp, zone(i.wp)), cov);
}
`
  // Numbers of the mesh (meshTitanichthys().dbg has them: PX0, and EYE with the middle of the ring on the skin, the
  // way it looks and the middle of the ball). After a change to the mesh, print them again and put them here
  .replace(/TITAN_PX0/g, '.0955').replace(/TITAN_EC/g, 'vec3f(.11622, .00231, .45400)').replace(/TITAN_EN/g, 'vec3f(.89740, .20688, .38970)').replace(/TITAN_BC/g, 'vec3f(.11333, .00165, .45274)')
  // how wide the wave of the tail is: with this the tip of the tail fin sweeps 0.15 body lengths from side to side
  // when it cruises and 0.17 at the most (T6, 3: 0.14 to 0.18)
  .replace(/TITAN_AW/g, '.135')
  // which way round the faces of the cheeks are: true if their front is their outer side
  .replace(/TITAN_CHEEK/g, 'false');

// ---------------------------------------------------------------- zoo
// Where a Titanichthys is: the same clocks, the same distance and the same path as vsTitanichthys (change one, change
// the other). Two lines from its middle, one to the tail and one to the snout, each half its length. Nothing here
// allocates: it runs in every frame
const titanFr = (x) => x - floor(x);
// titanRun and titanRamp of the shader
const titanRun = (k, s) => 0.05 + 0.3 * titanFr(0.618034 * k + 0.37 * sin(2.3 * k + 9 * s) + 3.1 * s);
const titanRamp = (x) => (x <= 0 ? 0 : x < 1 ? x * x * x - 0.5 * x * x * x * x : x - 0.5);
// The clocks of the animal with the seed s at the scene time t, into TK. 10: tau, seconds since the feeding run of
// this cycle began (below 0: not yet). 11: te, when the run ends. 12: hk, which cycle. (Seed and time come in TK[18]
// and TK[19], and the metres below go out in TK[17]: a float handed to a function, or back from one, can allocate,
// and this runs in every frame)
const titanClocks = () => {
  const s = TK[18], t = TK[19];
  const hPer = 50 + 20 * titanFr(s * 13.7), hc = t / hPer + titanFr(s * 2.9), hk = floor(hc);
  TK[10] = titanFr(hc) * hPer - hPer * titanRun(hk, s); TK[11] = 3 + 12 + 13 * titanFr(s * 5.9); TK[12] = hk;
};
// metres swum along its path by time t: cruising speed v0 with its two slow swells, and the feeding runs
const titanDist = () => {
  const s = TK[18], t = TK[19], v0 = TK[17];
  const f1 = 0.031 + 0.02 * titanFr(s * 7.31), f2 = 0.083 + 0.03 * titanFr(s * 3.17);
  const q1 = f1 * t + 6.3 * titanFr(s * 5.13), q2 = f2 * t + 6.3 * titanFr(s * 9.71), vb = 0.2 + 0.2 * titanFr(s * 8.3);
  titanClocks();
  TK[17] = v0 * (t + 0.06 / f1 * sin(q1) + 0.04 / f2 * sin(q2))
    + vb * (TK[12] * (TK[11] + 0.25) + 3 * titanRamp(TK[10] / 3) - 3.5 * titanRamp((TK[10] - TK[11]) / 3.5));
};
// (the same for the world, at load time)
const titanZooDist = (s, v0, t) => { TK[18] = s; TK[19] = t; TK[17] = v0; titanDist(); return TK[17]; };
// the animal at i on its path at the scene time F[TIME]: place, way and bend into TK[0..8] (titanAt)
const titanZooAt = (a, i) => {
  const n = a[i + 1], v = a[i + 5];
  TK[18] = a[i + 4]; TK[19] = F[TIME]; TK[17] = abs(v); titanDist();
  const u = ((v < 0 ? -1 : 1) * TK[17] + a[i + 3]) / (n * a[i + 2]);
  TK[9] = (u - floor(u)) * n; titanAt(a[i] | 0, n | 0);
};
// part 0: from its middle to the tail, part 1: from its middle to the snout (the last line points the way it swims)
const zooTitanichthys = (a, i, part) => {
  titanZooAt(a, i);
  const sz = a[i + 6], k = (a[i + 5] < 0 ? -1 : 1) * (part * 2 - 1) * 0.5 * sz / sqrt(TK[3] * TK[3] + TK[4] * TK[4] + TK[5] * TK[5]);   // (hypot of three allocates)
  ZP[0] = TK[0]; ZP[1] = TK[1]; ZP[2] = TK[2];
  ZP[3] = TK[3] * k; ZP[4] = TK[4] * k; ZP[5] = TK[5] * k; ZP[7] = 0.3 * sz;
};
// For the checks (tools/turntable.mjs --qa). The scene time at which the next feeding run of the animal at i begins,
// at or after t: its mouth is wide open 2.5 s later and stays so for at least 3 s more
const titanNextRun = (a, i, t) => {
  const s = a[i + 4], hPer = 50 + 20 * titanFr(s * 13.7);
  for (let k = floor(t / hPer + titanFr(s * 2.9)) - 1; ; k++) {
    const ts = (k - titanFr(s * 2.9) + titanRun(k, s)) * hPer;
    if (ts >= t) return ts;
  }
};
// The scene time, at or after t, from which the animal at i does nothing but cruise for 2.5 s: no feeding run and no
// swallowing after one in them, and its path bends by less than 0.15 per body length
const titanNextCruise = (a, i, t) => {
  const keep = F[TIME], s = a[i + 4];
  const plain = (T) => {
    TK[18] = s; TK[19] = T; titanClocks(); if (TK[10] > -1.5 && TK[10] < TK[11] + 6) return false;
    F[TIME] = T; titanZooAt(a, i);
    const d2 = TK[3] * TK[3] + TK[4] * TK[4] + TK[5] * TK[5], cx = TK[4] * TK[8] - TK[5] * TK[7], cy = TK[5] * TK[6] - TK[3] * TK[8], cz = TK[3] * TK[7] - TK[4] * TK[6];
    return hypot(cx, cy, cz) / (d2 * sqrt(d2)) * a[i + 6] < 0.15;
  };
  let T = t; while (!(plain(T) && plain(T + 1.25) && plain(T + 2.5))) T += 0.25;
  F[TIME] = keep;
  return T;
};
