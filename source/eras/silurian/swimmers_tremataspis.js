// ============================================================================
// silurian: Tremataspis (the fish in a box of bone, on the mud of the lagoon)
// ============================================================================
// Its mesh, its shaders, what it does at a time (in WGSL and again in JavaScript), where it lives and the line of
// the zoo. world.js lists it as a kind. Step 6 of docs/briefs/silurian-plan.md, built from Astraspis of the
// Ordovician (a skin over stations, openings with a lip, a shield that does not bend) by the recipe of
// docs/briefs/quality-gate.md. Sources and every figure, with what is an estimate:
// docs/research/silurian/tremataspis.md ("What a model can take" and "What the model takes"). The species is
// T. mammillata, the one that lay with Phlebolepis elegans in the Himmiste Beds. Living models: a tadpole for
// the tail and the way of swimming (Robertson 1938: "more tadpole-like"), a boxfish for a body in a stiff box,
// a stargazer for lying dug in with the eyes on top.
// The mesh is modelled in body lengths: the snout at z 0.5, the end of the tail at -0.5, y 0 at the lowest
// line of the belly.
// aux: 0 the skin of the shield (the shader cuts its openings out of that); 0.02 what stands on it (the lips of
//      the openings, the knobs with their tops at 0.031, the scallops of its edge, its rear edge); 0.04 the far mesh
//      (no openings: its eyes are two dark spots). From 0.2 on what bends: 0.21 the face of the free edge of a
//      scute, 0.252 to 0.331 a scute from its front to that edge, 0.3 the trunk under them, 0.36 the row of
//      scales on the back, 0.48 to 0.73 the tail fin, higher the thinner it is. -0.3 the soft skin round an eye,
//      -0.5 the inside of the box at its rear, -0.6 a gill opening, -0.7 the nose pit, -0.8 the mouth, -1 the
//      ball of an eye

// the shield, from the snout back: [z, half its width, the back over the rim, the belly under the rim]. 0.41
// long; 0.30 wide and widest at 0.22 from the snout; cut off at the rear, 0.52 of its width there (Denison
// 1951, fig. 29 A: 0.51); 0.165 high
// and highest a little behind its middle (the height is an estimate: no source prints one). The rim lies half
// way up: back and belly are both arched (Robertson 1938), and no source says which is the deeper
const TM_S = [
  [0.500, 0.005, 0.003, 0.004],
  [0.494, 0.034, 0.015, 0.0175],
  [0.480, 0.062, 0.028, 0.034],
  [0.460, 0.088, 0.0415, 0.049],
  [0.430, 0.114, 0.053, 0.063],
  [0.390, 0.135, 0.063, 0.073],
  [0.340, 0.147, 0.074, 0.0795],
  [0.280, 0.150, 0.0815, 0.082],
  [0.220, 0.143, 0.083, 0.0805],
  [0.170, 0.126, 0.0805, 0.078],
  [0.130, 0.1045, 0.0765, 0.0745],
  [0.105, 0.0885, 0.072, 0.072],
  [0.090, 0.0775, 0.069, 0.0695],
];
// the trunk, from inside the box back: [z, half its width, the ridge over its widest line, the belly under it,
// the height of that line]. Where it leaves the shield it fills the opening up to the rim and has its shape, a
// lens; over the first 0.09 behind it that turns into its own, a triangle with round corners, the ridge on top
// (tmTrunk). So the body runs on from the shield into the trunk: the sides of the shield close in at half a
// length to each length, and the trunk goes on from there, less and less (Patten 1912, fig. 236: the first
// scutes lie right under the rim, corner to corner). 0.133 high where it leaves the shield, 0.09 at 0.65 from
// the snout (after Janvier's side view); its width and its section are estimates
const TM_T = [
  [0.135, 0.0800, 0.0660, 0.0660, 0.0820],
  [0.090, 0.0725, 0.0660, 0.0660, 0.0820],
  [0.060, 0.0615, 0.0725, 0.0575, 0.0725],
  [0.030, 0.0535, 0.0760, 0.0465, 0.0605],
  [0.000, 0.0483, 0.0750, 0.0390, 0.0520],
  [-0.050, 0.0432, 0.0700, 0.0340, 0.0460],
  [-0.150, 0.036, 0.060, 0.030, 0.042],
  [-0.250, 0.026, 0.044, 0.025, 0.038],
  [-0.340, 0.018, 0.028, 0.021, 0.035],
  [-0.410, 0.011, 0.018, 0.015, 0.036],
  [-0.455, 0.006, 0.011, 0.009, 0.041],
  [-0.478, 0.0025, 0.005, 0.004, 0.046],
];
// yr: the height of the rim; zj: the rear edge of the shield, where the trunk begins to bend; eye: where an eye
// sits on the back (0.075 from the snout, the two 0.038 apart); er: the ring of its socket (0.021 across); eb:
// the bony ball in it, which fills it ("slightly smaller than the orbit", Robertson 1938, p. 190), ed: how deep
// its middle lies under the surface; ec, en: the middle of that ball and the way it looks (set by tmEye below)
const TM = { yr: 0.082, zj: 0.09, eye: [0.019, 0.425], er: 0.0105, eb: 0.0108, ed: 0.0062, ec: [0, 0, 0], en: [0, 1, 0] };
// the openings of the shield: [how far from the midline, z, half its width, half its length]. Above: an eye, the
// nose pit. Below: the mouth, at the very front (its exact place and shape are not known: an oval across), and
// ten gill openings on each side: seven in a slanting row along the front edge of the closed plate, three more
// along the side (Robertson 1938, part II, p. 273)
const TM_OPEN = [[TM.eye[0], TM.eye[1], TM.er, TM.er], [0, 0.450, 0.0050, 0.0080], [0, 0.478, 0.0140, 0.0055],
  ...Array.from({ length: 10 }, (_, k) => (k < 7 ? [0.040 + 0.058 * k / 6, 0.322 + 0.047 * k / 6] : [[0.101, 0.386], [0.099, 0.401], [0.093, 0.415]][k - 7])).map(([x, z]) => [x, z, 0.0044, 0.0052])];
