// ============================================================================
// permian: the empty shells of the ammonoids
// ============================================================================
// Step 5 of docs/briefs/permian-plan.md (rule L10: the dead belong here, with a mesh and a shader of their own). Sources: docs/research/permian/ammonoid.md. They lie flat on one side, a quarter to a half sunk,
// in the pockets of the reef, at the foot of the mounds, on the gravel and on the sand; most are Perrinites, as in these rocks ("pockets made up almost wholly of large shells"). Whole ones and broken ones: where the
// last part is gone, one looks at the last inner wall. Where the outer layer of the shell is worn off, the seams of these walls show as grooves: 23 to a turn, each a row of scalloped leaves whose round heads
// point to the opening and get smaller to the navel (9, 7, 5 mm and less on a shell of 57 mm), between them pointed lobes; along the middle of the outer side runs the dark furrow of the siphon.
// The last 0.6 to 0.75 of a turn was the room the animal lived in: it had no walls, so no seams there.
// Estimates: how many there are, how they lie, and how far each is worn
const EM_WALL = 5;
// [the form of AM_C, where the shell ends in front (radians back from its opening), 1: one looks at an inner wall there, where a piece of it ends at the back (0: it is whole), how ragged its edge is, from where on back it has walls]
const EM_V = [[0, 0.16, 0, 0, 0.10, 4.1], [0, 2.3, 1, 0, 0.17, 0], [0, 0.9, 1, 3.3, 0.20, 0], [1, 0.30, 0, 0, 0.13, 3.1], [0, 4.0, 1, 0, 0.20, 0]];
// A mesh on its side: what was the axis of the coil stands up (y). lv 2: from close by, 1: further off
function meshEmpty(v, lv) {
  const [f, p0, wall, p1, rag, room] = EM_V[v], C = AM_C[f], m = new Mesh(), fine = lv > 1, sec = fine ? curve(C.sec, 38) : C.sec.filter((_, i, l) => i === 0 || i === l.length - 1 || i % 2 === 1), S = shSecs({ sec }), n = S.length, hs = (x) => { const q = sin(x * 127.1 + v * 31.7) * 4373.1; return q - floor(q); };
  // (the broken edge: bitten out in large and small pieces, no two alike)
  const nz = (x) => { const i = floor(x), u = x - i, e = u * u * (3 - 2 * u); return mix(hs(i), hs(i + 1), e) - 0.5; }, chip = (i) => { const u = i / n, b = nz(u * 15 + 11); return rag * (1.3 * nz(u * 6 + 3) + 1.1 * (abs(b) < 0.16 ? 0 : b) + (fine ? 0.45 * nz(u * 38 + 5) : 0) + 0.3 * (i === 0 || i === n - 1)); }, pt = (ph, [x, h], id) => { const p = shAt(C, ph, x, h); return m.v(p[2], p[0], p[1], id / 127); };
  const up = (ph) => { const a = shAt(C, ph, 0, 1), b = shAt(C, ph, 0, 0); return shNrm([a[2] - b[2], a[0] - b[0], a[1] - b[1]]); }, L = p1 ? p1 - p0 : TAU * 1.06, N = max(4, round((fine ? 50 : 26) * L / TAU)), edge = (j, i) => (j === 0 ? chip(i) : -chip(i + 40)), rows = [], ks = fine ? [0, 0.15 / N, 0.45 / N, ...Array.from({ length: N }, (_, j) => (j + 1) / N)] : Array.from({ length: N + 1 }, (_, j) => j / N);
  for (const k of ks) rows.push(S.map((s, i) => { const a = edge(0, i) * pow(1 - k, 7), b = p1 ? edge(N, i) * pow(k, 7) : 0, ph = p0 + L * k + a + b; return pt(ph - (wall ? 0 : C.e(s[1]) * pow(1 - k, 3)), s, ph < (room || p0 + 0.6) ? SH_NEW : SH_OUT); })); shGrid(m, rows, up(p0 + L * ks[ks.length >> 1]), false, ks.length >> 1, n >> 1);
  // the underside of a turn: where it lay on the one before it, which shows at both ends of a piece
  const back = sec.filter(([, h]) => h > 0.34).map(([x, h]) => [x / C.G * 0.97, ((C.ru + (C.R - C.ru) * h) / C.G * 0.97 - C.ru) / (C.R - C.ru)]), B = fine ? [...back.slice().reverse().map(([x, h]) => [x, h]), ...back.slice(1).map(([x, h]) => [-x, h])].filter((_, i) => i % 2 === 0) : [[back[0][0], back[0][1]], [0, back[back.length - 1][1]], [-back[0][0], back[0][1]]], ring = [...S, ...B], M = ring.length, c0 = [0, 0.66];
  if (p1) shGrid(m, [0, 0.25, 0.5, 0.75, 1].map((k) => B.map((s) => pt(p0 + 0.1 + (L - 0.2) * k, s, SH_IN))), up(p0 + L * 0.5).map((q) => -q), false, 1, B.length >> 1);
  // an end: the thickness of the shell there, thicker and thinner, its inside, and, where the chambers begin, the wall between two of them. That wall is folded: deep at the shell, where the folds
  // are the leaves of the seam, running out to its middle, which stands forward a little
  const end = (ph, s1, q) => {
    const at = (k, d, id, fl) => ring.map(([x, h], i) => { const g = TAU * i / M, t = k < 1 ? k - (1 - k) * 0.9 * nz(i / M * 17 + 60) * (k > 0.9) : 1; return pt(ph + s1 * (d + (fl ? fl * (cos(g * 9 + 0.6 * sin(2 * g)) + 0.35 * cos(g * 23 + 1)) * pow(k, 3.5) : 0)) + (i < n ? q(i) * (d < 0.05 ? 1 : 0.3) : 0), [c0[0] + (x - c0[0]) * t, c0[1] + (h - c0[1]) * t], id); });
    const T = wall ? [at(1, 0, SH_IN), at(0.972, -0.010, SH_IN), at(0.945, 0.004, SH_IN), at(0.935, 0.05, SH_IN), at(0.93, 0.15, SH_IN)] : [at(1, 0, SH_IN), at(0.970, -0.010, SH_IN), at(0.945, 0.004, SH_IN), at(0.94, 0.06, SH_IN), at(0.94, 0.25, SH_IN), at(0.90, 0.6, SH_IN), at(0.82, 1.1, SH_IN), at(0.7, 1.7, SH_IN)];
    const a = shAt(C, ph, 0, 0.6), b = shAt(C, ph + 0.05, 0, 0.6), g = shNrm([a[2] - b[2], a[0] - b[0], a[1] - b[1]].map((x) => x * s1)); shGrid(m, T, up(ph).map((x) => -x), true, max(T.length - 2, 0), n >> 1);
    if (wall) { const d = 0.15, W = (fine ? [[0.96, 0.02, 0.085], [0.91, 0.01, 0.085], [0.84, 0.0, 0.08], [0.75, -0.012, 0.075], [0.64, -0.025, 0.07], [0.50, -0.036, 0.06], [0.35, -0.044, 0.05], [0.18, -0.048, 0]] : [[0.96, 0.02, 0.085], [0.84, 0, 0.08], [0.6, -0.03, 0.07], [0.25, -0.046, 0]]).map(([k, e, fl]) => at(k, d + e, EM_WALL, fl)), l = W[W.length - 1], mid = pt(ph + s1 * (d - 0.049), c0, EM_WALL); shGrid(m, W, g, true, 1, n >> 1); const P = (i) => [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]], t = shCrs(shSub(P(l[1]), P(l[0])), shSub(P(mid), P(l[0]))), fw = shDot(t, g) > 0; for (let i = 0; i < M; i++) if (fw) m.tri(l[i], l[(i + 1) % M], mid); else m.tri(l[i], mid, l[(i + 1) % M]); }
  };
  end(p0, 1, (i) => chip(i) - (wall ? 0 : C.e(S[i][1]))); if (p1) end(p1, -1, (i) => -chip(i + 40));
  // the older turns in the navel
  if (!p1) for (const sd of lv ? [-1, 1] : [1]) { const Q = [[0.97, 0.16], [0.93, 0.05], [0.80, 0], C.sec[0]], r2 = [], k = fine ? 34 : 16; for (let j = 0; j <= k; j++) r2.push(Q.map(([x, h]) => pt(max(p0 + 0.2, TAU * 0.97) + TAU * 1.5 * j / k, [sd * x, h], SH_NAVEL))); shGrid(m, r2, [0, sd, 0], false, 1, 0); const e = m.v(0, sd * C.W * 0.12, 0, SH_NAVEL / 127); for (let j = max(0, k - round(k / 1.5)); j < k; j++) if (sd > 0) m.tri(e, r2[j][3], r2[j + 1][3]); else m.tri(e, r2[j + 1][3], r2[j][3]); }
  return m.build();
}
const S_EMPTY = /*wgsl*/`
struct EmO { @builtin(position) cp: vec4f, @location(0) wp: vec3f, @location(1) n: vec3f, @location(2) op: vec3f, @location(3) on: vec3f, @location(4) id: f32, @location(5) @interpolate(flat) f: vec4f, @location(6) @interpolate(flat) ax: vec3f, @location(7) @interpolate(flat) c: vec3f, @location(8) @interpolate(flat) v: f32 }
// (of each of EM_V: its form, where it ends in front)
const EMF = array<vec2f, 5>(${EM_V.map((v) => 'vec2f(' + v[0] + '.,' + v[1].toFixed(2) + ')').join(',')});
// its instance: a.xyz its middle, a.w ten times which of EM_V it is and its width across (metres); b its turn, drawn out by how high its middle lies over the ground
@vertex fn vsEmpty(i: VI) -> EmO {
  var o: EmO; let sd = fract(dot(i.a.xyz, vec3f(13.71, 7.93, 17.17))); let ql = length(i.b); let q = i.b / ql; let v = floor(i.a.w * .1 + .001); let fm = EMF[i32(v)].x; let D = i.a.w - v * 10.; var p = i.p; var n = i.n.xyz; let wk = select(1., mix(1.13, .86, ss(.016, .126, D)), fm < .5); p.y *= wk; n.y /= wk; o.v = v;
  o.wp = i.a.xyz + qrot(q, p) * D; o.n = qrot(q, n); o.op = vec3f(i.p.y, i.p.z, i.p.x); o.on = vec3f(i.n.y, i.n.z, i.n.x); o.id = round(i.n.w * 127.); o.f = vec4f(sd, fm, D, (ql - 1.) * .25); o.ax = qrot(q, vec3f(0., 1., 0.)); o.c = i.a.xyz; o.cp = g.vp * vec4f(o.wp, 1.); return o;
}
// The seams. One is a row of leaves: their round heads look to the opening, each is scalloped along both sides and narrow at its foot, and between two of them a lobe runs back to a point. u: which leaf (a whole number: the middle of a lobe), y: which seam, and how far from
// it back. What comes back is a number that is whole along every seam
fn emSeam(u: f32, y: f32) -> f32 {
  let a = abs(fract(u) - .5) * (1. + .13 * cos(6.2832 * (y - .80))); let b = sat(1. - 2. * a); let s = .80 * pow(b, .62) + .15 * pow(sat(1. - a * 7.), .5); return y + .92 * (s - .10 * abs(sin(3.1416 * 5. * a + .4)) * (1. - b * .6) - .22 * ss(.10, .0, b));
}
@fragment fn fsEmpty(i: EmO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let ns = normalize(i.n) * select(-1., 1., ff); let dist = length(i.wp - g.cam.xyz); let D = i.f.z; let fm = i.f.y; let sd = i.f.x; let px = dist * .0009 / D; let id = round(i.id); let t1 = fract(sd * 29.3); let t2 = fract(sd * 53.1); let t3 = fract(sd * 71.7); let t4 = fract(sd * 97.3); let on = normalize(i.on);
  let A = shTri(i.op + t1 * 7., on, 1.9, px); let B = shTri(i.op + t2 * 5., on, 6.1, px); let E = shTri(i.op, on, 21., px); let K = AMC[i32(fm)]; let p0 = EMF[i32(i.v + .5)].y;
  // where on the coil: how far back (radians), and how high on its turn
  var q = amCoil(i.op, K, id); if (id < 1.5) { var f = K.w - atan2(i.op.y, i.op.z); f -= 6.2832 * floor((f - p0 - select(.3, -.9, id > .5)) / 6.2832); q = vec2f(f, (length(i.op.yz) * exp(f * K.x) - K.z) / (K.y - K.z)); } let h = sat(q.y); let sc = exp(-q.x * K.x);
  let whole = i.v < .5 || i.v == 3.; let hg = dot(i.wp - i.c, i.ax) + i.f.w; var bn = vec3f(0.); var ao = 1.; let er = normalize(i.wp - i.c - i.ax * dot(i.wp - i.c, i.ax)); let eg = cross(i.ax, er); let es = normalize(cross(eg, ns) + .0001);
  // The shell itself: chalk, bleached here and stained brown there, with its lines of growth. Under it the stone that fills it, greyer and darker, where the shell is gone: in patches with a ragged edge, a step deep
  let gw = q.x + .05 * sin(3.1416 * h) - .25 * ss(.62, 1., h); let L = shT(vec2f(gw * .33 + t2, h * .035 + t3), px * .7); let M = shT(vec2f(gw * 1.21 + t3 * 3., h * .07 + t1), px * 2.4);
  let shell = mix(mix(vec3f(.68, .62, .52), vec3f(.55, .43, .31), t1), vec3f(.42, .335, .255), ss(.45, .72, L.b * .6 + A.g * .4)) * (.78 + .30 * L.a + .18 * M.b); let fill = mix(mix(vec3f(.275, .225, .170), vec3f(.215, .195, .170), t2), vec3f(.38, .27, .18), ss(.45, .70, A.b * .6 + B.a * .4) * .7) * (.80 + .40 * B.g);
  let pw = max(px * 5., .011); let As = shTri(i.op + t1 * 7., on, 1.9, max(px, .035)); let Bs = shTri(i.op + t2 * 5., on, 6.1, max(px, .022)); let wf = shTri(i.op + t1 * 7., on, 1.9, pw).a * .50 + shTri(i.op + t2 * 5., on, 5.3, pw).b * .32 + shTri(i.op + t3, on, 11., pw).g * .18 + .30 * (t4 - .44) + .05 * ss(.5, 1., h) - select(-.045, .07, id == 1. && whole); let worn = ss(.505, .525 + px * .8, wf) * select(0., 1., id < 2.5); let brink = ss(.475, .505, wf) * (1. - worn);
  var alb = mix(shell * (1. + .16 * brink), fill, worn); bn += (vec3f(As.r, As.g, As.b) - .5) * .5 * brink; bn += eg * ((M.r - .5) * .55 * (1. - worn) * ss(.016, .004, px));
  if (id < 2.5) {
    alb *= 1. - .42 * ss(.550, .515, wf) * worn;
    if (id != 1. || !whole) {
      // the seams. v: how far from the middle of the outer side to the navel (0 to 1); the leaves get narrower on the way
      let H = K.y - K.z; let W = select(.27, .108, fm > .5); let x = abs(i.op.x) / sc; let an = atan2(x, max((h - .22) * H, -.2)); let v = select(an / 2.15, sat(1. - h) * .94 + .06 * x / W, fm > .5); let hl = select(.90, .55, fm > .5); let w0 = select(.190, .074, fm > .5); let k = select(.84, .74, fm > .5); let u = 0. - log(max(1. - k * v, .02)) / k * hl / w0; let wd = w0 * (1. - k * v);
      let de = 6.2832 / select(mix(20., 32., ss(.05, .13, D)), 28., fm > .5); let y = q.x / de + .9 * (As.g - .5) - .55 * v; let c0 = emSeam(u, y); let gu = (emSeam(u + .012, y) - c0) / (.012 * wd * sc); let gy = (emSeam(u, y + .012) - c0) / (.012 * de * max(length(i.op.yz), .05)); let gl = max(sqrt(gu * gu + gy * gy), .001); let d = abs(fract(c0 + .5) - .5) / gl;
      let lw = (.0045 + .0065 * ss(.42, .58, Bs.r)) * (.45 + .55 * sc); let vis = worn * ss(.011, .0025, px) * ss(.99, .90, v) * ss(.30, .42, As.r * .5 + Bs.a * .5); let ln = exp(-d * d / (lw * lw)); bn += (es * (gu * select(-1., 1., i.op.x > 0.)) + eg * gy) * (sign(fract(c0 + .5) - .5) * d / lw * ln * 1.5 * vis / gl); alb = mix(alb, vec3f(.085, .062, .046), ln * vis * (.62 + .38 * E.a)); let cell = fract(c0); alb *= 1. + (.22 * (cell - .5) + .16 * (fract(floor(c0) * .618) - .5)) * vis; alb *= 1. - .14 * worn * (1. - ss(.011, .0025, px));
      // the furrow of the siphon
      let si = exp(-pow(i.op.x / sc / .013, 2.)) * worn * ss(.02, .006, px) * ss(.35, .55, Bs.a + .2); alb *= 1. - .6 * si;
    }
    if (id == 2.) { ao = mix(.10, .66, ss(-.02, .2, q.y)); alb *= .75; } else { ao = mix(.48, 1., ss(-.01, .14, h)); }
  } else if (id == 3.) {
    // the broken edge is fresh and pale, then the inside: smooth, warm, dark where it goes in
    let dq = abs(q.x - 3.3 - 6.2832 * round((q.x - 3.3) / 6.2832)); let dp = min(abs(q.x - p0 - 6.2832 * round((q.x - p0) / 6.2832)), select(9., dq, i.v == 2.)); let qd = q.x - 6.2832 * floor((q.x - p0 + .4) / 6.2832) - p0; alb = mix(vec3f(.60, .55, .465), vec3f(.43, .345, .25), ss(.02, .22, dp)) * (.78 + .44 * B.g); alb *= mix(1., .80 + .4 * M.a, ss(.05, .2, dp)); ao = mix(.95, .08, ss(.03, select(1.15, .45, i.v > .5 && i.v != 3.), qd));
  } else {
    // the wall between two chambers: smooth, rust in its folds, with the small hole of the siphon near the outer side
    alb = mix(vec3f(.52, .445, .335), vec3f(.36, .235, .145), ss(.35, .65, A.a * .5 + B.a * .5)) * (.82 + .36 * E.g); let f = K.w - atan2(i.op.y, i.op.z); let p = p0 + .15; let fq = f - 6.2832 * round((f - p) / 6.2832); let hw = (length(i.op.yz) * exp(fq * K.x) - K.z) / (K.y - K.z); let r = length(vec2f(i.op.x, (hw - .90) * .5)) / .020; alb = mix(alb, vec3f(.03, .024, .02), ss(1.1, .8, r)); alb *= 1. + .25 * ss(1.9, 1.2, r) * ss(.9, 1.2, r);
    let rim = length(vec2f(i.op.x / .27, (hw - .60) / .42)); ao = mix(.80, .34, ss(.55, 1.02, rim));
  }
  // stains, a crust of moss animals and algae in spots, and the dust that lies on what faces up and deepest in what is hollow
  let st = A.g * .5 + B.r * .35 + E.b * .15; alb *= mix(vec3f(1.10), vec3f(.56, .49, .40), ss(.44, .66, st) * .75); let cr = ss(.585, .635, B.a * .5 + A.r * .35 + E.r * .15 + .08 * (t3 - .5)); alb = mix(alb, mix(vec3f(.50, .475, .42), vec3f(.40, .27, .25), ss(.45, .6, A.b)) * (.66 + .68 * E.g), cr * .85); bn += (vec3f(E.r, E.g, E.b) - .5) * (.40 + .6 * cr) * ss(.012, .002, px);
  let du = ss(.50, .95, ns.y) * ss(.43, .58, B.b * .5 + A.a * .3 + E.a * .2 + .26 * (1. - ao) - .04 * select(0., 1., id == 5.)); alb = mix(alb, mix(SAND0, SAND1, E.a) * .85, du * .6); bn *= 1. - .5 * du;
  // where it sinks into the floor: shade, and a little of the floor up its side
  let lo = ss(.008, .0, hg + .010 * (B.a - .5)); ao *= mix(.30, 1., ss(-.003, .020, hg)); alb = mix(alb, mix(SAND0, SAND1, B.b) * .6, lo * .35); alb *= mix(.62, 1., ss(.0, .012, hg));
  let N = normalize(ns + bn - ns * dot(bn, ns) * .6); let z = zone(i.wp); let c = shLit(i.wp, N, ns, alb * (.74 + .30 * t2), ao, 0., .12); return fin(fog(c, i.wp, z));
}
`;
const EMPTY = EM_V.map((_, v) => kind({ shadow: 1, cells: 16, far: 16, lodFrom: 0.9, mesh: () => meshEmpty(v, 2), lod: () => meshEmpty(v, 1), wgsl: v ? '' : S_EMPTY, vs: 'vsEmpty', fs: 'fsEmpty' }));
// Puts one at the place x, y, z of the ground, which faces n: v which of EM_V, D across, sink how much of its thickness is under the ground, tl how far it leans (radians)
const emPut = (v, x, y, z, n, D, sink, tl, rnd) => {
  const f = EM_V[v][0], W = AM_C[f].W * (f ? 1 : mix(1.13, 0.86, amEase(0.016, 0.126, D))), e = (1 - 2 * sink) * W * D + 0.0035, a = rnd() * TAU, q = qMul(qFromY(...shNrm([n[0] + tl * cos(a), n[1], n[2] + tl * sin(a)])), qMul(qAxis(0, 1, 0, rnd() * TAU), rnd() < 0.5 ? qAxis(1, 0, 0, PI) : [0, 0, 0, 1])), l = hypot(...q) / (1 + 4 * e);
  EMPTY[v].at.push(x + n[0] * e, y + n[1] * e, z + n[2] * e, v * 10 + D, q[0] / l, q[1] / l, q[2] / l, q[3] / l);
};
