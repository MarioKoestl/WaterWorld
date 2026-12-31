// ============================================================================
// carboniferous: the leaves: what lies on the mud, what sinks, and the pieces of fronds
// ============================================================================
// The litter of a swamp forest. Its notes with the sources are in docs/research/carboniferous/leaves.md. What is here
// and why:
//   - single leaflets of a seed fern (Macroneuropteris scheuchzeri): "one of the most commonly found plant fossils" of
//     Mazon Creek, up to 12 cm long, "often found fossilized by themselves": long, round at the foot, a blunt tip,
//     veins that fan out from the midrib
//   - pieces of fronds of tree ferns (the pecopterids, the most common plants there): leaflets on both sides of a
//     stalk "like the teeth on a comb", the stalks on both sides of a stem
//   - the leaves of the scale trees: narrow blades like grass, some tens of centimetres long
// No flower and no true grass: neither existed for more than another 150 million years. Colours, how thick the litter
// lies, how fast a leaf sinks and how it rocks are estimates.
//
// How it is drawn, from far to near: painted into the ground and into the rafts of the surface (cbPaint in water.js), and
// as leaves of triangles: on the mud (LITTER: patches of 14, FROND1 and 2), on the wood (CAUGHT), hanging from the
// rafts (FLOAT), and on their way down (SINK). None of them has a store: where a leaf is follows from its number
// and the time.

