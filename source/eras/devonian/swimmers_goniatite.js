// ============================================================================
// devonian: Goniatite (early ammonoid)
// ============================================================================
// An early ammonoid with a coiled shell, 3 to 8 cm across, in groups of about 40. Its mesh, its shaders and, for
// the zoo, where it is at a time. The first of a line that fills the seas for 300 million years. What it shares with
// the other animals is in swimmers.js.

// A generic goniatite in the round. One unit across the shell. Sources: ammonoid morphology review (Kennedy and
// Cobban 1976); goniatite suture pattern (Korn 2010); three ammonoid-bearing levels known in the Cleveland Shale.
// Estimates: all proportions and dimensions (the shell is a smooth planispiral with simple zigzag sutures)
// aux: 0 shell outer, 0.5 shell inner (visible at the opening), 0.9 tentacles
function meshGoniatite() {
  const m = new Mesh();
  rseed(350);
  // coiled shell in the YZ plane, 2.5 whorls, opening at +z. The tube grows as the spiral expands
  const N = 48, pts = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = t * 2.5 * TAU + PI;
    const r = 0.04 + 0.42 * pow(t, 1.3);
    pts.push([0, sin(a) * r, cos(a) * r]);
  }
  m.tube(pts, (k) => 0.012 + 0.065 * pow(k / N, 1.15), 8, true, (k) => k / N);
  // tentacles: short, emerging from the opening at the outer whorl
  const oZ = 0.46;
  for (let j = 0; j < 6; j++) {
    const ang = j / 6 * TAU, dx = cos(ang) * 0.04, dy = sin(ang) * 0.04;
    const tl = rr(0.05, 0.09);
    const n0 = m.p.length / 3;
    m.tube([[dx, dy, oZ + 0.01], [dx * 1.3, dy * 1.3, oZ + tl * 0.5], [dx * 0.9 + rr(-0.004, 0.004), dy * 0.9, oZ + tl]], () => 0.005, 4, true);
    for (let k = n0; k < m.aux.length; k++) m.aux[k] = 0.9;
  }
  return m;
}

