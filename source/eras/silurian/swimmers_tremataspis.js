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
// aux: 0 the shield (0.02 its crest and its knobs); 0.3 the trunk and its ridge, 0.48 the tail fin (these
//      bend; 0.36 a scale of the ridge of the trunk); -0.4 the wall of an eye socket, -0.5 the inside of the box at its rear, -0.6 a gill opening,
//      -0.7 the nose pit, -0.8 the mouth, -1 the ball of an eye

// the shield, from the snout back: [z, half its width, the back over the rim, the belly under the rim]. 0.41
// long; 0.30 wide and widest at 0.22 from the snout; cut off at the rear, 0.48 of its width there; 0.165 high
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
  [0.130, 0.104, 0.0765, 0.0745],
  [0.105, 0.086, 0.072, 0.072],
  [0.090, 0.072, 0.069, 0.0695],
];
// the trunk, from inside the box back: [z, half its width, the ridge over its widest line, the belly under it,
// the height of that line]. 0.125 high where it leaves the shield, 0.09 at 0.65 from the snout (after Janvier's
// side view); its width and its section (a triangle with round corners, the ridge on top) are estimates
const TM_T = [
  [0.130, 0.064, 0.086, 0.044, 0.061],
  [0.090, 0.064, 0.086, 0.044, 0.061],
  [0.030, 0.054, 0.080, 0.039, 0.053],
  [-0.050, 0.045, 0.070, 0.034, 0.046],
  [-0.150, 0.036, 0.060, 0.030, 0.042],
  [-0.250, 0.026, 0.044, 0.025, 0.038],
  [-0.340, 0.018, 0.028, 0.021, 0.035],
  [-0.410, 0.011, 0.018, 0.015, 0.036],
  [-0.455, 0.006, 0.011, 0.009, 0.041],
  [-0.478, 0.0025, 0.005, 0.004, 0.046],
];
// yr: the height of the rim; zj: the rear edge of the shield, where the trunk begins to bend; eye: where an eye
// sits on the back (0.075 from the snout, the two 0.038 apart); er: the ring of its socket (0.021 across); eb:
// the bony ball in it, ed: how deep its middle lies under the surface; ec, en: the middle of that ball and the way it looks (set by tmEye below)
const TM = { yr: 0.082, zj: 0.09, eye: [0.019, 0.425], er: 0.0105, eb: 0.0085, ed: 0.0058, ec: [0, 0, 0], en: [0, 1, 0] };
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
// mammillata: "Crista medium in height"). The rear edge: two shallow notches above with the end of the crest between them, the
// corners drawn back, the lower edge hollow (Robertson 1938, p. 181)
const tmShield = (u, f) => {
  const [z, W0, up, dn] = tmCr(TM_S, u), W = max(W0, 0.002), c = cos(f), s = sin(f), ac = abs(c);
  const x = W * Math.sign(c) * pow(ac, 0.9), yr = TM.yr - 0.008 * sstep(0.44, 0.5, z);
  let y = s >= 0 ? yr + max(up, 0.002) * pow(s, 1.7) : yr - max(dn, 0.002) * pow(-s, 1.7);
  if (s > 0) y += 0.006 * exp(-pow((z - 0.437) / 0.030, 2) - pow(x / 0.036, 2)) + 0.0095 * sstep(0.245, 0.12, z) * exp(-pow(x / 0.014, 2));
  const bk = sstep(0.16, 0.09, z);
  return [x, y, z + bk * ((s > 0 ? 0.008 * exp(-pow((abs(x) - 0.034) / 0.020, 2)) : 0.006 * (1 - ac * ac)) - 0.008 * pow(ac, 6))];
};
const tmTrunk = (u, f) => {
  const [z, W, up, dn, yc] = tmCr(TM_T, u), c = cos(f), s = sin(f), ac = abs(c);
  return s >= 0 ? [W * Math.sign(c) * pow(ac, 1.35), yc + up * pow(s, 0.85), z] : [W * Math.sign(c) * pow(ac, 0.55), yc - dn * pow(-s, 0.7), z];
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
// An opening in the shield at o (tmOn), rx by ry (along the body and across). The surface rises a little to a
// soft lip (rim high) and falls into the opening; its dark floor lies just over the skin, which so does not show
// through. The foot of the rise lies under the skin, so the opening is part of the surface and not a ring set
// on it. N points round it; lite: one ring less
function tmHole(m, o, rx, ry, rim, auxIn, N, lite, up) {
  const fl = min(0.0004, rim * 0.5), prof = [[1.5, -0.0005, 0], [1.3, 0.3 * rim, 0], [1.14, 0.8 * rim, 0], [1.0, rim, 0], [0.86, 0.45 * rim + 0.5 * fl, auxIn], [0.7, fl, auxIn]];
  if (lite) prof.splice(1, 1);
  // (every point on the curved surface itself, moved out of it along the way out of its middle)
  const pt = (a, b, h) => { const c = tmOn(o.p[0] + b, o.p[2] + a, up).p; return [c[0] + o.n[0] * h, c[1] + o.n[1] * h, c[2] + o.n[2] * h]; };
  const R = prof.map(([f, h, au]) => Array.from({ length: N }, (_, j) => { const a = j / N * TAU, q = pt(cos(a) * rx * f, sin(a) * ry * f, h); return m.v(q[0], q[1], q[2], au); }));
  for (let k = 0; k < R.length - 1; k++) for (let j = 0; j < N; j++) { const j2 = (j + 1) % N; m.quad(R[k][j], R[k][j2], R[k + 1][j2], R[k + 1][j]); }
  const q = pt(0, 0, fl), ce = m.v(q[0], q[1], q[2], auxIn), L = R[R.length - 1];
  for (let j = 0; j < N; j++) m.tri(L[j], L[(j + 1) % N], ce);
}
// a knob that the smooth surface runs over (Robertson 1938, p. 288): r across, h high, drawn out by e along
// the angle w (none is round); it rises out of the surface from a wide foot that lies under the skin
function tmKnob(m, o, r, h, e, w) {
  const N = 10, cw = cos(w), sw = sin(w), pt = (a, b, hh) => { const c = tmOn(o.p[0] + b, o.p[2] + a, 1).p; return [c[0] + o.n[0] * hh, c[1] + o.n[1] * hh, c[2] + o.n[2] * hh]; };
  const R = [[2.0, -0.0005], [1.5, 0.03 * h], [1.15, 0.22 * h], [0.85, 0.58 * h], [0.5, 0.9 * h]].map(([f, hh]) => Array.from({ length: N }, (_, j) => { const a = j / N * TAU, u = cos(a) * r * f * (1 + e), v = sin(a) * r * f * (1 - e), q = pt(u * cw - v * sw, u * sw + v * cw, hh); return m.v(q[0], q[1], q[2], 0.02); }));
  for (let k = 0; k < R.length - 1; k++) for (let j = 0; j < N; j++) { const j2 = (j + 1) % N; m.quad(R[k][j], R[k][j2], R[k + 1][j2], R[k + 1][j]); }
  const q = pt(0, 0, h), ce = m.v(q[0], q[1], q[2], 0.02), L = R[R.length - 1];
  for (let j = 0; j < N; j++) m.tri(L[j], L[(j + 1) % N], ce);
}
// A blade that stands in the middle plane of the body: its stations [z, top, bottom, half its thickness], a
// closed body with an edge above and below. lo: where between bottom and top it is thickest (near 0 a ridge
// that rises broadly out of the back, 0.5 a fin)
function tmBlade(m, P, aux, lo) {
  erLoft(m, P.map(([z, t, b, w]) => { const h = t - b, y1 = b + h * (lo + 0.5 * (1 - lo)), y2 = b + h * lo; return [[0.1 * w, t, z], [0.72 * w, y1, z], [w, y2, z], [0.45 * w, b, z], [-0.45 * w, b, z], [-w, y2, z], [-0.72 * w, y1, z], [-0.1 * w, t, z]]; }), aux, true, true);
}
// One scale of the ridge of the trunk: a wedge that grows out of the ridge (top(z): its height) at z0, is h high
// near its rear end at z1 and ends there in a free edge over the next scale. T: its top along its length, in
// shares of h; w: half its thickness
function tmScale(m, top, z0, z1, h, w, T) {
  tmBlade(m, [0, 0.3, 0.72, 0.93, 1].map((t, k) => { const z = z0 + (z1 - z0) * t, r = top(z); return [z, r + h * T[k] - (k ? 0 : 0.001), r - 0.007, w * [0.45, 1, 1, 0.75, 0.3][k]]; }), 0.36, 0.1);
}
// where an eye is: the middle of its ball and the way it looks (straight up, a little outward)
const tmEye = () => { const o = tmOn(TM.eye[0], TM.eye[1], 1); TM.ec = tmAt(o, 0, 0, -TM.ed); TM.en = o.n; return o; };

function meshTremataspis(lo) {
  const m = new Mesh();
  // --- the shield: one box round head and trunk, above and below (Robertson 1938: "a single box-like
  // encasement"). It ends at the rear in an edge 0.3 mm thick, with the dark inside of the box behind it
  // (64 even steps round it: what sits on the back is built on the surface of the formula, and a coarser skin
  // would lie up to 0.2 mm under that)
  const NS = lo ? 1 : 3, F = lo ? erAng(12) : Array.from({ length: 64 }, (_, k) => k / 64 * TAU), n = TM_S.length - 1, R = [];
  for (let j = 0; j <= n * NS; j++) R.push(F.map((f) => tmShield(j / NS, f)));
  const last = R[R.length - 1], cy = TM.yr, inn = (sc, dz) => last.map((p) => [p[0] * sc, cy + (p[1] - cy) * sc, p[2] + dz]);
  R.push(inn(0.975, -0.001), inn(0.95, 0.002), inn(0.93, 0.04));
  erLoft(m, R, (k) => (k > n * NS ? -0.5 : 0), true, true);
  // --- the trunk comes out of the box and fills its opening: a triangle with round corners, the ridge on top
  { const N2 = lo ? 1 : 2, F2 = erAng(lo ? 8 : 16), n2 = TM_T.length - 1, R2 = []; for (let j = 0; j <= n2 * N2; j++) R2.push(F2.map((f) => tmTrunk(j / N2, f))); erLoft(m, R2, 0.3, true, true); }
  // --- the tail fin: low, on the last 0.15, the web mostly below the scaled axis and behind it (the sources
  // disagree on its shape: nearly straight, with small scales)
  tmBlade(m, [[-0.330, 0.040, 0.020, 0.004], [-0.370, 0.046, 0.008, 0.0032], [-0.410, 0.050, 0.003, 0.003], [-0.450, 0.054, 0.004, 0.0028], [-0.480, 0.055, 0.010, 0.0024], [-0.495, 0.050, 0.022, 0.002], [-0.500, 0.042, 0.032, 0.0014]], 0.48, 0.5);
  if (lo) return m;
  const back = (z) => tmShield(tmU(TM_S, z), PI / 2)[1], ridge = (z) => { const t = tmCr(TM_T, tmU(TM_T, z)); return t[4] + t[2]; };
  // --- the row of small uneven knobs along the crest ("with row of small tubercles along it")
  for (const [z, r, h] of [[0.211, 0.0036, 0.0016], [0.187, 0.0026, 0.0012], [0.151, 0.0040, 0.0019], [0.130, 0.0028, 0.0013], [0.104, 0.0033, 0.0015]]) tmKnob(m, tmOn(0, z, 1), r, h, 0.3, 0);
  // --- the knobs of the back behind the eyes ("Numerous dorsal tubercles, often asymmetrical": small, in loose
  // pairs), and the tiny ones on the rise before the eyes ("Antorbital elevation with small tubercles
  // surmounting it")
  for (const [x, z, r, h] of [[0.004, 0.345, 0.0062, 0.0030], [0.030, 0.322, 0.0055, 0.0026], [-0.033, 0.326, 0.0050, 0.0024], [0.022, 0.288, 0.0060, 0.0029], [-0.019, 0.283, 0.0056, 0.0027],
    [0.050, 0.290, 0.0048, 0.0022], [-0.053, 0.296, 0.0046, 0.0021], [0.040, 0.250, 0.0050, 0.0023], [-0.043, 0.247, 0.0052, 0.0024], [0.016, 0.252, 0.0045, 0.0020], [-0.012, 0.243, 0.0044, 0.0020],
    [0.011, 0.468, 0.0030, 0.0012], [-0.010, 0.470, 0.0032, 0.0013], [0.001, 0.4775, 0.0027, 0.0011]]) tmKnob(m, tmOn(x, z, 1), r * (0.7 + 0.7 * seaFr(x * 419 + z * 263)), h, 0.04 + 0.2 * seaFr(x * 731 + z * 377), TAU * seaFr(x * 173 + z * 911));
  // --- the eyes: close together on top, in the front fifth of the shield. Openings sunk in the shield with a
  // low soft lip; in each the bony ball of the eye, a little smaller than its socket, of which only the top
  // stands over the surface (its dark opening, and the pineal plate between the two, are the shader's)
  for (const sx of [1, -1]) {
    const o = tmOn(sx * TM.eye[0], TM.eye[1], 1);
    tmHole(m, o, TM.er, TM.er, 0.0012, -0.4, 24, false, 1);
    ball(m, tmAt(o, 0, 0, -TM.ed), TM.eb, -1, 18, 9);
  }
  // --- the nose pit before them, on the midline: an oval ridge, a narrow pit in it (T. mammillata:
  // "Circum-nasal ridge oval, elevated. Fossa oval and narrow.")
  tmHole(m, tmOn(0, 0.450, 1), 0.008, 0.005, 0.0016, -0.7, 16, false, 1);
  // --- below: the mouth, at the very front (its exact place and shape are not known: an oval across), and ten
  // gill openings on each side: seven in a slanting row along the front edge of the closed plate, three more
  // along the side (Robertson 1938, part II, p. 273). Small holes, nearly flush
  tmHole(m, tmOn(0, 0.478, -1), 0.0055, 0.014, 0.0010, -0.8, 14, false, -1);
  for (const sx of [1, -1]) for (let k = 0; k < 10; k++) {
    const t = k / 6, [x, z] = k < 7 ? [0.040 + 0.058 * t, 0.322 + 0.047 * t] : [[0.101, 0.386], [0.099, 0.401], [0.093, 0.415]][k - 7];
    tmHole(m, tmOn(sx * x, z, -1), 0.0052, 0.0044, 0.0007, -0.6, 10, true, -1);
  }
  // --- the ridge of the back behind the shield, built of scales that each lie over the next. First the low keel
  // that stands where other fish have a fin (0.51 to 0.65 from the snout, 0.024 high): three scales that grow,
  // and one long one, "high anteriorly and sloping posteriorly". Then the row of small ridge scales to the fin
  // (Patten 1913: a saw-tooth outline)
  const UPS = [0, 0.5, 1, 0.85, 0.2], DOWN = [0.35, 1, 0.78, 0.4, 0.06];
  for (const [z0, z1, h, w, T] of [[0.012, -0.030, 0.009, 0.0034, UPS], [-0.020, -0.062, 0.018, 0.0038, UPS], [-0.050, -0.098, 0.0245, 0.004, UPS], [-0.086, -0.172, 0.0245, 0.0038, DOWN]]) tmScale(m, ridge, z0, z1, h, w, T);
  for (let z = -0.166, k = 0; z > -0.325; k++) { const l = 0.026 + 0.006 * seaFr(k * 0.618); tmScale(m, ridge, z, z - l, 0.0062 - 0.012 * (-0.166 - z), 0.0042 + 0.008 * (z + 0.166), UPS); z -= l - 0.006; }
  return m;
}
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
// The root of the trunk, in the box, goes with it, so the opening stays filled. The trunk bends: a wave runs back along it and grows to its end; it lies along the bend of its way; at rest
// it lies in a slight curve of its own; and in the shake it lashes against the shield
struct TmSkin { l: vec3f, n: vec3f };
fn tmSkin(ip: vec3f, nr: vec4f, w: TmW, m: TmMove) -> TmSkin {
  var o: TmSkin; var l = ip; var n = nr.xyz; let tl = step(.2, nr.w);
  let ZJ = ${erF(TM.zj)}; let LT = ${erF(TM.zj + 0.5)};
  let tb = sat((ZJ - l.z) / LT);
  let A = m.amp * (.010 + .105 * tb * tb); let ph = m.bp - 6.3 * tb;
  let B = .5 * m.kl * LT * LT + (seaH(w.sd, 79.3) - .5) * .10 * (1. - m.vr) - 1.5 * m.fin.x * LT;
  let sl = (m.amp * .21 * tb * sin(ph) - A * 6.3 * cos(ph) + 2. * B * tb) * (0. - tl / LT);
  l.x += tl * (A * sin(ph) + B * tb * tb);
  // (one that is dug in lies with its trunk under the mud: only the top of the shield and the eyes show)
  l.y -= tl * m.bur * .085 * ss(0., .3, tb);
  n = vec3f(n.x + sl * n.z, n.y, n.z - sl * n.x);
  let rc = ((1. - tl) + tl * ss(ZJ - .04, ZJ + .012, ip.z)) * (m.fin.x - .045 * m.amp * sin(m.bp + .6));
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
// Its shadow on the mud: two soft discs, under the shield and under the trunk (aux, in eighths). Sharp and dark
// while it lies on the mud, moved away from the sun and wider as it swims, faint over one that is dug in
@vertex fn vsTmShadow(i: VI) -> VO {
  var o: VO;
  let w = tmOf(i.a, i.b); let m = tmGo(i.a, w, g.cam.w); let L = w.L; let k = round(i.n.w * 8.);
  let S = vec2f(m.H.y, 0. - m.H.x); let up = sat(m.h / .05);
  let ce = select(.30, -.17, k > .5); let hx = select(.165, .055, k > .5); let hz = select(.235, .33, k > .5);
  let cc = vec3f(m.p.x, sgFloor(m.p.xz) + m.p.y + .06 * L, m.p.z);
  let gv = (dodge(cc, .35 * L + 2. * g.fwd.w, 1., .06 * L) - cc).xz;
  let xz = m.p.xz + gv + L * (S * (i.p.x * hx * (1. + .5 * up)) + m.H * (ce + i.p.z * hz)) - g.sun.xz / g.sun.y * max(m.p.y + .05 * L, 0.);
  let wp = vec3f(xz.x, sgFloor(xz) + .003 - .0024 * m.bur, xz.y);
  o.cp = g.vp * vec4f(wp, 1.); o.wp = wp; o.n = vec3f(0., 1., 0.); o.op = i.p;
  o.sd = (1. - .55 * up) * (1. - .8 * m.bur) * (1. - ss(${erF(TMF.far - 6)}, ${erF(TMF.far - 1.5)}, distance(wp, g.cam.xyz))); o.lt = up;
  return o;
}
@fragment fn fsTmShadow(i: VO) -> @location(0) vec4f {
  let a = .5 * i.sd * (1. - ss(mix(.5, .15, i.lt), 1., length(i.op.xz))) * shadow1(i.wp + vec3f(0., .25, 0.));
  return vec4f(fog(vec3f(0.), i.wp, zone(i.wp)) * a, a);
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
// one scute along its length s (0 its front edge, 1 its rear edge): how high it stands, rising to the rear and
// falling steeply over the next one; and the joint between two, w wide
fn tmTile(s: f32) -> f32 { return s * (1. - ss(.72, 1., s)); }
fn tmSeam(s: f32, w: f32) -> f32 { return max(ss(w, 0., s), ss(1. - .4 * w, 1., s)); }
// The surface. Shield and scutes are of polished bone (Denison 1947), smooth as horn: its pores are too fine to
// see. The brown is that of the fossil shields, "from very dark brown to light tan" (Robertson 1938): no source
// has the colour in life, and nothing supports a pattern, so there is none, only unevenness at three sizes. The
// shield is the darkest, the thinner scutes of the trunk paler and greyer, the fin grey and a little
// translucent, the eyes dark and wet. On the shield: five fields of small plates sunk a hair below it, each
// plate a low dome with shaded joints; the two pin pricks of the inner ear; the short grooves of the sense
// lines; the pineal plate that joins the eyes. Below: the window of the front third, closed by skin with small
// plates. On the trunk: three rows of scutes down each flank, the middle ones tall and narrow, each over the
// next like a tile (its ridge row is built); fine rows of scales on the fin
@fragment fn fsTrema(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let ns = normalize(i.n) * select(-1., 1., ff);
  let bur = floor(i.sd * .5) / 64.; let sd = i.sd - 2. * floor(i.sd * .5); let lt = i.lt;
  let p = i.op; let ax = abs(p.x); let y = p.y; let z = p.z;
  let h1 = seaH(sd, 127.1);
  // (fw: lengths of the body to a pixel. No line is drawn thinner than a pixel and a half, and the relief only
  // where a scute is many pixels long: so no line breaks into steps or dots at any distance)
  let fw = fwidth(z) + fwidth(ax) + fwidth(y);
  let fine = ss(.005, .0016, fw); let fineR = ss(.0024, .001, fw);
  // ---- which part
  let ball = step(lt, -.9); let hole = ss(-.06, -.3, lt) * (1. - ball);
  let tail = ss(.15, .25, lt); let web = ss(.40, .46, lt); let scl = ss(.33, .35, lt) * (1. - web); let shield = (1. - tail) * (1. - ball);
  let YR = ${erF(TM.yr)}; let up = ss(YR - .010, YR + .010, y);
  let yca = .060 - .024 * sat((.09 - z) / .42); let hu = max(.085 * (1. - .8 * sat((.09 - z) / .5)), .004);
  let vt = (y - yca) / hu;
  let dv = mix(clamp((y - YR) * 14., -1., 1.), clamp(vt * 1.6, -1., 1.), tail);
  let EX = ${erF(TM.eye[0])}; let EZ = ${erF(TM.eye[1])};
  // ---- the shield, above
  let fl0 = ss(1.1, .8, length(vec2f(p.x / .0125, (z - .383) / .021)));
  let qa = vec2f(ax - .075, z - .43); let fl1 = ss(1.1, .8, length(vec2f((qa.x * .86 + qa.y * .51) / .0105, (qa.y * .86 - qa.x * .51) / .0185)));
  let qb = vec2f(ax - .125, z - .355); let fl2 = ss(1.1, .8, length(vec2f((qb.x * .99 + qb.y * .15) / .0105, (qb.y * .99 - qb.x * .15) / .021)));
  let field = max(fl0, max(fl1, fl2)) * up * shield;
  let pc = tmCell(vec2f(ax, z) * 95. + vec2f(sd * 7., 3.));
  let pj = ss(.10 + 140. * fw, 0., pc.y - pc.x); let pdome = 1. - ss(0., .6, pc.x);
  let ear = ss(.0022 + fw, .0010, length(vec2f(ax - .017, z - .36)));
  let pd = length(vec2f(p.x, z - EZ)); let pin = ss(.0050, .0030, pd); let pdot = ss(.0014 + fw, .0007, pd);
  let da = length(vec2f(ax - EX, z - EZ)); let sa = atan2(z - EZ, ax - EX);
  let sw = .0012 + 1.5 * fw; let sk = .0012 / sw;
  let sense = sk * (exp(0. - pow((ax - .094 + .010 * sin(z * 9.)) / sw, 2.)) * ss(.125, .14, z) * ss(.325, .31, z) * ss(.50, .62, vn(vec3f(z * 85., sd * 9., 1.)))
    + exp(0. - pow((z - .357 + .004 * sin(ax * 40.)) / sw, 2.)) * ss(.028, .034, ax) * ss(.09, .084, ax) * ss(.50, .62, vn(vec3f(ax * 95., sd * 9., 2.)))
    + exp(0. - pow((da - .0245) / sw, 2.)) * ss(-.9, -.4, sa) * ss(2.4, 1.9, sa) * ss(.50, .62, vn(vec3f(sa * 4.5, sd * 9., 3.)))) * up * shield * (1. - field);
  // ---- the shield, below: the window and its edge, the plate of the vent
  let mg = mix(.3565, .322 + .047 * sat((ax - .04) / .058), ss(.024, .044, ax)); let wl = .104 - 2.2 * pow(max(z - .37, 0.), 1.6);
  let ew = .003 + 1.5 * fw;
  let win = (1. - up) * shield * ss(mg - ew, mg + ew, z) * ss(wl + ew, wl - ew, ax) * ss(.492, .484, z);
  let wedge = 4. * win * (1. - win);
  let wc = tmCell(vec2f(ax, z) * 62. + vec2f(sd * 5., 1.));
  let wj = ss(.10 + 93. * fw, 0., wc.y - wc.x); let wdome = 1. - ss(0., .6, wc.x);
  let vent = ss(.0018 + fw, .0006, abs(length(vec2f(p.x / .015, (z - .128) / .020)) - 1.) * .015) * (1. - up) * shield;
  // ---- the trunk: three rows of scutes on each flank, 28 from the shield to the fin (an estimate: 25 and 32
  // on two drawings). Each row is worked out by itself and the rows meet in a joint, so no line runs in steps
  let ub = (.09 - z) * 50. + .13 * sin((.09 - z) * 163. + sd * 31.);
  let jv = .03 + 2. * fwidth(vt);
  let r1 = ss(.62 - jv, .62 + jv, vt); let r3 = ss(jv - .22, 0. - .22 - jv, vt);
  let uA = ub + .5; let uB = ub + .30 * abs(vt - .2); let uC = ub + .27;
  let sA = fract(uA); let sB = fract(uB); let sC = fract(uC);
  let sj = .09 + 75. * fw;
  let tile = mix(mix(tmTile(sB), tmTile(sA), r1), tmTile(sC), r3);
  let sseam = mix(mix(tmSeam(sB, sj), tmSeam(sA, sj), r1), tmSeam(sC, sj), r3);
  let lap = mix(mix(ss(.3, 0., sB), ss(.3, 0., sA), r1), ss(.3, 0., sC), r3);
  let sid = mix(mix(floor(uB), floor(uA) + 40., r1), floor(uC) + 80., r3);
  let rows = 2. - abs(2. * r1 - 1.) - abs(2. * r3 - 1.);
  let bone = (1. - web) * tail * (1. - scl);
  // (the fin: fine rows of scales that run back and down along it)
  let fr = .5 + .5 * cos((y + .42 * z) * 1130.);
  // ---- relief (heights in lengths of the body, and skinRelief takes metres: a fish is 9 cm long. Drawn about
  // three times as high as that, which is how the edges of scutes of bone stand)
  let wr = fbm(p * 38. + vec3f(sd * 5.), 2) - .5; let wb = fbm(p * 9. + vec3f(sd * 9.), 3) - .5; let wg = fbm(p * 3.1 + vec3f(sd * 3.), 2) - .5;
  let rh = .25 * (shield * fineR * (field * (.0005 * pdome - .0005) + .0005 * pin * up * (1. - pdot)
      + win * (.0005 * wdome - .0005) + .0005 * wedge)
    + bone * fineR * (.0012 * tile)
    + web * fineR * (.00012 * fr)
    + (.0003 * wr + .0008 * wb) * (1. - web));
  let n = skinRelief(ns, i.wp, rh);
  // ---- tone
  let hue = seaH(sd, 53.7);
  let bn = mix(vec3f(.165, .125, .090), vec3f(.31, .245, .165), hue);
  var alb = mix(bn, mix(bn, vec3f(.37, .33, .26), .5), tail);
  alb = mix(vec3f(.46, .40, .29), alb, ss(-.9, .35, dv)) * (1. - .16 * ss(.35, 1., dv));
  alb *= (1. + .5 * wb + .3 * wg + .12 * wr) * vec3f(1. + .10 * wg, 1., 1. - .12 * wg);
  alb = mix(alb, alb * vec3f(.80, .81, .84), field * .6) * (1. - .30 * field * pj * fine) * (1. + .10 * field * (pdome - .5) * fine);
  alb *= 1. - (.30 * ear * up + .13 * sense + .5 * pdot * up) * fine * shield + .08 * pin * up * shield * fine;
  alb = mix(alb, vec3f(.50, .43, .31) * (.85 + .25 * wc.z), win * .75) * (1. - .30 * win * wj * fine - .15 * wedge * fine - .2 * vent * fine);
  // (the scutes: each a little its own, shade under the rear edge of the one before, the rows set off)
  alb *= 1. + bone * ((hs(sid * 7.3 + sd * 19.) - .5) * .22 - .22 * sseam * fine - .20 * lap * fine - .22 * rows * fine + .10 * (tile - .3) * fine);
  alb = mix(alb, vec3f(.27, .245, .20) * (.8 + .25 * fr * fine), web);
  // (shade where the trunk comes out of the box)
  alb *= 1. - .35 * tail * ss(.075, .125, z);
  // ---- the openings, dark inside: the sockets of the eyes, the inside of the box, the gill holes (the red of
  // gills deep in them), the nose pit, the mouth
  let din = mix(vec3f(.045, .035, .028), vec3f(.105, .052, .042), ss(-.52, -.58, lt) * (1. - ss(-.65, -.72, lt)) * (1. - up) * step(z, .45));
  alb = mix(alb, din, hole);
  // ---- the eye: its bony ball, dark and wet in its socket, and on its top the opening, an oval along the body
  // 0.0045 by 0.009 (Robertson 1938, text-fig. 1), with an iris and a pupil in it
  let e3 = vec3f(ax, y, z) - ${erV3(TM.ec)}; let EN = ${erV3(TM.en)};
  let e4 = e3 - EN * ${erF(TM.eb - 0.0018)};
  let et = e4 - EN * dot(e4, EN);
  let eo = length(vec2f(et.x / .00225, et.z / .0045));
  let ap = ss(1.12, .92, eo);
  let qe = normalize(vec3f(.9, et.x / .00225, et.z / .0045));
  alb = mix(alb, mix(vec3f(.085, .068, .052) * (1. - .3 * ss(1.7, 1.05, eo)), eyeIris(qe, vec3f(1., 0., 0.), sd, .42) * .5, ap), ball);
  alb *= .88 + .24 * h1;
  // ---- the lime mud: it lies against the body in an uneven line; round one that is dug in it lies heaped
  // higher, and what it threw up has settled on what faces upward. The eyes stay clear
  let hg = i.wp.y - sgFloor(i.wp.xz); let mz = fbm(i.wp * 90., 2); let mw = fbm(i.wp * 31. + vec3f(sd * 40.), 2);
  let line = ss(.0034, .0006, hg - (.0022 + .009 * bur) * (mz + mw - .55));
  let dust = bur * ss(.40, .62, .5 * mz + .6 * mw) * (.25 + .75 * ss(.35, .9, ns.y)) * .85;
  let mud = sat(line + dust) * (1. - ball) * (1. - .7 * hole);
  alb = mix(alb, mix(MUD0, MUD1, .4) * (.74 + .22 * mz), mud);
  // ---- light: wet polished bone has a broad soft sheen (rule L4: no hard shine under water); the fin lets a
  // little light through; the eye has the one small glint
  let pol = (1. - mud) * (1. - hole) * (1. - web) * (1. - win) * (1. - .5 * field);
  let c = skinLive(alb, n, ns, i.wp, .22 * web, .25 + 3.6 * pol * (.8 + .5 * wr), .10 * pol * shield + .55 * ball);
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
  const m = new Mesh(), N = 16;
  for (const e of [0, 1]) { const c = m.v(0, 0, 0, e / 8), ring = []; for (let k = 0; k < N; k++) ring.push(m.v(cos(k / N * TAU), 0, sin(k / N * TAU), e / 8)); for (let k = 0; k < N; k++) m.tri(c, ring[(k + 1) % N], ring[k]); }
  return m;
}

// ---------------------------------------------------------------- where they live (load time only)
// About 800 on the mud of the lagoon, among the sea scorpions: two in three near one of their gatherings, the
// others anywhere on the mud, and a dozen on the bare patch that the first test pose looks at (view). One in
// five digs in. eu: what makeEurypterus gives (its gatherings, where its animals walk and fly, where the floor
// of the formula is the floor that is drawn). ok(x, z, r): may something of the radius r rest there (the
// stones, the test poses, the low parts of the flight path); clear(x, z, r): is it clear of the stones.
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
function makeTremataspis(eu, ok, clear, thin, view) {
  rseed(4611);
  const A = [], pts = new Map(), ways = new Map(), key = (x, z) => floor(x / 1.5) * 4096 + floor(z / 1.5), tmp = new Float32Array(8);
  const put = (M, x, z) => { const k = key(x, z); if (!M.has(k)) M.set(k, []); M.get(k).push(x, z); };
  const near = (M, x, z, r) => { for (let e = -1; e < 2; e++) for (let n = -1; n < 2; n++) { const l = M.get(key(x + e * 1.5, z + n * 1.5)); if (l) for (let q = 0; q < l.length; q += 2) if (hypot(x - l[q], z - l[q + 1]) < r) return true; } return false; };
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
        good = ok(x, z, 0.07) && eu.free(x, z, 0.06, -1) && !near(pts, x, z, 0.14) && !near(ways, x, z, 0.075) && abs(eu.off(x, z)) <= (dig && j === 0 ? 0.0012 : 0.002) && sgFloor(x, z) < -0.6;
        st.push(x, z);
      }
      for (let q = 0, N = Math.ceil(S / 0.04); q < N && good; q++) { tmLoopAt(TAU * q / N); const x = cx + R * TK[50], z = cz + R * TK[51]; good = clear(x, z, 0.02) && eu.free(x, z, 0.03, -1) && sgRock(x, z) <= 0 && sgFloor(x, z) < -0.6 && (q % 6 > 0 || abs(eu.off(x, z)) < 0.012) && !near(pts, x, z, 0.075); wy.push(x, z); }
      for (let q = 0; q < A.length && good; q++) good = abs(A[q].sd - sd) >= 5e-4 || hypot(A[q].x - cx, A[q].z - cz) >= 6;
      if (!good) continue;
      for (let j = 0; j < n; j++) put(pts, st[j * 2], st[j * 2 + 1]);
      for (let q = 0; q < wy.length; q += 2) put(ways, wy[q], wy[q + 1]);
      A.push({ x: cx, z: cz, R, L, b0, fl, sd, dig });
      return true;
    }
    return false;
  };
  const want = 800, G = eu.gatherings;
  if (view) for (let t = 0, got = 0; t < 400 && got < 12; t++) { const f = TAU * rnd(), q = (view[2] + 0.6) * sqrt(rnd()); if (one(view[0] + q * cos(f), view[1] + q * sin(f), A.length % 5 === 0)) got++; }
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