// a leaf of n pieces along (short ones at its ends, which are blunt) and two across. In the mesh x is across (-1 to 1), y
// the number of the leaf, z along (0 to 1)
function cbLeafMesh(m, k, n) {
  const R = []; for (let j = 0; j <= n; j++) { const v = 0.5 - 0.5 * cos(PI * j / n); R.push(j && j < n ? [m.v(-1, k, v), m.v(0, k, v), m.v(1, k, v)] : [m.v(0, k, v)]); }
  for (let j = 0; j < n; j++) {
    const A = R[j], B = R[j + 1];
    if (A.length < 2) { m.tri(A[0], B[1], B[0]); m.tri(A[0], B[2], B[1]); } else if (B.length < 2) { m.tri(A[0], A[1], B[0]); m.tri(A[1], A[2], B[0]); }
    else { m.quad(A[0], A[1], B[1], B[0]); m.quad(A[1], A[2], B[2], B[1]); }
  }
}
// (a patch: 14 leaves, and near the eye under each, as number + 64, the shade it throws on the mud)
const CB_LN = 14;
function meshLitter(far) { const m = new Mesh(); for (let k = 0; k < CB_LN; k++) { if (!far) cbLeafMesh(m, k + 64, 5); cbLeafMesh(m, k, far ? 3 : 7); } return m.build(() => [0, 1, 0]); }
// A piece of the frond of a tree fern, 1 long, its stem along z from 0 to 1, flat in x and z: pairs of side stalks, and
// on each the small leaflets, set on with their whole width, side by side like the teeth of a comb. v: the two forms
// (the tip of a frond; a torn piece from its middle, with gaps). aux: 0 to 1 how far out on its stalk a leaflet is,
// below 0 a stem
function meshFrond(v, far) {
  const m = new Mesh(), N = v ? 11 : 17, stem = [];
  const bend = (z) => 0.05 * sin(z * 2.2 + v * 2) + (v ? 0.10 * z * z : -0.06 * z * z);
  for (let j = 0; j <= 8; j++) stem.push([bend(j / 8), 0.004, j / 8]);
  m.tube(stem, (j) => (v ? 0.0075 : 0.0055) * (1 - 0.085 * j), far ? 3 : 5, true, () => -1);
  for (let i = 0; i < N; i++) for (const q of [-1, 1]) {
    const h = cbH(i * 2.7 + q * 1.3 + v * 17), h2 = cbH(i * 5.1 + q * 2.9 + v * 31), z0 = 0.05 + 0.93 * (i + (q > 0 ? 0.4 : 0)) / N;
    if (v && h > 0.80) continue;
    // (how long the side stalks are: longest in the lower third, towards the tip shorter and shorter)
    let L = (v ? 0.25 : 0.30 * pow(sin(PI * min(1, 0.22 + 0.78 * z0 * 1.0)), 0.8)) * (0.9 + 0.2 * h); if (v && h > 0.6) L *= 0.35 + 0.5 * h2;
    if (L < 0.012) continue;
    const an = (1.08 - 0.25 * z0) + 0.14 * (h2 - 0.5), P = (t) => { const a = an - 0.30 * t * (0.6 + 0.8 * h); return [bend(z0) + q * sin(a) * L * t, 0.004 + 0.05 * t * t * (h - 0.35), z0 + cos(a) * L * t]; };
    const W = (t) => (0.0185 + 0.007 * (1 - z0)) * pow(max(1 - pow(t, 2.6), 0), 0.6) * (0.75 + 0.25 * min(1, t * 6));
    const n = max(3, round(L / 0.0145));
    if (far) {
      const p0 = P(0.02), p1 = P(0.5), p2 = P(1), w = W(0.45) * 0.82, a = m.v(...p0, 0.05), b = m.v(...p2, 1), c = m.v(p1[0] - q * 0.3 * w, p1[1], p1[2] + w, 0.5), d = m.v(p1[0] + q * 0.3 * w, p1[1], p1[2] - w, 0.5);
      if (q > 0) { m.tri(a, c, b); m.tri(a, b, d); } else { m.tri(a, b, c); m.tri(a, d, b); } continue;
    }
    const st = []; for (let j = 0; j <= 4; j++) st.push(P(j / 4)); m.tube(st, (j) => 0.0019 * (1 - 0.18 * j), 3, false, () => -0.5);
    for (let j = 0; j < n; j++) for (const s of [-1, 1]) {
      const t = (j + 0.5) / n, a = P(t - 0.44 / n), b = P(t + 0.44 / n), w = W(t) * (0.92 + 0.16 * cbH(i * 7 + j * 1.9 + s)); if (w < 0.002 || (v && cbH(i * 11 + j * 3.1 + s) > 0.93)) continue;
      let ax = b[0] - a[0], az = b[2] - a[2]; const l = hypot(ax, az); ax /= l; az /= l;
      // out from the stalk, leaning a little towards its tip
      const ox = -az * s + ax * 0.22, oz = ax * s + az * 0.22, up = 0.55 * w * (cbH(i * 3.1 + j * 1.7 + s) - 0.45), mid = (k, f) => [a[0] + (b[0] - a[0]) * k + ox * w * f, a[1] + (b[1] - a[1]) * k + up * f, a[2] + (b[2] - a[2]) * k + oz * w * f];
      const A = m.v(...a, t), B = m.v(...b, t), C = m.v(...mid(0.96, 0.72), t), D = m.v(...mid(0.10, 0.72), t), T = m.v(...mid(0.56, 1), t);
      if (s < 0) { m.quad(A, D, C, B); m.tri(D, T, C); } else { m.quad(A, B, C, D); m.tri(D, C, T); }
    }
  }
  return m.build((x, y, z, a, b, c) => (b < 0 ? [-a, -b, -c] : [a, b, c]));
}