// ---------------------------------------------------------------- shaders
const S_GONIATITE = /*wgsl*/`
// Instance: a = its path (where it begins in SEA_P, how many points it has, the metres from one to the next) and the
// point of it at which the middle of its group is at time 0. b.x = seed of the animal, b.y = pace of its group in
// m/s (above 0: the way round is the path's), b.z = its shell across in metres, b.w = seed of the group.
// What one animal is doing at the time t (qa/devonian.md, section K): gonMove here, and again in JavaScript below
// (change one, change the other). Its group follows a path through the upper sea that rises and sinks by a few
// metres over minutes. It jets every 2 to 3 s (a beat of its own), then coasts and slows down: th, its own time, runs
// 2.7 times as fast just after a jet and a fifth as fast before the next, and everything it does along its way it does
// by that time, so it never slides back. Its place in the group wanders slowly. Its shell stays upright: it heads
// level, and wobbles a little about that heading on two clocks of its own.
// p its middle, T the way it heads, vr how fast it is against its pace, bp the phase of its jet (0 at the jet), rb how
// far its shell leans to a side, bd the metres it has swum. (kl, amp, mo, fin: what tools/motion.mjs asks of every kind)
struct GonMove { p: vec3f, T: vec3f, kl: f32, vr: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32 }
fn gonMove(a: vec4f, b: vec4f, t: f32) -> GonMove {
  var m: GonMove;
  let live = abs(b.y) >= .001; let s = b.x;
  let pn = select(8., a.y, live); let o = select(0, i32(a.x), live);
  let v0 = abs(b.y); let dr = sign(b.y);
  // the jet: kj jets a second, jx how far it is from one to the next, dth the seconds its own time is ahead
  let kj = (1365. + floor(seaH(s, 7.31) * 683.)) / 4096.;
  let jx = fract(seaTurns(t, kj, 512.) + seaH(s, 3.7));
  let dth = ((1. - exp(0. - 2.5 * jx)) / .917915 - jx) / kj;
  // its place in the group wanders: ahead, to the side, up and down, a turn of each in 40 to 90 s of its own time
  let k1 = (45. + floor(seaH(s, 57.1) * 58.)) / 4096.; let k2 = (45. + floor(seaH(s, 131.3) * 58.)) / 4096.;
  let k3 = (45. + floor(seaH(s, 211.7) * 58.)) / 4096.;
  let wa = .10 * sin(TAU * (seaTurns(t, k1, 4096.) + k1 * dth + seaH(s, 61.7)));
  let ws = .12 * sin(TAU * (seaTurns(t, k2, 4096.) + k2 * dth + seaH(s, 17.9)));
  let wu = .08 * sin(TAU * (seaTurns(t, k3, 4096.) + k3 * dth + seaH(s, 23.3)));
  let pt = seaPathG(o, pn, select(1., a.z, live), v0, dr, a.w, v0 * dth + 2. * seaH(s, 97.3) - 1. + wa, t);
  let Th = normalize(vec3f(pt.d.x, 0., pt.d.z)) * dr; let N = vec3f(Th.z, 0., 0. - Th.x);
  m.p = pt.p + N * (.8 * (2. * seaH(s, 173.7) - 1.) + ws) + vec3f(0., .45 * (2. * seaH(s, 311.9) - 1.) + wu, 0.);
  // the wobble about its heading: two clocks, a turn in 3 to 5 s and one in 1.7 to 2.6 s, 12 degrees at most
  let c1 = TAU * (seaTurns(t, (819. + floor(seaH(s, 41.3) * 547.)) / 4096., 2048.) + seaH(s, 83.1));
  let c2 = TAU * (seaTurns(t, (1575. + floor(seaH(s, 29.9) * 835.)) / 4096., 1024.) + seaH(s, 53.9));
  let yaw = .21 * (.6 * sin(c1) + .4 * sin(c2));
  m.T = Th * cos(yaw) + N * sin(yaw);
  m.kl = 0.; m.vr = 2.5 * exp(0. - 2.5 * jx) / .917915; m.bp = TAU * jx; m.amp = 1.; m.mo = 0.; m.fin = vec2f(0.);
  m.rb = .07 * sin(c1 + 1.3); m.bd = v0 * (t + dth) + wa;
  return m;
}
@vertex fn vsGoniatite(i: VI) -> VO {
  var o: VO;
  let m = gonMove(i.a, i.b, g.cam.w); let s = i.b.x; let sz = i.b.z;
  // upright: its up is the world's, but for the little it leans
  let T = m.T; let S0 = vec3f(T.z, 0., 0. - T.x); let cr = cos(m.rb); let sr = sin(m.rb);
  let S = S0 * cr - vec3f(0., sr, 0.); let Up = vec3f(0., cr, 0.) + S0 * sr;
  var l = i.p; var n = i.n.xyz;
  // the shell rocks with each jet: it tips as the jet pushes and settles while it coasts (0 at the jet and before it)
  let bob = .12 * sin(m.bp) * exp(0. - 2. * m.bp / TAU);
  let cb = cos(bob); let sb = sin(bob);
  l = vec3f(l.x, l.y * cb - l.z * sb, l.y * sb + l.z * cb);
  n = vec3f(n.x, n.y * cb - n.z * sb, n.y * sb + n.z * cb);
  let w = dodge(m.p, .5 * sz + 2. * g.fwd.w, 0., 0.) + (S * l.x + Up * l.y + T * l.z) * sz;
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = S * n.x + Up * n.y + T * n.z; o.op = i.p; o.sd = s; o.lt = i.n.w;
  // ---- dead on the floor (devonian-remains.md): b.y = 0.0001 marks an animal that lies still on its left side on the
  // mud, at a.xyz (world.js has raised a.y so that it is sunk in by a fifth of its width), turned by a.w
  if (abs(i.b.y) < .001) {
    let Td = vec3f(sin(i.a.w), 0., cos(i.a.w)); let Sd = vec3f(0., 1., 0.); let Ud = cross(Td, Sd);
    let pd = select(i.p, vec3f(0., 0., .44), i.n.w > .8);
    let wd = i.a.xyz + (Sd * pd.x + Ud * pd.y + Td * pd.z) * i.b.z;
    o.cp = g.vp * vec4f(wd, 1.); o.wp = wd; o.n = Sd * i.n.x + Ud * i.n.y + Td * i.n.z; o.sd = i.b.x + 10.;
  }
  return o;
}
@fragment fn fsGoniatite(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let ns = normalize(i.n) * select(-1., 1., ff);
  let z = i.op.z; let lt = i.lt;
  let h1 = hs(i.sd * 7.); let h2 = hs(i.sd * 23.);
  let tg = textureSample(tD, sR, vec2f(z * 25. + i.op.x * 15., i.op.y * 25.) + i.sd) * .5
    + textureSample(tD, sR, vec2f(z * 51. - i.op.x * 31., i.op.y * 47.) + i.sd + .37) * .5;
  let shell = step(lt, .6);
  let tent = 1. - shell;
  // zigzag suture lines along the shell: lt carries the position along the spiral (0 at centre, 1 at opening)
  let su = lt * 20.;
  let sv = atan2(i.op.y, i.op.x) * 2.;
  let fine = ss(.006, .0015, fwidth(z) + fwidth(i.op.x) + fwidth(i.op.y));
  let zig = abs(sin(su * 6.3 + sv * 3.)) * fine;
  // growth bands: concentric ridges following the spiral
  let gb = (.5 + .5 * cos(lt * 120.)) * ss(1.8, .6, fwidth(lt * 120.)) * shell;
  let rh = (.004 * zig + .002 * gb + .002 * (tg.a - .5) * fine) * shell;
  let n = skinRelief(ns, i.wp, rh);
  // colour: warm shell with growth band variation and per-individual tone
  let warm = mix(vec3f(.44, .38, .28), vec3f(.56, .48, .34), h2);
  let cool = mix(vec3f(.38, .40, .34), vec3f(.50, .52, .42), h2);
  var alb = mix(warm, cool, .3 + .3 * sin(lt * 25. + h1 * 6.));
  // growth bands as color stripes
  alb *= .92 + .16 * gb;
  // darker suture grooves
  alb *= 1. - .25 * zig;
  // inner shell (visible at aperture): slightly pearlescent
  alb = mix(alb, alb * vec3f(1.1, 1.05, .95) + vec3f(.06, .04, .02), step(.5, lt) * shell * .3);
  alb *= .82 + .4 * h1;
  alb *= .88 + .24 * tg.g;
  // tentacles: pinkish-brown with darker tips
  let tv = sat((lt - .9) / .1);
  alb = mix(alb, mix(vec3f(.52, .36, .28), vec3f(.35, .22, .18), tv), tent);
  // ---- dead on the floor (devonian-remains.md): duller and darker, black mud settled on what faces up
  let deadF = step(5., i.sd); let deadUp = ss(.15, .75, normalize(i.n).y);
  alb = mix(alb, mix(alb * .55, vec3f(.030, .028, .024) * (.8 + .4 * vn(i.wp * 6.)), .85 * deadUp), deadF);
  // light
  let dist = length(i.wp - g.cam.xyz);
  let ca = caus(i.wp, dist);
  let zn = zone(i.wp); let V = normalize(g.cam.xyz - i.wp); let H = normalize(V + g.sun.xyz);
  let E = sunE(i.wp.y, zn);
  let vv = vol(i.wp).g;
  var c = alb * (E * sat(dot(n, g.sun.xyz)) * .65 * (.3 + ca.g * .7) + amb(i.wp, vec3f(n.x, abs(n.y) * .55 + .25, n.z), vv, zn) * 1.1 + side(i.wp, n, 1., zn) * .8)
    + E * (pow(sat(dot(n, H)), 50.) * (.25 * shell + .10 * tent) + pow(sat(dot(ns, H)), 70.) * (.50 * shell + .15 * tent));
  c += amb(i.wp, vec3f(0., 1., 0.), vv, zn) * pow(1. - sat(dot(n, V)), 3.) * .2 * shell;
  return fin(fog(c, i.wp, zn));
}
`;