// a smooth line through the stations S (Catmull-Rom), at u of them; and the u at which their first number is z
const tmCr = (S, u) => {
  const n = S.length - 1, i = min(floor(u), n - 1), f = u - i, k = (o) => S[clamp(i + o, 0, n)];
  return S[0].map((_, q) => { const a = k(-1)[q], b = k(0)[q], c = k(1)[q], d = k(2)[q]; return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); });
};
const tmU = (S, z) => { let a = 0, b = S.length - 1; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (tmCr(S, m)[0] > z) a = m; else b = m; } return (a + b) / 2; };
// one point of the shield, at u of its stations and at the angle f round it (0 the right rim, PI / 2 the middle
// of the back). A lens: the back and the belly are both arched and meet in a rim with a real edge (Denison 1951,
// fig. 27: the walls meet at 35 to 70 degrees and steepen at once). On the back the low rise that carries the
// nose pit and the eyes, and on its rear half the crest, into which the two slopes of the back rise (T.
// mammillata: "Crista medium in height"). The rear edge: two shallow notches above with the end of the crest between
// them, the corners drawn back, the lower edge hollow (Robertson 1938, p. 181)
const tmShield = (u, f) => {
  const [z, W0, up, dn] = tmCr(TM_S, u), W = max(W0, 0.002), c = cos(f), s = sin(f), ac = abs(c);
  const x = W * Math.sign(c) * pow(ac, 0.9), yr = TM.yr - 0.008 * sstep(0.44, 0.5, z);
  let y = s >= 0 ? yr + max(up, 0.002) * pow(s, 1.7) : yr - max(dn, 0.002) * pow(-s, 1.7);
  if (s > 0) y += 0.006 * exp(-pow((z - 0.437) / 0.030, 2) - pow(x / 0.036, 2)) + 0.0125 * sstep(0.250, 0.135, z) * exp(-pow(abs(x) / 0.0135, 1.6));
  const bk = sstep(0.16, 0.09, z);
  return [x, y, z + bk * ((s > 0 ? 0.008 * exp(-pow((abs(x) - 0.034) / 0.020, 2)) : 0.006 * (1 - ac * ac)) - 0.008 * pow(ac, 6))];
};
const tmTrunk = (u, f) => {
  const [z, W, up, dn, yc] = tmCr(TM_T, u), c = cos(f), s = sin(f), ac = abs(c), k = sstep(0, 0.092, z);
  return s >= 0 ? [W * Math.sign(c) * pow(ac, mix(1.35, 0.9, k)), yc + up * pow(s, mix(0.85, 1.7, k)), z] : [W * Math.sign(c) * pow(ac, mix(0.55, 0.9, k)), yc - dn * pow(-s, mix(0.7, 1.7, k)), z];
};
// the same at a place z along the trunk (TM_U: its stations at 256 even steps), moved out of it by h
const TM_U = Array.from({ length: 257 }, (_, k) => tmU(TM_T, 0.135 - k / 256 * 0.613));
const tmSide = (z, f, h) => {
  const e = clamp((0.135 - z) / 0.613, 0, 1) * 256, k = min(floor(e), 255), u = mix(TM_U[k], TM_U[k + 1], e - k), p = tmTrunk(u, f), a = tmTrunk(u, f - 0.02), b = tmTrunk(u, f + 0.02);
  const nx = b[1] - a[1], ny = a[0] - b[0], l = hypot(nx, ny) || 1;
  return [p[0] + h * nx / l, p[1] + h * ny / l, z];
};
// the shield at the place x, z of its back (up 1) or of its belly (up -1): the point p, the way out of it n,
// and two unit vectors in it (e1 toward the snout, e2 across)
const tmOn = (x, z, up) => {
  const u = tmU(TM_S, z), W = max(tmCr(TM_S, u)[1], 0.002), f0 = Math.acos(clamp(pow(min(abs(x) / W, 1), 1 / 0.9), 0, 1));
  const f = up > 0 ? (x >= 0 ? f0 : PI - f0) : (x >= 0 ? -f0 : PI + f0);
  const p = tmShield(u, f), a = tmShield(u, f + 0.02), b = tmShield(u - 0.04, f), d1 = [0, 1, 2].map((q) => a[q] - p[q]), d2 = [0, 1, 2].map((q) => b[q] - p[q]);
  let n = [d1[1] * d2[2] - d1[2] * d2[1], d1[2] * d2[0] - d1[0] * d2[2], d1[0] * d2[1] - d1[1] * d2[0]]; const nl = hypot(n[0], n[1], n[2]) * (n[1] * up < 0 ? -1 : 1); n = n.map((v) => v / nl);
  const dt = d2[0] * n[0] + d2[1] * n[1] + d2[2] * n[2]; let e1 = d2.map((v, q) => v - n[q] * dt); const el = hypot(e1[0], e1[1], e1[2]); e1 = e1.map((v) => v / el);
  return { p, n, e1, e2: [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]] };
};
const tmAt = (o, a, b, h) => [0, 1, 2].map((q) => o.p[q] + o.e1[q] * a + o.e2[q] * b + o.n[q] * h);
// the way out of the surface at c (tmOn) where something rises on it, ga toward the snout and gb across for
// each length of the way. What stands on the shield gets its normals from here (m.nn, tmBuild), so it has no
// border: at its foot they are those of the shield
const tmLean = (c, ga, gb) => { const n = c.n.map((v, q) => v - c.e1[q] * ga - c.e2[q] * gb), l = hypot(n[0], n[1], n[2]); return n.map((v) => v / l); };
// rings of points, each inside the one before it, joined to a skin; the last may be one point. flip: seen from below
const tmRings = (m, R, flip) => {
  for (let k = 0; k < R.length - 1; k++) for (let j = 0, N = R[k].length; j < N; j++) {
    const j2 = (j + 1) % N, a = R[k][flip ? j2 : j], b = R[k][flip ? j : j2];
    if (R[k + 1].length === 1) m.tri(a, b, R[k + 1][0]); else m.quad(a, b, R[k + 1][flip ? j : j2], R[k + 1][flip ? j2 : j]);
  }
};
// An opening in the shield at o (tmOn), rx wide and rz long (half of each). From two of its radii in, the surface
// rises softly to a lip (rim high, no slope at its foot and none at its top), rounds over and falls into a real
// pit, dep deep: the shader cuts the skin of the shield out there (tmOpen). N points round it, Q: the rings of the lip
function tmHole(m, o, rz, rx, rim, dep, auxIn, N, up, Q, lid) {
  // (no opening is a drilled circle: its edge runs a little in and out and up and down, more the nearer to it)
  const w1 = TAU * seaFr(o.p[0] * 731 + o.p[2] * 377), w2 = TAU * seaFr(o.p[0] * 173 + o.p[2] * 911);
  const ring = (q, h, au, sl, soft) => Array.from({ length: N }, (_, j) => {
    const a = j / N * TAU, wb = sstep(2, 1.1, q), q1 = q * (1 + wb * (0.045 * sin(2 * a + w1) + 0.030 * sin(5 * a + w2))), h1 = h + rim * wb * (0.22 * sin(3 * a + w2) + 0.10 * sin(7 * a + w1));
    const c = tmOn(o.p[0] + sin(a) * rx * q1, o.p[2] + cos(a) * rz * q1, up), k = m.v(c.p[0] + o.n[0] * h1, c.p[1] + o.n[1] * h1, c.p[2] + o.n[2] * h1, au);
    if (au > 0 || soft) m.nn[k] = tmLean(c, sl * cos(a) / rz, sl * sin(a) / rx * up);
    return k;
  });
  const R = Q.map((q) => ring(q, rim * pow(2 - q, 2) * (3 - 2 * (2 - q)), 0.02, -rim * 6 * (2 - q) * (q - 1)));
  // (the edge twice, once for the lip and once for what lies in it: the shader tells the two by aux, and between
  // two values of it every value is met on the way, that of the skin which it cuts out as well)
  const R2 = [ring(1, rim, auxIn, 0, true)];
  // (lid: an eye has soft skin that closes in from the edge up to its ball, in place of a pit)
  if (lid) for (const [q, h, s] of [[0.92, 0.92, 0.2], [0.84, 0.86, 0.1], [0.77, 0.90, -0.6], [0.69, 1.02, -1.6], [0.60, 0.95, -1.6]]) R2.push(ring(q, rim * h, auxIn, rim * s * 4, true));
  else {
    for (const [q, h] of [[0.955, 0.10], [0.89, 0.36], [0.80, 0.70], [0.62, 0.94], [0.35, 1]]) R2.push(ring(q, rim - (rim + dep) * h, auxIn, 0));
    const f = tmAt(o, 0, 0, -dep); R2.push([m.v(f[0], f[1], f[2], auxIn)]);
  }
  tmRings(m, R, up < 0); tmRings(m, R2, up < 0);
}
// a knob that the smooth surface runs over (Robertson 1938, p. 288): r across its foot, h high, drawn out by e
// along the angle w (none is round); it swells out of the surface, with no slope at its foot
function tmKnob(m, o, r, h, e, w) {
  const N = 14, cw = cos(w), sw = sin(w), ra = r * (1 + e), rb = r * (1 - e);
  tmRings(m, [1, 0.84, 0.68, 0.52, 0.36, 0.2, 0].map((q) => Array.from({ length: q ? N : 1 }, (_, j) => {
    const a = j / N * TAU, u = cos(a) * q, v = sin(a) * q, s = 1 - q * q, c = tmOn(o.p[0] + u * ra * sw + v * rb * cw, o.p[2] + u * ra * cw - v * rb * sw, 1);
    const k = m.v(c.p[0] + c.n[0] * h * s * s, c.p[1] + c.n[1] * h * s * s, c.p[2] + c.n[2] * h * s * s, q < 0.4 ? 0.031 : 0.02), gu = -4 * h * s * u / ra, gv = -4 * h * s * v / rb;
    m.nn[k] = tmLean(c, gu * cw - gv * sw, gu * sw + gv * cw);
    return k;
  })), false);
}
// The edge of the shield from its widest part back (sx 1 the right side, -1 the left): low blunt scallops, no two
// alike, that fade out forward ("sculptured with slight, blunt denticulations", Robertson 1938, p. 182; Patten
// 1902, fig. 2). A strip that follows the edge, 0.42 to each side of it round the shield, and lies on the skin
// at its own borders
function tmScallops(m, sx) {
  const C = [], FF = [-0.42, -0.27, -0.13, 0, 0.13, 0.27, 0.42], o = sx > 0 ? 0.2 : 0.55;
  let z = 0.350;
  for (let k = 0; z > 0.106; k++) { const l = 0.0118 + 0.0050 * seaFr(k * 0.618 + o), a = 0.65 + 0.7 * seaFr(k * 0.377 + 2 * o); for (let s = 0; s < 5; s++) C.push([z - l * s / 5, a * pow(sin(PI * s / 5), 0.8)]); z -= l; }
  C.push([z, 0]);
  const G = C.map(([zc, a], i) => {
    const u = tmU(TM_S, zc);
    return FF.map((f, j) => {
      const p = tmShield(u, f), a1 = tmShield(u, f + 0.02), b1 = tmShield(u - 0.04, f), d1 = [0, 1, 2].map((q) => a1[q] - p[q]), d2 = [0, 1, 2].map((q) => b1[q] - p[q]);
      let n = [d1[1] * d2[2] - d1[2] * d2[1], d1[2] * d2[0] - d1[0] * d2[2], d1[0] * d2[1] - d1[1] * d2[0]]; const l = hypot(n[0], n[1], n[2]) * (n[0] < 0 ? -1 : 1); n = n.map((v) => v / l);
      const h = 0.0020 * sstep(0.350, 0.265, zc) * a * pow(cos(PI / 2 * f / 0.42), 2), k = m.v(sx * (p[0] + n[0] * h), p[1] + n[1] * h, p[2] + n[2] * h, 0.02);
      if (j === 0 || j === FF.length - 1 || i === 0) m.nn[k] = [sx * n[0], n[1], n[2]];
      return k;
    });
  });
  for (let i = 0; i < G.length - 1; i++) for (let j = 0; j < FF.length - 1; j++) { const a = G[i][j], b = G[i][j + 1], c = G[i + 1][j + 1], d = G[i + 1][j]; if (sx > 0) m.quad(a, d, c, b); else m.quad(a, b, c, d); }
}
// A blade that stands in the middle plane of the body: its stations [z, top, bottom, half its thickness], a
// closed body with an edge above and below. lo: where between bottom and top it is thickest (near 0 a ridge
// that rises broadly out of the back, 0.5 a fin)
function tmBlade(m, P, aux, lo) {
  erLoft(m, P.map(([z, t, b, w]) => { const h = t - b, y1 = b + h * (lo + 0.5 * (1 - lo)), y2 = b + h * lo; return [[0.1 * w, t, z], [0.72 * w, y1, z], [w, y2, z], [0.45 * w, b, z], [-0.45 * w, b, z], [-w, y2, z], [-0.72 * w, y1, z], [-0.1 * w, t, z]]; }), aux, true, true);
}
// One scale of the ridge of the trunk: it grows out of the ridge (top(z): its height) at z0, is h high near its
// rear end at z1 and ends there in a free edge over the next scale. A cap with a narrow round back, its two sides
// drawn down over the upper ends of the scutes (Robertson 1938, part II, p. 284: "A row of capping scales ...
// fitting over the dorsal ends of the transversely elongated lateral scutes"; "sharply convex"). w: half its width
// at its foot. T: its stations [how far along, how high, how wide], in shares
function tmScale(m, top, z0, z1, h, w, T) {
  erLoft(m, T.map(([t, e, f], k) => {
    const z = z0 + (z1 - z0) * t, r = top(z), y = r + h * e - (k ? 0 : 0.0015), q = w * f, d = 0.0045 + 0.4 * min(h, 0.012), a = min(0.0010, 0.22 * q);
    const S = [[a, y], [a + (q - a) * 0.24, r + (y - r) * 0.74], [a + (q - a) * 0.52, r + (y - r) * 0.34], [q, r - d * 0.45], [q * 1.12, r - d - 0.004]];
    return [...S.map(([x, v]) => [x, v, z]), ...S.reverse().map(([x, v]) => [-x, v, z])];
  }), 0.36, true, true);
}
// how large the scutes stand out of the trunk at z: less and less toward the tail, and pressed down where the
// shield lies over them
const tmStand = (z) => clamp((z + 0.52) / 0.42, 0.25, 1) * mix(1, 0.25, sstep(0.068, 0.092, z));
// One scute of a flank (sg 1 the right one, -1 the left): from z0 back over l, between the angles f0 and f1 round
// the trunk. A plate of its own that lies like a tile: its front under the one before it, its upper end under the
// row above it (it dips below the skin of the trunk there, so that nothing of it comes through), its rear edge and
// its lower end free, rounded and of a thickness; the rear edge is drawn forward at its two ends (Robertson:
// "elongated, narrow, with straight or slightly curved anterior and posterior margins and pointed ends"). b: how
// high its row lies, h: how high it rises over that. low: the lowest row, whose lower end runs out on the belly
function tmScute(m, sg, z0, l, f0, f1, b, h, low, e) {
  // (tl: how far it stands aslant, ww: its free edge is worn, a little in and out along it)
  const tl = 0.34 * (seaFr(e * 13.7) - 0.5), ww = (j) => 0.10 * (seaFr(e * 91.3 + j * 0.618) - 0.6);
  const Q = low ? [-1, -0.7, -0.35, 0, 0.4, 0.75, 1] : [-1, -0.94, -0.8, -0.55, -0.1, 0.4, 0.75, 1], n = Q.length;
  const R = [[0, -0.1, 0.252], [0.36, 0.52, 0.28], [0.70, 0.88, 0.307], [0.90, 1, 0.325], [0.975, 0.90, 0.330], [1, 0.62, 0.331], [1, 0.1, 0.21]].map(([t, e1, au]) => Q.map((q, j) => {
    const z = z0 - l * (t * (1 - 0.34 * pow(abs(q), 3)) + (0.35 + 0.65 * t) * tl * q * (1 - 0.6 * q * q) + sstep(0.8, 1, t) * ww(j)), up = sstep(0.45, 1, q), k = tmStand(z);
    const y = (b + h * e1 * (low ? 1 - 0.7 * sstep(-0.5, -1, q) : q < -0.97 ? 0.05 : 1)) * (1 - up) + (b - 0.0034) * up, p = tmSide(z, f0 + (f1 - f0) * (q + 1) / 2, k * y);
    return m.v(sg * p[0], p[1], p[2], au);
  }));
  for (let a = 0; a < R.length - 1; a++) for (let j = 0; j < n - 1; j++) { if (sg > 0) m.quad(R[a][j], R[a + 1][j], R[a + 1][j + 1], R[a][j + 1]); else m.quad(R[a][j], R[a][j + 1], R[a + 1][j + 1], R[a + 1][j]); }
}
// The tail fin: low, on the last 0.17, the web mostly below the scaled axis and behind it (the sources disagree on
// its shape: nearly straight, with small scales). One body with the trunk: over the axis it is as thick as the
// trunk and thins out from there into the web, whose edge is 0.1 mm thick and not quite even
function tmFin(m) {
  const S = [[-0.322, 0.0610, 0.0190], [-0.345, 0.0605, 0.0135], [-0.375, 0.0598, 0.0070], [-0.410, 0.0596, 0.0034], [-0.440, 0.0600, 0.0040], [-0.465, 0.0592, 0.0100], [-0.484, 0.0560, 0.0190], [-0.496, 0.0490, 0.0290], [-0.500, 0.0410, 0.0360]];
  const n = 22, L = [0, 0.05, 0.14, 0.27, 0.41, 0.55, 0.69, 0.82, 0.93, 1], R = [];
  for (let k = 0; k <= n; k++) {
    const [z, y1, y0] = tmCr(S, k / n * (S.length - 1)), j1 = 0.0020 * (seaFr(k * 0.618 + 0.3) - 0.5) * (k % 2 ? 1 : -1), j0 = 0.0040 * (seaFr(k * 0.755) - 0.5) * sstep(0, 6, k), t = tmCr(TM_T, tmU(TM_T, max(z, -0.478))), off = sstep(-0.500, -0.470, z), W = t[1] * off;
    const top = y1 + j1, bot = y0 + j0, side = L.map((s) => { const y = mix(top, bot, s), d = (y - t[4]) / max(y > t[4] ? t[2] : t[3], 0.006), w = (0.0011 + 0.78 * W * exp(-1.1 * pow(abs(d), 2.2))) * (s === 0 || s === 1 ? 0.55 : 1); return [w, y, z, 0.48 + 0.25 * exp(-max(w - 0.0005, 0) / 0.0016)]; });
    R.push([...side, ...side.map(([x, y, zz, a]) => [-x, y, zz, a]).reverse()]);
  }
  erLoft(m, R, (_, p) => p[3] ?? 0.7, true, true);
}
// where an eye is: the middle of its ball and the way it looks (straight up, a little outward)
const tmEye = () => { const o = tmOn(TM.eye[0], TM.eye[1], 1); TM.ec = tmAt(o, 0, 0, -TM.ed); TM.en = o.n; return o; };

