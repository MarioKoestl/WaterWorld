// ============================================================================
// devonian: what the animals of this era share
// ============================================================================
// The pieces their meshes are made of, the shader code they share (S_SEA: giving way to the viewer, the light on a
// skin) and what their zoo places share. Each animal has a file of its own: swimmers_<name>.js. All life is in open
// water: there is no ground formula and no wall.
// Each mesh is modelled around the origin, nose at +z, y up, and is one unit long: the instance says how large the
// animal is in the world. aux, the fourth number of a vertex, tells the shaders which part of the animal a vertex
// belongs to.

// ---------------------------------------------------------------- pieces the meshes are made of
// A body from sections [z, half width, half height, height of its middle], rounded off between them and closed with
// a point at both ends. NS rings per section, M points around each, shape(a) the outline of a ring
function loft(m, K, NS, M, aux = 0, shape = (a) => [cos(a), sin(a)]) {
  const cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u), rings = [];
  for (let j = 0; j <= (K.length - 1) * NS; j++) {
    const i = min(floor(j / NS), K.length - 2), u = j / NS - i, k = (o) => K[clamp(i + o, 0, K.length - 1)];
    const [z, w, h, yc] = [0, 1, 2, 3].map((q) => cr(k(-1)[q], k(0)[q], k(1)[q], k(2)[q], u)), ring = [];
    for (let s = 0; s < M; s++) { const [x, y] = shape(s / M * TAU); ring.push(m.v(max(w, 0.002) * x, yc + max(h, 0.002) * y, z, aux)); }
    rings.push(ring);
  }
  for (let j = 0; j < rings.length - 1; j++) for (let s = 0; s < M; s++) { const s2 = (s + 1) % M; m.quad(rings[j][s], rings[j][s2], rings[j + 1][s2], rings[j + 1][s]); }
  const A = K[0], B = K[K.length - 1], e0 = m.v(0, A[3], A[0] - 0.003, aux), e1 = m.v(0, B[3], B[0] + 0.003, aux), last = rings[rings.length - 1];
  for (let s = 0; s < M; s++) { const s2 = (s + 1) % M; m.tri(rings[0][s2], rings[0][s], e0); m.tri(last[s], last[s2], e1); }
}
// how wide such a body is at z (its half width)
const wideAt = (K, z) => { let i = 0; while (i < K.length - 2 && K[i + 1][0] < z) i++; return mix(K[i][1], K[i + 1][1], clamp((z - K[i][0]) / (K[i + 1][0] - K[i][0]), 0, 1)); };
// a ball at c: r is its radius, or its three half axes
function ball(m, c, r, aux, N = 8, R = 5) {
  const [rx, ry, rz] = r.length ? r : [r, r, r], rings = [];
  for (let k = 1; k < R; k++) { const a = k / R * PI, ring = []; for (let s = 0; s < N; s++) { const b = s / N * TAU; ring.push(m.v(c[0] + rx * sin(a) * cos(b), c[1] + ry * cos(a), c[2] + rz * sin(a) * sin(b), aux)); } rings.push(ring); }
  for (let k = 0; k < rings.length - 1; k++) for (let s = 0; s < N; s++) { const s2 = (s + 1) % N; m.quad(rings[k][s], rings[k][s2], rings[k + 1][s2], rings[k + 1][s]); }
  const top = m.v(c[0], c[1] + ry, c[2], aux), bot = m.v(c[0], c[1] - ry, c[2], aux), last = rings[rings.length - 1];
  for (let s = 0; s < N; s++) { const s2 = (s + 1) % N; m.tri(rings[0][s2], rings[0][s], top); m.tri(last[s], last[s2], bot); }
}
// a flat blade from root out along d, len long. wide(s) is how far it reaches to either side along c at s (0 at
// the root, 1 at the tip), aux(s) what its vertices carry there
function blade(m, root, d, c, len, wide, aux, NS = 4) {
  const rows = [];
  for (let k = 0; k <= NS; k++) {
    const s = k / NS, w = wide(s), row = [];
    for (const e of [-1, 0, 1]) row.push(m.v(root[0] + d[0] * s * len + c[0] * e * w, root[1] + d[1] * s * len + c[1] * e * w, root[2] + d[2] * s * len + c[2] * e * w, aux(s)));
    rows.push(row);
  }
  for (let k = 0; k < NS; k++) for (let e = 0; e < 2; e++) m.quad(rows[k][e], rows[k][e + 1], rows[k + 1][e + 1], rows[k + 1][e]);
}
// a smooth line through the points P (Catmull-Rom), as n + 1 points
const curve = (P, n) => Array.from({ length: n + 1 }, (_, j) => {
  const s = j / n * (P.length - 1), i = min(floor(s), P.length - 2), u = s - i, k = (o) => P[clamp(i + o, 0, P.length - 1)];
  return [0, 1, 2].map((q) => 0.5 * (2 * k(0)[q] + (k(1)[q] - k(-1)[q]) * u + (2 * k(-1)[q] - 5 * k(0)[q] + 4 * k(1)[q] - k(2)[q]) * u * u + (3 * k(0)[q] - k(-1)[q] - 3 * k(1)[q] + k(2)[q]) * u * u * u));
});
// the outline of a lobe: widest near its root, and either round at its tip or blunt
const lobe = (w) => (s) => w * pow(max(1 - pow(s, 2.2), 0), 0.6), paddle = (w) => (s) => w * (1 - 0.6 * s * s * s);
// A surface from rows of points: a shield, a shell, anything that is not a tube
function sheet(m, rows, flip) {
  for (let j = 0; j < rows.length - 1; j++) for (let c = 0; c < rows[j].length - 1; c++) { const a = rows[flip ? j + 1 : j], b = rows[flip ? j : j + 1]; m.quad(a[c], b[c], b[c + 1], a[c + 1]); }
}
// A flap, fin or plate with a thickness: like blade(), but with an upper side, an under side and round edges
function slab(m, root, d, c, u, len, wide, thick, aux, NS = 5) {
  const rings = [], O = [[1, 0], [0.55, 1], [-0.55, 1], [-1, 0], [-0.55, -1], [0.55, -1]];
  for (let k = 0; k <= NS; k++) {
    const s = k / NS, w = max(wide(s), 1e-4), t = thick(s), ring = [];
    for (const [e, f] of O) ring.push(m.v(root[0] + d[0] * s * len + c[0] * e * w + u[0] * f * t, root[1] + d[1] * s * len + c[1] * e * w + u[1] * f * t, root[2] + d[2] * s * len + c[2] * e * w + u[2] * f * t, aux(s)));
    rings.push(ring);
  }
  for (let k = 0; k < NS; k++) for (let e = 0; e < 6; e++) m.quad(rings[k][e], rings[k][(e + 1) % 6], rings[k + 1][(e + 1) % 6], rings[k + 1][e]);
  for (const r of [rings[0], rings[NS]]) { m.quad(r[0], r[1], r[2], r[3]); m.quad(r[0], r[3], r[4], r[5]); }
}