// ---------------------------------------------------------------- what it does, in JavaScript
// gonMove of the shader once more, for the animal at i of the list a, at the scene time GK[60], into GK (see GK in
// swimmers.js). Change one, change the other. Its clocks from GK[16] on: one number for everything that is cut with
// fract in the shader, which passes a whole number where that cut is
const gonMove = (a, i) => {
  const t = GK[60], s = a[i + 4], pn = a[i + 1], v0 = abs(a[i + 5]), dr = a[i + 5] < 0 ? -1 : 1;
  const kj = (1365 + seaHN(s, 7.31, 683)) / 4096, jc = t * kj + seaH(s, 3.7), jx = jc - floor(jc);
  const dth = ((1 - exp(-2.5 * jx)) / 0.917915 - jx) / kj, th = t + dth;
  const k1 = (45 + seaHN(s, 57.1, 58)) / 4096, k2 = (45 + seaHN(s, 131.3, 58)) / 4096, k3 = (45 + seaHN(s, 211.7, 58)) / 4096;
  const q1 = th * k1 + seaH(s, 61.7), q2 = th * k2 + seaH(s, 17.9), q3 = th * k3 + seaH(s, 23.3);
  const wa = 0.10 * sin(TAU * q1), ws = 0.12 * sin(TAU * q2), wu = 0.08 * sin(TAU * q3);
  const pts = seaAtG(a, i, v0 * dth + 2 * seaH(s, 97.3) - 1 + wa);
  const hl = hypot(SK[3], SK[5]), tx = dr * SK[3] / hl, tz = dr * SK[5] / hl, side = 0.8 * (2 * seaH(s, 173.7) - 1) + ws;
  GK[0] = SK[0] + tz * side; GK[1] = SK[1] + 0.45 * (2 * seaH(s, 311.9) - 1) + wu; GK[2] = SK[2] - tx * side;
  const c1 = t * (819 + seaHN(s, 41.3, 547)) / 4096 + seaH(s, 83.1), c2 = t * (1575 + seaHN(s, 29.9, 835)) / 4096 + seaH(s, 53.9);
  const yaw = 0.21 * (0.6 * sin(TAU * c1) + 0.4 * sin(TAU * c2)), cy = cos(yaw), sy = sin(yaw);
  GK[3] = tx * cy + tz * sy; GK[4] = 0; GK[5] = tz * cy - tx * sy;
  GK[6] = 0; GK[7] = 2.5 * exp(-2.5 * jx) / 0.917915; GK[8] = TAU * jx; GK[9] = 1; GK[10] = 0; GK[11] = 0; GK[12] = 0;
  GK[13] = 0.07 * sin(TAU * c1 + 1.3); GK[14] = v0 * th + wa;
  GK[16] = jc; GK[17] = c1; GK[18] = c2; GK[19] = q1; GK[20] = q2; GK[21] = q3; GK[22] = pts; GK[23] = pts / pn; GK[24] = t;
};
// For the checks. tools/motion.mjs (see there for what each part means): the animals it follows (every 13th of the
// living), the twin above, what the path and the beat are (the beat of this animal is its jet), and what section K
// asks its paths to keep
const gonQa = {
  fn: 'gonMove', list: () => seaPick(GONIATITE.data, 160, 13), js: seaQaJs(gonMove),
  clocks: ['a jet', 'a turn of its slower wobble ends', 'a turn of its quicker wobble ends', 'a turn of its wandering ahead and back ends', 'a turn of its wandering to the sides ends', 'a turn of its wandering up and down ends', 'the next point of the path', 'a round of the path ends', 'a second of the scene time ends'],
  plain: () => true,
  len: (a, i) => a[i + 1] * a[i + 2], cruise: (a, i) => abs(a[i + 5]), stride: (a, i) => abs(a[i + 5]) * 4096 / (1365 + seaHN(a[i + 4], 7.31, 683)),
  // the shell tips by 7 degrees with a jet (its rim moves 0.03 of its width); it has no jaw and no fins to show
  tail: 0.03, tailDeg: 7, jaw: 0, jawDeg: 0, fin: 0.5,
  keep: { length: [150, 400], depth: [3, 20], far: 120, beat: 0.15 },
};
// tools/turntable.mjs --qa: the scene time, at or after t, of the next jet of the first animal of the group at i of
// the zoo's list
const gonNextJet = (a, i, t) => { const s = GONIATITE.data[i * 40 + 4], kj = (1365 + seaHN(s, 7.31, 683)) / 4096, o = seaH(s, 3.7); return (floor(t * kj + o) + 1 - o) / kj; };

// ---------------------------------------------------------------- zoo
// A group of goniatites: the middle of the group on its path (gonMove without what the single animal does). Two
// lines from the middle, one back and one ahead. Runs every frame, allocates nothing
const zooGoniatite = (a, i, part) => {
  GK[60] = F[TIME]; seaMid(a, i);
  const k = (part * 2 - 1) * (a[i + 5] < 0 ? -1 : 1) / sqrt(SK[3] * SK[3] + SK[4] * SK[4] + SK[5] * SK[5]);   // (not hypot: it allocates)
  ZP[0] = SK[0]; ZP[1] = SK[1]; ZP[2] = SK[2]; ZP[3] = SK[3] * k; ZP[4] = SK[4] * k; ZP[5] = SK[5] * k; ZP[7] = 0.8;
};