function meshTremataspis(lo) {
  const m = new Mesh(); m.nn = [];
  // --- the shield: one box round head and trunk, above and below (Robertson 1938: "a single box-like
  // encasement"). It ends at the rear in a worn, rounded edge 0.3 mm thick, with the dark inside of the box behind it
  // (64 even steps round it: what stands on the shield is built on the surface of the formula, and a coarser skin
  // would lie up to 0.2 mm under that)
  const NS = lo ? 1 : 3, F = lo ? erAng(12) : Array.from({ length: 64 }, (_, k) => k / 64 * TAU), n = TM_S.length - 1, R = [];
  for (let j = 0; j <= n * NS; j++) R.push(F.map((f) => tmShield(j / NS, f)));
  const last = R[R.length - 1], cy = TM.yr, inn = (sc, dz) => last.map((p) => [p[0] * sc, cy + (p[1] - cy) * sc, p[2] + dz]);
  R.push(inn(0.990, -0.0016), inn(0.972, -0.0024), inn(0.954, -0.0014), inn(0.945, 0.003), inn(0.93, 0.04));
  erLoft(m, R, (k) => (k > n * NS + 3 ? -0.5 : k > n * NS ? (lo ? 0.04 : 0.02) : lo ? 0.04 : 0), true, true);
  const ridge = (z) => { const t = tmCr(TM_T, tmU(TM_T, z)); return t[4] + t[2]; };
  if (lo) {
    const N2 = erAng(8), R2 = []; for (let j = 0; j < TM_T.length; j++) R2.push(N2.map((f) => tmTrunk(j, f))); erLoft(m, R2, 0.3, true, true);
    tmBlade(m, [[-0.330, 0.058, 0.020, 0.004], [-0.370, 0.060, 0.008, 0.0032], [-0.410, 0.060, 0.003, 0.003], [-0.450, 0.060, 0.005, 0.0028], [-0.480, 0.057, 0.016, 0.0024], [-0.500, 0.042, 0.035, 0.0014]], 0.55, 0.5);
    tmBlade(m, [[0.100, ridge(0.10) + 0.009, ridge(0.10) - 0.01, 0.008], [0.020, ridge(0.02) + 0.009, ridge(0.02) - 0.01, 0.007], [-0.068, ridge(-0.068) + 0.021, ridge(-0.068) - 0.01, 0.0055], [-0.085, ridge(-0.085) + 0.024, ridge(-0.085) - 0.01, 0.005], [-0.160, ridge(-0.16) + 0.004, ridge(-0.16) - 0.008, 0.004]], 0.36, 0.1);
    return m;
  }
  tmScallops(m, 1); tmScallops(m, -1);
  // --- the trunk comes out of the box and fills its opening. What is seen of it are its scutes: three rows on each
  // flank, the middle ones tall and narrow, each row lying over the upper ends of the one below it, 28 from the
  // shield to the fin (an estimate between the 25 and the 32 of two drawings), shorter toward the tail, the first
  // of them half under the rim of the shield. No two are quite as long or as high
  { const F2 = erAng(16); erLoft(m, Array.from({ length: 23 }, (_, j) => { const z = 0.135 - 0.613 * j / 22; return F2.map((f) => tmSide(z, f, -0.0036 * tmStand(z))); }), 0.3, true, true); }
  for (const sg of [1, -1]) for (const [f0, f1, ph, b, r] of [[-1.52, -0.28, 0.27, -0.0022, 0], [-0.42, 0.70, 0, -0.0011, 1], [0.56, 1.46, 0.5, 0, 2]]) {
    for (let j = 0, z = 0.112; j < 29; j++) {
      const p = 0.0245 - 0.00035 * j, e = seaFr(j * 0.618 + r * 0.37 + sg * 0.13), z0 = z - ph * p;
      if (z0 > -0.448) tmScute(m, sg, z0, p * (1.38 + 0.16 * e), f0, f1, b, 0.0021 + 0.0017 * seaFr(e * 7.7), r === 0, e);
      z -= p * (0.82 + 0.36 * seaFr(j * 0.377 + 0.2 + r * 0.29));
    }
  }
  tmFin(m);
  // --- the row of small uneven knobs along the crest ("with row of small tubercles along it")
  for (const [z, r, h] of [[0.213, 0.0070, 0.0017], [0.190, 0.0050, 0.0012], [0.166, 0.0062, 0.0016], [0.146, 0.0074, 0.0021], [0.128, 0.0056, 0.0015], [0.111, 0.0064, 0.0018]]) tmKnob(m, tmOn(0, z, 1), r, h, 0.22, 0);
  // --- the knobs of the back behind the eyes ("Numerous dorsal tubercles, often asymmetrical": small, in loose
  // pairs), and the tiny ones on the rise before the eyes ("Antorbital elevation with small tubercles
  // surmounting it")
  for (const [x, z, r, h] of [[0.004, 0.345, 0.0062, 0.0030], [0.030, 0.322, 0.0055, 0.0026], [-0.033, 0.326, 0.0050, 0.0024], [0.022, 0.288, 0.0060, 0.0029], [-0.019, 0.283, 0.0056, 0.0027],
    [0.050, 0.290, 0.0048, 0.0022], [-0.053, 0.296, 0.0046, 0.0021], [0.040, 0.250, 0.0050, 0.0023], [-0.043, 0.247, 0.0052, 0.0024], [0.016, 0.252, 0.0045, 0.0020], [-0.012, 0.243, 0.0044, 0.0020],
    [0.011, 0.468, 0.0030, 0.0010], [-0.010, 0.470, 0.0032, 0.0011], [0.001, 0.4775, 0.0027, 0.0009]]) tmKnob(m, tmOn(x, z, 1), 1.9 * r * (0.7 + 0.7 * seaFr(x * 419 + z * 263)), h * (0.75 + 0.5 * seaFr(x * 317 + z * 151)), 0.04 + 0.2 * seaFr(x * 731 + z * 377), TAU * seaFr(x * 173 + z * 911));
  // --- the eyes: close together on top, in the front fifth of the shield. Each opening has a low soft lip,
  // and from it soft skin closes in on the ball of the eye, whose top stands a little out of it (its opening, and
  // the pineal plate between the two, are the shader's)
  const LIP = [2, 1.75, 1.5, 1.25, 1.1, 1], LIP2 = [1.9, 1.5, 1.2, 1];
  for (const sx of [1, -1]) {
    const o = tmOn(sx * TM.eye[0], TM.eye[1], 1);
    tmHole(m, o, TM.er, TM.er, 0.0014, 0.010, -0.3, 28, 1, LIP, true);
    ball(m, tmAt(o, 0, 0, -TM.ed), TM.eb, -1, 28, 16);
  }
  // --- the nose pit before them, on the midline: an oval ridge, a narrow pit in it (T. mammillata:
  // "Circum-nasal ridge oval, elevated. Fossa oval and narrow."). Below: the mouth, and the gill openings, small
  // holes with a low lip
  const [, no, mo, ...gi] = TM_OPEN;
  tmHole(m, tmOn(no[0], no[1], 1), no[3], no[2], 0.0012, 0.010, -0.7, 20, 1, LIP);
  tmHole(m, tmOn(mo[0], mo[1], -1), mo[3], mo[2], 0.0012, 0.009, -0.8, 20, -1, LIP);
  for (const sx of [1, -1]) for (const [x, z, rx, rz] of gi) tmHole(m, tmOn(sx * x, z, -1), rz, rx, 0.0009, 0.010, -0.6, 14, -1, LIP2);
  // --- the ridge of the back behind the shield, a row of scales that each lie over the next: it runs on from the
  // crest, whose end lies over the first of them, rises to the low keel that stands where other fish have a fin
  // (0.51 to 0.65 from the snout, 0.024 high; Robertson 1938, p. 185: "the anterior scutes of the dorsal ridge
  // formed a distinct elevation, ending with an elongated scute"), and goes on small to the fin (Patten 1913: a
  // saw-tooth outline). Each rises to its free rear edge; the long one is "high anteriorly and sloping posteriorly"
  const UPS = [[0, 0.10, 0.7], [0.28, 0.44, 0.95], [0.58, 0.80, 1], [0.84, 0.98, 0.97], [0.96, 1, 0.88], [1, 0.82, 0.78], [1, 0.22, 0.70]];
  const DOWN = [[0, 0.40, 0.9], [0.05, 0.78, 1], [0.12, 0.96, 1], [0.20, 1, 1], [0.32, 0.93, 0.98], [0.46, 0.78, 0.94], [0.60, 0.57, 0.88], [0.74, 0.38, 0.8], [0.88, 0.17, 0.66], [1, 0.03, 0.4]];
  for (const [z0, z1, h, w] of [[0.114, 0.077, 0.0112, 0.0098], [0.089, 0.051, 0.0108, 0.0094], [0.063, 0.026, 0.0106, 0.0088], [0.038, 0.000, 0.0114, 0.0082], [0.012, -0.026, 0.0136, 0.0076], [-0.013, -0.052, 0.0168, 0.0070], [-0.039, -0.079, 0.0208, 0.0066]]) tmScale(m, ridge, z0, z1, h, w, UPS);
  tmScale(m, ridge, -0.063, -0.162, 0.0240, 0.0086, DOWN.map(([t, e, f], k) => [t, e * (1 + 0.07 * (seaFr(k * 0.618 + 0.4) - 0.5) * (k > 2 ? 1 : 0)), f]));
  for (let z = -0.148, k = 0; z > -0.43; k++) { const l = 0.030 - 0.02 * (-0.148 - z) + 0.005 * seaFr(k * 0.618); tmScale(m, ridge, z, z - l, 0.0068 + 0.012 * (z + 0.148), max(0.0056 + 0.011 * (z + 0.148), 0.0024), UPS); z -= l * 0.72; }
  return m;
}
// (the normals that the parts on the shield bring with them, those of the triangles for all the rest)
const tmBuild = (lo) => { const m = meshTremataspis(lo); let k = 0; return m.build((x, y, z, a, b, c) => m.nn[k++] || [a, b, c]); };
tmEye();

// ---------------------------------------------------------------- what it does (the numbers)
// v0, v1: how fast it swims (m/s; no source gives a speed: 1.6 to 2.6 lengths a second, an estimate); ta: the
// seconds it takes to get going and to stop; stride: the lengths it goes with one beat of its tail (after a
// tadpole, an estimate); hc0, hc1: how high its belly is over the mud as it swims (m); d1: the way over which it
// rises and comes down (m); tin, tout: the seconds one takes to dig in and to shake itself free; dep: how deep
// it lies then (lengths: the rim 4 mm under the mud, the top of the back and the eyes over it); y0: its belly
// over the mud at rest; far: how far it is drawn (m); shk, sha: how often it shakes a second, and how far (rad)
const TMF = { v0: 0.16, v1: 0.08, ta: 0.4, stride: 0.45, hc0: 0.014, hc1: 0.018, d1: 0.2, tin: 2.6, tout: 1.5, dep: 0.105, y0: 0.002, far: 14, shk: 705 / 128, sha: 0.14 };
// (the numbers its stops are thrown with: a fixed list, so that the shader and JavaScript multiply the same)
const TM_KS = [19.9, 23.3, 27.1, 29.9, 33.7, 37.3], TM_KR = [41.3, 43.9, 47.7, 53.3, 59.1, 61.7];

