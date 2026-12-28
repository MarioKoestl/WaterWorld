// ============================================================================
// cambrian: Marrella
// ============================================================================
// Its mesh, its shaders and, for the zoo, where it is at a time. world.js lists it as a kind and gives it its
// instances. The mesh is modelled around the origin, nose at +z, y up: the instance says how large the animal is in
// the world. aux, the fourth number of a vertex, tells the shaders which part of the animal a vertex belongs to.
// What it shares with the other animals of this era (pieces for the mesh, the light on a skin, giving way to the
// viewer) is in swimmers.js.

// Marrella splendens in the round. One unit from the front of the head shield to the tips of the long spines.
// What the sources say (Royal Ontario Museum, Burgess Shale fossil gallery, "Marrella splendens",
// https://burgess-shale.rom.on.ca/fossils/marrella-splendens/, and Wikipedia, "Marrella", after Garcia-Bellido and
// Collins 2006; both read on 2026-11-17): a wedge-shaped head shield; two pairs of long spines from its sides and
// from its upper rear edge, curved back along most of the body, and a smaller pair at its lower rear corners; a pair
// of long thin feelers of about 30 pieces, 15 to 30 degrees out from the middle line; behind them a pair of stout
// paddles fringed with bristles, with which it swam; a trunk of up to 26 small round segments, each with a leg of six
// pieces and, from near the foot of the leg, a tapering gill with long slim filaments; legs and gills shorter to the
// rear, faster from the ninth pair on; no tail piece to speak of.
// Estimates: every height. The fossils are pressed flat and no source at hand gives a section, so the shield is a
// wedge about half as high as wide at its rear, the spines are round, and the upper pair arches over the trunk. Of
// the 26 pairs of limbs the mesh has MR_N: more would be finer than anyone sees on an animal of 2 cm. The saw edge
// of the upper spines is left out for the same reason.
// The limbs in figures. MR_Z0, MR_DZ: where the first pair is and how far the pairs are apart. The gills all lie the
// same way: out and back along MR_GD (for the right side), their filaments along MR_GC, and the foot of the gill k
// is at MR_GX0 - k * MR_GDX to the side. So the fragment shader can tell from a place alone which gill it is on, how
// far out along it and how far from its shaft (it cuts the gaps between the filaments out of a plain strip).
// MR_LK: how long the limbs of a pair are against the longest
const MR_N = 15, MR_Z0 = 0.19, MR_DZ = 0.04, MR_GX0 = 0.034, MR_GDX = 0.0017, MR_GA = 38.5 * PI / 180, MR_GE = 6 * PI / 180;
const MR_GC = [cos(MR_GA), 0, sin(MR_GA)], MR_GD = [sin(MR_GA) * cos(MR_GE), -sin(MR_GE), -cos(MR_GA) * cos(MR_GE)];
const MR_LK = [1, 1, 1, 1, 0.98, 0.95, 0.92, 0.88, 0.84, 0.78, 0.7, 0.62, 0.54, 0.46, 0.38];
// the trunk as sections [z, half width, half height, height of its middle], from the tail forward to under the shield
const MR_TRUNK = [[-0.41, 0.005, 0.005, 0], [-0.32, 0.014, 0.012, 0], [-0.15, 0.028, 0.022, 0], [0.05, 0.04, 0.03, 0], [0.22, 0.046, 0.034, -0.004], [0.34, 0.04, 0.028, -0.012], [0.42, 0.02, 0.016, -0.012]];
// a number as WGSL takes it as a float
const mrNum = (v) => { const s = String(+v.toFixed(6)); return /[.e]/.test(s) ? s : s + '.'; };
// A thorn for a far mesh (the simple mesh the engine draws from lodFrom on, see kind() in engine/tools.js; the walkers
// in walkers.js use it too): three sides, a ring round every point of P but the last, which is its tip. rad(k): how
// thick it is at point k (its radius), aux(k): what its vertices carry there. A ring has one point below and a level side on top: seen from above
// that side is lit like the upper half of something round
function thorn(m, P, rad, aux) {
  const n = P.length - 1, b = m.p.length / 3;
  for (let k = 0; k < n; k++) {
    const p = P[k], a = P[max(k - 1, 0)], c = P[k + 1], r = rad(k);
    let tx = c[0] - a[0], ty = c[1] - a[1], tz = c[2] - a[2]; const tl = hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    // (s: level and across it, u: across both, up)
    let sx = tz, sz = -tx; const sl = hypot(sx, sz); if (sl < 1e-4) { sx = 1; sz = 0; } else { sx /= sl; sz /= sl; }
    const ux = ty * sz, uy = tz * sx - tx * sz, uz = -ty * sx;
    for (let j = 0; j < 3; j++) { const e = -PI / 2 + j * TAU / 3, cs = cos(e) * r, sn = sin(e) * r; m.v(p[0] + sx * cs + ux * sn, p[1] + uy * sn, p[2] + sz * cs + uz * sn, aux(k)); }
  }
  for (let k = 0; k < n - 1; k++) for (let j = 0; j < 3; j++) { const a = b + k * 3 + j, c = b + k * 3 + (j + 1) % 3; m.quad(a, c, c + 3, a + 3); }
  const tip = m.v(...P[n], aux(n));
  for (let j = 0; j < 3; j++) m.tri(b + (n - 1) * 3 + j, b + (n - 1) * 3 + (j + 1) % 3, tip);
}
// aux: 0 on the head shield, -.3 on its spines, -.5 on the trunk, .02 to .3 down a leg, .35 to .6 out along a gill,
// .65 to .85 along a feeler, .88 to 1 out along a paddle
// far: the simple mesh for an animal that is far away (lod of its kind, world.js), of 130 triangles at most. What it
// keeps is where it is in the full mesh, with the aux it has there, so the same shaders draw both: the shield and the
// trunk as bodies of four sides, the four long spines and the two small ones, the feelers and the paddles. The gills
// of a side are one wing from the trunk out to their tips (far away the fragment shader leaves no gaps between their
// filaments), and of the fifteen legs of a side there are five, each a sliver three times as wide: the fringe under
// the trunk, not its legs. Left out: the saw of bristles on the paddles, which is in the shader
function meshMarrella(far) {
  const m = new Mesh(), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // the head shield as sections [z, half width, half height, height of its middle] and the outline of a section:
  // vaulted above and nearly flat below
  const HEAD = [[0.215, 0.098, 0.05, 0.014], [0.26, 0.115, 0.056, 0.016], [0.33, 0.1, 0.048, 0.012], [0.4, 0.075, 0.036, 0.006], [0.46, 0.045, 0.022, 0], [0.5, 0.012, 0.008, -0.004]];
  const vault = (a) => [(cos(a) < 0 ? -1 : 1) * pow(abs(cos(a)), 0.7), sin(a) > 0 ? pow(sin(a), 0.9) : -0.45 * pow(-sin(a), 0.6)];
  // the spines of a side, each as the line along it. The side spine: out of the side of the shield in a wide curve and
  // back along the body, rising a little. The upper spine: from the rear of the shield's top up and back in an arch
  // over the trunk. The small one at the lower rear corner: back, out and down. And a feeler: from under the front of
  // the shield forward and out
  const sideSpine = (sx) => curve([[sx * 0.085, 0.012, 0.275], [sx * 0.22, 0.03, 0.235], [sx * 0.325, 0.048, 0.08], [sx * 0.35, 0.064, -0.13], [sx * 0.305, 0.076, -0.34], [sx * 0.215, 0.082, -0.5]], 8);
  const upperSpine = (sx) => curve([[sx * 0.045, 0.045, 0.25], [sx * 0.07, 0.125, 0.15], [sx * 0.1, 0.18, -0.04], [sx * 0.125, 0.19, -0.26], [sx * 0.125, 0.16, -0.47]], 8);
  const smallSpine = (sx) => curve([[sx * 0.08, 0.002, 0.235], [sx * 0.106, -0.022, 0.15], [sx * 0.116, -0.04, 0.06]], 3);
  const feeler = (sx) => curve([[sx * 0.022, -0.016, 0.43], [sx * 0.05, -0.014, 0.55], [sx * 0.095, -0.004, 0.68], [sx * 0.16, 0.008, 0.8], [sx * 0.23, 0.012, 0.88]], 7);
  // a paddle: where it leaves the head, the way it points (out to the side, a little down and forward), across it, and
  // how wide it is at s of its length (half of it)
  const paddle = (sx) => { const l = hypot(0.8, 0.35, 0.3), d = [sx * 0.8 / l, -0.35 / l, 0.3 / l], h = hypot(d[2], d[0]); return [[sx * 0.03, -0.022, 0.335], d, [-d[2] / h, 0, d[0] / h]]; };
  const padWide = (s) => mix(0.009, 0.026, sstep(0.15, 0.6, s)) * sqrt(1 - 0.8 * max(s - 0.75, 0) * max(s - 0.75, 0) * 16);
  // the leg k of a side as its four points (no two quite alike), and where the gill over it begins
  const leg = (sx, k) => {
    const z = MR_Z0 - k * MR_DZ, q = MR_LK[k], r = wideAt(MR_TRUNK, z), j = sin(k * 2.4 + sx);
    return [[sx * (r - 0.006), -0.014, z], [sx * (r + 0.04 * q), -0.03 - 0.012 * q, z - 0.006 * q], [sx * (r + (0.068 + 0.007 * j) * q), -0.03 - 0.055 * q, z - (0.02 + 0.007 * j) * q], [sx * (r + 0.058 * q), -0.03 - 0.105 * q, z - (0.05 - 0.006 * j) * q]];
  };
  const gillRoot = (sx, k) => [sx * (MR_GX0 - MR_GDX * k), 0.002, MR_Z0 - k * MR_DZ];
  if (far) {
    // a body of four sides: rings round the sections of K but the first and the last, which are its ends
    const body = (K, aux, shape) => {
      const n = K.length - 2, b = m.p.length / 3;
      for (let j = 1; j <= n; j++) for (let s = 0; s < 4; s++) { const [x, y] = shape(s / 4 * TAU); m.v(K[j][1] * x, K[j][3] + K[j][2] * y, K[j][0], aux); }
      for (let j = 0; j < n - 1; j++) for (let s = 0; s < 4; s++) { const a = b + j * 4 + s, c = b + j * 4 + (s + 1) % 4; m.quad(a, c, c + 4, a + 4); }
      const e0 = m.v(0, K[0][3], K[0][0], aux), e1 = m.v(0, K[n + 1][3], K[n + 1][0], aux), l = b + (n - 1) * 4;
      for (let s = 0; s < 4; s++) { const s2 = (s + 1) % 4; m.tri(b + s2, b + s, e0); m.tri(l + s, l + s2, e1); }
    };
    body([[HEAD[0][0] - 0.003, 0, 0, HEAD[0][3]], HEAD[0], HEAD[1], HEAD[3], [HEAD[5][0] + 0.003, 0, 0, HEAD[5][3]]], 0, vault);
    body([MR_TRUNK[0], MR_TRUNK[2], MR_TRUNK[4], MR_TRUNK[6]], -0.5, (a) => [cos(a), sin(a)]);
    for (const sx of [-1, 1]) {
      const S = sideSpine(sx), U = upperSpine(sx), W = smallSpine(sx), F = feeler(sx);
      thorn(m, [S[0], S[3], S[6], S[8]], (k) => 0.027 * (1 - [0, 3, 6][k] / 8.6), () => -0.3);
      thorn(m, [U[0], U[4], U[8]], (k) => 0.023 * (1 - 4 * k / 8.6), () => -0.3);
      thorn(m, [W[0], W[3]], () => 0.012, () => -0.3);
      thorn(m, [F[0], F[7]], () => 0.0105, (k) => 0.65 + 0.2 * k);
      // the paddle: a blade with a ridge along its upper side
      {
        const [root, d, c] = paddle(sx), u = cross(d, c), at = (s, e, f) => root.map((v, a) => v + d[a] * s * 0.2 + c[a] * e + u[a] * f), w = padWide(0.62);
        const r = m.v(...root, 0.88), t = m.v(...at(1, 0, 0), 1), ring = [m.v(...at(0.62, w, 0), 0.954), m.v(...at(0.62, 0, -0.011), 0.954), m.v(...at(0.62, -w, 0), 0.954)];
        for (let s = 0; s < 3; s++) { m.tri(ring[(s + 1) % 3], ring[s], r); m.tri(ring[s], ring[(s + 1) % 3], t); }
      }
      // the gills of this side as one wing, from the rear to the front; the legs
      const gd = [sx * MR_GD[0], MR_GD[1], MR_GD[2]];
      sheet(m, [14, 7, 0].map((k) => {
        const q = MR_LK[k], root = gillRoot(sx, k), tip = root.map((v, a) => v + gd[a] * 0.17 * q); tip[1] -= 0.014 * q;
        const a = m.v(...root, 0.35), b = m.v(...tip, 0.6);
        return sx < 0 ? [b, a] : [a, b];
      }));
      for (const k of [1, 4, 7, 10, 13]) { const P = leg(sx, k), [x, y, z] = P[0]; m.tri(m.v(x, y, z + 0.02, 0.02), m.v(x, y, z - 0.02, 0.02), m.v(...P[3], 0.3)); }
    }
    return m;
  }
  // the head shield: a wedge, low and narrow in front, high and wide at its rear, vaulted above and nearly flat
  // below, with a round rim (no knife edge)
  loft(m, HEAD, 2, 12, 0, vault);
  // the trunk, from its small end to under the shield, where the mouth is
  loft(m, MR_TRUNK, 2, 8, -0.5);
  for (const sx of [-1, 1]) {
    m.tube(sideSpine(sx), (k) => 0.027 * (1 - k / 8.6), 5, true, () => -0.3);
    m.tube(upperSpine(sx), (k) => 0.023 * (1 - k / 8.6), 5, true, () => -0.3);
    m.tube(smallSpine(sx), (k) => 0.012 * (1 - k / 3.5), 4, true, () => -0.3);
    // a feeler, thick at its foot
    m.tube(feeler(sx), (k) => 0.0105 - 0.0078 * k / 7, 4, true, (k) => 0.65 + 0.2 * k / 7);
    // a paddle: a stout limb from under the head that widens to a blade
    {
      const [root, d, c] = paddle(sx);
      slab(m, root, d, c, cross(d, c), 0.2, padWide, (s) => 0.0085 * (1 - 0.6 * s), (s) => 0.88 + 0.12 * s, 4);
    }
    // under the trunk the pairs of limbs. A leg: out of the side of the trunk, over a knee and down to its claw,
    // no two quite alike. Over it a gill: a strip with a thickness, out and back, drooping to its tip
    const gd = [sx * MR_GD[0], MR_GD[1], MR_GD[2]], gc = [sx * MR_GC[0], 0, MR_GC[2]], gu = cross(gd, gc);
    for (let k = 0; k < MR_N; k++) {
      const q = MR_LK[k];
      m.tube(leg(sx, k), (i) => [0.0078, 0.0068, 0.0052, 0.0017][i] * (0.6 + 0.4 * q), 3, true, (i) => 0.02 + 0.28 * i / 3);
      const root = gillRoot(sx, k), len = 0.17 * q, rings = [];
      for (let i = 0; i <= 2; i++) {
        const s = i / 2, w = 0.0118 * (1 - 0.5 * s), t = 0.0042 * (1 - 0.4 * s), c = root.map((v, a) => v + gd[a] * s * len); c[1] -= 0.014 * s * s * q;
        rings.push([[1, 0], [0, 1], [-1, 0], [0, -1]].map(([e, f]) => m.v(c[0] + gc[0] * e * w + gu[0] * f * t, c[1] + gc[1] * e * w + gu[1] * f * t, c[2] + gc[2] * e * w + gu[2] * f * t, 0.35 + 0.25 * s)));
      }
      for (let i = 0; i < 2; i++) for (let e = 0; e < 4; e++) m.quad(rings[i][e], rings[i][(e + 1) % 4], rings[i + 1][(e + 1) % 4], rings[i + 1][e]);
      m.quad(...rings[2]);
    }
  }
  return m;
}
// How it swims (mrMove in the shaders; all of it estimates, nothing is known of how Marrella swam). MR_LOW: how high
// over the mud its middle is when it has settled, in metres (its legs reach 3 mm below its middle). MR_SLOW: how much
// of its pace it loses while it is settled. MR_BOB: how far it rises for every second its spurt has put it ahead.
// MR_TH, MR_D1: how steeply it climbs back from the mud (radians), and the seconds of its own time in which it tilts
// up to that and levels out again. MR_SPURT: how fast it is in a spurt against its mean pace
const MR_LOW = 0.009, MR_SLOW = 0.9, MR_BOB = 0.005, MR_TH = 0.5, MR_D1 = 0.5, MR_SPURT = 0.14 + 1.9111111;
const S_MARRELLA = /*wgsl*/`
const MR_NL = ${mrNum(MR_N - 1)}; const MR_Z0 = ${mrNum(MR_Z0)}; const MR_DZ = ${mrNum(MR_DZ)}; const MR_GX0 = ${mrNum(MR_GX0)}; const MR_GDX = ${mrNum(MR_GDX)};
const MR_GC = vec2f(${mrNum(MR_GC[0])}, ${mrNum(MR_GC[2])}); const MR_GD = vec3f(${MR_GD.map(mrNum).join(', ')});
const MR_LOW = ${mrNum(MR_LOW)}; const MR_SLOW = ${mrNum(MR_SLOW)}; const MR_BOB = ${mrNum(MR_BOB)}; const MR_TH = ${mrNum(MR_TH)}; const MR_D1 = ${mrNum(MR_D1)};
// Instance: a = the path of its swarm (where its points begin in SEA_P of swimmers.js, how many they are, the rounds
// a second, where on it the swarm is at the start, 0 to 1), b = its own seed, the seed of its swarm, its length, how
// far the swarm spreads from its middle (m).

// What one animal is doing at a moment (docs/briefs/cambrian-life.md, stage C; every number is an estimate). mrMove in
// JavaScript, below the shaders, is its twin for the zoo and for the checks: change one, change the other (node
// tools/motion.mjs cambrian says whether the two agree).
// The swarm is a low cloud that drifts along its path (a ring of SEA_WAYS.marrella) at 1.2 cm/s: thick and high in
// its middle, thin and low at its rim. Its outline lives: it is longer one way than the other, by a fifth to a third,
// along an axis that turns once in 7.6 minutes, and two slow billows push its parts different ways.
// Each animal swims its own way in the cloud, a level circle 5 to 17 cm in radius, at 2.2 to 3 cm/s in the mean. It
// swims in spurts: every 1.6 to 2.4 s its paddles beat three to five times and it shoots ahead at twice its mean pace
// and rises a little, then they rest, it glides at a seventh of it and sinks. Its own time th runs as fast as it
// swims: the paddles and its way both go by th, so the way it makes is the way it beats for.
// About three in ten of those that swim low settle: every 24 to 40 s such an animal stops rowing (its own time runs at
// a tenth), sinks to 9 mm over the mud in one to four seconds, stays there for one to three, and then rows up again
// at a slant of up to 29 degrees to the height it had. The climb goes by its own time too, and the way it makes up
// the slant is taken off its way round the circle: what it climbs it has beaten for.
// p: its middle, with the height over the mud as y (the mud is added by whoever draws it); T: the way it heads; vr:
// its speed against its mean pace; bp: the phase of the paddles; amp: how hard they beat (0: at rest); fin.x: how
// much it has settled (0 to 1); bd: the metres it has swum. (kl, mo, rb: what tools/motion.mjs asks of every kind)
struct MrMove { p: vec3f, T: vec3f, kl: f32, vr: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32 }
fn mrMove(a: vec4f, b: vec4f, t: f32) -> MrMove {
  var m: MrMove;
  let s = b.x; let gs = b.y; let n = a.y; let o = i32(a.x);
  // ---- the cloud: its middle on the path, the place of this animal in it (az: which way from the middle, hr: how far
  // out, 0 to 1, more of them near the middle; hz: how high), its outline and its billows
  let lr = fract(seaTurns(t, a.z, 131072.) + a.w); let pt = seaPath(o, n, lr * n);
  let az = TAU * seaH(s, 97.3); let hr = pow(seaH(s, 311.9), .75); let hz = seaH(s, 173.7);
  let sl = b.w * hr * vec2f(cos(az), sin(az));
  let ps = TAU * (seaTurns(t, 9. / 4096., 4096.) + seaH(gs, 7.1)); let ax = vec2f(cos(ps), sin(ps));
  let st = .2 + .08 * sin(TAU * (seaTurns(t, 23. / 4096., 4096.) + seaH(gs, 3.7)));
  let b1 = TAU * (seaTurns(t, 45. / 4096., 4096.) + seaH(gs, 5.3)); let b3 = TAU * (seaTurns(t, 58. / 4096., 4096.) + seaH(gs, 2.9));
  let la = dot(sl, ax);
  let wq = pt.p.xy + ax * la * (1. + st) + (sl - ax * la) * (1. - .8 * st) + .05 * vec2f(sin(b1 + 8. * sl.y), sin(b3 + 8. * sl.x));
  let hb = (.5 + 2.2 * hz * sqrt(hz) * (1. - .55 * hr * hr)) * TSC;
  // ---- its pace and its circle
  let vo = .022 + .008 * seaH(s, 83.1); let kc = (120. + floor(seaH(s, 211.7) * 160.)) / 4096.; let rc = vo / (TAU * kc);
  let dc = select(-1., 1., seaH(s, 61.7) < .5);
  // ---- settling (se: 1 for one that does). ts: the seconds since this settling began (each cycle begins a little
  // sooner or later than the last); dp: how far down it is to the mud; Ds: how long it stays slow (it sinks for Dk of
  // that); sg: how much it has settled; I: the seconds of that so far; ls: its sinking. lk: which cycle
  let dp = hb - MR_LOW; let se = step(hb, .06) * step(seaH(s, 71.3), .6);
  let kq = (102. + floor(seaH(s, 59.3) * 68.)) / 4096.; let lf = seaH(s, 13.7);
  let lp = fract(seaTurns(t, kq, 4096.) + lf); let lk = round(t * kq + lf - lp);
  let ts = (lp - .04 - .25 * seaScat(lk, s)) / kq;
  let Dk = dp / .012; let Ds = 1.8 + Dk + 1.8 * seaH(s, 43.1);
  let sg = (ss(0., .6, ts) - ss(Ds, Ds + .6, ts)) * se;
  let I = .6 * (seaRamp(ts / .6) - seaRamp((ts - Ds) / .6));
  let ls = ss(.6, .6 + Dk, ts);
  // (lo: the seconds its own time has lost to the settling, without those of the whole cycles before this one, which
  // are lk * MR_SLOW * Ds: each clock below takes its own part of them, so that nothing large is rounded)
  let los = MR_SLOW * se; let lo = los * I;
  // ---- the spurt, by its own time: sx how far into its cycle, bmp 1 while the paddles beat, dth the seconds the
  // spurt has put its own time ahead
  let ks = (1707. + floor(seaH(s, 57.1) * 853.)) / 4096.;
  let sx = fract(seaTurns(t, ks, 1024.) - fract(lk * (ks * los * Ds)) - ks * lo + seaH(s, 131.3));
  let bmp = ss(0., .15, sx) * (1. - ss(.45, .60, sx));
  let dth = (1.9111111 * .15 * (seaRamp(sx / .15) - seaRamp((sx - .45) / .15)) - .86 * sx) / ks;
  let v0 = .14 + 1.9111111 * bmp;
  m.vr = v0 * (1. - MR_SLOW * sg);
  // ---- the climb back, by its own time too (ro: the seconds of it since the climb began. It begins 1.5 s after the
  // slow time, when its own time runs at full pace again). The slant th rises to MR_TH in MR_D1 seconds, holds for D2
  // (as long as the height takes) and falls again. A: the integral of sin(th), the height it has made, as seconds at
  // its pace; C: that of 1 - cos(th), the way round its circle it has not made; Ct: all of C in one climb
  let ro = ts - Ds - 1.5 + dth;
  let D2 = (dp / vo - 2. * MR_D1 * (1. - cos(MR_TH)) / MR_TH) / sin(MR_TH);
  let x1 = sat(ro / MR_D1); let y1 = clamp(ro - MR_D1, 0., D2); let z1 = sat((ro - MR_D1 - D2) / MR_D1);
  let th = MR_TH * (x1 - z1) * se;
  let A = MR_D1 * (1. - cos(MR_TH * x1)) / MR_TH + sin(MR_TH) * y1 + MR_D1 * (cos(MR_TH * (1. - z1)) - cos(MR_TH)) / MR_TH;
  let C = MR_D1 * (x1 - sin(MR_TH * x1) / MR_TH) + (1. - cos(MR_TH)) * y1 + MR_D1 * (z1 - (sin(MR_TH) - sin(MR_TH * (1. - z1))) / MR_TH);
  let Ct = 2. * MR_D1 * (1. - sin(MR_TH) / MR_TH) + (1. - cos(MR_TH)) * D2;
  // ---- its place: round its circle by its own time, less what the climbs have taken
  let ct = fract(seaTurns(t, kc, 4096.) - fract(lk * (kc * (los * Ds + se * Ct))) + kc * (dth - lo - se * C));
  let al = TAU * (dc * ct + seaH(s, 29.9)); let ca = cos(al); let sa = sin(al);
  m.p = vec3f(wq.x + rc * ca, hb + MR_BOB * dth + se * (vo * A - dp * ls), wq.y + rc * sa);
  // (it heads the way it swims, nose up in the spurt and in the climb)
  let pi = th + .1 * bmp * (1. - sg);
  m.T = vec3f(0. - sa * dc * cos(pi), sin(pi), ca * dc * cos(pi));
  // ---- the paddles: 1.5 to 2 beats for every second of its own time, so 3 to 4 a second in the spurt
  let kb = (96. + floor(seaH(s, 41.3) * 33.)) / 64.;
  m.bp = TAU * fract(seaTurns(t, kb, 256.) - fract(lk * (kb * los * Ds)) + kb * (dth - lo) + seaH(s, 20.3));
  m.amp = sat((v0 - .14) / 1.2) * (1. - .95 * sg);
  m.kl = 0.; m.mo = 0.; m.rb = 0.; m.fin = vec2f(sg, 0.);
  m.bd = vo * (t + dth - lo - lk * (los * Ds));
  return m;
}
@vertex fn vsMarrella(i: VI) -> VO {
  var o: VO;
  let t = g.cam.w; let s = i.b.x; let au = i.n.w;
  // where it is and how it heads (mrMove), over the mud under it
  let m = mrMove(i.a, i.b, t);
  let q = m.p.xz; let y = ground(q) + m.p.y;
  let T = m.T; let S = normalize(vec3f(T.z, 0., -T.x)); let Up = cross(T, S);
  // How its parts move (aux says which part a vertex is of, and how far out along it). wl: down a leg, wg: out along
  // a gill, wf: along a feeler, wp: out along a paddle
  var l = i.p; let sg = select(-1., 1., l.x > 0.);
  let wl = sat((au - .02) / .28) * step(.01, au) * step(au, .325); let wg = sat((au - .35) / .25) * step(.325, au) * step(au, .625);
  let wf = sat((au - .65) / .2) * step(.625, au) * step(au, .865); let wp = sat((au - .88) / .12) * step(.865, au);
  // the legs beat one after the other: a wave runs forward along the body. Each swings back and forth about where
  // it leaves the trunk and lifts on its way forward
  let bt = t * 9. + l.z * 15. + s * 60.;
  l += vec3f(0., .016 * max(cos(bt), 0.), .04 * sin(bt)) * wl * wl;
  // the gills trail behind the legs' beat, and a ripple runs out along each
  let gt = bt - 1.2 - wg * 2.2;
  l += vec3f(0., .022 * sin(gt), .012 * cos(gt)) * wg;
  // the feelers sweep slowly from side to side and feel up and down
  l += vec3f(sg * .06 * sin(t * 1.1 + s * 20. + sg * .9 - wf * 1.5), .035 * sin(t * .8 + s * 13. + sg - wf * 2.), 0.) * wf * wf;
  // the paddles row, as fast as it swims (m.bp): back fast and flat out, forward slowly and drooping. Between two
  // spurts and on the mud they rest, laid back
  let ro = m.bp; let rs = sin(ro + .6 * sin(ro));
  l += vec3f(0., -.03 * max(cos(ro), 0.) * m.amp, -.085 * mix(.55, rs, m.amp)) * wp;
  // the trunk bends up and down behind the shield, and its legs and gills go with it
  let ub = sat((.22 - i.p.z) / .6) * (step(au, -.4) + step(.01, au) * step(au, .625));
  l.y += ub * ub * (.03 + .05 * sin(t * 2.1 + s * 37.));
  // the trunk sways as it swims: a low wave that runs back along the body
  l.x += ub * .012 * sin(t * 4.3 + s * 33. + (.22 - i.p.z) * 12.);
  let w = dodge(vec3f(q.x, y, q.y), .75 * i.b.z + 2. * g.fwd.w, 1., 0.) + (S * l.x + Up * l.y + T * l.z) * i.b.z;
  // (the fragment shader needs the length too: it travels with the seed, as whole quarter millimetres)
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = S * i.n.x + Up * i.n.y + T * i.n.z; o.op = i.p; o.sd = floor(i.b.z * 4000.) + s; o.lt = au;
  return o;
}
// The skin. Colours are free: no fossil shows them. A dark steel blue shell, darkest along the middle of the shield
// and paler to its rim, mottled, with a soft blue sheen where it is seen at a flat angle (strongest on the spines);
// a paler, ringed trunk; pale blue-grey legs with dark claws; and the gills in orange red, which light up against
// the sun. Each animal in its own tone.
// (That the spines shimmered in rainbow colours is not built: Parker 1998, Proc. R. Soc. B 265, reports a diffraction
// grating on Marrella, but the paper could not be read for this, and the same reading is disputed for the two other
// animals it names. The sheen here is plain, and a free choice like the rest.)
@fragment fn fsMarrella(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let L = floor(i.sd) / 4000.; let sd = fract(i.sd); let lt = i.lt;
  let x = abs(i.op.x); let y = i.op.y; let z = i.op.z;
  let leg = step(.01, lt) * step(lt, .325); let gill = step(.325, lt) * step(lt, .625); let feel = step(.625, lt) * step(lt, .865); let pad = step(.865, lt);
  let spine = step(lt, -.2) * step(-.4, lt); let trunk = step(lt, -.4); let shield = step(-.1, lt) * step(lt, .01);
  let wl = sat((lt - .02) / .28); let wg = sat((lt - .35) / .25); let wf = sat((lt - .65) / .2); let wp = sat((lt - .88) / .12);
  let ns = normalize(i.n) * select(-1., 1., ff); let V = normalize(g.cam.xyz - i.wp);
  // (two looks at the mottling, each turned its own way: one alone shows the grid of the texture)
  let tg = textureSample(tD, sR, vec2f(i.op.x * 41. + z * 23., z * 37. - i.op.x * 19.) + y * vec2f(29., 43.) + sd) * .5
    + textureSample(tD, sR, vec2f(i.op.x * 67. - z * 31., z * 71. + i.op.x * 43.) + y * vec2f(53., 31.) + .37) * .5;
  // (the relief fades where it would be finer than the pixels)
  let fine = ss(.02, .005, fwidth(z) + fwidth(x));
  // A gill: which one (gk), how far from its shaft (ga) and how far out along it (gu). Between its filaments, which
  // slant out towards the tip, there is nothing: those pixels are left out. Where the filaments get finer than the
  // pixels the gaps close, and the gill is a plain strip
  let gv = (dot(MR_GC, vec2f(MR_GX0, MR_Z0)) - dot(MR_GC, vec2f(x, z))) / dot(MR_GC, vec2f(MR_GDX, MR_DZ)); let gk = clamp(round(gv), 0., MR_NL);
  let ga = abs(gv - gk) * dot(MR_GC, vec2f(MR_GDX, MR_DZ));
  let gu = dot(MR_GD, vec3f(x - MR_GX0 + MR_GDX * gk, y, z - MR_Z0 + MR_DZ * gk));
  let gf = (gu - ga * .9) * 95.; let gap = ss(.9, .3, fwidth(gu) * 95.);
  let shaft = ss(.0042, .0028, ga);
  if (gill > .5 && shaft < .5 && fract(gf) > 1. - .5 * gap) { discard; }
  // the relief: granules on the shield and the spines, a low keel along the middle of the shield, a rib for every
  // segment of the trunk
  let rib = pow(abs(sin(3.14159 * (.22 - z) / .0242)), .7);
  let keel = exp(-x * x / .0004) * ss(.2, .3, z);
  let n = skinRelief(ns, i.wp, ((shield + spine) * .0028 * (tg.a - .5) + shield * .004 * keel + trunk * .007 * rib) * fine * L);
  let tone = fract(sd * 13.7); let hue = fract(sd * 5.3);
  let dk = mix(vec3f(.06, .10, .22), vec3f(.08, .09, .24), hue);
  let md = mix(vec3f(.14, .26, .46), vec3f(.18, .24, .48), hue);
  let pale = vec3f(.42, .58, .72);
  // the shell: dark along the middle and at the rear of the shield, paler to its rim and where it turns under; pale
  // flecks; the spines of the same stuff, darker to their tips
  let rim = shield * ss(.6, 1., x / max(.115 * pow(sat((.505 - z) / .245), .62) - max(.26 - z, 0.) * .38, .01));
  var alb = mix(md, dk, sat(shield * (ss(.06, .0, x) * .5 + ss(.3, .22, z) * .3) + spine * ss(.1, -.5, z) * .5));
  alb = mix(alb, pale, sat(rim * .65 + ss(.55, .8, tg.b) * .35 * (shield + spine)));
  alb *= (.8 + .4 * tg.g) * mix(.65, 1., ss(-.6, .1, ns.y));
  // seen at a flat angle the shell is paler and bluer: its sheen
  let graze = pow(1. - sat(dot(ns, V)), 2.5);
  alb = mix(alb, vec3f(.35, .60, .85), graze * (.45 * shield + .7 * spine + .12 * trunk));
  // the trunk: ringed, dark in the furrows between its segments, paler below
  alb = mix(alb, mix(vec3f(.24, .35, .48), vec3f(.12, .20, .34), ss(-.5, .6, ns.y)) * (.5 + .5 * mix(1., rib, fine)) * (.85 + .3 * tg.g), trunk);
  // legs and feelers: blue-grey, ringed at their joints, the claws dark; the paddles the same, their bristles pale
  let jt = mix(wl * 6., wf * 30., feel); let ring = ss(.34, .5, abs(fract(jt) - .5)) * ss(1.2, .4, fwidth(jt));
  alb = mix(alb, mix(vec3f(.40, .48, .56), vec3f(.09, .11, .16), ss(.7, 1., wl)) * (1. - .35 * ring), leg);
  alb = mix(alb, mix(md * 1.3, vec3f(.45, .56, .64), wf) * (1. - .35 * ring), feel);
  let br = wp * 26.; let bristle = ss(.2, .5, abs(fract(br) - .5)) * ss(1.2, .4, fwidth(br)) * ss(.25, .6, wp);
  alb = mix(alb, mix(md * 1.2, vec3f(.50, .58, .62), bristle * .7), pad);
  // the gills: a dark orange shaft, the filaments orange red, paler to their ends
  let gcol = mix(vec3f(1., .38, .12), vec3f(.90, .20, .10), hue);
  alb = mix(alb, mix(mix(gcol, vec3f(1., .65, .36), ss(.004, .012, ga) * .6), vec3f(.45, .15, .06), shaft) * (.85 + .3 * tg.g), gill);
  alb *= mix(.82, 1.3, tone);
  // its light: that of a wet skin (skinWet of S_SEA), and the sun that comes through the gills from behind
  let shell = shield + spine; let soft = trunk + leg + feel + pad;
  var c = skinWet(alb, n, ns, i.wp, .25 * shell + .12 * soft, .65 * shield + 1. * spine + .3 * soft + .18 * gill);
  c += gill * alb * vec3f(1.3, .9, .65) * sunE(i.wp.y, 0.) * shadow1(i.wp + g.sun.xyz * .05) * (.4 * sat(-dot(ns, g.sun.xyz)) + 1. * pow(sat(-dot(V, g.sun.xyz)), 4.)) * TRANS;
  return fin(fog(c, i.wp, zone(i.wp)));
}
`;
// ---------------------------------------------------------------- what it does, in JavaScript
// mrMove of the shader once more, step for step (change one, change the other), for the animal at i of the list a, at
// the scene time SK[60], into SK (swimmers.js): 16..18 its middle (17: its height over the mud), 19..21 the way it
// heads, 22 kl, 23 vr, 24 bp, 25 amp, 26 mo, 27 and 28 fin, 29 rb, 30 bd; 40..42 the water it swims in (its place in
// the cloud, without its own circle, its spurts and its settling); 44: 1 while it does nothing but swim on in a spurt.
// From 32 on its clocks (mrQa names them). Nothing here allocates
const mrMove = (a, i) => {
  const t = SK[60], o = a[i] | 0, n = a[i + 1], s = a[i + 4], gs = a[i + 5], R = a[i + 7];
  const lap = t * a[i + 2] + a[i + 3], lw = floor(lap);
  SK[12] = (lap - lw) * n; seaAt(o, n | 0);
  const az = TAU * seaH(s, 97.3), hr = pow(seaH(s, 311.9), 0.75), hz = seaH(s, 173.7), sx0 = R * hr * cos(az), sz0 = R * hr * sin(az);
  const c0 = t * 9 / 4096 + seaH(gs, 7.1), c4 = t * 23 / 4096 + seaH(gs, 3.7), c1 = t * 45 / 4096 + seaH(gs, 5.3), c3 = t * 58 / 4096 + seaH(gs, 2.9);
  const axx = cos(TAU * c0), axz = sin(TAU * c0), st = 0.2 + 0.08 * sin(TAU * c4), la = sx0 * axx + sz0 * axz;
  const wx = SK[0] + axx * la * (1 + st) + (sx0 - axx * la) * (1 - 0.8 * st) + 0.05 * sin(TAU * c1 + 8 * sz0);
  const wz = SK[1] + axz * la * (1 + st) + (sz0 - axz * la) * (1 - 0.8 * st) + 0.05 * sin(TAU * c3 + 8 * sx0);
  const hb = (0.5 + 2.2 * hz * sqrt(hz) * (1 - 0.55 * hr * hr)) * TS;
  const vo = 0.022 + 0.008 * seaH(s, 83.1), kc = (120 + floor(Math.fround(seaH(s, 211.7) * 160))) / 4096, rc = vo / (TAU * kc), dc = seaH(s, 61.7) < 0.5 ? 1 : -1;
  const dp = hb - MR_LOW, se = hb <= 0.06 && seaH(s, 71.3) <= 0.6 ? 1 : 0;
  const kq = (102 + floor(Math.fround(seaH(s, 59.3) * 68))) / 4096, lc = t * kq + seaH(s, 13.7), lk = floor(lc);
  const ts = (lc - lk - 0.04 - 0.25 * seaScat(lk, s)) / kq;
  const Dk = dp / 0.012, Ds = 1.8 + Dk + 1.8 * seaH(s, 43.1);
  const sg = (sstep(0, 0.6, ts) - sstep(Ds, Ds + 0.6, ts)) * se, I = 0.6 * (seaRamp(ts / 0.6) - seaRamp((ts - Ds) / 0.6)), ls = sstep(0.6, 0.6 + Dk, ts);
  const los = MR_SLOW * se, lo = los * I;
  const ks = (1707 + floor(Math.fround(seaH(s, 57.1) * 853))) / 4096, sc = t * ks - lk * Math.fround(ks * los * Ds) - ks * lo + seaH(s, 131.3), x = sc - floor(sc);
  const bmp = sstep(0, 0.15, x) * (1 - sstep(0.45, 0.60, x));
  const dth = (1.9111111 * 0.15 * (seaRamp(x / 0.15) - seaRamp((x - 0.45) / 0.15)) - 0.86 * x) / ks, v0 = 0.14 + 1.9111111 * bmp;
  const ro = ts - Ds - 1.5 + dth, D2 = (dp / vo - 2 * MR_D1 * (1 - cos(MR_TH)) / MR_TH) / sin(MR_TH);
  const x1 = clamp(ro / MR_D1, 0, 1), y1 = clamp(ro - MR_D1, 0, D2), z1 = clamp((ro - MR_D1 - D2) / MR_D1, 0, 1), th = MR_TH * (x1 - z1) * se;
  const A = MR_D1 * (1 - cos(MR_TH * x1)) / MR_TH + sin(MR_TH) * y1 + MR_D1 * (cos(MR_TH * (1 - z1)) - cos(MR_TH)) / MR_TH;
  const C = MR_D1 * (x1 - sin(MR_TH * x1) / MR_TH) + (1 - cos(MR_TH)) * y1 + MR_D1 * (z1 - (sin(MR_TH) - sin(MR_TH * (1 - z1))) / MR_TH);
  const Ct = 2 * MR_D1 * (1 - sin(MR_TH) / MR_TH) + (1 - cos(MR_TH)) * D2;
  const cc = t * kc - lk * Math.fround(kc * (los * Ds + se * Ct)) + kc * (dth - lo - se * C), al = TAU * (dc * (cc - floor(cc)) + seaH(s, 29.9)), ca = cos(al), sa = sin(al);
  SK[16] = wx + rc * ca; SK[17] = hb + MR_BOB * dth + se * (vo * A - dp * ls); SK[18] = wz + rc * sa; SK[40] = wx; SK[41] = hb; SK[42] = wz;
  const pi = th + 0.1 * bmp * (1 - sg), cp = cos(pi);
  SK[19] = -sa * dc * cp; SK[20] = sin(pi); SK[21] = ca * dc * cp;
  const kb = (96 + floor(Math.fround(seaH(s, 41.3) * 33))) / 64, bc = t * kb - lk * Math.fround(kb * los * Ds) + kb * (dth - lo) + seaH(s, 20.3);
  SK[22] = 0; SK[23] = v0 * (1 - MR_SLOW * sg); SK[24] = TAU * seaFr(bc); SK[25] = clamp((v0 - 0.14) / 1.2, 0, 1) * (1 - 0.95 * sg);
  SK[26] = 0; SK[27] = sg; SK[28] = 0; SK[29] = 0; SK[30] = vo * (t + dth - lo - lk * (los * Ds));
  SK[44] = x > 0.16 && x < 0.44 && sg === 0 && th === 0 ? 1 : 0;
  SK[32] = lc; SK[33] = sc; SK[34] = (x >= 0.15) + (x >= 0.45) + (x >= 0.60); SK[35] = bc; SK[36] = cc; SK[37] = lap * n; SK[38] = lap;
  SK[39] = c0; SK[45] = c4; SK[46] = c1; SK[47] = c3;
  SK[48] = (ts >= 0) + (ts >= 0.6) + (ts >= 0.6 + Dk) + (ts >= Ds) + (ts >= Ds + 0.6); SK[49] = (ro >= 0) + (ro >= MR_D1) + (ro >= MR_D1 + D2) + (ro >= 2 * MR_D1 + D2);
};
// For the checks. tools/motion.mjs (see there for what each part means): the animals it follows (every 16th), the
// twin above with its clocks, what the path and the beat are, and what stage C asks its paths to keep. drift: the
// speed that has to follow the beat is the one through the water the swarm drifts in (SK[40..42]), not over ground.
// A round is that of the swarm on its path; the cruising speed is that in a spurt, the only time the paddles beat
const mrQa = {
  // (the check follows four animals of every swarm)
  fn: 'mrMove', list: () => { const d = MARRELLA.data, o = []; for (let g = 0; g + 1 < MR_AT.length; g++) for (let k = 0; k < 4; k++) { const j = (MR_AT[g] + floor(k * (MR_AT[g + 1] - MR_AT[g]) / 4)) * 8; for (let q = 0; q < 8; q++) o.push(d[j + q]); } return new Float32Array(o); }, drift: true,
  js: (a, i, t, o) => {
    SK[60] = t; mrMove(a, i);
    for (let q = 0; q < 6; q++) o[q] = SK[16 + q];
    o[6] = SK[29]; o[7] = SK[24] / TAU; o[8] = SK[25]; o[9] = SK[26]; o[10] = SK[27]; o[11] = SK[28]; o[12] = SK[22]; o[13] = SK[30];
    for (let q = 0; q < 8; q++) o[14 + q] = SK[32 + q];
    o[22] = SK[45]; o[23] = SK[46]; o[24] = SK[47]; o[25] = SK[48]; o[26] = SK[49];
    o[40] = SK[40]; o[41] = SK[41]; o[42] = SK[42];
  },
  clocks: ['the cycle of its settling ends', 'the cycle of its spurt ends', 'a spurt: the paddles are at full beat, ease off and rest', 'a paddle beat ends', 'a round of its own circle ends', 'the next point of the path', 'a round of the path ends',
    'a turn of the long axis of its swarm ends', 'a breath of the outline ends', 'a turn of the first billow ends', 'a turn of the second billow ends', 'settling: it slows, sinks, lies, sets off and is off', 'the climb: it tilts up, holds, levels out and is level'],
  plain: () => SK[44] > 0.5,
  ground: (x, z) => { ZP[0] = x; ZP[1] = 0; ZP[2] = z; zooGround(); return ZP[1]; }, floorFn: 'ground',
  len: (a, i) => SEA_P[((a[i] | 0) + a[i + 1]) * 4 + 2] - SEA_P[(a[i] | 0) * 4 + 2], round: (a, i) => 1 / a[i + 2],
  cruise: (a, i) => MR_SPURT * (0.022 + 0.008 * seaH(a[i + 4], 83.1)), stride: (a, i) => (0.022 + 0.008 * seaH(a[i + 4], 83.1)) * 64 / (96 + floor(Math.fround(seaH(a[i + 4], 41.3) * 33))),
  // a paddle is 0.2 long and its end swings 0.085 body lengths, 24 degrees, to either side
  tail: 0.085, tailDeg: 24, jaw: 0, jawDeg: 0, fin: 0,
  keep: { depth: [44.5, 48.5], beat: 0.15, mud: 0.006 },
};
// tools/turntable.mjs --qa. mrOne: one animal of the swarm at i of the zoo's list (the first that does not settle),
// as a line of the zoo from its tail to its nose, at the scene time F[TIME]; gives its length. mrNextSpurt: the scene
// time, at or after t, at which its next spurt begins. mrSwarmAt: the middle of the swarm at the scene time T, the
// way its path goes there and how many metres it spans, into o
const mrPick = (i) => { const d = MARRELLA.data, g = i >> 3; let j = MR_AT[g] * 8; for (let k = MR_AT[g + 1] - MR_AT[g]; k > 1; k--, j += 8) { SK[60] = 0; mrMove(d, j); const hz = seaH(d[j + 4], 173.7), hr = pow(seaH(d[j + 4], 311.9), 0.75); if (!((0.5 + 2.2 * hz * sqrt(hz) * (1 - 0.55 * hr * hr)) * TS <= 0.06 && seaH(d[j + 4], 71.3) <= 0.6)) break; } return j; };
const mrOne = (a, i) => {
  const d = MARRELLA.data, j = mrPick(i), z = d[j + 6]; SK[60] = F[TIME]; mrMove(d, j);
  const tx = SK[19], ty = SK[20], tz = SK[21], px = SK[16], py = SK[17], pz = SK[18];
  ZP[0] = px; ZP[1] = py; ZP[2] = pz; zooGround();
  ZP[0] -= 0.5 * z * tx; ZP[1] -= 0.5 * z * ty; ZP[2] -= 0.5 * z * tz; ZP[3] = z * tx; ZP[4] = z * ty; ZP[5] = z * tz; ZP[7] = 0.5 * z;
  return z;
};
const mrNextSpurt = (a, i, t) => { const s = MARRELLA.data[mrPick(i) + 4], ks = (1707 + floor(Math.fround(seaH(s, 57.1) * 853))) / 4096, o = seaH(s, 131.3); return (floor(t * ks + o) + 1 - o) / ks; };
const mrSwarmAt = (a, i, T, o) => {
  const lap = T * a[i + 2] + a[i + 3], n = a[i + 1]; SK[12] = (lap - floor(lap)) * n; seaAt(a[i] | 0, n | 0);
  const k = 1 / hypot(SK[4], SK[5]);
  ZP[0] = SK[0]; ZP[1] = 0.06; ZP[2] = SK[1]; zooGround();
  o[0] = ZP[0]; o[1] = ZP[1]; o[2] = ZP[2]; o[3] = SK[4] * k; o[4] = 0; o[5] = SK[5] * k; o[6] = 1.3;
};