// ---------------------------------------------------------------- shaders
// What all of them share comes first, with the first kind in world.js. No ground formula: everything swims in open
// water. dodge, skin, skinRelief and skinWet work as in the Cambrian (see swimmers.js there), without the height of
// the mud and the wall. skinTone, skinLive and eyeIris are those of the Ordovician (qa/devonian.md, D8): change them
// there too
const S_SEA = /*wgsl*/`
fn dodge(c: vec3f, r: f32, lv: f32, h: f32) -> vec3f {
  let v = c - g.cam.xyz; let d = length(vec3f(v.x, max(abs(v.y) - h, 0.), v.z));
  return c + normalize(vec3f(v.x + 1e-4, v.y * (1. - lv), v.z)) * (.6 * r * (1. - ss(0., r, d)));
}
fn skin(alb: vec3f, n: vec3f, wp: vec3f, gl: f32) -> vec3f {
  let L = g.sun.xyz; let V = normalize(g.cam.xyz - wp); let z = zone(wp); let vv = vol(wp);
  let E = sunE(wp.y, z) * shadow4(wp + n * .3);
  let fillN = vec3f(n.x, abs(n.y) * .55 + .25, n.z);
  var c = alb * (E * sat(dot(n, L)) * .65 + amb(wp, fillN, vv.g, z) * 1.1 + side(wp, n, 1., z) * .8);
  c += E * pow(sat(dot(n, normalize(V + L))), 40.) * gl;
  c += amb(wp, vec3f(0., 1., 0.), vv.g, z) * pow(1. - sat(dot(n, V)), 3.) * .25;
  return c;
}
fn skinRelief(n: vec3f, wp: vec3f, h: f32) -> vec3f {
  let px = dpdx(wp); let py = dpdy(wp); let r1 = cross(py, n); let r2 = cross(n, px); let det = dot(px, r1);
  return normalize(abs(det) * n - sign(det) * (dpdx(h) * r1 + dpdy(h) * r2));
}
fn skinWet(alb: vec3f, n: vec3f, ns: vec3f, wp: vec3f, gl: f32, wet: f32) -> vec3f {
  let V = normalize(g.cam.xyz - wp); let z = zone(wp); let H = normalize(V + g.sun.xyz);
  let E = sunE(wp.y, z) * shadow4(wp + n * .3);
  return alb * (E * sat(dot(n, g.sun.xyz)) * .65 + amb(wp, vec3f(n.x, abs(n.y) * .55 + .25, n.z), vol(wp).g, z) * 1.1 + side(wp, n, 1., z) * .8)
    + E * (pow(sat(dot(n, H)), 40.) * gl + pow(sat(dot(ns, H)), 70.) * wet);
}
// The tone of a living skin at three sizes (ordovician-life.md F1), for every soft animal: large (darker above,
// paler below, a soft change), middle (uneven blotches, lighter and darker, a little warmer and cooler) and fine
// (a dust of small dark dots, denser in the dark blotches). Plain browns and greys only: this is the unevenness
// every skin has, not a pattern (L5). q: the point in the animal's own space, in D or body lengths, so nothing
// repeats and nothing lines up. dv: 1 on the upper side, -1 below. tip: 1 where the dust thins out (arm tips).
// sd: the animal's seed, so no two are the same
fn skinTone(alb: vec3f, q: vec3f, dv: f32, tip: f32, sd: f32) -> vec3f {
  var c = alb * (1. - .20 * sat(dv) + .14 * sat(0. - dv));
  let b = fbm(q * 1.9 + vec3f(sd * 23.1), 3) - .5;
  c *= (1. + .45 * b) * vec3f(1. + .12 * b, 1., 1. - .14 * b);
  let dt = ss(.26, .10, wor(q * 14. + vec3f(sd * 31.))) * sat(.55 - 1.4 * b) * (1. - tip);
  c *= 1. - .35 * dt;
  return c;
}
// The light of a living skin (F1): diffuse that wraps round the form a little, the moving light patches of the
// floor on what faces up, light through the thin parts (thin: arms' outer half, the funnel) when they stand
// against the sun, a faint rim in the water's colour, and a broad weak highlight broken by the fine noise fnz.
// gls: a small sharp gloss on the smooth normal, for the eye's ball alone
fn skinLive(alb: vec3f, n: vec3f, ns: vec3f, wp: vec3f, thin: f32, fnz: f32, gls: f32) -> vec3f {
  let L = g.sun.xyz; let V = normalize(g.cam.xyz - wp); let z = zone(wp); let vv = vol(wp);
  let E = sunE(wp.y, z) * shadow4(wp + n * .3);
  let Ec = E * (.55 + .45 * caus(wp, length(g.cam.xyz - wp)).x * sat(n.y * .7 + .3));
  let wr = sat((dot(n, L) + .4) / 1.4);
  let fillN = vec3f(n.x, abs(n.y) * .55 + .25, n.z);
  var c = alb * (Ec * wr * wr * .62 + amb(wp, fillN, vv.g, z) * 1.05 + side(wp, n, 1., z) * .75);
  c += Ec * vec3f(.9, .62, .38) * thin * sat(0. - dot(n, L)) * (.35 + .65 * sat(0. - dot(V, L))) * .8;
  c += amb(wp, vec3f(0., 1., 0.), vv.g, z) * pow(1. - sat(dot(ns, V)), 3.5) * .3;
  let H = normalize(V + L);
  c += Ec * (pow(sat(dot(n, H)), 12.) * (.05 + .10 * fnz) + pow(sat(dot(ns, H)), 160.) * gls);
  return c;
}
// The iris and pupil of a soft cephalopod's eye (F2), painted on the smooth ball from its own normal ns (in the
// animal's space: normalize(op - centre)). ax: the ball's outward axis. pr: the pupil's angular radius in radians.
// A round black pupil, an iris in uneven brown and dull gold with fine lines running outward, darker at its rim
fn eyeIris(ns: vec3f, ax: vec3f, sd: f32, pr: f32) -> vec3f {
  let ca = sat(dot(ns, ax));
  let rr = acos(ca);
  let e1 = normalize(cross(ax, vec3f(0., 0., 1.)));
  let e2 = cross(ax, e1);
  let az = atan2(dot(ns, e2), dot(ns, e1));
  let wob = fbm(vec3f(cos(az) * 2.1, sin(az) * 2.1, sd * 7.), 2);
  let ln = .5 + .5 * sin(az * 44. + wob * 9.);
  var c = mix(vec3f(.21, .13, .07), vec3f(.46, .35, .15), fbm(vec3f(cos(az) * 3.1 + sd * 11., sin(az) * 3.1, rr * 9.), 3));
  c *= .70 + .45 * ln * ss(pr * .8, pr * 1.5, rr);
  c *= 1. - .55 * ss(pr * 2.0, pr * 3.0, rr);
  c = mix(c, vec3f(.012, .010, .008), ss(pr * 1.12, pr * .88, rr));
  return c;
}
// The surface of a fin (qa/devonian.md, T1b), for every large fish of this era: living tissue, as on a shark, not a
// moulded part. The skin of the body runs on over the root and fades outward into the fin's own tone, without a
// border. The fin gets darker toward its tip and its rear edge, unevenly. Its rays show in the outer half as low
// ridges (form, not painted lines), and not at all where they are finer than a pixel. Its outer third and its rear
// edge are thin: light comes through them against the sun, none at the root. Its rear edge is a little uneven, with
// a nick or two, different on every fin of every animal: that edge is cut out of the mesh here (cov).
// body: the skin of the body at this place. tone: the fin's own colour. tc: where on the fin, x from its root (0) to
// its tip (1), y from its front edge (0) to its rear edge (1). ray: x a number that stays the same along a ray and
// grows by one from ray to ray, y how much it changes from pixel to pixel. cw: how much tc.y changes from pixel to
// pixel. q: the point in the animal's own space. sd: the animal's seed. fid: which of its fins.
// Gives: alb the colour, hgt the relief (in the measure of q), thin (0 to 1) for skinLive, cov how much of the pixel
// is fin (for finPx), own how far the fin's own surface has taken over from the body's (0 at the root)
struct FinSkin { alb: vec3f, hgt: f32, thin: f32, cov: f32, own: f32 }
fn finSkin(body: vec3f, tone: vec3f, tc: vec2f, ray: vec2f, cw: f32, q: vec3f, sd: f32, fid: f32) -> FinSkin {
  var f: FinSkin;
  let t = tc.x; let c = tc.y; let k = sd * 17. + fid * 3.7;
  let un = fbm(q * 14. + vec3f(k), 3);
  f.own = ss(.04, .50, t + .16 * (un - .5));
  var a = tone * (1. - .32 * ss(.25, 1., t) - .16 * ss(.45, 1., c)) * (.76 + .48 * un);
  // (the rays: not a comb. Each a little off its place and each its own strength)
  let rp = ray.x + .45 * vn(vec3f(ray.x * 1.7, t * 5., k)) + .6 * vn(vec3f(ray.x * .31, k, 7.));
  let rk = ss(.10, .45, t) * (1. - ss(.22, .55, ray.y)) * (.30 + .70 * hs(floor(rp + .5) * .37 + k)) * (.40 + .60 * vn(vec3f(ray.x * .23, k, 3.)));
  let rv = .5 + .5 * cos(6.2831853 * rp);
  a *= (1. - .20 * (1. - rv) * rk) * (.86 + .28 * vn(vec3f(ray.x * .09, t * 3., k + 5.)));
  f.alb = mix(body, a, f.own);
  f.hgt = .0011 * (rv - .5) * rk * f.own;
  f.thin = sat(.75 * ss(.50, .95, t) + .60 * ss(.70, 1., c) * ss(.12, .45, t)) * (1. - .55 * (1. - rv) * rk);
  var cut = (.004 + .016 * vn(vec3f(t * 8., k, 0.)) + .006 * vn(vec3f(t * 34., k, 3.))) * ss(.05, .22, t);
  for (var j = 0; j < 2; j++) {
    let h = k + f32(j) * 1.7;
    let tn = .24 + .62 * hs(h + .3);
    cut = max(cut, (.020 + .030 * hs(h + .7)) * ss(1., 0., abs(t - tn) / (.030 + .050 * hs(h + 1.1))) * step(.30, hs(h + 1.9)));
  }
  f.cov = sat(.5 + (1. - cut - c) / max(cw, 1e-5));
  return f;
}
// The light that comes through the thin parts of a fin when one looks at its shaded side (thin of finSkin): the sun
// on its other side, and the light that comes down through the water from all round, in the fin's own colour and
// the paler one of thin tissue with light behind it. (skinLive cannot do this for a fin: it asks for the sun on the side one looks at, and that side
// lies in the fin's own shadow)
fn finGlow(alb: vec3f, ns: vec3f, wp: vec3f, thin: f32) -> vec3f {
  let L = g.sun.xyz; let z = zone(wp);
  let E = sunE(wp.y, z) * shadow4(wp + L * .35) * (.55 + .45 * caus(wp, length(g.cam.xyz - wp)).x) * sat(0. - dot(ns, L))
    + amb(wp, vec3f(0., 1., 0.), vol(wp).g, z) * sat(.15 - ns.y);
  return E * (alb * .80 + vec3f(.070, .066, .050)) * thin;
}
// what a fragment shader gives back when a part of its animal is cut out of the mesh (the rear edge of a fin): its
// colour, and which of the samples of the pixel are covered, so that the cut is as smooth as an edge of the mesh
struct FinPx { @location(0) c: vec4f, @builtin(sample_mask) m: u32 }
fn finPx(c: vec3f, cov: f32) -> FinPx {
  var o: FinPx;
  o.c = fin(c);
  o.m = (0xF7310u >> (u32(round(sat(cov) * 4.)) * 4u)) & 15u;
  return o;
}
`;