// ---------------------------------------------------------------- shaders
const S_TREMA = /*wgsl*/`
const TM_KS = array<f32, 6>(${TM_KS.map(erF).join(',')});
const TM_KR = array<f32, 6>(${TM_KR.map(erF).join(',')});
// What one fish is, from its instance. a = the middle of its loop (x, the floor there, z) and how far it gets
// from there; b = the angle its loop is turned by, the radius of the loop (m), its length (m), and in one
// number its seed (the fraction) and three things: 1 it digs in, 2 it swims its loop the other way, 4 its loop
// has three bulges and not two.
// Its way is one closed loop on the mud, as long as a circle of its radius: the way it heads turns once round
// and sways A to either side of that, k times a round. Such a loop closes, and a metre of way along it is a
// metre over the ground to a part in two hundred (J: the first terms of its Fourier series). On it lie n places
// where it rests (tmStop: the way of the round at each); tmRest: the seconds it rests there. One that digs lies
// dug in at the first of them. v: its speed; hc: how high it swims; S, C: the metres and the seconds of a
// round; lam: the way of one beat of its tail (a round is a whole number of them)
struct TmW { sd: f32, L: f32, R: f32, b0: f32, dir: f32, dig: f32, k: f32, A: f32, psi: f32, J: vec3f, n: f32, v: f32, hc: f32, S: f32, lam: f32, C: f32 };
fn tmStop(w: TmW, j: i32) -> f32 {
  if (j <= 0) { return 0.; }
  if (f32(j) > w.n - .5) { return w.S; }
  return w.S * (f32(j) + .4 * (seaH(w.sd, TM_KS[j]) - .5)) / w.n;
}
fn tmRest(w: TmW, j: i32) -> f32 {
  let h = seaH(w.sd, TM_KR[j]);
  if (w.dig > .5 && j == 0) { return 50. + 100. * h; }
  return 3. + 11. * h * h;
}
fn tmOf(a: vec4f, b: vec4f) -> TmW {
  var w: TmW; let c = floor(b.w); let s = b.w - c; let c2 = floor(c * .5); let c4 = floor(c * .25);
  w.sd = s; w.L = b.z; w.R = b.y; w.b0 = b.x;
  w.dig = c - 2. * c2; w.dir = 1. - 2. * (c2 - 2. * c4); w.k = 2. + c4;
  w.A = (.5 + .4 * seaH(s, 11.1)) / w.k; w.psi = TAU * seaH(s, 13.7);
  let A2 = w.A * w.A;
  w.J = vec3f(1. - A2 * .25 + A2 * A2 / 64., w.A * (.5 - A2 / 16. + A2 * A2 / 384.), A2 * (.125 - A2 / 96.));
  w.S = TAU * w.R; w.n = clamp(round(w.S / (.75 + .5 * seaH(s, 17.3))), 3., 6.);
  w.v = ${erF(TMF.v0)} + ${erF(TMF.v1)} * seaH(s, 7.3); w.hc = ${erF(TMF.hc0)} + ${erF(TMF.hc1)} * seaH(s, 9.7);
  w.lam = w.S / round(w.S / (${erF(TMF.stride)} * w.L));
  var C = w.S / w.v;
  for (var j = 0; j < 6; j++) { if (f32(j) > w.n - .5) { break; } C += tmRest(w, j) + ${erF(TMF.ta)}; }
  w.C = C;
  return w;
}
// the loop at the angle u of its round: where it is (x and z from its middle, in radii) and the way it heads
// there (not quite a unit vector)
fn tmLoop(u: f32, w: TmW) -> vec4f {
  var P = vec2f(0.); var D = vec2f(0.);
  for (var e = -2; e <= 2; e++) {
    let fe = f32(e); let mm = 1. + fe * w.k; let ae = abs(fe);
    let Je = select(select(w.J.z, w.J.y, ae < 1.5), w.J.x, ae < .5) * select(1., -1., e == -1);
    let ph = mm * u + fe * w.psi; let cs = cos(ph); let sn = sin(ph);
    P += Je / mm * vec2f(sn, 0. - cs); D += Je * vec2f(cs, sn);
  }
  let c0 = cos(w.b0); let s0 = sin(w.b0); let pz = P.y * w.dir; let dz = D.y * w.dir;
  return vec4f(c0 * P.x - s0 * pz, s0 * P.x + c0 * pz, c0 * D.x - s0 * dz, s0 * D.x + c0 * dz);
}
// Where it is in its round at the time t. k: the place it rested at last; x: the seconds since it came to rest
// there, dw: how long it rests; y: the seconds since it swam on, mh: how long it swims to the next place; sk:
// the way of the round at that place, d: the way to the next; s: the way it has come in this round; vr: how
// fast it is (1: at its speed). One turn of its clock is one round, a whole number of 16384ths a second: exact
// for hours, and the same number here and in the zoo
struct TmT { k: i32, x: f32, dw: f32, y: f32, mh: f32, sk: f32, d: f32, s: f32, vr: f32 };
fn tmTime(t: f32, w: TmW) -> TmT {
  var o: TmT; let ta = ${erF(TMF.ta)};
  let kr = round(16384. / w.C) / 16384.;
  let T = fract(seaTurns(t, kr, 16384.) + seaH(w.sd, 67.3)) * w.C;
  var k = 0; var t0 = 0.; var u = 0.;
  for (var q = 0; q < 5; q++) {
    if (f32(q) > w.n - 1.5) { break; }
    u += tmRest(w, q) + (tmStop(w, q + 1) - tmStop(w, q)) / w.v + ta;
    if (T < u) { break; }
    k = q + 1; t0 = u;
  }
  let sk = tmStop(w, k); let d = tmStop(w, k + 1) - sk; let dw = tmRest(w, k);
  let x = T - t0; let y = x - dw; let mh = d / w.v + ta;
  o.s = sk + w.v * ta * (seaQ0(y / ta) - seaQ0((y - mh) / ta + 1.));
  o.vr = seaQ(y / ta) - seaQ((y - mh) / ta + 1.);
  o.k = k; o.x = x; o.dw = dw; o.y = y; o.mh = mh; o.sk = sk; o.d = d;
  return o;
}
// What it does at the time t (tools/motion.mjs asks this function; tmMove of JavaScript is its twin). p: the
// lowest point of its belly, its height counted from the mud; T: the way it heads; kl: how much its way bends
// in one length; bp, amp: the beat of its tail; fin.x: the angle of the shake of one that digs in or frees
// itself; bd: the metres its tail has beaten for. h: how high it swims; bur: how far it is dug in (0 to 1);
// H: the way it heads along the ground.
// It rests on the mud, swims on to the next place of its loop just over the mud (it rises over the first 20 cm
// and comes down over the last), and rests again. One that digs works itself into the mud at the first place of
// its round with quick shakes, lies there a minute or two with the top of its shield and its eyes showing, and
// shakes itself free (the sources think it burrowed; how is an estimate after fish that do)
struct TmMove { p: vec3f, T: vec3f, kl: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32, vr: f32, th: f32, bur: f32, h: f32, H: vec2f };
fn tmGo(a: vec4f, w: TmW, t: f32) -> TmMove {
  var m: TmMove; let q = tmTime(t, w); let u = q.s / w.R;
  let Q = tmLoop(u, w); let H = normalize(Q.zw);
  let fq = q.s - q.sk; let fr = q.d - fq; let d1 = min(${erF(TMF.d1)}, .4 * q.d); let hm = min(w.hc, .22 * d1);
  let hq = hm * (seaQ(fq / d1) - seaQ(1. - fr / d1));
  m.th = .7 * atan(hm / d1 * (seaQ1(fq / d1) - seaQ1(1. - fr / d1)));
  var bur = 0.; var sh = 0.;
  if (w.dig > .5 && q.k == 0) {
    bur = ss(.3, ${erF(TMF.tin)}, q.x) * (1. - ss(q.dw - ${erF(TMF.tout)}, q.dw - .2, q.x));
    sh = ss(.15, .6, q.x) * (1. - ss(${erF(TMF.tin - 0.7)}, ${erF(TMF.tin)}, q.x)) + ss(q.dw - ${erF(TMF.tout + 0.1)}, q.dw - ${erF(TMF.tout - 0.3)}, q.x) * (1. - ss(q.dw - .45, q.dw - .05, q.x));
  }
  m.bur = bur; m.h = hq; m.vr = q.vr; m.H = H;
  m.fin = vec2f(${erF(TMF.sha)} * sh * sin(TAU * (seaTurns(t, 705. / 128., 128.) + seaH(w.sd, 71.3))), 0.);
  m.kl = (0. - w.dir) * w.L / w.R * (1. + w.A * w.k * cos(w.k * u + w.psi)) * q.vr;
  m.bp = TAU * fract(q.s / w.lam); m.amp = q.vr; m.mo = 0.; m.rb = 0.; m.bd = q.s;
  let ct = cos(m.th);
  m.T = vec3f(H.x * ct, sin(m.th), H.y * ct);
  m.p = vec3f(a.x + w.R * Q.x, w.L * ${erF(TMF.y0)} + hq - bur * ${erF(TMF.dep)} * w.L, a.z + w.R * Q.y);
  return m;
}
fn tmMove(a: vec4f, b: vec4f, t: f32) -> TmMove { return tmGo(a, tmOf(a, b), t); }
// One point of the body in its own space, as it is bent. The shield does not bend: it swings a few degrees
// against the tail, about its rear edge (the recoil of a fish with no fins to steady it), and with the shake.
// The root of the trunk, which fills the opening, goes with it, and over the next tenth of a length the trunk
// takes the turn up: a neck that bends, no joint. The trunk bends: a wave runs back along it and grows from
// nothing at the shield to its end; it lies along the bend of its way; at rest it lies in a slight curve of its
// own; and in the shake it lashes against the shield
struct TmSkin { l: vec3f, n: vec3f };
fn tmSkin(ip: vec3f, nr: vec4f, w: TmW, m: TmMove) -> TmSkin {
  var o: TmSkin; var l = ip; var n = nr.xyz; let tl = step(.2, nr.w);
  let ZJ = ${erF(TM.zj)}; let LT = ${erF(TM.zj + 0.5)};
  let tb = sat((ZJ - l.z) / LT);
  let e4 = sat(4. * tb);
  let A = m.amp * (.010 * e4 * e4 * (3. - 2. * e4) + .105 * tb * tb); let ph = m.bp - 6.3 * tb;
  let B = .5 * m.kl * LT * LT + (seaH(w.sd, 79.3) - .5) * .10 * (1. - m.vr) - 1.5 * m.fin.x * LT;
  let sl = (m.amp * (.24 * e4 * (1. - e4) + .21 * tb) * sin(ph) - A * 6.3 * cos(ph) + 2. * B * tb) * (0. - tl / LT);
  l.x += tl * (A * sin(ph) + B * tb * tb);
  // (one that is dug in lies with its trunk under the mud: only the top of the shield and the eyes show)
  l.y -= tl * m.bur * m.bur * .092 * ss(0., .075, tb);
  n = vec3f(n.x + sl * n.z, n.y, n.z - sl * n.x);
  let rc = ((1. - tl) + tl * ss(ZJ - .11, ZJ - .008, ip.z)) * (m.fin.x - .045 * m.amp * sin(m.bp + .6));
  let cr = cos(rc); let sr = sin(rc); let zc = l.z - ZJ;
  o.l = vec3f(l.x * cr + zc * sr, l.y, zc * cr - l.x * sr + ZJ);
  o.n = vec3f(n.x * cr + n.z * sr, n.y, n.z * cr - n.x * sr);
  return o;
}
@vertex fn vsTrema(i: VI) -> VO {
  var o: VO;
  let w = tmOf(i.a, i.b); let m = tmGo(i.a, w, g.cam.w); let L = w.L; let k = tmSkin(i.p, i.n, w, m);
  let S = vec3f(m.H.y, 0., 0. - m.H.x); let Up = cross(m.T, S);
  // (it grows small before it is left out: no fish pops)
  let cc = vec3f(m.p.x, sgFloor(m.p.xz) + m.p.y + .06 * L, m.p.z);
  let fo = 1. - ss(${erF(TMF.far - 2.5)}, ${erF(TMF.far - 0.3)}, distance(g.cam.xyz, cc));
  let gv = (dodge(cc, .35 * L + 2. * g.fwd.w, 1., .06 * L) - cc).xz;
  let v = (S * k.l.x + Up * k.l.y + m.T * k.l.z) * (L * fo);
  let xz = m.p.xz + gv + v.xz; let gy = sgFloor(xz);
  // (nothing of it goes under the mud while it swims and rests: where it tips up as it leaves the ground, the
  // end of its tail drags. One that is dug in lies under it)
  let wy = max(m.p.y + v.y, L * fo * (.0015 + .3 * max(k.l.y, 0.)) - m.bur);
  let wp = vec3f(xz.x, gy + wy, xz.y);
  o.cp = g.vp * vec4f(wp, 1.); o.wp = wp;
  o.n = S * k.n.x + Up * k.n.y + m.T * k.n.z;
  o.op = i.p; o.sd = w.sd + 2. * round(m.bur * 64.); o.lt = i.n.w;
  return o;
}
// Its shadow on the mud: one soft strip along the shield and the trunk, bent as they are (the mesh: x how far to
// the side, y -1 to 1 across it, z the place along the body). Sharp and dark while it lies on the mud, moved away from
// the sun and wider as it swims, faint over one that is dug in
@vertex fn vsTmShadow(i: VI) -> VO {
  var o: VO;
  let w = tmOf(i.a, i.b); let m = tmGo(i.a, w, g.cam.w); let L = w.L; let up = sat(m.h / .05);
  let S = vec2f(m.H.y, 0. - m.H.x); let k = tmSkin(vec3f(0., .06, i.p.z), vec4f(0., 1., 0., select(0., .3, i.p.z < ${erF(TM.zj)})), w, m);
  let cc = vec3f(m.p.x, sgFloor(m.p.xz) + m.p.y + .06 * L, m.p.z);
  let gv = (dodge(cc, .35 * L + 2. * g.fwd.w, 1., .06 * L) - cc).xz;
  let xz = m.p.xz + gv + L * (S * (k.l.x + i.p.x * (1. + .4 * up) + .012 * i.p.y * up) + m.H * k.l.z) - g.sun.xz / g.sun.y * max(m.p.y + .05 * L, 0.);
  let wp = vec3f(xz.x, sgFloor(xz) + .003 - .0024 * m.bur, xz.y);
  o.cp = g.vp * vec4f(wp, 1.); o.wp = wp; o.n = vec3f(m.bur, 1., 0.); o.op = i.p;
  o.sd = (1. - .55 * up) * (1. - .8 * m.bur) * (1. - ss(${erF(TMF.far - 6)}, ${erF(TMF.far - 1.5)}, distance(wp, g.cam.xyz))); o.lt = up;
  return o;
}
@fragment fn fsTmShadow(i: VO) -> @location(0) vec4f {
  // (an oval under the shield, a strip under the trunk, both soft all round)
  let z = i.op.z; let so = mix(.64, .15, i.lt);
  let a1 = 1. - ss(so, 1., length(vec2f(i.op.x / .19, (z - .28) / .27)));
  let a2 = (1. - ss(so, 1., abs(i.op.x) / (.080 - .055 * ss(.1, -.4, z)))) * ss(-.5, -.42, z) * ss(.24, .10, z) * ss(.4, 0., i.n.x);
  let a = .5 * i.sd * (1. - (1. - a1) * (1. - a2)) * shadow1(i.wp + vec3f(0., .25, 0.));
  return vec4f(fog(vec3f(0.), i.wp, zone(i.wp)) * a, a);
}
// The mud as the ground has it: its tone (look.js) and its light
fn tmMudAlb(uv: vec2f) -> vec3f {
  let big = textureSample(tD, sR, uv * .012).a; let big2 = textureSample(tD, sR, (uv + 41.) * .03).a;
  let fb = textureSample(tD, sR, uv * .43).a; let fc = textureSample(tD, sR, uv * 1.9).a;
  return mix(MUD0, MUD1, sat(big * 1.3 - .15 + (fb - .5) * .4)) * (.92 + .14 * fc) * (.93 + .14 * ss(.3, .7, big2)) * 1.03;
}
fn tmMudLit(alb: vec3f, n: vec3f, wp: vec3f) -> vec3f {
  let z = zone(wp); let vv = vol(wp); let E = sunE(wp.y, z) * shadow1(wp + vec3f(0., .3, 0.));
  return alb * (E * (.10 + caus(wp, distance(wp, g.cam.xyz)) * 2.5) * sat(dot(n, g.sun.xyz)) + (amb(wp, n, vv.g, z) + side(wp, n, sat((vv.r - .5) * 2.7), z)) * .74);
}
// The mud that one which digs itself in pushes up (an estimate, after living fish that lie in the mud: what their
// shakes throw up stays heaped on and round them). It lies against the shield and over part of its edge, in lumps,
// higher here and lower there, least before the eyes and most behind, where it covers the root of the trunk, and
// runs out on the mud. When the fish has shaken itself free it slides into the hollow and slumps within seconds.
// q: a place beside the fish (lengths: x to its side, y ahead); d: how far outside the outline of its shield (below
// 0 inside it); fr: how far it has slid in. Returns the height over the mud in lengths
fn tmHeapH(q: vec2f, d: f32, sd: f32, fr: f32) -> f32 {
  let s = vec3f(sd * 40., 3., sd * 17.);
  let a = vn(vec3f(q.x * 9., 0., q.y * 9.) + s);
  let b = vn(vec3f(q.x * .8 - q.y * .6, 0., q.x * .6 + q.y * .8) * 24. + s);
  let c = vn(vec3f(q.x * .5 + q.y * .87, 0., q.x * .87 - q.y * .5) * 58. + s);
  let u = sat(d / (.055 + .085 * a));
  let h0 = mix(.019, .011, ss(.33, .46, q.y)) + .026 * ss(.18, .08, q.y);
  let h = h0 * (.35 + .75 * b + .55 * a) * (1. - u) * (1. - u) * (1. + .9 * u) + .0050 * ss(.45, .95, c) * ss(1., .15, u) * ss(.47, .38, q.y);
  return h * (1. - fr * (.30 + .42 * ss(.012, -.05, d)));
}
// how deep the hollow is that the fish leaves, at the place q beside it and d outside its outline (lengths)
fn tmHollow(q: vec2f, d: f32) -> f32 {
  return 0. - .034 * ss(.006, -.050, d) - .016 * ss(.040, .012, abs(q.x)) * ss(-.080, -.030, q.y) * ss(.105, .070, q.y);
}
// Loose crumbs of mud on a plane: x how high one stands at a place (0 none, 1 the top of one), y which it is. some:
// how much of the ground they cover
fn tmCrumb(q: vec2f, some: f32) -> vec2f {
  let c = tmCell(q); let r = .20 + .34 * fract(c.z * 7.13);
  let h = max(1. - c.x * c.x / (r * r), 0.) * ss(.03, .30, c.y - c.x); return vec2f(ss(0., .14, some - fract(c.z * 31.7)) * h * h * (3. - 2. * h), c.z);
}
// Two kinds draw it from one mesh (meshTmHeap): what is mound while the fish lies in it is solid (so); its skirt,
// and all of it once the fish has gone, is laid over the mud and thins out to nothing
fn tmHeapV(i: VI, so: bool) -> VO {
  var o: VO;
  let w = tmOf(i.a, i.b); let q = tmTime(g.cam.w, w); let L = w.L; let there = q.x < q.dw; let skirt = i.n.w < .4;
  o.cp = vec4f(0., 0., 2., 1.); o.wp = vec3f(0.); o.n = vec3f(0., 1., 0.); o.op = i.p; o.sd = 0.; o.lt = 0.;
  if (w.dig < .5 || q.k != 0 || (there && !skirt) != so) { return o; }
  let Q = tmLoop(0., w); let H = normalize(Q.zw); let S = vec2f(H.y, 0. - H.x); let c = i.a.xz + w.R * Q.xy;
  let cc = vec3f(c.x, sgFloor(c) + ${erF(TMF.y0 + 0.06 - TMF.dep)} * L, c.y); let dc = distance(g.cam.xyz, cc);
  let up = ss(.35, ${erF(TMF.tin)}, q.x); let gone = sat((q.x - q.dw) / min(q.mh, 4.5));
  if (up <= 0. || gone >= 1. || dc > ${erF(TMF.far - 0.3)}) { return o; }
  let fr = ss(-.7, 1.6, q.x - q.dw); let out = 1. - ss(${erF(TMF.far - 4)}, ${erF(TMF.far - 1)}, dc);
  // (the mesh carries d as its height, so its normal says which way d grows)
  let nn = i.n.xyz * sign(i.n.y + .0001); let gd = vec2f(0. - nn.x, 0. - nn.z) / max(nn.y, .05); let d = i.p.y;
  let e = .004; let am = up * (1. - .7 * gone) * out;
  let h0 = tmHeapH(i.p.xz, d, w.sd, fr); let px = i.p.xz + vec2f(e, 0.); let pz = i.p.xz + vec2f(0., e);
  // (hol: the hollow the fish leaves, in the shape of its shield and of the root of its trunk. It is there in the light
  // on it: nothing can be drawn under the ground)
  let hol = ss(-.2, 1.2, q.x - q.dw); let v0 = tmHollow(i.p.xz, d) * hol;
  let hx = tmHeapH(px, d + e * gd.x, w.sd, fr) + tmHollow(px, d + e * gd.x) * hol / max(am, .1); let hz = tmHeapH(pz, d + e * gd.y, w.sd, fr) + tmHollow(pz, d + e * gd.y) * hol / max(am, .1);
  let nb = normalize(vec3f((h0 + v0 / max(am, .1) - hx) / e * am, 1., (h0 + v0 / max(am, .1) - hz) / e * am));
  // (it grows out from under the fish)
  let qq = i.p.xz - gd * (max(d, 0.) * (1. - up));
  let xz = c + (dodge(cc, .35 * L + 2. * g.fwd.w, 1., .06 * L) - cc).xz + L * (S * qq.x + H * qq.y);
  // (inside the shield it keeps under the openings of the eyes and the nose, until the fish rises)
  let wp = vec3f(xz.x, sgFloor(xz) + L * (h0 * am - .035 * ss(0., -.036, d - mix(-.030, -.014, ss(.36, .44, i.p.z))) * (1. - ss(-1.1, -.4, q.x - q.dw))) + .0014 - .0019 * ss(.055, .145, d), xz.y);
  o.cp = g.vp * vec4f(wp, 1.); o.wp = wp; o.lt = d; o.op = vec3f(select(0., 1., so), fr, 0.);
  o.n = vec3f(S.x * nb.x + H.x * nb.z, nb.y, S.y * nb.x + H.y * nb.z);
  o.sd = ss(0., .25, up) * (1. - ss(.35, 1., gone)) * out;
  return o;
}
@vertex fn vsTmMound(i: VI) -> VO { return tmHeapV(i, true); }
@vertex fn vsTmHeap(i: VI) -> VO { return tmHeapV(i, false); }
@fragment fn fsTmHeap(i: VO) -> @location(0) vec4f {
  let fw = fwidth(i.wp.x) + fwidth(i.wp.z); let near = ss(.004, .0010, fw); let nea2 = ss(.0014, .0004, fw);
  // (soft lumps of 1 cm, and crumbs of 4 mm, 2 mm and 0.7 mm: mud that was pushed up breaks into pieces. The
  // further from the fish the fewer lie there, the last of them single on the bare mud)
  let k1 = fbm(i.wp * 105. + 3., 2); let k3 = vn(i.wp * 900.); let k2 = vn(i.wp * 260.); let q = i.wp.xz + .0030 * vec2f(k1 - .5, k2 - .5);
  let den = i.sd * ss(.150, .020, i.lt + .07 * (k1 - .5));
  let c1 = tmCrumb(q * 235., .31 * den); let c2 = tmCrumb(q * 520. + 9., .57 * den); var c3 = vec2f(0.);
  if (nea2 > 0.) { c3 = tmCrumb(q * 1300. + 5., .70 * den); }
  let n = skinRelief(normalize(i.n), i.wp, (.0009 * k1 * i.sd + .00020 * k2 * i.sd + .00060 * c1.x + .00017 * c2.x) * near + (.000035 * c3.x + .00002 * k3) * nea2);
  var alb = tmMudAlb(i.wp.xz) * (1. + near * (.20 * (k1 - .5) + .12 * (k2 - .5) + (.16 * c1.y - .05) * ss(0., .3, c1.x) + (.14 * c2.y - .06) * ss(0., .3, c2.x)) + .10 * nea2 * (k3 - .5));
  // (dark at the foot of each crumb; and little of the bright water above gets into the hollow that is left)
  alb *= 1. - near * (.12 * ss(.40, 0., c1.x) * step(.001, c1.x) + .08 * ss(.45, 0., c2.x) * step(.001, c2.x));
  alb *= 1. - .24 * i.sd * i.op.y * ss(.006, -.035, i.lt);
  // (seen flat it covers what is behind it as a bank of mud does: nothing of the body shows under its foot)
  let V = normalize(g.cam.xyz - i.wp); let a0 = i.sd * (1. - ss(.046, .140, i.lt + .05 * (k1 - .4)));
  let a = max(max(i.op.x, 1. - pow(max(1. - a0, 0.), 1. / clamp(V.y * 2.5, .10, 1.))), i.sd * near * ss(0., .5, max(c1.x, c2.x)));
  return vec4f(min(max(fog(tmMudLit(alb, n, i.wp), i.wp, zone(i.wp)), vec3f(0.)), vec3f(40.)) * a, a);
}
// The puff of lime mud where one digs itself in and where it shakes itself free (an estimate): six soft clouds,
// always turned to the viewer (aux: which), drawn by the fragment shader of the sea scorpion's puff. The
// instances are those that dig
@vertex fn vsTmPuff(i: VI) -> VO {
  var o: VO;
  let t = g.cam.w; let w = tmOf(i.a, i.b); let q = tmTime(t, w); let L = w.L; let j = round(i.n.w * 8.);
  o.cp = vec4f(0., 0., 2., 1.); o.wp = vec3f(0.); o.n = vec3f(0., 1., 0.); o.op = i.p; o.sd = 0.; o.lt = 0.;
  if (w.dig < .5 || q.k != 0) { return o; }
  let a1 = q.x - .45; let a2 = q.x - (q.dw - ${erF(TMF.tout - 0.15)});
  let age = select(a1, a2, a2 >= 0.) - .1 * j;
  if (age < 0. || age > 3.5) { return o; }
  let Q = tmLoop(0., w); let H = normalize(Q.zw);
  let h3 = vec3f(hs(j * 3.1 + w.sd * 91.), hs(j * 7.7 + w.sd * 37.), hs(j * 5.3 + w.sd * 53.));
  let c = i.a.xz + w.R * Q.xy + L * (H * ((h3.y - .5) * .9) + vec2f(H.y, 0. - H.x) * (select(-1., 1., fract(j * .5) > .25) * (.2 + .16 * h3.x)));
  let u = age / 3.5; let r = L * (.10 + .08 * h3.z) * (1. + 2. * sqrt(u));
  let ce = vec3f(c.x, sgFloor(c) + r * .4 + L * .12 * (1. - exp(-1.3 * age)) * (.6 + .8 * h3.z), c.y) + DRIFT * vec3f(1., 0., 1.) * (age * (.5 + .5 * sat(age / 1.2)));
  let V = normalize(ce - g.cam.xyz); let rt = normalize(cross(vec3f(0., 1., 0.), V)); let up = cross(V, rt);
  let wp = ce + (rt * (i.p.x * 1.4) + up * (i.p.y * .75)) * r;
  o.cp = g.vp * vec4f(wp, 1.); o.wp = wp;
  o.sd = .6 * ss(0., .12, u) * (1. - u) * (1. - u) * (.5 + .5 * h3.y) * (1. - ss(q.dw + q.mh - .6, q.dw + q.mh - .05, q.x)) * (1. - ss(${erF(TMF.far - 6)}, ${erF(TMF.far - 2)}, distance(ce, g.cam.xyz))); o.lt = h3.z;
  return o;
}
// the points of an uneven grid: how far the nearest and the second nearest are, and the number of the nearest
fn tmCell(p: vec2f) -> vec3f {
  let i = floor(p); let f = fract(p); var d1 = 9.; var d2 = 9.; var id = 0.;
  for (var yy = -1; yy <= 1; yy++) { for (var xx = -1; xx <= 1; xx++) {
    let o = vec2f(f32(xx), f32(yy)); let h = h33(vec3f(i + o, 7.)); let r = o + h.xy - f; let dd = dot(r, r);
    if (dd < d1) { d2 = d1; d1 = dd; id = h.z; } else if (dd < d2) { d2 = dd; }
  } }
  return vec3f(sqrt(d1), sqrt(d2), id);
}
// How far a place of the shield (ax from the midline, z) is from the middle of the nearest opening, in half widths of
// that opening: below 1 it is in it. up: on the back (else on the belly)
const TM_OP = array<vec4f, ${TM_OPEN.length}>(${TM_OPEN.map(([x, z, a, b]) => 'vec4f(' + [x, z, 1 / a, 1 / b].map(erF).join(',') + ')').join(',')});
fn tmOpen(ax: f32, z: f32, up: bool) -> f32 {
  var q = 9.;
  for (var k = select(2, 0, up); k < select(${TM_OPEN.length}, 2, up); k++) { let o = TM_OP[k]; q = min(q, length(vec2f((ax - o.x) * o.z, (z - o.y) * o.w))); }
  return q;
}
// half the width of the shield at z (TM_S as a formula), and the forms of its back, in lengths: a long low swelling
// along each side, a hollow between that and the middle, deepest beside the eyes, and two ridges that run back from
// the eyes and meet in the crest (Gaskell 1908, fig. 111, after Rohon; how high they stand is an estimate)
fn tmHalf(z: f32) -> f32 { let d = z - .28; return .150 * select(1. - 13. * d * d, sqrt(max(1. - 20.7 * d * d, .0004)), d > 0.); }
fn tmForm(ax: f32, z: f32) -> f32 {
  let r = ax / tmHalf(z); let a = ss(.47, .40, z) * ss(.10, .17, z);
  let d1 = (r - .66 - .13 * ss(.46, .32, z)) / .085; let d2 = (r - .47) / .17; let d3 = (ax - .0285 * sqrt(sat((z - .186) / .13))) / .0050;
  return .0022 * exp(0. - d1 * d1) * a - .0032 * exp(0. - d2 * d2) * a * ss(.14, .30, z) + .0012 * exp(0. - d3 * d3) * ss(.372, .345, z) * ss(.178, .200, z);
}
// one groove of a row of them: s the way along the row, one groove to each whole number
fn tmDash(s: f32) -> f32 { let c = fract(s); return ss(0., .22, c) * ss(.62, .40, c); }
// The surface. Shield and scutes are of polished bone (Denison 1947), seen under water: matte (rule L4). The brown
// is that of the fossil shields, "from very dark brown to light tan" (Robertson 1938): no source has the colour in
// life, and nothing supports a pattern, so there is none, only unevenness. Close up one sees what the sources
// describe: "under the lens ... low winding ridges and mounds ... but much fainter. The surface is dotted with minute
// circular openings"
// (Patten 1912, p. 290); the pores of T. mammillata are 13 to 15 to a square millimetre and 0.03 to 0.05 mm wide
// (Marss et al. 2022): one sees them from a hand's breadth. On the shield: five fields of small plates sunk a hair
// below it, each plate a low dome with shaded joints; the two pin pricks of the inner ear; the sense lines, short
// grooves one behind the other (an arc round the nose and the eyes, a row across behind them, a long row down each
// side: Denison 1951, fig. 29 A; Patten 1902, fig. 2); the pineal plate that joins the eyes; crest and edge worn
// paler, with the pits of the layer under it open; the swellings of the back (tmForm). Below: the window of the
// front third, closed by skin with small plates. On the trunk the scutes are plates of the mesh: here only the
// shade under the edge that lies over each, a stipple on their faces, and that no two are of one tone; fine rows of
// scales on the fin, which lets light through where it is thin. The eye: soft skin lies over the bony ball up to its
// oval opening, with the iris under a clear cornea
@fragment fn fsTrema(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let ns = normalize(i.n) * select(-1., 1., ff);
  let bur = floor(i.sd * .5) / 64.; let sd = i.sd - 2. * floor(i.sd * .5); let lt = i.lt;
  let p = i.op; let ax = abs(p.x); let y = p.y; let z = p.z;
  let h1 = seaH(sd, 127.1);
  // (fw: lengths of the body to a pixel. No line is drawn thinner than a pixel and a half, and the relief only
  // where a scute is many pixels long: so no line breaks into steps or dots at any distance)
  let fw = fwidth(z) + fwidth(ax) + fwidth(y);
  let fine = ss(.005, .0016, fw); let fineR = ss(.0024, .001, fw); let fineP = ss(.0011, .0005, fw);
  // ---- which part
  // (the eye lies on its own ball: at the rims of the openings a number can run past the end of its triangle)
  let e3 = vec3f(ax, y, z) - ${erV3(TM.ec)}; let ball = step(lt, -.9) * step(abs(length(e3) - ${erF(TM.eb)}), .0008); let lid = step(abs(lt + .3), .06); let hole = ss(0., -.15, lt) * (1. - ball) * (1. - lid);
  let tail = ss(.15, .20, lt); let edge = tail * ss(.245, .22, lt); let web = ss(.40, .46, lt); let scl = ss(.33, .35, lt) * (1. - web); let shield = (1. - tail) * (1. - ball);
  let YR = ${erF(TM.yr)}; let up = ss(YR - .010, YR + .010, y);
  let oq = tmOpen(ax, z, y > YR); let oe = select(9., length(vec2f(ax, z) - vec2f(${erF(TM.eye[0])}, ${erF(TM.eye[1])})) / ${erF(TM.er)}, y > YR);
  let yca = mix(.056 - .020 * sat((.03 - z) / .36), .082, ss(.0, .09, z)); let hu = max(.080 * (1. - .8 * sat((.09 - z) / .5)), .004);
  let vt = (y - yca) / hu;
  let dv = mix(clamp((y - YR) * 14., -1., 1.), clamp(vt * 1.6 + .5 * ss(.06, -.06, z), -1., 1.), tail);
  let EX = ${erF(TM.eye[0])}; let EZ = ${erF(TM.eye[1])};
  let wr = fbm(p * 38. + vec3f(sd * 5.), 2) - .5; let wb = fbm(p * 9. + vec3f(sd * 9.), 3) - .5; let wg = fbm(p * 3.1 + vec3f(sd * 3.), 2) - .5;
  // ---- the shield, above (the fields end along their outer plates, not in a drawn oval)
  let pc = tmCell(vec2f(select(ax, p.x, ax < .02), z) * 95. + vec2f(sd * 7., 3.));
  let fe = .30 * (pc.x - .45);
  let fl0 = ss(1.12, .86, length(vec2f(p.x / .0125, (z - .383) / .021)) + fe);
  let qa = vec2f(ax - .075, z - .43); let fl1 = ss(1.12, .86, length(vec2f((qa.x * .86 + qa.y * .51) / .0105, (qa.y * .86 - qa.x * .51) / .0185)) + fe);
  let qb = vec2f(ax - .125, z - .355); let fl2 = ss(1.12, .86, length(vec2f((qb.x * .99 + qb.y * .15) / .0105, (qb.y * .99 - qb.x * .15) / .021)) + fe);
  let field = max(fl0, max(fl1, fl2)) * up * shield;
  let pj = ss(.10 + 140. * fw, 0., pc.y - pc.x); let pdome = 1. - ss(0., .6, pc.x);
  let ear = ss(.0022 + fw, .0010, length(vec2f(ax - .017, z - .36)));
  let pd = length(vec2f(p.x, z - EZ)); let pin = ss(.0050, .0030, pd); let pdot = ss(.0014 + fw, .0007, pd);
  // (the sense lines: how far a place is from each of the three rows, and the grooves along it)
  let sw = .0010 + 1.3 * fw; let sk = .0010 / sw;
  let arc = vec2f(ax, z - .437) / vec2f(.054, select(.052, .043, z > .437));
  let sense = sk * max(ss(sw, .2 * sw, abs(ax - .0977 + 1.6 * (z - .225) * (z - .225))) * tmDash(z / .043) * ss(.114, .118, z) * ss(.378, .374, z),
    max(ss(sw, .2 * sw, abs(length(arc) - 1.) * .05) * tmDash(atan2(arc.y, arc.x) * 1.55 + .1) * step(.010, ax),
      ss(sw, .2 * sw, abs(z - .343 - .12 * (ax - .03))) * tmDash(ax / .034 + .55) * ss(.016, .02, ax) * ss(.082, .078, ax))) * up * shield * (1. - field) * ss(1.6, 2., oq);
  // ---- the shield, below: the window and its edge, the plate of the vent
  let mg = mix(.3565, .322 + .047 * sat((ax - .04) / .058), ss(.024, .044, ax)); let wl = .104 - 2.2 * pow(max(z - .37, 0.), 1.6);
  let ew = .003 + 1.5 * fw;
  let win = (1. - up) * shield * ss(mg - ew, mg + ew, z) * ss(wl + ew, wl - ew, ax) * ss(.492, .484, z);
  let wedge = 4. * win * (1. - win);
  let wc = tmCell(vec2f(ax, z) * 62. + vec2f(sd * 5., 1.));
  let wj = ss((.05 + .13 * vn(p * 60. + vec3f(sd * 3.))) + 93. * fw, 0., wc.y - wc.x); let wdome = 1. - ss(0., .6, wc.x);
  let vent = ss(.0018 + fw, .0006, abs(length(vec2f(p.x / .015, (z - .128) / .020)) - 1.) * .015) * (1. - up) * shield;
  // ---- the trunk: ts says how far back on its scute a place is (0 at its front, under the edge of the one
  // before it, 1 at its own free edge); lap: the shade under that edge. The scutes are a fiftieth of a length
  // long: where that is less than some pixels the shade is their mean
  let bone = (1. - web) * tail * (1. - scl); let ts = sat((lt - .252) / .079);
  let some = ss(.0085, .0030, fw);
  let lap = mix(.30, ss(.78, .16, ts) * (.55 + .9 * vn(p * 74. + vec3f(sd * 3.))), some); let rimt = some * ss(.80, 1., ts);
  let sct = vn(vec3f(z * 61. + 3., y * 33., sd * 9. + sign(p.x) * 2.)) - .5;
  // (the fin: rows of small scales that run back and down along it, each with a round rear edge that lies over the
  // next, each row set off against the one beside it. fd: 0 right behind the edge of the scale before, 1 at its own)
  let fr = fbm(p * 11. + vec3f(sd * 9.), 2) - .5; let fq = (y + .42 * z) * 185. + 3.4 * fr; let fc = 2. * fract(fq) - 1.;
  let fa = (.42 * y - z) * 120. + .5 * floor(fq) + 2.3 * fr - .5 * fc * fc; let fd = fract(fa);
  let thin = web * ss(.48, .66, lt);
  // ---- the skin of the bone: low winding ridges half a millimetre apart, and the pores (one to a cell)
  let rg = vn(p * 190. + vec3f(sd * 7.) + 2.5 * vec3f(wr, wb, 0. - wr));
  let fb = abs(cross(dpdx(p), dpdy(p))); let pu = select(select(p.xy, p.yz, fb.x > fb.z), p.xz, fb.y > max(fb.x, fb.z));
  var pore = 0.;
  if (fineP > 0. && ball < .5) { let c = tmCell(pu * 330. + vec2f(sd * 9., 3.)); pore = ss(.05 + .11 * fract(c.z * 5.3) + 120. * fw, .02, c.x) * (1. - web) * (1. - win) * (1. - hole) * (1. - lid); }
  // (the low winding ridges and mounds, a millimetre apart; rs: the way over the surface from the rim)
  let mid = ss(.0080, .0035, fw); let r1 = 1. - abs(2. * vn(p * 84. + vec3f(sd * 7.) + 2.2 * vec3f(wr, wb, 0. - wr)) - 1.); let ridg = r1 * r1 * (3. - 2. * r1);
  let rs = length(vec2f(tmHalf(z) - ax, y - YR));
  // (where the bone is worn, along the edge and on the crest, its top layer is gone and the pits of the layer
  // under it lie open, close together, each its own size: the fossil of T. mammillata in Tubingen shows them there.
  // That it wore so in life is an estimate)
  let wn = fbm(p * 21. + vec3f(sd * 11.), 3) - .5; let lm = ss(.017, .024, lt) * step(lt, .036) * (1. - ball);
  let worn = sat(ss(.0, .16, wn + .30 * ss(.030, .006, rs) * ss(.40, .33, z) + .30 * up * ss(.013, .004, ax) * ss(.24, .16, z) - .20)) * (1. - lm) * shield * (1. - win) * (1. - hole) * (1. - lid);
  var pit = 0.; let finePt = ss(.0060, .0022, fw);
  if (finePt > 0. && worn > .01) { let c = tmCell(vec2f(z, rs) * vec2f(136., 152.) + vec2f(sd * 13., 5. * step(YR, y))); pit = ss(.12 + .16 * fract(c.z * 9.1) + 34. * fw, .04, c.x) * ss(.25, .75, worn); }
  // (the faces of the scutes: bone with a stipple of small pits, as Patten 1913 draws them)
  var stip = 0.;
  if (finePt > 0. && tail * (1. - web) > .01) { let c = tmCell(pu * 260. + vec2f(sd * 5., 1.)); stip = step(fract(c.z * 17.9), .72) * ss(.10 + .12 * fract(c.z * 3.7) + 60. * fw, .03, c.x) * tail * (1. - web) * (1. - edge); }
  // ---- the lime mud: it lies against the body in an uneven line, and on the back of one that is dug in: thick
  // where it is low, from the mound that lies round it, and in patches with a crumbling edge further up. It comes
  // off as the fish shakes itself free. The eyes stay clear
  let hg = i.wp.y - sgFloor(i.wp.xz);
  // (two fields of noise turned against each other and against the body: value noise alone has straight edges)
  let mz = fbm(vec3f(.80 * p.x - .60 * p.z + .06 * wr, p.y, .60 * p.x + .80 * p.z + .05 * wb) * 8.7 + vec3f(sd * 23.), 3);
  let mw = fbm(vec3f(.39 * p.x + .92 * p.z + .10 * wb, p.y, .39 * p.z - .92 * p.x + .10 * wg) * 4.1 + vec3f(sd * 40.), 3);
  let k1 = fbm(p.yzx * 27. + vec3f(sd * 13.), 2); let k2 = fbm(p.zxy * 85. + vec3f(sd * 31.), 2);
  let fm = fwidth(i.wp.x) + fwidth(i.wp.z) + fwidth(i.wp.y); let ne1 = ss(.004, .0008, fm); let ne2 = ss(.0012, .0003, fm);
  var mc = vec2f(0.); if (bur > .004 && ne2 > 0.) { mc = tmCrumb(pu * 130. + vec2f(sd * 3.) + .5 * vec2f(k2, k1), .40) * vec2f(ne2, 1.); }
  let mt = .50 * (mz - .45) + .40 * (mw - .45) + .22 * (k1 - .4) + .24 * (k2 - .4) + .11 * (mc.x - .10) + .34 + .22 * ss(.0034, .0010, hg)
    - .92 * sat((hg - .0010 - .0052 * ss(.150, .100, z) * ss(-.06, .04, z)) / .0056) - .9 * (1. - bur) - .9 * ss(3.1, 1.2, oq + 1.6 * (k1 - .5)) * up - .12 * ss(.34, .41, z);
  let line = ss(.0030, .0008, hg - .0022 * (mz + mw - .55)) * (1. - bur) * (1. - .85 * web);
  // (thick in its middle, thin and in single crumbs at its border, with a little shade on the bone beside it)
  let patchy = step(.004, bur) * ss(-.01, .045, mt) * (1. - .6 * web); let mside = step(.004, bur) * ss(-.13, -.01, mt) * (1. - patchy);
  let film = (bur * shield * (.12 + .22 * ss(-.35, .05, mt)) + .16 * ss(.50, .66, mw) * (.4 + 1.2 * mz)) * ss(.2, .9, ns.y);
  let mud = sat(line + patchy + film) * (1. - ball) * (1. - hole);
  // ---- relief (heights in lengths of the body, and skinRelief takes metres: a fish is 9 cm long. Drawn about
  // three times as high as that, which is how the edges of scutes of bone stand)
  let clean = 1. - patchy;
  let rh = .25 * clean * (.95 * shield * up * tmForm(ax, z) * (1. - hole) * (1. - lid) + (1. - web) * mid * (.00013 * ridg * (1. - .7 * field) * (1. - win) - .00010 * worn - .00020 * pit * finePt - .00008 * stip * finePt) - .00022 * pore * fineP * (1. - web)
    + shield * fineR * (field * (.0007 * pdome - .0004) + .0005 * pin * up * (1. - pdot) - .00022 * sense
      + win * (.0011 * wdome - .0009 - .0006 * wj) + .00012 * wedge)
    + web * fineR * (.00014 * fd * (1. - ss(.6, 1., fd)) * (1. - fc * fc * fc * fc))
    + (1. - web) * (.0004 * wr + .0010 * wb + fineR * .00003 * rg * (1. - .7 * field)));
  // (a wall of an opening is lit as the shield outside it is, not as a wall that faces the light)
  let n = normalize(mix(skinRelief(ns, i.wp, rh), vec3f(0., 2. * step(YR, y) - 1., 0.), .85 * hole));
  let m1 = fbm(i.wp * 105. + 3., 2); let m2 = fbm(i.wp.zyx * 330. + 7., 2); let m3 = vn(i.wp * 1100.);
  let nm = skinRelief(normalize(mix(vec3f(0., 1., 0.), ns, 1. - patchy * (1. - .55 - .45 * ss(.0005, .0040, hg)))), i.wp, (.0009 * ss(0., .22, mt) * patchy + (.0004 * (m1 - .45) + .00020 * (m2 - .45) + .00008 * mc.x) * ne1 + .00008 * (m3 - .5) * ne2));
  // ---- tone
  let hue = seaH(sd, 53.7);
  let bn = mix(vec3f(.058, .051, .045), vec3f(.130, .113, .095), hue);
  // (the first scutes are as dark as the shield they come out from under, those of the tail paler and greyer)
  var alb = mix(bn, mix(bn * 1.15, vec3f(.222, .228, .205), .46), tail * ss(.080, -.10, z));
  alb = mix(vec3f(.40, .345, .25), alb, ss(-.9, .35, dv)) * (1. - .16 * ss(.35, 1., dv));
  alb *= (1. + .34 * wb + .36 * wg + .36 * wr + .15 * (rg - .5) * fineR) * vec3f(1. + .16 * wg, 1., 1. - .18 * wg);
  // (what stands highest is worn paler: the crest, the scallops of the edge)
  alb = mix(alb, alb * vec3f(1.30, 1.27, 1.21) + vec3f(.008, .007, .005), worn * (.45 + .55 * mid));
  alb *= 1. + .24 * ss(.0245, .031, lt) * lm;
  // (what lies low is darker, what stands high a little paler; the pits are dark)
  alb *= (1. + mid * .10 * (ridg - .40) * (1. - web)) * (1. + 16. * shield * up * tmForm(ax, z)) * (1. - finePt * (.38 * pit + .20 * stip));
  alb = mix(alb, alb * vec3f(.80, .81, .84), field * (.15 + .5 * fine)) * (1. - .30 * field * pj * fine) * (1. + .22 * field * (pdome - .5) * fine) * (1. + .25 * field * (pc.z - .5) * fine);
  alb *= 1. - ((.30 * ear * up + .42 * sense + .5 * pdot * up) * shield * fine + .08 * pin * up * shield * fine + .45 * pore * fineP);
  alb = mix(alb, vec3f(.44, .375, .27) * (.80 + .35 * wc.z), win * .75) * (1. - .45 * win * wj * fine - .10 * wedge * fine - .2 * vent * fine);
  // (the scutes: uneven in tone, dark under the edge of the one before, worn paler at their own)
  alb *= (1. + bone * (.46 * sct - .42 * lap + .22 * rimt * (.4 + 1.2 * r1))) * (1. - .10 * edge);
  alb = mix(alb, vec3f(.235, .205, .16) * (1. + .5 * fr + .3 * wb) * (1. + fine * (.20 * fd - .10 - .16 * ss(.3, 0., fd))) * mix(.8, 1.15, thin), web);
  // (the shade of the rim of the shield on the first scutes, which slide in under it)
  alb *= 1. - .50 * bone * ss(.060, .088, z);
  // ---- the openings, darker the deeper: the sockets of the eyes, the inside of the box, the gill holes (the red of
  // gills deep in them), the nose pit, the mouth
  let din = mix(vec3f(.045, .035, .028), vec3f(.066, .042, .036), ss(-.52, -.58, lt) * (1. - ss(-.65, -.72, lt)) * (1. - up) * step(z, .45));
  // (the wall of an opening is skin at its edge and darker the deeper it goes; the inside of the box is dark all over)
  let box = step(abs(lt + .5), .03); let wall = max(ss(1., .82, oq), box);
  alb = mix(alb, mix(bn * vec3f(.80, .70, .62), din, wall), hole) * (1. - .80 * hole * ss(.96, .55, oq)) * (1. - .38 * shield * (1. - hole) * (1. - lid) * ss(1.14, 1., oq) * step(1.6, oe));
  // (the soft skin that closes in round the eye: a little paler than the bone at the edge, dark where it meets the ball)
  let soft = mix(bn, vec3f(.120, .098, .078), .45) * (.80 + .4 * vn(p * 420.)); alb = mix(alb, soft * (1. - .34 * ss(.96, .76, oe) * ss(.60, .72, oe)), lid);
  alb = mix(alb, vec3f(.03, .024, .02), step(.03, lt) * step(lt, .05) * up * ss(1.25 + 60. * fw, .7, oq));
  // ---- the eye: its bony ball, dark and wet in its socket, and on its top the opening, an oval along the body
  // 0.0045 by 0.009 (Robertson 1938, text-fig. 1), with an iris and a pupil in it
  let EN = ${erV3(TM.en)};
  let e4 = e3 - EN * ${erF(TM.eb - 0.0018)};
  let et = e4 - EN * dot(e4, EN);
  let eo = length(vec2f(et.x / .00225, et.z / .0045));
  let ap = ss(1.12, .92, eo);
  // (seen aslant it shifts against the edge of its opening, as what lies deeper does: the way to the eye of the
  // viewer, along the ball, in lengths of the body, from how the place on the ball and the place in the world
  // change from pixel to pixel)
  let V = normalize(g.cam.xyz - i.wp); let vt3 = V - ns * dot(V, ns); let X = dpdx(i.wp); let Y = dpdy(i.wp); let pX = dpdx(p); let pY = dpdy(p);
  let xx = dot(X, X); let xy = dot(X, Y); let yy = dot(Y, Y); let vx = dot(vt3, X); let vy = dot(vt3, Y); let dt = max(xx * yy - xy * xy, 1e-24);
  let vo = (pX * (vx * yy - vy * xy) + pY * (vy * xx - vx * xy)) / dt; let ei = et - vo * (.00013 / max(dot(V, ns), .4));
  let ei2 = length(vec2f(ei.x / .00225, ei.z / .0045));
  let qe = normalize(vec3f(.9, ei.x / .00225, ei.z / .0045));
  alb = mix(alb, mix(soft * (1. - .38 * ss(1.55, 1.05, eo)) * (1. - .34 * ss(.0060, .0078, length(et))), eyeIris(qe, vec3f(1., 0., 0.), sd, .42) * .5 * (1. - .75 * ss(.80, 1.25, ei2)) * (1. - .45 * ss(.55, 1.05, eo)), ap), ball);
  alb *= .88 + .24 * h1;
  let malb = tmMudAlb(i.wp.xz) * (1. + ne1 * (.18 * (m1 - .5) + .20 * (m2 - .5) + (.24 * mc.y - .10) * ss(0., .3, mc.x)) + .16 * ne2 * (m3 - .5)) * .90 * (1. - .40 * line) * (1. - .26 * patchy * ss(.10, 0., mt));
  // ---- light: matte, with one faint broad sheen that the unevenness of the bone breaks up (rule L4: nothing shines
  // under water), and a trace of the bright water above; the scutes less of it than the shield; mud has none; the
  // fin lets a little light through where it is thin; the eye has the one small spark
  let pol = (1. - hole) * (1. - web) * (1. - win) * (1. - .7 * field) * mix(1., .5, tail) * ss(1., 1.25, oq + 2. * tail) * (1. - .7 * lid) * (1. - .85 * worn) * mix(1., .45 + 1.0 * ridg, mid);
  let nr = normalize(mix(ns, n, .85 * max(fineR, mid)));
  var c = skinLive(alb, n, mix(nr, ns, ball), i.wp, .02 * web + .08 * thin, (.20 * pol * max(.8 + 1.2 * wr + .8 * wb, 0.) - .34) * (1. - ball), .05 * pol * (.6 + .6 * rg) + .20 * ball * ap);
  // (the pale mud under it throws light up at its flanks, least right down where it lies on the mud)
  c += alb * vec3f(.34, .31, .24) * sunE(i.wp.y, zone(i.wp)) * shadow1(i.wp + vec3f(0., .25, 0.)) * (.5 - .5 * n.y) * ss(-.001, .007, hg) * ss(.30, .03, hg) * (1. - .7 * hole);
  c += amb(i.wp, vec3f(0., 1., 0.), vol(i.wp).g, zone(i.wp)) * (pol * .085 + ball * ap * .22) * pow(sat(dot(mix(nr, ns, ball), normalize(V + vec3f(0., 1., 0.)))), 28.);
  c = mix(c * (1. - .42 * mside), tmMudLit(malb, nm, i.wp), mud);
  // (little light gets into an opening: least to its bottom)
  c *= 1. - ss(-.42, -.5, lt) * (1. - ball) * mix(.30, .95, max(ss(1., .66, oq), .5 * box));
  if (abs(lt) < .01 && oq < 1.3) { discard; }
  return fin(fog(c, i.wp, zone(i.wp)));
}
`;

