// ============================================================================
// permian: ammonoids, the shells that swim in groups
// ============================================================================
// Step 5 of docs/briefs/permian-plan.md. Sources for every number: docs/research/permian/ammonoid.md. Three kinds of these rocks:
//   0 Perrinites     the commonest (57 of 116 places). 60 mm across: 32 wide, last turn 32 high, navel 6.5; narrower the larger (W/D .62 at 16 mm, .46 at 126). Each turn 2.0 to 2.4 times the
//                    one before. Hair-fine lines of growth, 4 to 6 faint bands a turn that bend back over the outer side to a deep notch. Opening 80 degrees up
//   1 Eumedlicottia  a thin disc: 42 mm across, 9 wide, last turn 25.5 high, navel 1.3, outer side with two keels and a groove between. 2.9 times a turn, smooth, opening 60 to 65 degrees up
//   2 Agathiceras    a ball of 10 to 30 mm: as wide as 0.8 of it, navel a pinhole, some 66 fine threads along the spiral. The only one found in a mound
// Estimates: everything soft (nothing of it was ever found: ten arms, as in most of its kin), all colours (none is known: plain shells, no bold bands), that they kept in groups, how fast they swam and
// how far they rocked (the living nautilus: a jet in 0.66 s, shell first in 77 of 100 swims; models of ammonoids: 1 to 3 times their width a second in short bursts). No zigzag line on a living one: those
// are seams inside the shell, seen only where its outer layer is worn away (the empty shells: swimmers_ammonoid_empty.js)
const amEase = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const AM_C = [
  { G: 2.2, R: 0.597, ru: 0.067, at: -0.175, W: 0.27, fine: 19, e: (h) => 0.05 * sin(PI * clamp(h, 0, 1)) - 0.27 * amEase(0.60, 1, h) - 0.30 * amEase(0.42, 0, h), sec: [[0.38, 0.10], [0.68, 0.005], [0.86, 0.02], [0.96, 0.10], [1, 0.22], [0.985, 0.36], [0.93, 0.50], [0.83, 0.64], [0.69, 0.77], [0.50, 0.88], [0.26, 0.97], [0, 1]] },
  { G: 2.9, R: 0.630, ru: 0.018, at: -0.480, W: 0.108, fine: 32, e: (h) => 0.05 * sin(PI * clamp(h, 0, 1)) - 0.20 * amEase(0.72, 1, h) - 0.30 * amEase(0.42, 0, h), sec: [[0.28, 0.07], [0.62, 0.0], [0.84, 0.08], [0.97, 0.20], [1, 0.33], [0.96, 0.48], [0.85, 0.62], [0.68, 0.76], [0.50, 0.87], [0.37, 0.95], [0.31, 0.99], [0.25, 1.0], [0.15, 0.984], [0, 0.968]] },
  { G: 2.2, R: 0.600, ru: 0.045, at: -0.175, W: 0.40, fine: 19, e: (h) => 0.03 * sin(PI * clamp(h, 0, 1)) - 0.11 * amEase(0.5, 1, h) - 0.30 * amEase(0.42, 0, h), sec: [[0.36, 0.13], [0.72, 0.01], [0.88, 0.03], [0.97, 0.11], [1, 0.22], [0.98, 0.36], [0.915, 0.51], [0.805, 0.65], [0.66, 0.78], [0.47, 0.89], [0.25, 0.97], [0, 1]] },
];
// the soft body of each (see shBody, shArms in swimmers.js): all parts of the width across
const AM_Z = [0, 0.05, 0.10, 0.145, 0.19, 0.24, 0.29, 0.34, 0.39, 0.44, 0.49, 0.54, 0.59, 0.64, 0.69, 0.74, 0.79, 0.84, 0.88, 0.92, 0.955, 0.98, 1], amArms = (L, r, f, sp) => [18, 55, 91, 127, 163].flatMap((g, j) => [1, -1].map((s) => [(s * g * PI / 180 + TAU) % TAU, f * [1, 1, 1, 1, 0.96][j], L * [0.84, 1.02, 1.0, 1.16, 0.90][j] * (1 + 0.07 * s), r * [0.90, 1, 1.05, 1, 0.92][j], sp * [0.8, 1, 1.1, 1, 0.8][j]]));
const AM_B = [
  { mid: 0.50, bend: 0.78, len: 0.25, head: [0.196, 0.172], eye: [0.138, 0.046], rise: 0.012, M: 36, F: 1, arms: amArms(0.52, 0.0315, 0.74, 0.26), tube: [0.205, 0.042] },
  { mid: 0.52, bend: 0.42, len: 0.23, head: [0.092, 0.160], eye: [0.115, 0.036], rise: 0.01, soft: 0.3, M: 36, F: 1, arms: amArms(0.47, 0.0235, 0.74, 0.22), tube: [0.175, 0.030] },
  { mid: 0.50, bend: 0.78, len: 0.24, head: [0.255, 0.175], eye: [0.134, 0.050], rise: 0.012, M: 36, F: 1, arms: amArms(0.47, 0.036, 0.74, 0.26), tube: [0.195, 0.046] },
];
// where the roots of the arms and of the funnel are, for the shader: three times four numbers each, eleven to a form
const AM_Q = [], AM_F = [];   // (AM_F: the middle of the front of each head)
// the funnel: it grows out from under the head at s0, f of the way from the middle to the skin; its place as in shArms
const amTube = (B, s0, f, L, r) => { const s1 = B.sAt(s0, PI), c = B.axis(s1), q = B.skin(s0, PI), g = [0, q[1] - c[0], q[2] - c[1]], out = shNrm(g), d = shNrm(shAdd([0, ...B.dir(s1 + 0.08)], out, 0.95)), u = shNrm(shAdd(out, d, -shDot(out, d))); return [[0, c[0] + g[1] * f, c[1] + g[2] * f, L], [...d, r], [...u, 0]]; };
// far: the simple mesh for further off: the same form of a quarter of the points, arms of three sides
function meshAmmonoid(f, far) {
  const m = new Mesh(), C0 = AM_C[f], B0 = AM_B[f], C = far ? { ...C0, fine: 0, sec: C0.sec.filter((_, i, l) => i === 0 || i === l.length - 1 || [1, 4, 7, 9].includes(i)) } : C0, o = far ? { ...B0, M: 8, F: 0 } : B0;
  shCoil(m, C, far ? 20 : 78, far ? 6 : 36, 0.016); const B = shBody(m, C0, shSecs(C0), o), Q = shArms(m, B, B0.len, B0.arms, far ? 3 : 10, far ? [0, 0.15, 0.5, 1] : AM_Z, SB_ARM);
  { const [L, r] = B0.tube; Q.push(amTube(B, 0.045, 0.86, L, r)); { const o = { from: [1.50, 1.30], to: [0.86, 0.72], lap: 0, seam: 0, slant: 0.05, slit: 0, wave: 0, th: 0.3, lip: 0.17 }; if (far) shFunnel(m, L, r, o, 3, [-0.3, 0.3, 1]); else shSpout(m, L, r, o, 26); }; } const e = B0.eye[1];
  if (far) { shEye(m, B.skin, B0.eye[0], 1.45, e, e, e * 0.8, e * 0.5, 0, [SB_EYE], 6); return farMesh(m); }
  shEye(m, B.skin, B0.eye[0], 1.45, e, e * 0.94, e * 0.80, e * 0.52, e * 0.24, [SB_EYE, SB_LID], 24);
  AM_Q[f] = Q; AM_F[f] = [0, ...B.axis(B0.len)]; return shJoin(m.build(), (i) => i >= SB_ARM || i === SB_TUBE, (i) => i === SB_SKIN, 0.030, Q);
}
const AM_M = AM_C.map((_, f) => [meshAmmonoid(f), meshAmmonoid(f, 1)]);