// ---------------------------------------------------------------- where they are, for the zoo
// The zoo functions of the animals repeat the paths of their vertex shaders: change one, change the other. Each
// writes the place of the animal at i in its list into ZP, for the scene time F[TIME]. They run in every frame and
// allocate nothing: no float is handed to a function. Where an animal gives way to the viewer by more than its place
// is wide, its place does the same (the swarm and the shoal are wide enough without).
// dodge of the shaders, for the place in ZP: an animal gives way to the viewer. How far the animal reaches up and
// down from its middle is in ZH[0], its own part of r in ZH[1] (not arguments: a float worked out by the caller and
// handed over can cost an allocation); r adds twice the near plane, as in the shaders
const ZH = new Float64Array(2);
const zooDodge = (lv) => {
  const r = ZH[1] + 2 * NEAR * F[PS];
  const vx = ZP[0] - F[CX], vy = ZP[1] - F[CY], vz = ZP[2] - F[CZ], ay = (vy < 0 ? -vy : vy) - ZH[0], by = ay > 0 ? ay : 0, d = sqrt(vx * vx + by * by + vz * vz);
  if (d >= r) return;
  const wy = vy * (1 - lv), q = d / r, k = 0.6 * r * (1 - q * q * (3 - 2 * q)) / (sqrt(vx * vx + wy * wy + vz * vz) + 1e-4);
  ZP[0] += vx * k; ZP[1] += wy * k; ZP[2] += vz * k;
};
