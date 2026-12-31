// ============================================================================
// carboniferous: the shed shields of Euproops
// ============================================================================
// A horseshoe crab that grows crawls out of its old shell through a slit along the front rim, and leaves it behind whole, thin and
// papery (living ones: docs/research/carboniferous/euproops.md, section 6; none is named as a shed shell from this place: an
// estimate). So they have a mesh and a shader of their own: one pale tone, empty, the seam of the brim gaping in front, the vault a
// little fallen in, nothing left below it, the tail askew. They lie still, most as they were left, some washed over on their
// back. An instance: its place, 0; its angle, how it is tilted (across; along), its length; and its seed, with 1 more for one on its back.
function meshEpShed(lo) {
  const m = new Mesh(), mm = 1 / EP_MM, wob = (x, s, k) => 0.35 * sin(x * 0.42 + k) * sin(s * 0.37 + 1.7 * k) + 0.16 * sin(x * 1.1 - s * 0.7 + 2 * k);
  // the shield: a thin vault open below; its lower side ends as a narrow band along the rim, which has come away in front
  const O = epOutS(lo), up = lo ? [0.05, 0.36, 0.7, 0.86, 1] : [0.05, 0.12, 0.19, 0.26, 0.32, 0.37, 0.41, 0.44, 0.472, 0.504, 0.54, 0.60, 0.67, 0.74, 0.79, 0.83, 0.86, 0.89, 0.94, 1], fall = (x, s, r) => epTop(x, s, r) + 2.3 * sstep(12, 0, s) - 1.2 * exp(-(pow((x - 7) / 6.5, 2) + pow((s - 11) / 5.5, 2))) + wob(x, s, 1) * sstep(1, 0.7, epQ(x, s));
  arLoft(m, up.map((r) => epRing(O, EP_C, r, 0.8, fall)).concat(up.slice().reverse().map((r) => epRing(O, EP_C, r, 0.8, (x, s, r) => fall(x, s, r) - 0.20))), (k) => (k < up.length ? 1 : 3) / 127, true, true);
  const gap = (x, s) => 2.3 * sstep(10, 0, s) * (0.8 + 0.2 * sin(x * 0.8)), F = O.filter(([b]) => b[1] < 14), rib = (r, h, sh) => F.map(([b]) => { const x = b[0] * r, s = EP_C[1] + (b[1] - EP_C[1]) * r + sh * sstep(9, 0, b[1]); return epP(x, h + 1.5 * sstep(12, 0, b[1]) * (r > 0.9 ? 0 : 0.6) - gap(b[0], b[1]) * (r > 0.9 ? 0.35 : 0.2), s); });
  { const A = [rib(1.0, 0.1, 0.5), rib(0.93, 0.12, 0.5), rib(0.85, 0.3, 0.4)], B = [rib(0.85, 0.14, 0.4), rib(0.93, -0.06, 0.5), rib(1.0, -0.06, 0.5)], n = F.length, R = A.concat(B), I = R.map((q) => q.map((p) => m.v(p[0], p[1], p[2], 3 / 127))); for (let k = 0; k < 6; k++) for (let s = 0; s < n - 1; s++) m.quad(I[k][s], I[k][s + 1], I[(k + 1) % 6][s + 1], I[(k + 1) % 6][s]); }
  // the back, folded a little down at the joint, and the tail bent to a side
  const O2 = epOutB(lo), ub = lo ? [0.05, 0.4, 0.86, 1] : [0.05, 0.14, 0.23, 0.33, 0.43, 0.53, 0.63, 0.73, 0.82, 0.88, 1], bk = (x, s, r) => epBack(x, s, r) - 0.8 * exp(-(pow((x + 4.5) / 4, 2) + pow((s - 26) / 4, 2))) + wob(x, s, 4) * sstep(1, 0.75, r), J = epP(0, 3.4, 18.4), turn = (p, a, b, P) => { const v = arSub(p, P), y = v[1] * cos(a) - v[2] * sin(a), z = v[1] * sin(a) + v[2] * cos(a), q = [v[0] * cos(b) - z * sin(b), y, v[0] * sin(b) + z * cos(b)]; return [P[0] + q[0], P[1] + q[1], P[2] + q[2]]; };
  const bent = (R) => R.map((p) => turn(p, -0.045, 0.06, J));
  arLoft(m, ub.map((r) => bent(epRing(O2, EP_C2, r, 0.86, bk))).concat(ub.slice().reverse().map((r) => bent(epRing(O2, EP_C2, r, 0.86, (x, s, q) => bk(x, s, q) - 0.18)))), (k) => (k < ub.length ? 9 : 12) / 127, true, true);
  const T = epP(0, 1.6, 35.4), n = lo ? 3 : 8;
  arLoft(m, (lo ? [0, 1] : [-0.03, 0.03, 0.15, 0.35, 0.6, 0.85, 1]).map((v) => { const w = mix(1.25, 0.05, sqrt(max(v, 0))); return Array.from({ length: n }, (_, q) => { const f = q / n * TAU + PI / 2; return turn(turn(epP(w * 1.1 * cos(f), 2.7 - 0.9 * v + w * 0.8 * sin(f), 35.0 + 26 * v), 0.06, 0.34, T), -0.045, 0.06, J); }); }), 20 / 127, true, true);
  for (const sx of [1, -1]) {
    const L = sx > 0 ? [[6.35, 6.2, 17.2], [6.8, 6.6, 20.5], [7.3, 6.1, 25], [7.8, 5.2, 30], [8.1, 4.4, 34]] : [[6.35, 6.2, 17.2], [6.8, 6.6, 20.5], [7.1, 6.4, 23.5], [7.5, 5.9, 26], [7.9, 5.4, 28]], W = sx > 0 ? [0.7, 0.62, 0.5, 0.32, 0.04] : [0.7, 0.60, 0.44, 0.24, 0.04];
    arLoft(m, L.map(([x, y, s], k) => arOval(epP(sx * x, y, s), [1, 0, 0], [0, 1, 0], W[k] * mm, W[k] * 0.7 * mm, lo ? 4 : 7)), 6 / 127, true, true);
  }
  return lo ? farMesh(m) : m.build();
}
const S_EPSHED = /*wgsl*/`
struct EpShedAt { wp: vec3f, n: vec3f };
fn epShedAt(a: vec4f, b: vec4f, p: vec3f, nr: vec3f) -> EpShedAt {
  let bk = step(.5, floor(b.w)); let sd = b.w - floor(b.w); let sg = 1. - 2. * bk; let L = b.z; let c = cos(b.x); let s = sin(b.x);
  // (on its back it lies on its vault, rocked to a side and with its rear end down)
  var q = vec3f(p.x * sg, p.y - .5 * bk * p.y * 0., p.z); if (bk > .5) { q.y = ${arF(9.6 / EP_MM)} - p.y; } var n = vec3f(nr.x * sg, nr.y * sg, nr.z);
  let ra = bk * (.22 * (seaH(sd, 91.3) - .3) * select(-1., 1., seaH(sd, 33.1) > .5)); let ph = 0. - .13 * bk; q = arRx(arRz(q, ra), ph); n = arRx(arRz(n, ra), ph); q.y += abs(ra) * .10 * bk + .02 * bk;
  let sq = 1. - .22 * seaH(sd, 17.9); q.y *= sq; q.x *= 1. + .05 * (1. - sq);
  let v = L * vec3f(q.x * s + q.z * c, q.y, q.z * s - q.x * c); let xz = a.xz + v.xz; let g0 = cbFloor(a.xz); let gr = vec2f(cbFloor(a.xz + vec2f(.05, 0.)) - g0, cbFloor(a.xz + vec2f(0., .05)) - g0) / .05;
  var o: EpShedAt; o.wp = vec3f(xz.x, g0 + dot(gr, v.xz) + v.y - L * mix(.006, .012, bk), xz.y); let m = vec3f(n.x * s + n.z * c, n.y, n.z * s - n.x * c); o.n = vec3f(m.x - gr.x * m.y, m.y, m.z - gr.y * m.y); return o;
}
@vertex fn vsEpShed(i: VI) -> VO {
  var o: VO; let far = i.p.y > 4.; let p = vec3f(i.p.x, i.p.y - select(0., 8., far), i.p.z); let k = epShedAt(i.a, i.b, p, i.n.xyz); let fs = 1. - ss(5.5, 7.8, distance(i.a.xyz, g.cam.xyz)); let c = vec3f(i.a.x, cbFloor(i.a.xz), i.a.z);
  o.wp = c + (k.wp - c) * fs; o.cp = g.vp * vec4f(o.wp, 1.); o.n = k.n; o.op = p; o.sd = fract(i.b.w); o.lt = i.n.w; return o;
}
// One pale tone, that of a thin empty skin of horn: the light comes through it, it is dull, a little stained by the mud it lies in,
// and its folds and its old ridges are only shade
@fragment fn fsEpShed(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let ns = normalize(i.n) * select(-1., 1., ff); let sd = i.sd; let lv = i.lt * 127.; let z = zone(i.wp); let p = i.op; let q = vec2f(abs(p.x), .5 - p.z) * ${arF(EP_MM)}; let y = p.y * ${arF(EP_MM)};
  let t1 = vn(p * 11. + sd * 40.); let t2 = vn(p * 38. + sd * 17.); let t4 = vn(p * 95. + sd * 5.); let in0 = step(1.5, lv) * step(lv, 4.5) + step(10.5, lv) * step(lv, 15.); let back = step(7.5, lv) * step(lv, 10.5); let top = step(lv, 1.5);
  var rd = 99.; for (var k = 0; k < ${EP_RD.length - 1}; k++) { rd = min(rd, epSeg(q, EP_RD[k], EP_RD[k + 1])); } var rb = 99.; for (var k = 0; k < 6; k++) { rb = min(rb, epSeg(q, EP_RIB[k].xy, EP_RIB[k].zw)); }
  let kd = exp(0. - rd * rd / .5) * top; let ri = exp(0. - rb * rb / .2) * back; let hgt = i.wp.y - cbFloor(i.wp.xz);
  var alb = mix(vec3f(.190, .122, .056), vec3f(.222, .156, .080), seaH(sd, 61.7)) * (1. + .50 * (t1 - .5) + .30 * (t2 - .5) + .12 * (t4 - .5)); alb *= 1. - .25 * kd - .20 * ri; alb = mix(alb, vec3f(.135, .105, .066), .62 * ss(.0040, .0004, hgt + .0035 * (t2 - .5)) + .30 * ss(.60, .80, t1) * ss(.2, .8, ns.y));
  // (it is thin: looked at straight on one sees through it to the mud below and to its own dark hollow, at its edges and folds it is
  // dense and amber. What comes through it blurs its light and shade)
  let vw = abs(dot(ns, normalize(g.cam.xyz - i.wp))); let film = clamp(1. - pow(.77, 1. / max(vw, .10)) + .30 * kd + .30 * ri, 0., 1.); let below = vec3f(.142, .102, .056) * (.55 + .8 * vn(vec3f(i.wp.x * 60., 0., i.wp.z * 60.))) * mix(.42, 1., ss(.0090, .0015, hgt)); alb = mix(below, alb, film);
  var occ = fiOcc(ns, i.wp, .42) * mix(1., .50 - .22 * ss(2., 7., y), in0) * (1. - .40 * step(15., lv) * ss(.030, .055, 0. - p.z - .035)) * mix(.62, 1., ss(0., .0045, hgt)); let h = .20 * kd + .20 * ri + (t1 - .5) * .50 + (t2 - .5) * .22 + (t4 - .5) * .10; var N = fiRelief(ns, i.wp, h * .00085); N = normalize(mix(vec3f(0., 1., 0.), N, .30 + .6 * film));
  let c = fiLit(i.wp, N, ns, alb, occ, .30, .18); return fin(fog(c, i.wp, z));
}
@vertex fn vsEpShedS(i: VI) -> VO {
  var o: VO; o.cp = vec4f(0., 0., -1., 1.); let c0 = vec3f(i.a.x, cbFloor(i.a.xz), i.a.z); let dist = distance(c0, g.cam.xyz); if (dist > 6.) { return o; }
  let k = step(.06, i.n.w); let ce = mix(.33, .16, k); let hw = mix(vec2f(.39, .21), vec2f(.26, .21), k); let c = cos(i.b.x); let s = sin(i.b.x); let l = vec2f(i.p.x * hw.x, ce + i.p.z * hw.y) * i.b.z; let P = i.a.xz + vec2f(l.x * s + l.y * c, l.y * s - l.x * c) - g.sun.xz / g.sun.y * .003;
  o.wp = vec3f(P.x, cbFloor(P) + .0016 + .0010 * dist, P.y); o.op = i.p; o.n = vec3f(0., 1., 0.); o.lt = mix(.56, .42, k) * ss(6., 4., dist); o.cp = g.vp * vec4f(o.wp, 1.); return o;
}
`;
const EPSHED = kind({ mesh: () => meshEpShed(), lod: () => meshEpShed(1), lodFrom: 0.9, far: 8, wgsl: S_EPSHED, vs: 'vsEpShed', fs: 'fsEpShed' });
const EPSHEDS = kind({ glass: 1, mesh: meshEpShade, vs: 'vsEpShedS', fs: 'fsEpShade' });
// Where they lie (load time only): 240, where the animals live and thicker where the water washes them together: in the channels and in
// the lee of the fallen tree. E: what makeEuproops gave back; W: as there
function makeEpShed(E, W) {
  const o = [];
  for (let i = 0; i < 60000 && o.length < 8 * 240; i++) {
    const x = rr(-27.4, -3), z = rr(-31, 31), u = rnd(), b = TAU * rnd(), L = mix(0.028, 0.062, sqrt(rnd())), bk = rnd() < 0.3 ? 1 : 0, sd = 0.02 + 0.96 * rnd();
    if (cbFloor(x, z) > -0.4 || u > 0.7 * E.lives(x, z) + 0.35 * cbChan(x, z) || esBedAt(x, z) > 0 || !W.ok(x, z) || W.near(x, z, 0.4)) continue;
    const c = cos(b), s = sin(b), H = roomOf([[0, 0.49, 0.03], [0.34, 0.27, 0.03], [-0.34, 0.27, 0.03], [0.33, 0.01, 0.02], [-0.33, 0.01, 0.02], [0.16, -0.47, 0.03], [-0.16, -0.47, 0.03]].map(([p, q, r]) => [x + L * (p * s + q * c), z + L * (q * s - p * c), L * r + 0.003]));
    if (!E.rooms.free(H) || W.wood(H.x, H.z) < H.r + 0.01) continue; E.rooms.put(H);
    o.push(x, cbFloor(x, z), z, 0, b, 0, L, bk + sd);
  }
  return new Float32Array(o);
}
