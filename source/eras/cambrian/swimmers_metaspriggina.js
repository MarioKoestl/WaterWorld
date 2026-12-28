// ============================================================================
// cambrian: Metaspriggina
// ============================================================================
// Its mesh, its shaders and, for the zoo, where it is at a time. world.js lists it as a kind and gives it its
// instances. The mesh is modelled around the origin, nose at +z, y up: the instance says how large the animal is in
// the world. aux, the fourth number of a vertex, tells the shaders which part of the animal a vertex belongs to.
// What it shares with the other animals of this era (pieces for the mesh, the light on a skin, giving way to the
// viewer) is in swimmers.js.

// Metaspriggina walcotti in the round. One unit from snout to tail. Sources: Conway Morris and Caron,
// Nature 2014, as cited by Royal Ontario Museum and Oceanbites (both read 2026-11-17): a notochord, a pair
// of large camera eyes with lenses, paired nasal sacs, W-shaped myomeres (muscle blocks), a post-anal tail,
// seven pairs of gill bars each of an upper and a lower piece, the first pair thicker than the rest.
// Estimates: every width. The fossils are compressed and no source gives a cross-section, so the body is an
// oval about 2.6 times as tall as wide, with a low dorsal ridge (the notochord) and a flatter belly.
// aux: -1 on the lenses, -.7 on the eye iris, -.5 on the gill bars, 0 on the body, .3 on the nasal sacs
function meshMetaspriggina() {
  const m = new Mesh();
  // body sections from tail to head: [z, half width, half height, y centre]
  const K = [[-0.5, 0.002, 0.004, 0], [-0.44, 0.005, 0.018, 0], [-0.35, 0.012, 0.042, 0], [-0.2, 0.022, 0.065, 0], [-0.05, 0.030, 0.082, 0], [0.1, 0.034, 0.088, 0], [0.22, 0.035, 0.082, 0.001], [0.32, 0.032, 0.065, 0.003], [0.40, 0.025, 0.048, 0.005], [0.46, 0.019, 0.032, 0.006], [0.5, 0.005, 0.009, 0.005]];
  // laterally compressed (taller than wide), with a low dorsal ridge for the notochord and a flatter belly
  loft(m, K, 3, 12, 0, (a) => {
    const c = cos(a), s = sin(a);
    return [(c < 0 ? -1 : 1) * pow(abs(c), 0.85), s > 0 ? pow(s, 0.8) + 0.06 * pow(s, 5) : -pow(-s, 0.7)];
  });
  for (const sx of [-1, 1]) {
    // seven pairs of gill bars: short arcs from the body outward and slightly back and down.
    // The first pair (the hyomandibular, precursor of the jaw) is thicker
    for (let k = 0; k < 7; k++) {
      const z = 0.34 - k * 0.022, bw = wideAt(K, z);
      const thick = k === 0 ? 0.006 : 0.0045, len = k === 0 ? 0.04 : 0.03;
      m.tube([[sx * (bw - 0.002), -0.015, z], [sx * (bw + 0.4 * len), -0.028, z - 0.004], [sx * (bw + len), -0.044, z - 0.01]], () => thick, 4, true, () => -0.5);
    }
    // eyes: large, set high and forward, with a lens bump that catches the light
    ball(m, [sx * 0.019, 0.032, 0.445], [0.013, 0.014, 0.012], -0.7, 12, 6);
    ball(m, [sx * 0.023, 0.038, 0.452], 0.006, -1, 8, 4);
    // nasal sacs: paired bumps between the eyes and the snout
    ball(m, [sx * 0.008, 0.016, 0.47], 0.004, 0.3, 6, 3);
  }
  return m;
}
// How a shoal swerves and a fish darts (msMove in the shaders; all of it estimates). Both are turns of the way a fish
// heads, counted in metres of the way its shoal has made. The swerve: the slant rises to MS_TH (radians) over MS_D
// metres, holds for MS_H, swings over to the other side over twice MS_D, holds for MS_H and comes back to straight.
// The dart: out to MS_P1 over MS_D1 metres, held for 2 to 4.5 cm, over to MS_P2 the other way over MS_D2, held until
// the fish is back in its place, and straight again over MS_D3. MS_LAG: the seconds the first and the last fish of a
// shoal are ahead of its middle and behind it
const MS_TH = 0.42, MS_D = 0.05, MS_H = 0.13, MS_P1 = 1.13, MS_P2 = 0.6, MS_D1 = 0.018, MS_D2 = 0.03, MS_D3 = 0.02, MS_LAG = 2.8;
const msNum = (v) => { const s = String(+v.toFixed(6)); return /[.e]/.test(s) ? s : s + '.'; };
const S_METASPRIGGINA = /*wgsl*/`
const MS_V = ${msNum(MS_V)}; const MS_TH = ${msNum(MS_TH)}; const MS_D = ${msNum(MS_D)}; const MS_H = ${msNum(MS_H)}; const MS_LAG = ${msNum(MS_LAG)};
const MS_P1 = ${msNum(MS_P1)}; const MS_P2 = ${msNum(MS_P2)}; const MS_D1 = ${msNum(MS_D1)}; const MS_D2 = ${msNum(MS_D2)}; const MS_D3 = ${msNum(MS_D3)};
// Instance: a = the route of its shoal (where its points begin in SEA_P of swimmers.js, how many they are, the rounds
// a second, where on it the shoal is at the start, 0 to 1), b = its own seed, how often its tail beats in a round (a
// whole number, and no two fish of a shoal the same), its length, the seed of its shoal.

// What one fish is doing at a moment (docs/briefs/cambrian-life.md, stage C; every number is an estimate). msMove in
// JavaScript, below the shaders, is its twin for the zoo and for the checks: change one, change the other (node
// tools/motion.mjs cambrian says whether the two agree).
// The shoal follows a route of SEA_WAYS.metaspriggina: a loop long the way the wall runs, nearer to it on one side,
// with a pace that changes along it (0.06 to 0.13 m/s) and a height over the mud that rises and falls with the way
// (0.3 to 0.7 m). A fish is where the route is a little sooner or later (up to MS_LAG seconds, and it slowly changes
// its rank), carried a few centimetres to the side and up or down. So every fish swims the route itself: where the
// shoal is fast its fish are far apart along it, where it is slow they close up, and it is wider there too.
// Every 1.4 m of its way the shoal swerves: it turns 24 degrees to one side, holds that, swings 48 degrees over to
// the other, holds that and straightens, back on its route. Each turn takes half a second, and it runs through the
// shoal from the first fish to the last in 0.2 to 0.4 s. In the stretch after a swerve, every 9 to 16 of them, a
// fish darts: 65 degrees out of its way at two and a half times its pace, 6 to 12 cm to the side, and back at a
// slant. The tail beats for the way the fish makes, with the swerve and the dart counted in: faster in the dart.
// p: its middle, with the height over the mud as y (the mud is added by whoever draws it); T: the way it swims; kl:
// how its body is bent into a turn (+ toward its +x side); vr: its speed against MS_V; bp: the phase of the tail
// beat; amp: how wide it is; bd: the metres it has swum. (mo, fin, rb: what tools/motion.mjs asks of every kind)
struct MsMove { p: vec3f, T: vec3f, kl: f32, vr: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32 }
// (of a slant a: what -ln(cos) and ln(sec + tan) are, the integrals of tan and of sec)
fn msFy(a: f32) -> f32 { return 0. - log(cos(a)); }
fn msFs(a: f32) -> f32 { return log((1. + sin(a)) / cos(a)); }
// A turn: the slant goes evenly from a0 to a1 over D metres of the way; r metres into it (before it: all 0, after
// it: the whole). x: how far that has carried the fish to the side; y: how much further it has swum than the r
// metres ahead; z: the slant now; w: which way it turns and how hard (0 at both ends)
fn msRamp(a0: f32, a1: f32, D: f32, r: f32) -> vec4f {
  let x = sat(r / D); let th = mix(a0, a1, x); let k = D / (a1 - a0);
  return vec4f(k * (msFy(th) - msFy(a0)), k * (msFs(th) - msFs(a0)) - x * D, th, sin(3.1415927 * x) * sign(a1 - a0));
}
fn msMove(a: vec4f, b: vec4f, t: f32) -> MsMove {
  var m: MsMove;
  let s = b.x; let gs = b.w; let n = a.y; let o = i32(a.x);
  let Lt = SEA_P[o + i32(n)].z - SEA_P[o].z;
  // ---- its rank in the shoal (xi: 1 the first, -1 the last), which it changes slowly (a turn in 25 to 51 s)
  let xi = 2. * seaH(s, 97.3) - 1.;
  let kw = (80. + floor(seaH(s, 29.1) * 80.)) / 4096.;
  let wa = xi + .2 * sin(TAU * (seaTurns(t, kw, 4096.) + seaH(s, 17.3)));
  let l0 = seaTurns(t, a.z, 131072.) + a.w;
  // ---- its own place on the route (lr: how far through the round, lwf: the rounds before this one)
  let lf = l0 + wa * MS_LAG * a.z; let lr = fract(lf); let pf = seaPath(o, n, lr * n);
  let lwf = round(t * a.z + a.w + wa * MS_LAG * a.z - lr);
  let dl = length(pf.d.xy); let Th = pf.d.xy / dl; let vf = dl * n * a.z; let Lf = pf.p.z / Lt;
  // ---- the middle of the shoal, as much later as a turn takes to reach this fish: the swerves go by its way.
  // Nc swerves to a round, each Mc metres of way; kcy: which one of this round, mc: the metres into it, K: which one
  // of all
  let dly = (.2 + .2 * seaH(gs, 7.7)) * (.5 - .5 * xi);
  let lc = l0 - dly * a.z; let lcr = fract(lc); let pc = seaPath(o, n, lcr * n);
  let lwc = round(t * a.z + a.w - dly * a.z - lcr); let vc = length(pc.d.xy) * n * a.z;
  let Nc = max(round(Lt / 1.4), 1.); let Mc = Lt / Nc; let kcy = min(floor(pc.p.z / Mc), Nc - 1.); let mc = pc.p.z - kcy * Mc; let K = lwc * Nc + kcy;
  // ---- the swerve (it begins m1 metres into its stretch, to the side sd1). Ys: how far it has carried the fish to
  // the side, Xs: how much further the fish has swum for it, ths: the slant now, bs: how the body bends. E: all of Xs
  // in one swerve
  let m1 = (.03 + .2 * seaScat(kcy, gs)) * Mc; let sd1 = select(-1., 1., seaScat(kcy, gs + .37) < .5);
  let r = mc - m1; let tq = tan(MS_TH); let sq = 1. / cos(MS_TH) - 1.;
  let s1 = msRamp(0., MS_TH, MS_D, r); let h2 = clamp(r - MS_D, 0., MS_H); let s3 = msRamp(MS_TH, 0. - MS_TH, 2. * MS_D, r - MS_D - MS_H);
  let h4 = clamp(r - 3. * MS_D - MS_H, 0., MS_H); let s5 = msRamp(0. - MS_TH, 0., MS_D, r - 3. * MS_D - 2. * MS_H);
  let Ys = sd1 * (s1.x + tq * h2 + s3.x - tq * h4 + s5.x); let Xs = s1.y + sq * (h2 + h4) + s3.y + s5.y;
  let ths = sd1 * select(select(s5.z, s3.z, r < 3. * MS_D + 2. * MS_H), s1.z, r < MS_D + MS_H);
  let bs = sd1 * (s1.w + s3.w + s5.w);
  let E = 4. * (MS_D / MS_TH * msFs(MS_TH) - MS_D) + 2. * MS_H * sq;
  // ---- the dart, in the stretch after the swerve, in every Pd-th of them (isd: in this one; cnt: how many it has
  // made before). hd: how far it holds its slant out; hr: how far the one back, so that it ends where it began; Ld:
  // the metres of the whole dart. Yd, Xd, thd, bq, Ed: as for the swerve
  let Pd = 9. + floor(seaH(s, 37.3) * 8.); let kk = K + floor(seaH(s, 53.7) * Pd);
  let cnt = floor((kk + Pd - .5) / Pd); let isd = step(kk - Pd * floor((kk + .5) / Pd), .5);
  let hd = .02 + .025 * seaH(s, 47.9); let t1 = tan(MS_P1); let t2 = tan(MS_P2); let q1 = 1. / cos(MS_P1) - 1.; let q2 = 1. / cos(MS_P2) - 1.;
  let hr = (MS_D1 / MS_P1 * msFy(MS_P1) + t1 * hd + MS_D2 * (msFy(MS_P1) - msFy(MS_P2)) / (MS_P1 + MS_P2) - MS_D3 / MS_P2 * msFy(MS_P2)) / t2;
  let Ld = MS_D1 + hd + MS_D2 + hr + MS_D3; let e1 = m1 + 4. * MS_D + 2. * MS_H + .04;
  let r2 = mc - e1 - seaScat(K, s + .5) * (Mc - .03 - e1 - Ld);
  let d1 = msRamp(0., MS_P1, MS_D1, r2); let g2 = clamp(r2 - MS_D1, 0., hd); let d3 = msRamp(MS_P1, 0. - MS_P2, MS_D2, r2 - MS_D1 - hd);
  let g4 = clamp(r2 - MS_D1 - hd - MS_D2, 0., hr); let d5 = msRamp(0. - MS_P2, 0., MS_D3, r2 - MS_D1 - hd - MS_D2 - hr);
  let sd2 = isd * select(-1., 1., seaScat(K, s + .23) < .5);
  let Yd = sd2 * (d1.x + t1 * g2 + d3.x - t2 * g4 + d5.x); let Xd = isd * (d1.y + q1 * g2 + d3.y + q2 * g4 + d5.y);
  let thd = sd2 * select(select(d5.z, d3.z, r2 < MS_D1 + hd + MS_D2 + hr), d1.z, r2 < MS_D1 + hd);
  let bq = sd2 * (d1.w + d3.w + d5.w);
  let Ed = MS_D1 / MS_P1 * msFs(MS_P1) - MS_D1 + hd * q1 + MS_D2 * (msFs(MS_P1) + msFs(MS_P2)) / (MS_P1 + MS_P2) - MS_D2 + hr * q2 + MS_D3 / MS_P2 * msFs(MS_P2) - MS_D3;
  // ---- its place: on the route, carried a little to the side and up or down (wider where the shoal is slow, and
  // the whole shoal breathes, a breath in 42 s), at the height the route has there, and to the side by swerve and dart
  let ao = TAU * seaH(s, 173.7); let ro = .1 * sqrt(seaH(s, 311.9));
  let br = (1. + .12 * sin(TAU * (seaTurns(t, 97. / 4096., 4096.) + seaH(gs, 5.3)) + 3. * xi)) * (1.3 - .3 * vc / MS_V);
  let hw = TAU * (3. * Lf + seaH(gs, 2.9)); let hv = TAU * (8. * Lf + seaH(gs, 9.7));
  let S = vec2f(Th.y, 0. - Th.x); let Y = Ys + Yd;
  m.p = vec3f(pf.p.x + ro * cos(ao) * br + S.x * Y, .5 + .17 * sin(hw) + .03 * sin(hv) + .075 * (2. * seaH(s, 71.3) - 1.) * br, pf.p.y + ro * sin(ao) * br + S.y * Y);
  // (it heads the way it moves: along the route, to the side by its slants, up and down with the height)
  let tl = (tan(ths) + tan(thd)) * vc / vf; let sl = TAU * (.51 * cos(hw) + .24 * cos(hv)) / Lt;
  m.T = normalize(vec3f(Th.x + S.x * tl, sl, Th.y + S.y * tl));
  m.kl = clamp((pf.c.x * pf.d.y - pf.c.y * pf.d.x) / (dl * dl * dl) * b.z, -.5, .5) + .25 * bs + .7 * bq;
  m.vr = vf * (1. / cos(ths) + 1. / cos(thd) - 1.) / MS_V;
  // ---- the tail: b.y beats for a round of the route, and as many more as swerves and darts have added to its way
  let st = Lt / b.y;
  m.bp = TAU * fract(b.y * Lf + fract(K * (E / st)) + fract(cnt * (Ed / st)) + (Xs + Xd) / st + s * 2.385);
  m.amp = .6 + .25 * min(vf / MS_V, 1.5) + .3 * sat(abs(thd) / MS_P1);
  m.mo = 0.; m.fin = vec2f(0.); m.rb = 0.;
  m.bd = Lt * lwf + pf.p.z + K * E + Xs + cnt * Ed + Xd;
  return m;
}
@vertex fn vsMetaspriggina(i: VI) -> VO {
  var o: VO;
  let s = i.b.x;
  // where it is and how it heads (msMove), over the mud under it
  let m = msMove(i.a, i.b, g.cam.w);
  let T = m.T; let S = normalize(cross(vec3f(0., 1., 0.), T)); let Up = cross(T, S);
  // a wave runs down the whole body, wider towards the tail: it swims like an eel. The wave goes with the way it
  // makes (m.bp). In a turn the whole body bends the way it turns
  var l = i.p; var n = i.n.xyz;
  let u = .5 - l.z; let A = (.012 + .085 * u * u) * m.amp; let wv = m.bp - u * 5.5;
  l.x += A * sin(wv) + .5 * m.kl * (l.z * l.z - .08);
  let sl = 5.5 * A * cos(wv) - .17 * u * sin(wv) * m.amp + m.kl * l.z;
  n = vec3f(n.x + sl * n.z, n.y, n.z - sl * n.x);
  let w = dodge(vec3f(m.p.x, ground(m.p.xz) + m.p.y, m.p.z), .75 * i.b.z + 2. * g.fwd.w, 0., 0.) + (S * l.x + Up * l.y + T * l.z) * i.b.z;
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = S * n.x + Up * n.y + T * n.z; o.op = i.p; o.sd = s; o.lt = i.n.w;
  return o;
}
@fragment fn fsMetaspriggina(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let ns = normalize(i.n) * select(-1., 1., ff);
  let x = abs(i.op.x); let y = i.op.y; let z = i.op.z; let lt = i.lt;
  let h1 = hs(i.sd * 7.); let h2 = hs(i.sd * 23.);
  // which part of the animal
  let body = step(-.25, lt) * step(lt, .15);
  let gbar = step(-.6, lt) * step(lt, -.25);
  let iris = step(-.8, lt) * step(lt, -.6);
  let lens = step(lt, -.8);
  let nose = step(.15, lt);
  let eye = iris + lens; let soft = body + gbar + nose;
  // two texture samples turned against each other (no grid artifact)
  let tg = textureSample(tD, sR, vec2f(x * 55. + z * 32., z * 48. + x * 28.) + y * vec2f(38., 55.) + i.sd) * .5
    + textureSample(tD, sR, vec2f(x * 78. + z * 36., z * 83. + x * 52.) + y * vec2f(62., 38.) + .37) * .5;
  let fine = ss(.02, .005, fwidth(z) + fwidth(x));
  // W-shaped myomere (muscle block) relief: chevrons pointing forward, deeper on the flanks
  let mz = (z + abs(y) * 1.3) * 270.;
  let myo = sin(mz) * ss(1.6, .5, fwidth(mz)) * ss(.42, .3, z) * ss(-.45, -.35, z);
  // notochord: a low ridge along the dorsal midline
  let noto = exp(x * x / -.00006) * ss(-.42, .15, z) * ss(.46, .42, z) * step(.006, y);
  // relief from myomeres, notochord and fine noise
  let rh = (.0025 * myo + .003 * noto + .002 * (tg.a - .5)) * fine * body;
  let n = skinRelief(ns, i.wp, rh);
  // colour: silver-grey, counter-shaded (dark back, pale belly), each animal a little different
  let dk = mix(vec3f(.10, .11, .08), vec3f(.09, .10, .07), h2);
  let md = mix(vec3f(.32, .34, .28), vec3f(.29, .31, .25), h2);
  var alb = mix(md, dk, ss(-.015, .045, y));
  // paler belly: countershading
  alb = mix(alb, vec3f(.50, .52, .46), ss(-.05, -.015, y) * .5);
  // notochord as a pale line
  alb = mix(alb, vec3f(.44, .42, .36), noto * .45);
  // myomere shading: darker in the furrows
  alb *= 1. - .18 * myo * fine;
  // texture variation
  alb *= .88 + .24 * tg.g;
  // gill bars: faintly red
  alb = mix(alb, vec3f(.50, .28, .24), gbar);
  // nasal sacs
  alb = mix(alb, vec3f(.46, .40, .38), nose);
  // eyes
  alb = mix(alb, vec3f(.05, .04, .035), iris);
  alb = mix(alb, vec3f(.012, .010, .010), lens);
  // per-individual brightness
  alb *= .85 + .4 * h1;
  // the light: a wet skin with myomere relief, a bright highlight on the lens
  var c = skinWet(alb, n, ns, i.wp, .12 * soft + 1.2 * eye, .35 * soft + 1. * iris + 2. * lens);
  return fin(fog(c, i.wp, zone(i.wp)));
}
`;
// ---------------------------------------------------------------- what it does, in JavaScript
// msMove of the shader once more, step for step (change one, change the other), for the fish at i of the list a, at
// the scene time SK[60], into SK (swimmers.js): 16..18 its middle (17: its height over the mud), 19..21 the way it
// swims, 22 kl, 23 vr, 24 bp, 25 amp, 26 mo, 27 and 28 fin, 29 rb, 30 bd; 44: 1 while it neither swerves nor darts;
// 45: how far into its swerve (metres), 46: which part of the swerve. From 32 on its clocks (msQa names them)
const MS_R = new Float64Array(24);
const msFy = (a) => -Math.log(cos(a)), msFs = (a) => Math.log((1 + sin(a)) / cos(a));
// (msRamp of the shader, into MS_R from j on)
const msRamp = (j, a0, a1, D, r) => {
  const x = clamp(r / D, 0, 1), th = a0 + (a1 - a0) * x, k = D / (a1 - a0);
  MS_R[j] = k * (msFy(th) - msFy(a0)); MS_R[j + 1] = k * (msFs(th) - msFs(a0)) - x * D; MS_R[j + 2] = th; MS_R[j + 3] = sin(PI * x) * (a1 > a0 ? 1 : -1);
};
const msMove = (a, i) => {
  const t = SK[60], o = a[i] | 0, n = a[i + 1], kr = a[i + 2], s = a[i + 4], N = a[i + 5], sz = a[i + 6], gs = a[i + 7], R = MS_R;
  const Lt = Math.fround(SEA_P[(o + n) * 4 + 2] - SEA_P[o * 4 + 2]);
  const xi = 2 * seaH(s, 97.3) - 1, kw = (80 + floor(Math.fround(seaH(s, 29.1) * 80))) / 4096, cw = t * kw + seaH(s, 17.3), wa = xi + 0.2 * sin(TAU * cw);
  const l0 = t * kr + a[i + 3], dly = (0.2 + 0.2 * seaH(gs, 7.7)) * (0.5 - 0.5 * xi);
  // the middle of the shoal, later
  const lc = l0 - dly * kr, lwc = floor(lc);
  SK[12] = (lc - lwc) * n; seaAt(o, n | 0);
  const pcz = SK[2], vc = sqrt(SK[4] * SK[4] + SK[5] * SK[5]) * n * kr;
  const Nc = max(round(Lt / 1.4), 1), Mc = Lt / Nc, kcy = min(floor(pcz / Mc), Nc - 1), mc = pcz - kcy * Mc, K = lwc * Nc + kcy;
  const m1 = (0.03 + 0.2 * seaScat(kcy, gs)) * Mc, sd1 = seaScat(kcy, gs + 0.37) < 0.5 ? 1 : -1, r = mc - m1, tq = Math.tan(MS_TH), sq = 1 / cos(MS_TH) - 1;
  msRamp(0, 0, MS_TH, MS_D, r); msRamp(4, MS_TH, -MS_TH, 2 * MS_D, r - MS_D - MS_H); msRamp(8, -MS_TH, 0, MS_D, r - 3 * MS_D - 2 * MS_H);
  const h2 = clamp(r - MS_D, 0, MS_H), h4 = clamp(r - 3 * MS_D - MS_H, 0, MS_H);
  const Ys = sd1 * (R[0] + tq * h2 + R[4] - tq * h4 + R[8]), Xs = R[1] + sq * (h2 + h4) + R[5] + R[9];
  const ths = sd1 * (r < MS_D + MS_H ? R[2] : r < 3 * MS_D + 2 * MS_H ? R[6] : R[10]), bs = sd1 * (R[3] + R[7] + R[11]);
  const E = 4 * (MS_D / MS_TH * msFs(MS_TH) - MS_D) + 2 * MS_H * sq;
  const Pd = 9 + floor(Math.fround(seaH(s, 37.3) * 8)), kk = K + floor(Math.fround(seaH(s, 53.7) * Pd)), cnt = floor((kk + Pd - 0.5) / Pd), isd = kk - Pd * floor((kk + 0.5) / Pd) <= 0.5 ? 1 : 0;
  const hd = 0.02 + 0.025 * seaH(s, 47.9), t1 = Math.tan(MS_P1), t2 = Math.tan(MS_P2), q1 = 1 / cos(MS_P1) - 1, q2 = 1 / cos(MS_P2) - 1;
  const hr = (MS_D1 / MS_P1 * msFy(MS_P1) + t1 * hd + MS_D2 * (msFy(MS_P1) - msFy(MS_P2)) / (MS_P1 + MS_P2) - MS_D3 / MS_P2 * msFy(MS_P2)) / t2;
  const Ld = MS_D1 + hd + MS_D2 + hr + MS_D3, e1 = m1 + 4 * MS_D + 2 * MS_H + 0.04, r2 = mc - e1 - seaScat(K, s + 0.5) * (Mc - 0.03 - e1 - Ld);
  msRamp(12, 0, MS_P1, MS_D1, r2); msRamp(16, MS_P1, -MS_P2, MS_D2, r2 - MS_D1 - hd); msRamp(20, -MS_P2, 0, MS_D3, r2 - MS_D1 - hd - MS_D2 - hr);
  const g2 = clamp(r2 - MS_D1, 0, hd), g4 = clamp(r2 - MS_D1 - hd - MS_D2, 0, hr), sd2 = isd * (seaScat(K, s + 0.23) < 0.5 ? 1 : -1);
  const Yd = sd2 * (R[12] + t1 * g2 + R[16] - t2 * g4 + R[20]), Xd = isd * (R[13] + q1 * g2 + R[17] + q2 * g4 + R[21]);
  const thd = sd2 * (r2 < MS_D1 + hd ? R[14] : r2 < MS_D1 + hd + MS_D2 + hr ? R[18] : R[22]), bq = sd2 * (R[15] + R[19] + R[23]);
  const Ed = MS_D1 / MS_P1 * msFs(MS_P1) - MS_D1 + hd * q1 + MS_D2 * (msFs(MS_P1) + msFs(MS_P2)) / (MS_P1 + MS_P2) - MS_D2 + hr * q2 + MS_D3 / MS_P2 * msFs(MS_P2) - MS_D3;
  // its own place on the route
  const lf = l0 + wa * MS_LAG * kr, lwf = floor(lf);
  SK[12] = (lf - lwf) * n; seaAt(o, n | 0);
  const dl = sqrt(SK[4] * SK[4] + SK[5] * SK[5]), thx = SK[4] / dl, thz = SK[5] / dl, vf = dl * n * kr, Lf = SK[2] / Lt;
  const ao = TAU * seaH(s, 173.7), ro = 0.1 * sqrt(seaH(s, 311.9)), cb = t * 97 / 4096 + seaH(gs, 5.3), br = (1 + 0.12 * sin(TAU * cb + 3 * xi)) * (1.3 - 0.3 * vc / MS_V);
  const hw = TAU * (3 * Lf + seaH(gs, 2.9)), hv = TAU * (8 * Lf + seaH(gs, 9.7)), Y = Ys + Yd;
  SK[16] = SK[0] + ro * cos(ao) * br + thz * Y; SK[17] = 0.5 + 0.17 * sin(hw) + 0.03 * sin(hv) + 0.075 * (2 * seaH(s, 71.3) - 1) * br; SK[18] = SK[1] + ro * sin(ao) * br - thx * Y;
  const tl = (Math.tan(ths) + Math.tan(thd)) * vc / vf, sl = TAU * (0.51 * cos(hw) + 0.24 * cos(hv)) / Lt, tx = thx + thz * tl, tz = thz - thx * tl, tn = sqrt(tx * tx + sl * sl + tz * tz);
  SK[19] = tx / tn; SK[20] = sl / tn; SK[21] = tz / tn;
  SK[22] = clamp((SK[8] * SK[5] - SK[9] * SK[4]) / (dl * dl * dl) * sz, -0.5, 0.5) + 0.25 * bs + 0.7 * bq;
  SK[23] = vf * (1 / cos(ths) + 1 / cos(thd) - 1) / MS_V;
  const st = Lt / N, bc = N * (lwf + Lf) + (K * E + Xs + cnt * Ed + Xd) / st + s * 2.385;
  SK[24] = TAU * seaFr(bc); SK[25] = 0.6 + 0.25 * min(vf / MS_V, 1.5) + 0.3 * clamp(abs(thd) / MS_P1, 0, 1);
  SK[26] = 0; SK[27] = 0; SK[28] = 0; SK[29] = 0; SK[30] = Lt * lwf + SK[2] + K * E + Xs + cnt * Ed + Xd;
  SK[44] = ths === 0 && thd === 0 ? 1 : 0; SK[45] = r; SK[46] = (r >= 0) + (r >= MS_D) + (r >= MS_D + MS_H) + (r >= 3 * MS_D + MS_H) + (r >= 3 * MS_D + 2 * MS_H) + (r >= 4 * MS_D + 2 * MS_H);
  SK[32] = lf * n; SK[33] = lf; SK[34] = lc * n; SK[35] = lc; SK[36] = lwc * Nc + pcz / Mc; SK[37] = SK[46];
  SK[38] = isd * ((r2 >= 0) + (r2 >= MS_D1) + (r2 >= MS_D1 + hd) + (r2 >= MS_D1 + hd + MS_D2) + (r2 >= MS_D1 + hd + MS_D2 + hr) + (r2 >= Ld)); SK[39] = cw; SK[47] = cb; SK[48] = bc;
};
// For the checks. tools/motion.mjs (see there for what each part means): the fish it follows (all of them), the twin
// above with its clocks, what the route and the beat are, and what stage C asks its routes to keep. A round is that
// of the shoal on its route (the tail beats for a little more than its length: the swerves and darts)
const msQa = {
  fn: 'msMove', list: () => METASPRIGGINA.data,
  js: (a, i, t, o) => {
    SK[60] = t; msMove(a, i);
    for (let q = 0; q < 6; q++) o[q] = SK[16 + q];
    o[6] = SK[29]; o[7] = SK[24] / TAU; o[8] = SK[25]; o[9] = SK[26]; o[10] = SK[27]; o[11] = SK[28]; o[12] = SK[22]; o[13] = SK[30];
    for (let q = 0; q < 8; q++) o[14 + q] = SK[32 + q];
    o[22] = SK[47]; o[23] = SK[48];
  },
  clocks: ['the next point of its route', 'a round of its route ends', 'the next point of the route for the middle of its shoal', 'a round of the middle of its shoal ends', 'the stretch of a swerve ends', 'the swerve: it turns out, holds, swings over, holds, straightens and is straight',
    'the dart: it turns out, holds, swings back, holds, straightens and is straight', 'a turn of its change of rank ends', 'a breath of its shoal ends', 'a tail beat ends'],
  plain: () => SK[44] > 0.5,
  ground: (x, z) => { ZP[0] = x; ZP[1] = 0; ZP[2] = z; zooGround(); return ZP[1]; }, floorFn: 'ground',
  len: (a, i) => SEA_P[((a[i] | 0) + a[i + 1]) * 4 + 2] - SEA_P[(a[i] | 0) * 4 + 2], round: (a, i) => 1 / a[i + 2],
  cruise: () => MS_V, stride: (a, i) => (SEA_P[((a[i] | 0) + a[i + 1]) * 4 + 2] - SEA_P[(a[i] | 0) * 4 + 2]) / a[i + 5],
  // the tip of the tail swings 0.097 body lengths to either side at amp 1, about 30 degrees
  tail: 0.097, tailDeg: 30, jaw: 0, jawDeg: 0, fin: 0,
  // (no limit for how tight its way bends: in a dart a fish turns 65 degrees within a third of its length)
  keep: { length: [10, 40], depth: [42, 48.2], beat: 0.15, mud: 0.1 },
};
// tools/turntable.mjs --qa. msOne: one fish of the shoal at i of the zoo's list (its first), as a line of the zoo
// from its tail to its nose, at the scene time F[TIME]; gives its length. msNextCruise: the scene time, at or after
// t, from which that fish neither swerves nor darts for 2.5 s. msNextTurn: the scene time, at or after t, 0.8 s before
// the shoal swings over in its next swerve (the largest of its turns). msShoalAt: the middle of the shoal at the
// scene time T, the way its route goes there and how many metres it spans, into o
const msOne = (a, i) => {
  const d = METASPRIGGINA.data, j = MS_AT[i >> 3] * 8, z = d[j + 6]; SK[60] = F[TIME]; msMove(d, j);
  const tx = SK[19], ty = SK[20], tz = SK[21], px = SK[16], py = SK[17], pz = SK[18];
  ZP[0] = px; ZP[1] = py; ZP[2] = pz; zooGround();
  ZP[0] -= 0.5 * z * tx; ZP[1] -= 0.5 * z * ty; ZP[2] -= 0.5 * z * tz; ZP[3] = z * tx; ZP[4] = z * ty; ZP[5] = z * tz; ZP[7] = 0.5 * z;
  return z;
};
const msNextCruise = (a, i, t) => {
  const d = METASPRIGGINA.data, j = MS_AT[i >> 3] * 8;
  for (let tg = t; ; tg += 0.25) { let ok = true; for (let q = 0; q <= 10 && ok; q++) { SK[60] = tg + q * 0.25; msMove(d, j); ok = SK[44] > 0.5; } if (ok) return tg; }
};
const msNextTurn = (a, i, t) => {
  const d = METASPRIGGINA.data, j = MS_AT[i >> 3] * 8;
  for (let tg = t; ; tg += 0.05) { SK[60] = tg + 0.8; msMove(d, j); if (SK[46] === 3 && SK[45] < MS_D + MS_H + 0.02) return tg; }
};
const msShoalAt = (a, i, T, o) => {
  const lap = T * a[i + 2] + a[i + 3], n = a[i + 1], O = a[i] | 0; SK[12] = (lap - floor(lap)) * n; seaAt(O, n | 0);
  const k = 1 / hypot(SK[4], SK[5]), Lf = SK[2] / (SEA_P[(O + n) * 4 + 2] - SEA_P[O * 4 + 2]);
  ZP[0] = SK[0]; ZP[1] = 0.5 + 0.17 * sin(TAU * (3 * Lf + seaH(a[i + 7], 2.9))) + 0.03 * sin(TAU * (8 * Lf + seaH(a[i + 7], 9.7))); ZP[2] = SK[1]; zooGround();
  o[0] = ZP[0]; o[1] = ZP[1]; o[2] = ZP[2]; o[3] = SK[4] * k; o[4] = 0; o[5] = SK[5] * k; o[6] = 0.9;
};