// ---------------------------------------------------------------- the same in JavaScript
// TK: what one fish is (tmOf of the shader, see there): 0 seed, 1 length, 2 radius, 3 angle, 4 the way round, 5
// it digs, 6 bulges, 7 A, 8 psi, 9 to 11 J, 12 places, 13 speed, 14 height, 15 S, 16 lam, 17 C; from 20 the way
// of the round at each place, from 30 the seconds it rests at each. From 40: where it is in its round
// (tmTime), 50 to 53: the loop (tmLoop)
const TK = new Float64Array(64);
const tmOfAt = (a, i) => {
  const E = TK, c = floor(a[i + 7]), s = a[i + 7] - c, c2 = floor(c / 2), c4 = floor(c / 4);
  E[0] = s; E[1] = a[i + 6]; E[2] = a[i + 5]; E[3] = a[i + 4]; E[5] = c - 2 * c2; E[4] = 1 - 2 * (c2 - 2 * c4); E[6] = 2 + c4;
  E[7] = (0.5 + 0.4 * seaH(s, 11.1)) / E[6]; E[8] = TAU * seaH(s, 13.7);
  const A = E[7], A2 = A * A;
  E[9] = 1 - A2 / 4 + A2 * A2 / 64; E[10] = A * (0.5 - A2 / 16 + A2 * A2 / 384); E[11] = A2 * (0.125 - A2 / 96);
  E[15] = TAU * E[2]; E[12] = clamp(round(E[15] / (0.75 + 0.5 * seaH(s, 17.3))), 3, 6);
  E[13] = TMF.v0 + TMF.v1 * seaH(s, 7.3); E[14] = TMF.hc0 + TMF.hc1 * seaH(s, 9.7);
  E[16] = E[15] / round(E[15] / (TMF.stride * E[1]));
  let C = E[15] / E[13]; const n = E[12];
  for (let j = 0; j <= n; j++) E[20 + j] = j === 0 ? 0 : j === n ? E[15] : E[15] * (j + 0.4 * (seaH(s, TM_KS[j]) - 0.5)) / n;
  for (let j = 0; j < n; j++) { const h = seaH(s, TM_KR[j]); E[30 + j] = E[5] > 0.5 && j === 0 ? 50 + 100 * h : 3 + 11 * h * h; C += E[30 + j] + TMF.ta; }
  E[17] = C;
};
const tmTimeAt = (t) => {
  const E = TK, C = E[17], ta = TMF.ta, v = E[13], n = E[12], lap = t * (round(16384 / C) / 16384) + seaH(E[0], 67.3), T = (lap - floor(lap)) * C;
  let k = 0, t0 = 0, u = 0;
  for (let q = 0; q < n - 1; q++) { u += E[30 + q] + (E[21 + q] - E[20 + q]) / v + ta; if (T < u) break; k = q + 1; t0 = u; }
  const sk = E[20 + k], d = E[21 + k] - sk, dw = E[30 + k], x = T - t0, y = x - dw, mh = d / v + ta;
  E[40] = k; E[41] = x; E[42] = dw; E[43] = y; E[44] = mh; E[45] = sk; E[46] = d;
  E[47] = sk + v * ta * (seaQ0(y / ta) - seaQ0((y - mh) / ta + 1)); E[48] = seaQ(y / ta) - seaQ((y - mh) / ta + 1); E[49] = lap;
};
const tmLoopAt = (u) => {
  const E = TK; let px = 0, pz = 0, dx = 0, dz = 0;
  for (let e = -2; e <= 2; e++) { const mm = 1 + e * E[6], ae = abs(e), J = (ae < 0.5 ? E[9] : ae < 1.5 ? E[10] : E[11]) * (e === -1 ? -1 : 1), ph = mm * u + e * E[8], cs = cos(ph), sn = sin(ph); px += J / mm * sn; pz -= J / mm * cs; dx += J * cs; dz += J * sn; }
  pz *= E[4]; dz *= E[4]; const c0 = cos(E[3]), s0 = sin(E[3]);
  E[50] = c0 * px - s0 * pz; E[51] = s0 * px + c0 * pz; E[52] = c0 * dx - s0 * dz; E[53] = s0 * dx + c0 * dz;
};
// The fish at i of the list a, at the scene time GK[60], into GK (see GK in swimmers.js): GK[0], GK[2] where
// the lowest point of its belly is, GK[1] how high that is over the mud (metres: the height of the mud is
// sgFloor), GK[3..5] the way it heads, GK[11] the angle of its shake, GK[14] the metres its tail has beaten
// for. Its clocks from GK[16] on: its rounds, its stops (whole where it comes to rest), the same for where it
// swims on, the beats of its tail, its shakes. TK[54], TK[55]: how far it is dug in, how hard it shakes
const tmMove = (a, i) => {
  const E = TK, t = GK[60]; tmOfAt(a, i); tmTimeAt(t);
  const L = E[1], R = E[2], s = E[47], vr = E[48], u = s / R, x = E[41], dw = E[42];
  tmLoopAt(u); const hl = hypot(E[52], E[53]), hx = E[52] / hl, hz = E[53] / hl;
  const fq = s - E[45], fr = E[46] - fq, d1 = min(TMF.d1, 0.4 * E[46]), hm = min(E[14], 0.22 * d1);
  const hq = hm * (seaQ(fq / d1) - seaQ(1 - fr / d1)), th = 0.7 * atan2(hm / d1 * (seaQ1(fq / d1) - seaQ1(1 - fr / d1)), 1);
  let bur = 0, sh = 0;
  if (E[5] > 0.5 && E[40] === 0) {
    bur = sstep(0.3, TMF.tin, x) * (1 - sstep(dw - TMF.tout, dw - 0.2, x));
    sh = sstep(0.15, 0.6, x) * (1 - sstep(TMF.tin - 0.7, TMF.tin, x)) + sstep(dw - TMF.tout - 0.1, dw - TMF.tout + 0.3, x) * (1 - sstep(dw - 0.45, dw - 0.05, x));
  }
  E[54] = bur; E[55] = sh;
  const shake = t * TMF.shk + seaH(E[0], 71.3), ct = cos(th), beats = s / E[16], rounds = floor(E[49]), n = E[12];
  GK[0] = a[i] + R * E[50]; GK[1] = L * TMF.y0 + hq - bur * TMF.dep * L; GK[2] = a[i + 2] + R * E[51];
  GK[3] = hx * ct; GK[4] = sin(th); GK[5] = hz * ct;
  GK[6] = -E[4] * L / R * (1 + E[7] * E[6] * cos(E[6] * u + E[8])) * vr; GK[7] = vr; GK[8] = TAU * seaFr(beats); GK[9] = vr; GK[10] = 0;
  GK[11] = TMF.sha * sh * sin(TAU * shake); GK[12] = 0; GK[13] = 0;
  GK[14] = rounds * E[15] + s;
  GK[16] = E[49]; GK[17] = rounds * n + E[40] + x / (dw + E[44]); GK[18] = rounds * n + E[40] + 1 + E[43] / (dw + E[44]);
  GK[19] = rounds * round(E[15] / E[16]) + beats; GK[20] = shake;
};
// For the checks: tools/motion.mjs (see there for what each part means). The place the tool follows is the
// lowest point of the belly; its height is counted from the mud (ground, floorFn). What beats: the end of the
// tail swings 0.115 lengths to either side and turns by 36 degrees; the shield, 0.41 long, turns with the shake
const tmQa = {
  list: () => TREMA.data, fn: 'tmMove', js: seaQaJs(tmMove), ground: (x, z) => sgFloor(x, z), floorFn: 'sgFloor',
  clocks: ['a round ends', 'it comes to rest', 'it swims on', 'a beat of its tail ends', 'a turn of its shake ends'],
  plain: () => TK[43] > TMF.ta + 0.1 && TK[43] < TK[44] - TMF.ta - 0.1 && TK[47] - TK[45] > TMF.d1 && TK[46] - (TK[47] - TK[45]) > TMF.d1,
  round: (a, i) => { tmOfAt(a, i); return 16384 / round(16384 / TK[17]); },
  len: (a, i) => { tmOfAt(a, i); return TK[15]; }, cruise: (a, i) => { tmOfAt(a, i); return TK[13]; }, stride: (a, i) => { tmOfAt(a, i); return TK[16]; },
  tail: 0.115, tailDeg: 36, jaw: 0, jawDeg: 0, fin: 0.41,
  keep: { depth: [0.5, 7], beat: 0.15 },
};
// tools/turntable.mjs --qa: the scene time at or after T from which the fish at i swims straight on for 1.5 s;
// and the one at which it next shakes itself free of the mud (one that digs)
const tmNextSwim = (a, i, T) => { for (let t = T; t < T + 900; t += 0.1) { GK[60] = t; tmMove(a, i); if (tmQa.plain() && TK[44] - TMF.ta - TK[43] > 1.5) return t; } return T; };
const tmNextFree = (a, i, T) => { for (let t = T; t < T + 1800; t += 0.2) { GK[60] = t; tmMove(a, i); const e = TK[42] - TMF.tout - TK[41]; if (TK[5] > 0.5 && TK[40] === 0 && e > 0 && e < 0.6) return t + e; } return T; };