const AM_CW = AM_C.map((c) => 'vec4f(' + [Math.log(c.G) / TAU, c.R, c.ru, c.at].map((v) => v.toFixed(5)).join(',') + ')').join(',');
const AM_FW = AM_F.map((v) => 'vec3f(' + v.map((x) => x.toFixed(4)).join(',') + ')').join(',');
const S_AMMO = /*wgsl*/`
const AMQ = array<vec4f, 99>(${AM_Q.flat(2).map((v) => 'vec4f(' + v.map((x) => +x.toFixed(4)).join(',') + ')').join(',')});
const AMF = array<vec3f, 3>(${AM_FW});
// What it does at the time t, all from its instance: a.x where its way begins in SEA_P, a.y where on it its group is at the time 0 (a part of the round), a.z its place in the group (three numbers of
// 0 to 255), a.w how far it can be from the middle of the group; b.x its seed, b.y how many rounds a second (below 0: the other way round), b.z its kind and its width (metres), b.w the seed of its
// group (above 0: they swim shell first). amMove in JavaScript below is its twin: change one, change the other.
// The middle of the group goes along the way evenly. Each animal has its own place in the cloud, wanders about it on three slow clocks, and all this goes by its own time, which the jets push on and let
// coast: so nothing moves it but its jets. The cloud gets longer, flatter and lopsided on slow clocks of the group. Now and then an animal shoots ahead along the way for some eight jets and falls back to its place over
// the next half minute. hv, the way it swims, is that of all this together: it looks where it goes, and it never goes slower along the way than a fifth of its pace (so none turns round on the spot)
fn amMove(a: vec4f, b: vec4f, t: f32) -> ShMove {
  var m: ShMove; let o = i32(a.x); let hd = SEA_P[o - 1]; let n = hd.x; let h = hd.y; let fm = floor(b.z); let D = b.z - fm; let s = b.x; let dr = sign(b.y); let V = abs(b.y) * n * h; let gs = abs(b.w);
  let k0 = floor(a.z / 65536.); let kr = a.z - k0 * 65536.; let ky = floor(kr / 256.); let H = vec3f(k0, ky, kr - ky * 256.) / 127.5 - 1.;
  let kj = (select(3900., 5120., fm > 1.5) + floor(seaH(s, 7.31) * 1560.)) / 4096.; let jx = fract(seaTurns(t, kj, 512.) + seaH(s, 3.7)); let dth = shGone(jx) / kj;
  let fq = min(V / .07, 1.); let wA = (.025 + .55 * D) * fq; let Lz = a.w / 2.8;
  let k1 = (80. + floor(seaH(s, 57.1) * 80.)) / 4096.; let k2 = (80. + floor(seaH(s, 131.3) * 80.)) / 4096.; let k3 = (80. + floor(seaH(s, 211.7) * 80.)) / 4096.;
  let q1 = TAU * (seaTurns(t, k1, 4096.) + k1 * dth + seaH(s, 61.7)); let q2 = TAU * (seaTurns(t, k2, 4096.) + k2 * dth + seaH(s, 17.9)); let q3 = TAU * (seaTurns(t, k3, 4096.) + k3 * dth + seaH(s, 23.3));
  let g1 = (50. + floor(seaH(gs, 57.1) * 40.)) / 4096.; let g2 = (50. + floor(seaH(gs, 131.3) * 40.)) / 4096.; let g3 = (25. + floor(seaH(gs, 211.7) * 20.)) / 4096.; let cz = min(.25, .3 * V / (Lz * TAU * g3));
  let G1 = TAU * (seaTurns(t, g1, 4096.) + g1 * dth + seaH(gs, 61.7)) + 1.8 * H.z; let G2 = TAU * (seaTurns(t, g2, 4096.) + g2 * dth + seaH(gs, 17.9)) - 1.5 * H.z; let G3 = TAU * (seaTurns(t, g3, 4096.) + g3 * dth + seaH(gs, 23.3));
  let kb = (100. + floor(seaH(s, 97.3) * 70.)) / 4096.; let xb = fract(seaTurns(t, kb, 4096.) + kb * dth + seaH(s, 311.9)); let yb = sat(xb / .24);
  var u = (seaTurns(t, abs(b.y), 4096.) * dr + a.y) * n + (H.z * Lz * (1. + cz * sin(G3)) + .5 * wA * sin(q1) + dr * (V * dth + 2.1 * D * (seaQ(yb) - xb))) / h; u -= n * floor(u / n); let j = min(floor(u), n - 1.);
  let pt = seaPathF(o + i32(j), u - j); let R = pt.r.x; let Th = normalize(vec3f(pt.d.x, 0., pt.d.z)); let N = vec3f(Th.z, 0., 0. - Th.x);
  let va = dr * (V + 2.1 * D * kb * (125. * yb * yb * (1. - yb) * (1. - yb) - 1.)) + H.z * Lz * cz * cos(G3) * TAU * g3 + .5 * wA * cos(q1) * TAU * k1; let vs = H.x * (pt.r.y * va / h * (1. + .3 * sin(G1)) + R * .3 * cos(G1) * TAU * g1) + wA * cos(q2) * TAU * k2;
  let hv = normalize(Th * va + N * vs);
  m.p = pt.p + N * (H.x * R * (1. + .3 * sin(G1)) + wA * sin(q2)) + vec3f(0., R * (.85 * H.y * (1. + .3 * sin(G2)) + .3 * H.z * sin(G1 * 1. + 1.)) + .7 * wA * sin(q3), 0.);
  let c1 = TAU * (seaTurns(t, (900. + floor(seaH(s, 41.3) * 500.)) / 4096., 1024.) + seaH(s, 83.1)); let yw = .13 * sin(c1) + .10 * sin(q3 + 2.); let f = hv * select(1., -1., b.w > 0.);
  m.T = f * cos(yw) + vec3f(f.z, 0., 0. - f.x) * sin(yw); m.kl = 0.; m.vr = shJet(jx); m.bp = TAU * jx; m.amp = 1.; m.mo = sat((m.vr - .25) / 1.7);
  let bo = select(.105, select(.055, .125, fm > 1.5), fm > .5); m.fin = vec2f(bo * (sin(m.bp - .5) + .35 * sin(2. * m.bp - .9)), .10 * sin(q1 + 1.) + .14 * (seaH(s, 29.9) - .5)); m.rb = .07 * sin(c1 + 1.3) + .05 * sin(q2); m.bd = V * (t + dth); return m;
}
struct AmO { @builtin(position) cp: vec4f, @location(0) wp: vec3f, @location(1) n: vec3f, @location(2) op: vec3f, @location(3) on: vec3f, @location(4) id: f32, @location(5) @interpolate(flat) f: vec4f, @location(6) @interpolate(flat) c: vec3f, @location(7) @interpolate(flat) s: vec3f, @location(8) ar: f32, @location(9) q: vec3f }
@vertex fn vsAmmo(i: VI) -> AmO {
  var o: AmO; let m = amMove(i.a, i.b, g.cam.w); let s = i.b.x; let fm = floor(i.b.z); let D = i.b.z - fm; let t = g.cam.w; let id = round(i.n.w * 127.); var p = i.p; var n = i.n.xyz; if (p.y > 4.) { p.y -= 8.; } o.op = p; o.on = n; o.ar = 0.; o.q = vec3f(0.);
  // narrower the larger it is (the first kind)
  let wk = select(1., mix(1.13, .86, ss(.016, .126, D)), fm < .5);
  let tube = id == 14. || id == 15.;
  if (id > 59. || tube) {
    let k = select(id - 60., 10., tube); let q = i32(fm * 33. + k * 3.); let P = AMQ[q]; let d = AMQ[q + 1]; let u = AMQ[q + 2].xyz; let sk = fract(s * 7.13 + k * .381966); o.ar = p.z / P.w; var r: ShP;
    // (its skin is that of the head it grows out of: what is drawn on it is asked where it lies when it is straight)
    let cv = cross(u, d.xyz); o.op = P.xyz + cv * p.x + u * p.y + d.xyz * p.z; o.on = cv * n.x + u * n.y + d.xyz * n.z; o.q = vec3f(n.y, n.x, k);
    if (tube) {
      // the funnel: it points ahead, or back under the shell when the animal swims ahead; it swells before a jet
      let bk = select(-.20, 1.0, i.b.w < 0.); r = shLimb(vec3f(p.xy * (1. + .16 * (1. - m.mo) * sat(o.ar)), p.z), n, P.xyz, d.xyz, u, P.w, vec4f(.2 * sin(s * 40.), 0., 0., 0.), vec4f(bk + .1 * m.fin.y, .25 * bk, 0., 0.));
    } else {
      // Soft arms: each bends more than once along its length and curls at its end, and slow waves run out along all of them, a little later in each than in its neighbour, so that two do not cross. They sink a little from the way
      // the head looks to the level, lie close together in a jet and open again after it
      let j = floor(k * .5); let sd = k - 2. * j; let w0 = seaTurns(t, (560. + floor(fract(s * 3.31) * 300.)) / 4096., 1024.) + fract(s * 9.7); let w1 = TAU * w0 - .55 * j + 2.1 * sd + .5 * sin(TAU * (seaTurns(t, (150. + floor(sk * 200.)) / 4096., 1024.) + sk * 3.)); let op = 1. - m.mo; let h1 = fract(sk * 13.) - .5; let h2 = fract(sk * 31.) - .5; let h3 = fract(sk * 57.) - .5; let dn = vec2f(-cv.y, -u.y);
      r = shLimb(p, n, P.xyz, d.xyz, u, P.w, vec4f(.35 * dn.x + .25 * h1, .50 * dn.x + .9 * h2, .24, 0. - w1), vec4f(.35 * dn.y + mix(-.35, .05, op) + .3 * h3, .50 * dn.y + mix(-.1, .45, op) + 1.5 * h1, .40, 1.7 - w1));
    }
    p = r.p; n = r.n;
  }
  // the head is drawn in a little by each jet
  if (id > 9.5) { p -= AMQ[i32(fm * 33.) + 31].xyz * (.022 * m.mo); }
  p.x *= wk; n.x /= wk; let b = m.fin.x + m.fin.y; let cb = cos(b); let sb = sin(b); p = vec3f(p.x, p.y * cb - p.z * sb, p.y * sb + p.z * cb); n = vec3f(n.x, n.y * cb - n.z * sb, n.y * sb + n.z * cb);
  let T = m.T; let S0 = vec3f(T.z, 0., 0. - T.x); let cr = cos(m.rb); let sr = sin(m.rb); let S = S0 * cr - vec3f(0., sr, 0.); let U = vec3f(0., cr, 0.) + S0 * sr;
  let c = dodge(m.p, .6 * D + 2. * g.fwd.w, 0., 0.); o.wp = c + (S * p.x + U * p.y + T * p.z) * D; o.cp = g.vp * vec4f(o.wp, 1.); o.n = S * n.x + U * n.y + T * n.z; o.id = id; o.f = vec4f(s, fm, D, wk); o.c = c; o.s = S;
  // (the eye is looked into: the way to the viewer, as the head has it)
  if (id == 12.) { let w = g.cam.xyz - o.wp; let y = dot(w, U); let z = dot(w, T); o.q = vec3f(dot(w, S), y * cb + z * sb, z * cb - y * sb); } return o;
}
// where on the coil of the form fm a place is: x how far back from the opening (radians), y how high on its turn (0 at the navel, 1 at the outer rim). part: what the mesh says it belongs to
const AMC = array<vec4f, 3>(${AM_CW});
fn amCoil(p: vec3f, c: vec4f, id: f32) -> vec2f {
  let r = length(p.yz); var f = c.w - atan2(p.y, p.z); f -= TAU * floor(f / TAU);
  if (id > 1.5) { let e = log(max(c.z * 1.25 / max(r, .0001), .001)) / c.x; f += TAU * max(round((e - f) / TAU), 0.); } else if (id > .5) { if (f > 4.2) { f -= TAU; } } else if (f < .45) { f += TAU; }
  return vec2f(f, (r * exp(f * c.x) - c.z) / (c.y - c.z));
}
@fragment fn fsAmmo(i: AmO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let ns = normalize(i.n) * select(-1., 1., ff); let dist = length(i.wp - g.cam.xyz); let D = i.f.z; let fm = i.f.y; let sd = i.f.x; let px = dist * .0009 / D; let id = round(i.id); let t1 = fract(sd * 29.3); let t2 = fract(sd * 53.1); let t3 = fract(sd * 71.7);
  var alb = vec3f(0.); var bn = vec3f(0.); var ao = 1.; var th = 0.; var gl = .5; let on = normalize(i.on);
  if (id < 3.5) {
    let q = amCoil(i.op, AMC[i32(fm)], id); let h = sat(q.y); let eh = select(select(.05 * sin(3.1416 * h) - .27 * ss(.60, 1., h), .05 * sin(3.1416 * h) - .20 * ss(.72, 1., h), fm > .5), .03 * sin(3.1416 * h) - .11 * ss(.5, 1., h), fm > 1.5) - .30 * ss(.42, 0., h);
    // gw: how long ago this place was the lip. A line of growth is a line of one gw
    let gw = q.x + eh; let er = normalize(i.wp - i.c - i.s * dot(i.wp - i.c, i.s)); let eg = cross(i.s, er); let A = shTri(i.op + t1 * 7., on, 2.1, px); let B = shTri(i.op + t2 * 5., on, 6.7, px); let C = shTri(i.op, on, 23., px);
    // a tone for each kind, and a little of its own: horn, grey olive, rust
    alb = mix(vec3f(.35, .25, .15), vec3f(.42, .33, .22), t1); if (fm > .5) { alb = mix(vec3f(.37, .36, .275), vec3f(.47, .43, .32), t1); } if (fm > 1.5) { alb = mix(vec3f(.40, .235, .145), vec3f(.47, .325, .215), t1); }
    // it grew unevenly: broad and fine stripes along the lines of growth, no two alike, and here and there a line where it had stopped
    let L = shT(vec2f(gw * .33 + t3 * 3., h * .035 + t2), px * .7); let M = shT(vec2f(gw * 1.21 + t2 * 3., h * .07 + t1), px * 2.4); let vf = ss(.016, .004, px);
    alb *= (.88 + .24 * L.a) * mix(1., .95 + .10 * M.b, vf) * mix(.70, 1.06, ss(-.05, .50, h)) * mix(.93, 1.06, ss(.30, .70, A.g * .20 + L.b * .80)); alb = mix(alb, alb * vec3f(1.10, .97, .86), ss(.45, .7, L.g) * .4); let F = shT(vec2f(gw * 4.3, h * .12 + t3), px * 8.6); let ff2 = ss(.0045, .0012, px); bn += eg * (((M.r - .5) * (.12 + .36 * ss(.35, .65, B.a)) * vf + (F.g - .5) * .42 * ss(.40, .62, A.b * .5 + B.r * .5) * ff2) * select(select(1., .7, fm > .5), .30, fm > 1.5)); alb *= 1. + (F.a - .5) * .10 * ff2;
    let stop = ss(.64, .70, L.r) * vf; alb *= 1. - .15 * stop;
    if (fm < .5) { let w = fract(gw * .80 + .22 * (A.a - .5) + t2); let d = ss(0., .10, w) * ss(.34, .10, w); alb *= 1. - .10 * d; bn += eg * ((ss(0., .05, w) * ss(.12, .05, w) - ss(.12, .2, w) * ss(.34, .2, w)) * .30 * ss(.05, .5, h)); }
    if (fm > .5 && fm < 1.5) { bn += er * ((h - .34) * .62 * ss(1., .9, h)); alb *= mix(1.10, .80, ss(.30, .92, h)); let ke = ss(.88, .985, h); alb *= mix(1., mix(.66, 1.25, ss(.962, .995, h)), ke); let d = ss(.42, .66, .5 + .5 * sin(gw * 5.2 + 2.6 * (L.g - .5) + t2 * 6.) * .8 + .5 * (A.a - .5)); alb = mix(alb, alb * vec3f(.72, .68, .62), d * .55 * ss(.98, .5, h)); }
    if (fm > 1.5) {
      // threads along the spiral, 66 round the turn, beaded by the lines of growth
      let an = atan2((h - .22) * .58, abs(i.op.x) * exp(q.x * AMC[2].x)) / 1.5708; let T = an * 31.; let v = ss(.36, .12, px * 60. * exp(q.x * AMC[2].x)) * (.25 + .75 * ss(.36, .60, B.g * .6 + A.r * .4)) * (1. - .8 * stop); let x = fract(T + .08 * (M.g - .5)) - .5; let sc = normalize(cross(eg, ns)); let sg = select(-1., 1., dot(sc, er) > 0.); bn += sc * (sg * sin(x * 6.2832) * -.50 * v); alb *= 1. - .16 * v * ss(.22, .5, abs(x)) ;
    }
    // new shell at the lip is thin and pale; what is old is dull, stained, and grown over in spots
    let nw = ss(.50, .0, gw); alb = mix(alb, mix(alb, vec3f(.52, .44, .33), .55), nw * .55); th = nw * .35 * select(1., 0., id > 2.5); let old = ss(1.2, 5., gw); let st = A.a * .5 + B.g * .35 + C.b * .15; alb *= mix(vec3f(1.04), vec3f(.84, .85, .81), ss(.36, .72, st * .45 + L.a * .55) * (.30 + .55 * old));
    let cr = ss(.58, .72, B.a * .45 + A.r * .30 + C.r * .25 + .05 * (t3 - .5)) * (.15 + .6 * old); alb = mix(alb, vec3f(.47, .45, .38) * (.75 + .5 * C.g), cr * .6); bn += (vec3f(C.r, C.g, C.b) - .5) * (.05 + .9 * cr) * ss(.010, .002, px); gl = .55 - .35 * max(old, cr);
    { let c = AMC[i32(fm)].z; let nv = ss(c * 1.02, c * 1.9 + .01, length(i.op.yz)); ao *= mix(.25, 1., nv); alb *= mix(.40, 1., nv); }
    if (id > 1.5) { ao *= mix(.14, .80, ss(-.02, .18, q.y)); alb *= .8; } else { ao *= mix(.62, 1., ss(-.01, .09, h)); }
    if (id > 2.5) { alb = mix(vec3f(.55, .48, .38), alb, .35); ao *= mix(.90, .05, ss(.0, .40, gw)); gl = .7; }
  } else {
    // the soft body: mottled at three sizes, darker above than below
    let arm = id > 59.; let A = shTri(i.op + t2 * 3., on, 3.7, px); let B = shTri(i.op + t1 * 3., on, 13., px); let C = shTri(i.op, on, 41., px); let up = on.y * .6 - on.z * .4;
    var c0 = mix(vec3f(.43, .265, .195), vec3f(.44, .315, .22), t3); var c1 = mix(vec3f(.26, .105, .070), vec3f(.23, .130, .080), t2); if (fm > .5) { c0 = mix(vec3f(.47, .415, .34), vec3f(.44, .36, .29), t3); c1 = mix(vec3f(.20, .145, .11), vec3f(.235, .125, .09), t2); } if (fm > 1.5) { c0 = mix(vec3f(.43, .265, .175), vec3f(.40, .285, .215), t3); c1 = mix(vec3f(.175, .075, .050), vec3f(.160, .090, .070), t2); } alb = mix(c0, c1, sat(ss(.40, .62, A.a * .55 + B.g * .45) * .68 + .34 * ss(-.5, .9, up)));
    let fr = ss(.60, .72, B.a * .55 + C.a * .45) * ss(.012, .003, px); alb = mix(alb, c1 * .65, fr * .65); alb *= .84 + .32 * C.b; bn += (vec3f(A.r, A.g, A.b) - .5) * .28 + (vec3f(B.r, B.g, B.b) - .5) * .22 * ss(.020, .005, px) + (vec3f(C.r, C.g, C.b) - .5) * .16 * ss(.008, .002, px); th = .22; gl = .8;
    if (arm) {
      // paler on the side that looks to the mouth, darker to the tip; the skin lies in fine folds across it, deepest where it bends
      let T = i.ar; let e = ss(.14, .34, T); th = .22 + .40 * T; alb = mix(alb, c0 * 1.12, ss(.1, -.9, i.q.x) * .6 * e); let w = shT(vec2f(T * 2.3 + i.q.z * .17 + sd, .3 + .02 * i.q.y), px * 5.); alb *= mix(1., .84 + .32 * w.a, e); alb = mix(alb, c1, .40 * T * T); let f = shT(vec2f(T * 7.1 + i.q.z * .31, .05 * i.q.y + t1), px * 15.); bn += normalize(i.op - AMF[i32(fm)]) * ((f.r - .5) * .55 * e * ss(.006, .0015, px)); alb *= 1. + (f.a - .5) * .22 * e * ss(.006, .0015, px); ao = mix(.80, 1., ss(.12, .30, T)) * mix(1., .62, ss(.2, -.8, i.q.x) * ss(.55, .15, T));
    } else if (id == 14.) { th = .3; ao = mix(.62, 1., ss(.0, .6, i.ar)); alb = mix(alb, c0 * 1.05, .35 * ss(.3, 1., i.ar)); }
    else if (id == 15.) { let q = ss(.60, .92, i.ar); alb = mix(c1 * .25, c0 * .8, q * q); ao = mix(.06, .6, q); th = 0.; gl = .3; }
    else if (id == 12.) {
      // the eye: a dull ring, a dark slit that lies level, a soft edge; no light of its own
      // (one looks through its clear front onto the iris, which lies deeper, and through the slit in that into the dark)
      let sg = select(-1., 1., on.x > 0.); let v = normalize(i.q * vec3f(sg, 1., 1.)); let p0 = on * vec3f(sg, 1., 1.); let hit = p0 - v * (max(p0.x - .50, 0.) / max(v.x, .30)); let deep = hit - v * .30; let r = length(hit.yz); let an = atan2(hit.z, hit.y); let fb = shT(vec2f(an * .48 + t1, r * .12), px * 6.); let fc = shT(vec2f(an * 1.43, r * .3 + t2), px * 16.);
      alb = mix(vec3f(.135, .085, .042), vec3f(.27, .195, .095), ss(.3, .7, fb.a * .6 + fc.g * .4)) * mix(1.15, .55, ss(.45, .95, r)) * mix(.75, 1.1, ss(.30, .62, r)); let sl = length(vec2f(hit.y * 2.9 + .25 * hit.z * hit.z, hit.z * 1.20)); let s2 = length(vec2f(deep.y * 2.4, deep.z * 1.1)); let hole = ss(.66, .58, sl); alb = mix(alb, vec3f(.016, .013, .012) + vec3f(.03, .02, .012) * ss(.5, .8, s2), hole); alb *= 1. - .35 * ss(.10, .0, abs(sl - .68)) * (1. - hole);
      ao = mix(1., .30, ss(.05, .75, on.y)) * mix(1., .45, ss(.50, .85, length(on.yz))); th = 0.; gl = 2.2; bn = vec3f(0.);
    } else if (id == 13.) { alb = mix(alb, c1, .30); ao = .92; bn *= .7; }
    // the mantle that lies against the shell: paler, with a seam of small spots; behind it, where the head comes out, a fold in the shade. Its mouth is dark
    if (id < 10.5) { let m1 = ss(9.75, 9.05, i.id); alb = mix(alb, mix(c0 * 1.05, c1, ss(.40, .70, C.a * .35 + B.b * .30 + A.a * .35) * .55) * .88, m1 * .8); alb *= 1. - .62 * ss(10., 9.6, i.id) * ss(.05, .6, on.y) * select(.3, 1., fm > .5 && fm < 1.5); let q = amCoil(i.op, AMC[i32(fm)], 1.); let lp = q.x + select(select(-.27 * ss(.60, 1., q.y), -.20 * ss(.72, 1., q.y), fm > .5), -.11 * ss(.5, 1., q.y), fm > 1.5) - .30 * ss(.42, 0., q.y); ao *= mix(1., .24, exp(-pow((i.id - 9.62) / .30, 2.))) * mix(1., .25, ss(.0, .14, lp) * ss(1.25, 1., q.y));
      let mo = ss(.040, .012, length(i.op - AMF[i32(fm)] - normalize(AMQ[i32(fm * 33.) + 1].xyz + AMQ[i32(fm * 33.) + 4].xyz) * .012)); alb = mix(alb, vec3f(.05, .026, .022), mo * .92); ao *= 1. - .7 * mo; }
  }
  let N = normalize(ns + bn - ns * dot(bn, ns) * .6); let z = zone(i.wp); let c = shLit(i.wp, N, ns, alb * (.86 + .28 * t2), ao, th, gl); return fin(fog(c, i.wp, z));
}
`;