// ---------------------------------------------------------------- zoo
// A swarm of Marrella: the middle of the cloud on its path (mrMove without what the single animal does). A line
// through the middle along the axis the swarm is longer by, 0.3 m each way, each end 6 cm over the mud that is under
// it. Runs every frame, allocates nothing
// Where the swarm of the animal at o is at this moment, into ZP[0..2]: `where` of the kind (world.js), by which the
// engine takes the distance of an animal for its simple far mesh. All animals of a swarm ask one after the other, so
// the answer is kept for the next (MR_W: the path, the start and the time it is for, and the place)
const MR_W = new Float64Array(6).fill(-1);
const mrWhere = (a, i) => {
  if (MR_W[0] !== a[i] || MR_W[1] !== a[i + 3] || MR_W[2] !== F[TIME]) {
    const lap = F[TIME] * a[i + 2] + a[i + 3], n = a[i + 1]; SK[12] = (lap - floor(lap)) * n; seaAt(a[i] | 0, n | 0);
    ZP[0] = SK[0]; ZP[1] = 0; ZP[2] = SK[1]; zooGround();
    MR_W[0] = a[i]; MR_W[1] = a[i + 3]; MR_W[2] = F[TIME]; MR_W[3] = ZP[0]; MR_W[4] = ZP[1]; MR_W[5] = ZP[2];
  }
  ZP[0] = MR_W[3]; ZP[1] = MR_W[4]; ZP[2] = MR_W[5];
};
const zooMarrella = (a, i) => {
  const t = F[TIME], lap = t * a[i + 2] + a[i + 3], n = a[i + 1]; SK[12] = (lap - floor(lap)) * n; seaAt(a[i] | 0, n | 0);
  const c0 = TAU * (t * 9 / 4096 + seaH(a[i + 5], 7.1)), dx = 0.3 * cos(c0), dz = 0.3 * sin(c0), x = SK[0], z = SK[1];
  ZP[0] = x + dx; ZP[1] = 1.2 * TS; ZP[2] = z + dz; zooGround(); const y1 = ZP[1];
  ZP[0] = x - dx; ZP[1] = 1.2 * TS; ZP[2] = z - dz; zooGround();
  ZP[3] = 2 * dx; ZP[4] = y1 - ZP[1]; ZP[5] = 2 * dz; ZP[7] = 2.5 * TS;
};