// ---------------------------------------------------------------- zoo
// A shoal of Metaspriggina: its middle on its route (msMove without what the single fish does), at the height the
// route has there. Two lines from the middle, one to where the route is 1.5 s sooner and one to where it is 1.5 s
// later (the shoal is longer where it is fast). Runs every frame, allocates nothing
const zooMetaspriggina = (a, i, part) => {
  const n = a[i + 1], O = a[i] | 0, gs = a[i + 7], Lt = SEA_P[(O + n) * 4 + 2] - SEA_P[O * 4 + 2];
  let lap = F[TIME] * a[i + 2] + a[i + 3] + (part * 2 - 1) * 1.5 * a[i + 2]; lap -= floor(lap);
  SK[12] = lap * n; seaAt(O, n | 0);
  const x1 = SK[0], z1 = SK[1], f1 = SK[2] / Lt;
  ZP[0] = x1; ZP[1] = 0.5 + 0.17 * sin(TAU * (3 * f1 + seaH(gs, 2.9))) + 0.03 * sin(TAU * (8 * f1 + seaH(gs, 9.7))); ZP[2] = z1; zooGround(); const y1 = ZP[1];
  lap = F[TIME] * a[i + 2] + a[i + 3]; lap -= floor(lap);
  SK[12] = lap * n; seaAt(O, n | 0);
  const f0 = SK[2] / Lt;
  ZP[0] = SK[0]; ZP[1] = 0.5 + 0.17 * sin(TAU * (3 * f0 + seaH(gs, 2.9))) + 0.03 * sin(TAU * (8 * f0 + seaH(gs, 9.7))); ZP[2] = SK[1]; zooGround();
  ZP[3] = x1 - ZP[0]; ZP[4] = y1 - ZP[1]; ZP[5] = z1 - ZP[2]; ZP[7] = 2.4 * TS;
};