// ---------------------------------------------------------------- zoo
// One fish: its middle into ZP (as vsTrema draws it: the place of its belly, the way it heads, the mud under it,
// and how it gives way to the viewer along the ground); and a line from the end of its tail to its snout, at
// half its height (over the mud also for one that is dug in). Runs every frame, allocates nothing
const tmMid = (a, i) => {
  GK[60] = F[TIME]; tmMove(a, i);
  const z = a[i + 6], ct = sqrt(1 - GK[4] * GK[4]), cs = GK[3] / ct, sn = GK[5] / ct;
  ZP[0] = GK[0]; ZP[2] = GK[2]; ZP[1] = sgFloor(ZP[0], ZP[2]) + GK[1] + 0.06 * z; ZH[0] = 0.06 * z; ZH[1] = 0.35 * z; zooDodge(1);
  ZP[1] = sgFloor(ZP[0], ZP[2]) + GK[1] + 0.06 * z; ZP[3] = cs; ZP[5] = sn;
};
const zooTremataspis = (a, i) => {
  tmMid(a, i);
  const z = a[i + 6], cs = ZP[3], sn = ZP[5], h = max(GK[1], 0) + 0.06 * z;
  ZP[0] -= 0.5 * z * cs; ZP[2] -= 0.5 * z * sn; ZP[3] = z * cs; ZP[5] = z * sn; ZP[7] = 0.14 * z;
  ZP[1] = sgFloor(ZP[0], ZP[2]) + h; ZP[4] = sgFloor(ZP[0] + ZP[3], ZP[2] + ZP[5]) + h - ZP[1];
};
// for the engine's choice between the near and the far mesh: where the fish is, if it can be near enough to the
// viewer for that to matter, else the middle of its loop
const tmWhere = (d, o) => {
  const dx = d[o] - F[CX], dy = d[o + 1] - F[CY], dz = d[o + 2] - F[CZ], r = 3 + d[o + 3];
  if (dx * dx + dy * dy + dz * dz > r * r) { ZP[0] = d[o]; ZP[1] = d[o + 1]; ZP[2] = d[o + 2]; return; }
  tmMid(d, o);
};