const S_LEAF = /*wgsl*/`
fn cbRnd(s: f32, k: f32) -> vec4f { let a = fract(sin(s * 127.1 + k * 311.7) * 43758.5453); return vec4f(a, fract(a * 57.31), fract(a * 191.7), fract(a * 811.3)); }
// how wide a leaf is at a place along it, as a share of its half width. bl: 1 a blade of a scale tree, 0 a leaflet
// (sd: many have been bitten or have rotted at a place of one edge, u says which)
fn cbWid(v: f32, bl: f32) -> f32 { return mix(cbLeafW(v), pow(sat(1. - v), .7) * (.35 + .65 * ss(0., .2, v)), bl); }
fn cbBit(u: f32, v: f32, sd: f32) -> f32 { let a = fract(sd * 91.7); let d = (v - .2 - .65 * fract(sd * 37.3)) / (.05 + .09 * a); return 1. - (.25 + .5 * a) * step(.45, a) * exp(0. - d * d) * step(0., u * (fract(sd * 13.1) - .5)); }
// The litter: an instance is a patch: x y z, 0, then how it is turned, how many of its leaves are there, its size, its
// seed. Every leaf lies on the ground of the formula, one end in the mud, some with an edge curled up. Where a horseshoe
// crab walks or a shed shield of one lies, the leaves are pressed flat into the mud, a millimetre high: cbPress in world.js
// writes such a place into the number of leaves and a second one into the size (whole numbers above the 4 lowest bits: x and z
// from the middle of the patch in 7 bits each, the radius in 4, of which 15 says: the whole patch)
fn cbFree(P: vec2f, c: vec2f, q: f32) -> f32 { let z = floor(q / 2048.); let x = floor((q - z * 2048.) / 16.); let r = q - z * 2048. - x * 16.; return select(ss(r * .0125 - .005, r * .0125 + .035, distance(P, c + (vec2f(x, z) - 64.) * .0145)) + step(r, .5), 0., r > 14.5); }
@vertex fn vsLitter(i: VI) -> VO {
  var o: VO; let sha = step(60., i.p.y); let k = i.p.y - 64. * sha; let u = i.p.x; let v = i.p.z;
  let h = cbRnd(i.b.w, k); let e = cbRnd(i.b.w + 3.7, k + .5); let q1 = floor(i.b.y / 16.); let q2 = floor(i.b.z / 16.); let size = .8 + .55 / 15. * (i.b.z - 16. * q2);
  let bl = step(.74, h.w); let an = i.b.x + h.z * TAU;
  let c = i.a.xz + (.46 * size * sqrt((k + h.x) / ${CB_LN}.)) * vec2f(cos(h.y * TAU), sin(h.y * TAU));
  let len = mix(.035 + .085 * e.x * (.5 + .5 * e.y), .10 + .24 * e.x, bl) * step(k + .5, i.b.y - 16. * q1); let wid = mix(len * (.105 + .035 * e.y), .0028 + .0015 * e.y, bl);
  let d = vec2f(cos(an), sin(an)); let s = vec2f(0. - d.y, d.x);
  let sd = fract(i.b.w * 7.13 + k * .377); let w = wid * cbWid(v, bl) * cbBit(u, v, sd) * (1. + .5 * sha); let q = v - .5;
  let bend = (e.z - .5) * mix(.5, .9, bl) * len; let ac = u * w + bend * (q * q * 4. - 1.) * .5;
  let P = c + d * (q * len) + s * ac;
  // how it lies: raised towards one end, bowed along and across
  // (some lean on others and stand up at one end)
  let ti = .38 * e.w * e.w * e.w; let ba = (e.y - .30) * 1.3; let bo = (h.x - .55) * .6;
  let fr = min(sat(cbFree(P, i.a.xz, q1)), sat(cbFree(P, i.a.xz, q2))); var y0 = .002 + k * .0004 + ti * (v - .15) * len + max(ba, 0.) * u * u * w * .5 + min(ba, 0.) * (u * u - 1.) * w * .5 + bo * len * q * q;
  y0 = mix(min(y0, .0003 + .0006 * e.z + .0008 * distance(g.cam.xz, i.a.xz)), y0, fr);
  let n = vec3f(0., 1., 0.) - (vec3f(d.x, 0., d.y) * (ti + bo * q * 2.) + vec3f(s.x, 0., s.y) * (ba * u)) * fr;
  // (its shade: on the mud, away from the sun, as far as the leaf stands over it there)
  let y = mix(y0, .0012, sha); let Q = P - g.sun.xz / g.sun.y * ((y0 + .002) * sha); let wp = vec3f(Q.x, cbFloor(Q) + y, Q.y);
  o.cp = g.vp * vec4f(wp, 1.); o.wp = wp; o.n = normalize(mix(n, vec3f(0., 1., 0.), sha)); o.op = mix(vec3f(u * w, v * len, bl), vec3f(u, v, 3.), sha); o.sd = sd; o.lt = y;
  return o;
}
// A leaf from close by: midrib and veins, bitten and rotted at the edge, mud on it, light through it where it stands up
fn cbLeafFs(i: VO, N1: vec3f, cov: f32) -> vec4f {
  let bl = min(i.op.z, 1.); let V = normalize(g.cam.xyz - i.wp); let ns = N1 * select(-1., 1., dot(N1, V) > 0.);
  let px = length(fwidth(i.wp)); let ax = abs(i.op.x); let h = hs(i.sd * 31.7);
  let rib = ss(.0009 + px * .5, .0002, ax) * (1. - bl); let vein = sin((i.op.y - .012 * sqrt(ax / .008)) * 3100.) * ss(.0008, .0003, px) * ss(.0004, .0016, ax) * (1. - bl);
  let strip = sin(i.op.x * 5200.) * ss(.0009, .0002, px) * bl;
  let blot = vn(vec3f(i.op.xy * 70., i.sd * 91.)); let blo2 = vn(vec3f(i.op.xy * 260., i.sd * 37.));
  var c = cbLeafC(h) * (.72 + .55 * blot) * (1. + .14 * vein + .16 * strip) * (1. - .45 * rib);
  c = mix(c, c * .5, ss(.60, .78, blot * .7 + blo2 * .3));
  let mk = sat(cov + .35 * ss(.5, .7, blo2 * .5 + vn(i.wp * 23.) * .5));
  let alb = mix(c, cbMud(i.wp.xz), mk);
  let z = zone(i.wp);
  // (thin: the light on its other side comes through, warmer, less at the midrib and where it is rotten. cv: how much
  // lies on its back)
  let bk = vec3f(0.) - ns; let thr = sunE(i.wp.y, z) * caus(i.wp, 5.) * sat(dot(bk, g.sun.xyz)) * 1.6 + (amb(i.wp, bk, .9, z) + side(i.wp, bk, .8, z)) * (1.5 * mix(1., sat(bk.y + .3), step(0., i.lt - .0001)));
  let col = cbLit(i.wp, normalize(ns + vec3f(blot - .5, 0., blo2 - .5) * .25), ns, alb, 1., .05 * (1. - mk)) + (c + .02) * vec3f(2.3, 1.55, .75) * thr * ((1. - mk) * (1. - .6 * rib) * (1. + .3 * vein));
  return fin(fog(col, i.wp, z));
}
@fragment fn fsLitter(i: VO) -> @location(0) vec4f {
  let lf = cbLeafFs(i, normalize(i.n), mix(.55 * fract(i.sd * 13.7), .9, ss(.0045, .0, i.lt)) * .75); let md = cbMud(i.wp.xz);
  if (i.op.z > 2.) { return fin(fog(cbLit(i.wp, vec3f(0., 1., 0.), vec3f(0., 1., 0.), md * (.84 - .50 * ss(0., .8, 1. - abs(i.op.x)) * ss(0., .2, i.op.y) * ss(1., .8, i.op.y)), 1., 0.), i.wp, zone(i.wp))); }
  return lf;
}
// A leaf that has caught on wood: x y z, 0, then how it is turned, which way the wood looks up there (x and z), its
// seed. It touches the wood in its middle, its ends and edges stand off
@vertex fn vsCaught(i: VI) -> VO {
  var o: VO; let u = i.p.x; let v = i.p.z; let h = cbRnd(i.b.w, 1.); let e = cbRnd(i.b.w + 3.7, 2.); let sd = fract(i.b.w * 7.13);
  let N = vec3f(i.b.y, sqrt(max(1. - i.b.y * i.b.y - i.b.z * i.b.z, .01)), i.b.z);
  let d = normalize(cross(N, vec3f(cos(i.b.x), 0., sin(i.b.x)))); let s = cross(d, N);
  let bl = step(.86, h.w); let len = mix(.05 + .075 * e.x, .12 + .18 * e.x, bl); let w = mix(len * (.105 + .035 * e.y), .0036, bl) * cbWid(v, bl) * cbBit(u, v, sd); let q = v - .5;
  let bo = .55 * h.x * h.x - .08; let ba = (e.z - .25) * 1.3; let ti = (h.y - .5) * .14;
  let y = .003 + .006 * h.z + bo * len * q * q + ba * u * u * w * .5 + ti * q * len;
  let wp = i.a.xyz + d * (q * len) + s * (u * w + (h.z - .5) * .5 * len * q * q) + N * y;
  o.cp = g.vp * vec4f(wp, 1.); o.wp = wp; o.n = normalize(N - d * (bo * 2. * q + ti) - s * (ba * u)); o.op = vec3f(u * w, v * len, bl); o.sd = sd; o.lt = 0.;
  return o;
}
@fragment fn fsCaught(i: VO) -> @location(0) vec4f { return cbLeafFs(i, normalize(i.n), .45 * fract(i.sd * 13.7)); }
// A leaf that hangs from a raft: x (in the skin of the water, cbFloat), how deep its middle is, z, 0, then how it is
// turned, how steep it hangs, a zero, its seed
@vertex fn vsFloat(i: VI) -> VO {
  var o: VO; let u = i.p.x; let v = i.p.z; let t = g.cam.w; let h = cbRnd(i.b.w, 1.); let e = cbRnd(i.b.w + 3.7, 2.); let sd = fract(i.b.w * 7.13);
  let c = i.a.xz + FLOW * (.06 * tideS(t)); let a = i.b.x; let li = i.b.y + .07 * sin(t * (.7 + .5 * h.x) + h.y * 40.);
  let d = vec3f(cos(a) * cos(li), 0. - sin(li), sin(a) * cos(li)); let s = vec3f(0. - sin(a), 0., cos(a)); let N = cross(s, d);
  let bl = step(.86, h.w); let len = mix(.05 + .075 * e.x, .12 + .18 * e.x, bl); let w = mix(len * (.105 + .035 * e.y), .0036, bl) * cbWid(v, bl) * cbBit(u, v, sd); let q = v - .5;
  let bo = (h.x - .5) * 1.1; let ba = (e.z - .4) * 1.4;
  var wp = vec3f(c.x, i.a.y, c.y) + d * (q * len) + s * (u * w + (h.z - .5) * .5 * len * q * q) + N * (bo * len * q * q + ba * u * u * w * .5); wp.y = min(wp.y, -.002);
  o.cp = g.vp * vec4f(wp, 1.); o.wp = wp; o.n = normalize(N - d * (bo * 2. * q) - s * (ba * u)); o.op = vec3f(u * w, v * len, bl); o.sd = sd; o.lt = 0.;
  return o;
}
@fragment fn fsFloat(i: VO) -> @location(0) vec4f { return cbLeafFs(i, normalize(i.n), 0.); }
// A piece of a frond on the mud: x y z, 0, then how it is turned, how much its tip is raised (-1: it is pressed flat into the
// mud, because a horseshoe crab walks there), how long it is, its seed
@vertex fn vsFrond(i: VI) -> VO {
  var o: VO; let cy = cos(i.b.x); let sy = sin(i.b.x);
  let sd = i.b.w; let bow = .22 * sin(sd * 47.); let m = vec3f(i.p.x + bow * i.p.z * i.p.z, i.p.y, i.p.z - .4) * i.b.z;
  let P = i.a.xz + vec2f(m.x * cy + m.z * sy, m.z * cy - m.x * sy);
  // (it lies as a limp thing does: here on the mud, there on a leaf below it, its side stalks hanging down)
  let wa = .5 + .5 * sin(P.x * 13. + sd * 30.) * sin(P.y * 11. + sd * 17.);
  var y = .005 + m.y + .022 * wa + i.b.y * max(i.p.z - .3, 0.) * i.b.z - .12 * abs(i.p.x) * i.b.z * wa;
  if (i.b.y < 0.) { y = .0004 + .0005 * wa + .12 * max(m.y, 0.) + .0008 * distance(g.cam.xz, i.a.xz); }
  let wp = vec3f(P.x, cbFloor(P) + y, P.y);
  let n = normalize(i.n.xyz + vec3f(sin(P.x * 13. + sd * 30.) * .12, 0., sin(P.y * 11. + sd * 17.) * .12));
  o.cp = g.vp * vec4f(wp, 1.); o.wp = wp; o.n = vec3f(n.x * cy + n.z * sy, n.y, n.z * cy - n.x * sy); o.op = i.p; o.sd = sd; o.lt = i.n.w;
  return o;
}
@fragment fn fsFrond(i: VO) -> @location(0) vec4f {
  let N1 = normalize(i.n); let V = normalize(g.cam.xyz - i.wp); let ns = N1 * select(-1., 1., dot(N1, V) > 0.); let stem = step(i.lt, -.2);
  let b = vn(vec3f(i.op.xz * 26., i.sd * 91.)); let b2 = vn(vec3f(i.op.xz * 130., i.sd * 37.));
  let base = mix(vec3f(.085, .052, .026), vec3f(.20, .135, .055), fract(i.sd * 17.3)); let gre = vec3f(.115, .105, .042);
  var c = mix(base, gre, step(.78, fract(i.sd * 5.7)) * .8) * (.6 + .5 * b + .3 * b2); c = mix(c, vec3f(.055, .036, .022) * (.8 + .5 * b2), stem * .7 + .3 * ss(.55, .75, b));
  let mk = sat(.05 + .62 * ss(.50, .72, vn(i.wp * 5.) * .6 + vn(i.wp * 17.) * .4)) * (1. - .4 * stem);
  let alb = mix(c, cbMud(i.wp.xz), mk);
  return fin(fog(cbLit(i.wp, ns, ns, alb, .85 + .15 * b, .04 * (1. - mk)), i.wp, zone(i.wp)));
}
// A leaf on its way down: x y z where it lets go of the surface, 0, then how many seconds its round takes, where in the
// round it is at the time 0, how fast it sinks (metres a second), its seed. It goes with the tide, rocks from side to
// side and turns slowly, comes to lie on the mud, is covered by it, and the next one lets go, a little further on
@vertex fn vsSink(i: VI) -> VO {
  var o: VO; let u = i.p.x; let v = i.p.z; let t = g.cam.w;
  let r = t / i.b.x + i.b.y; let cyc = floor(r); let t0 = t - (r - cyc) * i.b.x;
  let h = cbRnd(i.b.w, cyc); let e = cbRnd(i.b.w + 5.3, cyc + .5);
  let H = i.a.xz + (h.xy - .5) * 3.; let S0 = tideS(t0); let go = DRIFT.xz * .95;
  // when it comes to the ground
  var tl = t0 + 2. / i.b.z;
  for (var k = 0; k < 5; k++) { tl = t0 + (.05 - cbFloor(H + go * (tideS(tl) - S0))) / i.b.z; }
  let left = (tl - t) * i.b.z; let fall = ss(0., .45, left); let tt = min(t, tl);
  let C0 = H + go * (tideS(tt) - S0);
  // rocking: it slides to the side it leans to
  let w1 = 1.1 + .9 * h.z; let ph = w1 * tt + h.w * 40.; let lean = (.75 * sin(ph) + .2 * sin(ph * 2.3 + 1.)) * fall * (.6 + .6 * e.x);
  let ax = h.z * TAU + tt * (e.w - .5) * .5; let sl = vec2f(cos(ax), sin(ax)); let C = C0 - sl * (cos(ph) * .75 / w1 * .11 * fall);
  let yaw = e.z * TAU + tt * (e.y - .5) * .9; let d = vec2f(cos(yaw), sin(yaw)); let s = vec2f(0. - d.y, d.x);
  let bl = step(.86, h.w); let len = mix(.045 + .07 * e.x, .12 + .16 * e.x, bl); let wd = mix(len * (.105 + .035 * e.y), .004, bl) * cbWid(v, bl) * cbBit(u, v, fract(i.b.w * 7.13 + cyc * .377));
  let q = v - .5; let bo = (e.w - .5) * 1.7; let ba = (e.y - .3) * 1.3; let tw = (h.y - .5) * 1.6;
  let m = d * (q * len) + s * (u * wd + (e.z - .5) * .4 * len * q * q);
  let hu = 0. - bo * len * q * q + ba * u * u * wd * .5 + tw * q * 2. * u * wd; let dn = dot(m, sl);
  // turned about the level axis across sl by lean
  let cl = cos(lean); let sn = sin(lean); let P = C + m + sl * (dn * (cl - 1.) - hu * sn);
  let gone = ss(18., 2., t0 + i.b.x - t);
  let y = select(cbFloor(P) + .004 - .014 * gone, max(cbFloor(C0) + left, cbFloor(P) + .004), left > 0.) + dn * sn * select(0., 1., left > 0.) + hu * cl;
  let n0 = vec3f(0., 1., 0.) + vec3f(d.x, 0., d.y) * (bo * 2. * q) - vec3f(s.x, 0., s.y) * (ba * u + tw * q * 2.); let nd = dot(n0.xz, sl);
  let nh = n0.xz + sl * (nd * (cl - 1.) - n0.y * sn);
  let wp = vec3f(P.x, y, P.y);
  o.cp = g.vp * vec4f(wp, 1.); o.wp = wp; o.n = normalize(vec3f(nh.x, n0.y * cl + nd * sn, nh.y)); o.op = vec3f(u * wd, v * len, bl); o.sd = fract(i.b.w * 7.13 + cyc * .377); o.lt = max(gone, .3 * ss(.2, 0., left));
  return o;
}
@fragment fn fsSink(i: VO) -> @location(0) vec4f { return cbLeafFs(i, normalize(i.n), i.lt); }
`;
const LITTER = kind({ id: 'leaves', mesh: () => meshLitter(0), lod: () => meshLitter(1), lodFrom: 3.2, far: 11, wide: 0.75, wgsl: S_LEAF, vs: 'vsLitter', fs: 'fsLitter' });
const FROND1 = kind({ id: 'leaves', mesh: () => meshFrond(0), lod: () => meshFrond(0, 1), lodFrom: 4.5, far: 12, wide: 1, vs: 'vsFrond', fs: 'fsFrond' });
const FROND2 = kind({ id: 'leaves', mesh: () => meshFrond(1), lod: () => meshFrond(1, 1), lodFrom: 4.5, far: 12, wide: 1, vs: 'vsFrond', fs: 'fsFrond' });
const CAUGHT = kind({ id: 'leaves', mesh: () => { const m = new Mesh(); cbLeafMesh(m, 0, 7); return m.build(() => [0, 1, 0]); }, lod: () => { const m = new Mesh(); cbLeafMesh(m, 0, 3); return m.build(() => [0, 1, 0]); }, lodFrom: 3.2, far: 13, wide: 0.4, vs: 'vsCaught', fs: 'fsCaught' });
const FLOAT = kind({ id: 'leaves', mesh: CAUGHT.mesh, lod: CAUGHT.lod, lodFrom: 2.6, far: 13, wide: 4, vs: 'vsFloat', fs: 'fsFloat' });
const SINK = kind({ id: 'leaves', mesh: () => { const m = new Mesh(); cbLeafMesh(m, 0, 8); return m.build(() => [0, 1, 0]); }, vs: 'vsSink', fs: 'fsSink' });