// ---------------------------------------------------------------- what it does, in JavaScript
// amMove of the shader once more, for the animal at i of the list a, at the scene time GK[60], into GK (see GK in swimmers.js). Change one, change the other. Its clocks from GK[16] on
const amMove = (a, i) => {
  const t = GK[60], o = a[i], n = SEA_P[o * 4 - 4], h = SEA_P[o * 4 - 3], bz = a[i + 6], fm = floor(bz), D = bz - fm, s = a[i + 4], dr = a[i + 5] < 0 ? -1 : 1, V = abs(a[i + 5]) * n * h, gs = abs(a[i + 7]), az = a[i + 2];
  const k0 = floor(az / 65536), kr = az - k0 * 65536, ky = floor(kr / 256), Hx = k0 / 127.5 - 1, Hy = ky / 127.5 - 1, Hz = (kr - ky * 256) / 127.5 - 1;
  const kj = ((fm > 1.5 ? 5120 : 3900) + seaHN(s, 7.31, 1560)) / 4096, jc = t * kj + seaH(s, 3.7), jx = jc - floor(jc), dth = shGone(jx) / kj, fq = min(V / 0.07, 1), wA = (0.025 + 0.55 * D) * fq, Lz = a[i + 3] / 2.8;
  const k1 = (80 + seaHN(s, 57.1, 80)) / 4096, k2 = (80 + seaHN(s, 131.3, 80)) / 4096, k3 = (80 + seaHN(s, 211.7, 80)) / 4096, th = t + dth, c1 = th * k1 + seaH(s, 61.7), c2 = th * k2 + seaH(s, 17.9), c3 = th * k3 + seaH(s, 23.3), q1 = TAU * c1, q2 = TAU * c2, q3 = TAU * c3;
  const g1 = (50 + seaHN(gs, 57.1, 40)) / 4096, g2 = (50 + seaHN(gs, 131.3, 40)) / 4096, g3 = (25 + seaHN(gs, 211.7, 20)) / 4096, cz = min(0.25, 0.3 * V / (Lz * TAU * g3)), e1 = th * g1 + seaH(gs, 61.7), e2 = th * g2 + seaH(gs, 17.9), e3 = th * g3 + seaH(gs, 23.3), G1 = TAU * (e1 - floor(e1)) + 1.8 * Hz, G2 = TAU * e2 - 1.5 * Hz, G3 = TAU * e3;
  const kb = (100 + seaHN(s, 97.3, 70)) / 4096, bc = th * kb + seaH(s, 311.9), xb = bc - floor(bc), yb = min(xb / 0.24, 1);
  const u0 = (t * a[i + 5] + a[i + 1]) * n + (Hz * Lz * (1 + cz * sin(G3)) + 0.5 * wA * sin(q1) + dr * (V * dth + 2.1 * D * (seaQ(yb) - xb))) / h; SK[9] = u0 - n * floor(u0 / n); seaAt(o, n); const R = SK[10], hl = sqrt(SK[3] * SK[3] + SK[5] * SK[5]), tx = SK[3] / hl, tz = SK[5] / hl;
  const va = dr * (V + 2.1 * D * kb * (125 * yb * yb * (1 - yb) * (1 - yb) - 1)) + Hz * Lz * cz * cos(G3) * TAU * g3 + 0.5 * wA * cos(q1) * TAU * k1, vs = Hx * (SK[11] * va / h * (1 + 0.3 * sin(G1)) + R * 0.3 * cos(G1) * TAU * g1) + wA * cos(q2) * TAU * k2;
  const vl = sqrt(va * va + vs * vs), hx = (tx * va + tz * vs) / vl, hz = (tz * va - tx * vs) / vl, X = Hx * R * (1 + 0.3 * sin(G1)) + wA * sin(q2);
  GK[0] = SK[0] + tz * X; GK[1] = SK[1] + R * (0.85 * Hy * (1 + 0.3 * sin(G2)) + 0.3 * Hz * sin(G1 + 1)) + 0.7 * wA * sin(q3); GK[2] = SK[2] - tx * X;
  const cw = t * (900 + seaHN(s, 41.3, 500)) / 4096 + seaH(s, 83.1), yw = 0.13 * sin(TAU * cw) + 0.10 * sin(q3 + 2), f = a[i + 7] > 0 ? -1 : 1, fx = hx * f, fz = hz * f, cy = cos(yw), sy = sin(yw), bp = TAU * jx;
  GK[3] = fx * cy + fz * sy; GK[4] = 0; GK[5] = fz * cy - fx * sy; GK[6] = 0; GK[7] = shJet(jx); GK[8] = bp; GK[9] = 1; GK[10] = clamp((GK[7] - 0.25) / 1.7, 0, 1);
  GK[11] = (fm > 1.5 ? 0.125 : fm > 0.5 ? 0.055 : 0.105) * (sin(bp - 0.5) + 0.35 * sin(2 * bp - 0.9)); GK[12] = 0.10 * sin(q1 + 1) + 0.14 * (seaH(s, 29.9) - 0.5); GK[13] = 0.07 * sin(TAU * cw + 1.3) + 0.05 * sin(q2); GK[14] = V * th;
  GK[16] = jc; GK[17] = cw; GK[18] = c1; GK[19] = c2; GK[20] = c3; GK[21] = e1; GK[22] = e2; GK[23] = e3; GK[24] = bc; GK[25] = (xb >= 0.24) + 0; GK[26] = u0; GK[27] = u0 / n; GK[28] = t;
};
// The animals: groups [the way, the kind, how many, how wide across (metres, on the mean), how fast (metres a second), 1: head first, its seed]. Every group gets a place on its way, as far from the others on it as they can be.
// (The seed: found by trying, so that in ten minutes none of the group touches another: tools/wood.mjs permian --seeds looks for them again, after a change to how they move or to their ways)
const AM_GROUPS = [
  [0, 0, 42, 0.070, 0.060, 0, 1], [0, 0, 36, 0.090, 0.060, 0, 10], [1, 2, 44, 0.022, 0.026, 0, 7], [1, 2, 38, 0.026, 0.026, 0, 16], [2, 0, 44, 0.075, 0.064, 0, 16], [2, 1, 32, 0.080, 0.064, 0, 3], [3, 2, 42, 0.024, 0.024, 0, 2], [3, 2, 46, 0.019, 0.024, 0, 2],
  [4, 0, 38, 0.088, 0.070, 0, 45], [4, 0, 46, 0.066, 0.070, 0, 10], [5, 1, 34, 0.090, 0.080, 0, 2], [5, 0, 38, 0.072, 0.080, 0, 2], [6, 0, 42, 0.080, 0.066, 0, 1], [6, 1, 30, 0.085, 0.066, 1, 1], [7, 0, 42, 0.072, 0.068, 0, 3], [7, 0, 34, 0.092, 0.068, 0, 24],
  [8, 0, 38, 0.064, 0.056, 0, 1], [8, 1, 30, 0.070, 0.056, 0, 2], [9, 2, 46, 0.020, 0.025, 0, 1], [9, 2, 40, 0.025, 0.025, 1, 1], [10, 0, 40, 0.066, 0.064, 0, 1], [10, 0, 34, 0.085, 0.064, 0, 1], [11, 0, 42, 0.078, 0.075, 0, 1], [11, 1, 34, 0.095, 0.075, 0, 3], [11, 0, 32, 0.090, 0.075, 1, 7],
  [12, 0, 44, 0.060, 0.070, 0, 1], [12, 0, 36, 0.076, 0.070, 0, 2], [13, 0, 42, 0.056, 0.062, 0, 1], [13, 1, 30, 0.066, 0.062, 0, 1], [14, 2, 44, 0.022, 0.024, 0, 1], [14, 2, 48, 0.019, 0.024, 0, 1], [15, 0, 42, 0.050, 0.060, 0, 1], [15, 0, 34, 0.070, 0.060, 1, 1],
  [16, 2, 46, 0.020, 0.025, 0, 2], [16, 2, 40, 0.025, 0.025, 0, 3], [17, 0, 42, 0.058, 0.064, 0, 1], [17, 1, 32, 0.060, 0.064, 0, 1], [17, 0, 34, 0.074, 0.064, 1, 1], [13, 0, 32, 0.074, 0.062, 0, 2], [15, 0, 30, 0.082, 0.060, 0, 1]];