// ---------------------------------------------------------------- what is drawn with it
function meshTmShadow() {
  const m = new Mesh(), R = [];
  for (const z of [0.55, 0.54, 0.52, 0.48, 0.41, 0.32, 0.23, 0.14, 0.06, -0.02, -0.09, -0.16, -0.22, -0.28, -0.34, -0.39, -0.43, -0.47, -0.50]) {
    const q = clamp((z - 0.28) / 0.27, -1, 1), w = max(0.195 * sqrt(1 - q * q), z < 0.16 ? 0.080 - 0.055 * sstep(0.1, -0.4, z) : 0);
    R.push([-1, 0, 1].map((e) => m.v(e * w, e, z, 0)));
  }
  for (let k = 0; k < R.length - 1; k++) for (let j = 0; j < 2; j++) m.quad(R[k][j], R[k][j + 1], R[k + 1][j + 1], R[k + 1][j]);
  return m;
}
// The mud round one that is dug in (tmHeapH): rings round the outline the shield has where the mud meets it
// (0.105 up), closed behind it. x and z in body lengths, y how far outside the outline a point is (below 0 inside
// it): the shader makes the heights. aux 0.5: the mound with the hollow in it, 0.25 its skirt, which runs out on the mud
function meshTmHeap(lo) {
  const m = new Mesh(), half = [[0, 0.500], [0.036, 0.488], [0.075, 0.462], [0.105, 0.430], [0.127, 0.388], [0.140, 0.336], [0.143, 0.280], [0.136, 0.222], [0.120, 0.170], [0.101, 0.126], [0.080, 0.092], [0.055, 0.072], [0.028, 0.063], [0, 0.060]];
  // (a smooth line through these, some steps from each to the next)
  const Q = [...half, ...half.slice(1, -1).reverse().map(([x, z]) => [-x, z])], N = Q.length, K = lo ? 1 : 4, n = K * N;
  const P = Array.from({ length: n }, (_, k) => { const i = floor(k / K), f = k % K / K, q = (o) => Q[(i + o + N) % N]; return [0, 1].map((e) => { const a = q(-1)[e], b = q(0)[e], c = q(1)[e], d = q(2)[e]; return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); }); });
  const out = P.map((_, k) => { const a = P[(k + n - 1) % n], b = P[(k + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz); return [-dz / l, dx / l]; });
  const ring = (d, aux) => P.map(([x, z], k) => m.v(x + out[k][0] * d, d, z + out[k][1] * d, aux));
  const join = (A, B) => { for (let k = 0; k < n; k++) { const q = (k + 1) % n; m.quad(A[k], A[q], B[q], B[k]); } };
  const I = [0.2, 0.36, 0.5, 0.63, 0.74, 0.83, 0.91, 0.97].map((f) => P.map(([x, z]) => m.v(x * f, -0.14 * (1 - f), 0.27 + (z - 0.27) * f, 0.5))), c = m.v(0, -0.14, 0.27, 0.5);
  for (let k = 0; k < n; k++) m.tri(c, I[0][(k + 1) % n], I[0][k]);
  [...I, ...[0.006, 0.018, 0.031, 0.046].map((d) => ring(d, 0.5))].forEach((A, k, R) => { if (k) join(R[k - 1], A); });
  [0.046, 0.062, 0.083, 0.110, 0.145].map((d) => ring(d, 0.25)).forEach((A, k, R) => { if (k) join(R[k - 1], A); });
  return m;
}