// makes their instances (into `out`) and a line for each group (into `groups`): a place, a seed and a size for each, no two places in a cloud nearer than the wandering of both needs (measured in the cloud when it is at its narrowest; along the way a place counts for less, because there a body is longer)
const amMake = (out, groups) => {
  const n = {}, k = {}; for (const G of AM_GROUPS) n[G[0]] = (n[G[0]] || 0) + 1;
  for (const [g, [w, f, N, D0, v, hf, sd]] of AM_GROUPS.entries()) {
    rseed(5200 + g * 100 + sd);
    const W = SEA_WAYS.ammonoid[w], j = k[w] = (k[w] || 0) + 1, u0 = (j - 1 + 0.25 * (rnd() - 0.5)) / n[w] + w * 0.37, gs = 1 + 90 * rnd(), rate = Math.fround((w & 1 ? -1 : 1) * v / (W.n * W.h)), Lz = (0.36 + 0.027 * N) * (f === 2 ? 0.55 : 1) * (0.9 + 0.2 * rnd()), stray = 2.8 * Lz, R = 0.72 * W.room, P = [], at = out.length, Ds = Array.from({ length: N }, () => clamp(D0 * (0.72 + 0.62 * rnd() * (0.6 + 0.4 * rnd())), f === 2 ? 0.010 : 0.03, f === 2 ? 0.03 : 0.125)), rank = Ds.map((_, q) => q).sort((p, q) => Ds[q] - Ds[p]), slot = []; rank.forEach((q, r) => { slot[q] = (r + 0.5) / N; }); let gap = 3 * D0 + 0.10;
    for (let q = 0; q < N; q++) {
      const D = Ds[q]; let H;
      for (let tr = 0; ; tr++) { H = [2 * rnd() - 1, 2 * rnd() - 1, 2 * rnd() - 1]; if (H[0] * H[0] + H[1] * H[1] + H[2] * H[2] > 1) continue; if (tr > 240) { gap *= 0.95; tr = 0; } const g2 = gap * gap; if (P.every((p) => { const x = (p[0] - H[0]) * R, y = (p[1] - H[1]) * R * 0.85, z = (p[2] - H[2]) * Lz * 0.6; return x * x + y * y + z * z > g2; })) break; } P.push(H);
      // (the larger the slower it beats, and no two of a group at the same rate)
      let s = 1 + 90 * rnd(); while (abs(seaH(Math.fround(s), 7.31) - slot[q]) > 0.25 / N) s = 1 + 90 * rnd();
      out.push(W.o, u0 - floor(u0), round((H[0] + 1) * 127.5) * 65536 + round((H[1] + 1) * 127.5) * 256 + round((H[2] + 1) * 127.5), stray, s, rate, f + D, hf ? -gs : gs);
    }
    groups.push(W.o, u0 - floor(u0), at / 8, stray, N, rate, D0, f);
  }
};
// the middle of the group of the instance or the group line at i, into ZP[0..2]
const amMid = (a, i) => { const o = a[i], n = SEA_P[o * 4 - 4], u = (F[TIME] * a[i + 5] + a[i + 1]) * n; SK[9] = u - n * floor(u / n); seaAt(o, n); ZP[0] = SK[0]; ZP[1] = SK[1]; ZP[2] = SK[2]; };
// For the zoo: a group, as a line along its way
const zooAmmonoid = (a, i) => { amMid(a, i); const k = a[i + 3] / 2.8 * 1.1 / sqrt(SK[3] * SK[3] + SK[4] * SK[4] + SK[5] * SK[5]); ZP[0] -= SK[3] * k / 2; ZP[1] -= SK[4] * k / 2; ZP[2] -= SK[5] * k / 2; ZP[3] = SK[3] * k; ZP[4] = SK[4] * k; ZP[5] = SK[5] * k; ZP[7] = 0.5; };
// where an animal is, for the engine's choice between its two meshes: the middle of its group, and its own place where the group is near
const AW = new Float64Array(6);
const amWhere = (d, o) => {
  if (AW[0] !== d[o + 7] || AW[1] !== F[TIME]) { amMid(d, o); AW[0] = d[o + 7]; AW[1] = F[TIME]; AW[2] = ZP[0]; AW[3] = ZP[1]; AW[4] = ZP[2]; const x = ZP[0] - F[CX], y = ZP[1] - F[CY], z = ZP[2] - F[CZ]; AW[5] = x * x + y * y + z * z; }
  if (AW[5] < 36) { GK[60] = F[TIME]; amMove(d, o); ZP[0] = GK[0]; ZP[1] = GK[1]; ZP[2] = GK[2]; return; }
  ZP[0] = AW[2]; ZP[1] = AW[3]; ZP[2] = AW[4];
};
// For the checks: tools/motion.mjs (see there for what each part means), and the pictures of tools/turntable.mjs --qa. amAll: the three kinds are three lists here; the checks get one
const amAll = () => { const L = AMMO.map((k) => k.data), d = new Float32Array(L.reduce((n, l) => n + l.length, 0)); let o = 0; for (const l of L) { d.set(l, o); o += l.length; } return d; };
const amQa = {
  fn: 'amMove', list: () => { const d = amAll(), G = new Map(), o = []; for (let i = 0; i < d.length; i += 8) { const k = d[i + 7]; if (!G.has(k)) G.set(k, []); G.get(k).push(i); } [...G.values()].filter((_, k) => k % 6 === 1).forEach((L) => L.slice(0, 6).forEach((i) => o.push(...d.slice(i, i + 8)))); return new Float32Array(o); }, js: seaQaJs(amMove), size: (a, i) => a[i + 6] % 1, pace: seaPace(amMove, (a, i) => ((a[i + 6] > 2 ? 5120 : 3900) + seaHN(a[i + 4], 7.31, 1560)) / 4096),
  clocks: ['a jet', 'a turn of its wobble ends', 'a turn of its wandering along ends', 'a turn of its wandering aside ends', 'a turn of its wandering up and down ends', 'the cloud: a turn of its width ends', 'the cloud: a turn of its height ends', 'the cloud: a turn of its length ends', 'it shoots ahead', 'it has shot ahead and falls back', 'the next point of the path', 'a round of the path ends', 'a second of the scene time ends'],
  plain: () => true, len: (a, i) => SEA_P[a[i] * 4 - 4] * SEA_P[a[i] * 4 - 3], cruise: (a, i) => abs(a[i + 5]) * SEA_P[a[i] * 4 - 4] * SEA_P[a[i] * 4 - 3], stride: (a, i) => abs(a[i + 5]) * SEA_P[a[i] * 4 - 4] * SEA_P[a[i] * 4 - 3] * 4096 / ((a[i + 6] > 2 ? 5120 : 3900) + seaHN(a[i + 4], 7.31, 1560)),
  // the shell rocks by 6 to 7 degrees to each side with a jet; it has no jaw and no fins to show
  tail: 0.05, tailDeg: 8, jaw: 0, jawDeg: 0, fin: 0.5, keep: { length: [3.5, 25], depth: [1, 30], far: 60, beat: 0.15, mates: true },
};
// amOf: one animal of the group line at i (qaPick: which of its kind; else the largest). amOne: it as a line of the zoo, gives its width. amNext: the scene time at or after t of its next jet
const amOf = (a, i) => { const d = AMMO[a[i + 7]].data; let b = 0, z = 0; for (let j = 0; j < d.length; j += 8) if (d[j] === a[i] && d[j + 1] === a[i + 1] && d[j + 6] > z) { z = d[j + 6]; b = j; } return b; };
const amOne = (a, i) => { const d = AMMO[a[i + 7]].data, j = amOf(a, i), D = d[j + 6] - a[i + 7]; GK[60] = F[TIME]; amMove(d, j); ZP[0] = GK[0] - 0.5 * D * GK[3]; ZP[1] = GK[1]; ZP[2] = GK[2] - 0.5 * D * GK[5]; ZP[3] = D * GK[3]; ZP[4] = 0; ZP[5] = D * GK[5]; ZP[7] = 0.5 * D; return D; };
const amNext = (a, i, t) => { const s = AMMO[a[i + 7]].data[amOf(a, i) + 4], kj = ((a[i + 7] > 1.5 ? 5120 : 3900) + seaHN(s, 7.31, 1560)) / 4096, o = seaH(s, 3.7); return (floor(t * kj + o) + 1 - o) / kj; };
const amGroupAt = (a, i, T, o) => { const s = F[TIME]; F[TIME] = T; amMid(a, i); F[TIME] = s; const l = sqrt(SK[3] * SK[3] + SK[5] * SK[5]) * (a[i + 5] < 0 ? -1 : 1); o[0] = ZP[0]; o[1] = ZP[1]; o[2] = ZP[2]; o[3] = SK[3] / l; o[4] = 0; o[5] = SK[5] / l; o[6] = a[i + 3] * 0.9; };
// (its reach from its middle: the arms; a.w, the fourth number of an instance: how far it is from the middle of its group at the most)
const AMMO = [0, 1, 2].map((f) => kind({ id: 'ammonoid', mesh: () => AM_M[f][0], lod: () => AM_M[f][1], lodFrom: f === 2 ? 0.9 : 2.2, far: f === 2 ? 14 : 40, wide: 0.16, where: amWhere, wgsl: f ? '' : S_SEA + S_AMMO, vs: 'vsAmmo', fs: 'fsAmmo' }));