// ---------------------------------------------------------------- where they live (load time only)
// About 800 on the mud of the lagoon, among the sea scorpions: two in three near one of their gatherings, the
// others anywhere on the mud, and up to a dozen round each gathering [x, z, r] that is looked at (views).
// One in five digs in. eu: what makeEurypterus gives (its gatherings, where its animals walk and fly, where the floor
// of the formula is the floor that is drawn). ok(x, z, r): may something of the radius r rest there (the
// stones, the test poses); clear(x, z, r): is it clear of the stones.
// A fish rests only where no sea scorpion walks or lands and no other fish rests, and where the drawn mud is
// the formula to 2 mm (a fish 1.5 cm high that lay 4 mm in the mud or over it would show it; where one digs
// in: 1.2 mm, since only 5 mm of it are to be seen). Its loop runs clear of every stone and of every round,
// landing place and skin of the sea scorpions (it swims 1.5 to 3 cm over the mud, and they stand 2 cm high),
// and through no place where another fish rests (two that swim can still meet).
// What a fish does comes from its seed through whole numbers (the rounds of its clock, the beats of a round, its
// places of rest): no fish is taken whose numbers stand so near a half that the shader, with its 32 bits, and
// JavaScript could round them apart.
// No two within 6 m have seeds less than 0.0005 apart: what a fish does comes from its seed by products
// (seaH), and two with nearly the same seed would rest and swim on nearly together.
// Returns the instances (those that dig first) and the list of those that dig
function makeTremataspis(eu, ok, clear, thin, views) {
  rseed(4611);
  const A = [], pts = discs(0.25, 0.14), ways = discs(0.25, 0.14), tmp = new Float32Array(8);
  const edge = (v, d) => abs(v - floor(v) - 0.5) < d;
  const one = (cx, cz, dig) => {
    for (let t = 0; t < 3; t++) {
      const R = t ? 0.3 + 0.25 * rnd() : 0.4 + 0.5 * rnd(), L = 0.086 + 0.014 * rnd(), b0 = TAU * rnd(), fl = (dig ? 1 : 0) + (rnd() < 0.5 ? 2 : 0) + (rnd() < 0.4 ? 4 : 0), sd = 0.02 + 0.96 * rnd();
      if (!eu.mud(cx, cz, R + 0.15)) return false;
      tmp.set([cx, 0, cz, 0, b0, R, L, fl + sd]); tmOfAt(tmp, 0);
      if (edge(16384 / TK[17], 0.03) || edge(TK[15] / (TMF.stride * L), 0.02) || edge(TK[15] / (0.75 + 0.5 * seaH(TK[0], 17.3)), 0.01)) continue;
      const n = TK[12], S = TK[15], st = [], wy = []; let good = true;
      for (let q = 0; q < 12 && good; q++) { tmLoopAt(TAU * q / 12); const x = cx + R * TK[50], z = cz + R * TK[51]; good = clear(x, z, 0.02) && eu.free(x, z, 0.03, -1); }
      // (its places of rest, then its way between them every 4 cm)
      for (let j = 0; j < n && good; j++) {
        tmLoopAt(TK[20 + j] / R); const x = cx + R * TK[50], z = cz + R * TK[51];
        good = ok(x, z, 0.07) && eu.free(x, z, 0.06, -1) && pts.free(x, z, 0.14, -1) && ways.free(x, z, 0.075, -1) && abs(eu.off(x, z)) <= (dig && j === 0 ? 0.0012 : 0.002) && sgFloor(x, z) < -0.6;
        st.push(x, z);
      }
      for (let q = 0, N = Math.ceil(S / 0.04); q < N && good; q++) { tmLoopAt(TAU * q / N); const x = cx + R * TK[50], z = cz + R * TK[51]; good = clear(x, z, 0.02) && eu.free(x, z, 0.03, -1) && sgRock(x, z) <= 0 && sgFloor(x, z) < -0.6 && (q % 6 > 0 || abs(eu.off(x, z)) < 0.012) && pts.free(x, z, 0.075, -1); wy.push(x, z); }
      for (let q = 0; q < A.length && good; q++) good = abs(A[q].sd - sd) >= 5e-4 || hypot(A[q].x - cx, A[q].z - cz) >= 6;
      if (!good) continue;
      for (let j = 0; j < n; j++) pts.put(st[j * 2], st[j * 2 + 1], 0, 0);
      for (let q = 0; q < wy.length; q += 2) ways.put(wy[q], wy[q + 1], 0, 0);
      A.push({ x: cx, z: cz, R, L, b0, fl, sd, dig });
      return true;
    }
    return false;
  };
  const want = 800, G = eu.gatherings;
  // (round the rim of the gathering: in it no loop finds room between the sea scorpions)
  for (const v of views) for (let t = 0, got = 0; t < 3000 && got < 12; t++) { const f = TAU * rnd(), q = v[2] + 1.5 * rnd(); if (one(v[0] + q * cos(f), v[1] + q * sin(f), A.length % 5 === 0)) got++; }
  for (let tries = 0; tries < 320000 && A.length < want; tries++) {
    let x, z;
    if (rnd() < 0.67 && G.length) { const g = G[floor(rnd() * G.length)], f = TAU * rnd(), q = g[2] * 0.5 + (0.5 * g[2] + 2.6) * rnd(); x = g[0] + q * cos(f); z = g[1] + q * sin(f); }
    else { x = -33 + 33 * rnd(); z = -52 + 104 * rnd(); }
    if (rnd() <= thin(x, z)) one(x, z, A.length % 5 === 0);
  }
  // --- those that dig first
  A.sort((p, q) => q.dig - p.dig);
  const data = new Float32Array(A.length * 8), nd = A.filter((o) => o.dig).length;
  A.forEach((o, k) => data.set([o.x, sgFloor(o.x, o.z), o.z, o.R * 1.25 + o.L, o.b0, o.R, o.L, o.fl + o.sd], k * 8));
  return { data, diggers: data.slice(0, nd * 8) };
}
