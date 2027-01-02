// ============================================================================
// permian: the spiny lamp shells
// ============================================================================
// Three kinds of the Glass Mountains, each where its finds say (docs/research/permian/productid.md has the source of every measure; (e) is an estimate):
//   0 Peniculauris subcostata   the large one of the mud: 7 cm wide, a bowl 4 cm deep, its lid a dish 2 cm below the rim, a brush of 35 spines on each ear
//   1 Echinauris irregularis    a ball of spines, 1.5 cm wide, in crowds at the foot of the mounds and in their pockets, a loose grille of spines over the lid
//   2 Yakovlevia sulcata        3.3 cm wide, flat behind, its front bent up and notched, with four spines that lie on the mud like runners
// The bowl is the lower valve and lies in the floor, sunk to just below its rim: the spines go into the mud and hold it, they are no stilts. The dead lie about
// as single valves with stubs for spines, half of them dome up (e). Their colours are not known.
// Model space: metres, +y up, the plane of the rim at 0, the hinge along x at z = 0, the front at +z. The fourth number of a point: how open to the light it
// lies; below -0.7 on a spine, from 0 to -0.6 in the mud heaped round it. A mesh comes in three: q 2 near, 1 from some 60 cm on, 0 from four metres on.
const PD = [{ W: 0.0365, L: 0.054, H: 0.039, D: 0.019, th: 0.0008 }, { W: 0.0078, L: 0.0145, H: 0.0095, D: 0.0042, th: 0.0003 }, { W: 0.0170, L: 0.0185, H: 0.0105, D: 0.0045, th: 0.0008 }];
// a place on a valve: a, the way from the beak (-PI/2 along the hinge to one ear, 0 to the front, PI/2 to the other ear), and t, how far from the beak to the rim
// along the shell (0 to 1). The bowl runs back from the beak, down, round and up again, and out flat into the ears
function pdBowl(f, a, t, w) {
  const { W, L, H } = PD[f], A = abs(a) / (PI / 2), S = a < 0 ? -1 : 1, sa = pow(abs(sin(a)), f === 1 ? 0.95 : 0.80), ca = pow(max(cos(a), 0), f === 2 ? 0.62 : 0.80), mid = exp(-((a / 0.17) ** 2));
  const vx = 0.90 + 0.10 * fract(w * 1.7), vz = 0.90 + 0.10 * fract(w * 2.9);
  if (f === 2) { // (a plate, then a sharp bend and a wall at the front and the sides)
    const b = 0.70, u = min(t / b, 1), v = max((t - b) / (1 - b), 0), up = sstep(1.02, 0.80, A), r = (0.80 * u + 0.20 * v * (1 - 0.45 * up)) * (1 - 0.13 * mid * u * u) * (1 + 0.03 * sin(5 * a + w)), um = exp(-((u * 2.6 * (1 + A)) ** 2));
    return [S * W * vx * sa * r * (1 + 0.10 * sstep(0.85, 1, A) * r), -H * (1 - 0.26 * um) + H * (1 - 0.35 * mid) * up * pow(v, 1.25) + 0.0016 * (1 - up) * v + 0.0022 * mid * u * u * (1 - v), L * vz * ca * r - 0.0022 * um * (1 - A)];
  }
  const e = sstep(f ? 0.84 : 0.50, 0.99, A), hm = mix(1, f ? 0.90 : 0.56, e), u = min(t / 0.82, 1), v = max((t - 0.82) / 0.18, 0), q = 0.5 - 0.5 * cos(PI * u), h = mix(q * hm, 1, v), lag = 0.10 * (1 - A * A), q1 = max(q - lag, 0) / (1 - lag), dome = pow(max(1 - pow(abs(2 * q1 - 1), 2.5), 0), f ? 0.62 : mix(1.2, 0.62, sstep(0.08, 0.45, q))) * (1 - e * e) * (1 - A ** 14);
  const fl = 1 + (f ? 0.02 : 0.05) * v * (1 - e), o = h * fl * (1 - (f ? 0.03 : 0.06) * exp(-(((A - 0.66) / 0.14) ** 2)) * h) * (1 + 0.012 * sin(7 * a + w) * h), bk = (f ? 0.17 : 0.20) * L * sin(PI * min(1, pow(q, 0.72) * 1.28)) * (1 - A ** 4);
  // (the beak: a round back that begins at the hinge, rises a little over it, swells out behind and runs on into the bowl and, lower and lower, into the ears)
  const ub = (f ? 0.15 : 0.105) * L * (1 - A ** 3), ut = PI * (0.17 + 0.90 * min(q / 0.30, 1)), us = sstep(0.14, 0.36, q), uy = ub * (sin(ut) - 0.5), uz = ub * (cos(ut) - 0.86);
  return [S * W * vx * sa * o * mix(1, pow(max(h, 0.001), -0.42), 1 - A ** 6), mix(uy, -H * dome * (1 - 0.12 * mid * q), us) + (f ? 0.0012 : 0.0042) * v * (1 - e) * (1 + 0.25 * sin(3 * a + w)) - (f ? 0.0006 : 0.0030) * v * e, mix(uz, L * vz * ca * o - bk, us)];
}
function pdLid(f, a, t, w) {
  const { W, L, H, D } = PD[f], A = abs(a) / (PI / 2), S = a < 0 ? -1 : 1, sa = pow(abs(sin(a)), f === 1 ? 0.95 : 0.80), ca = pow(max(cos(a), 0), f === 2 ? 0.62 : 0.80), mid = exp(-((a / 0.2) ** 2));
  const vx = 0.90 + 0.10 * fract(w * 1.7), vz = 0.90 + 0.10 * fract(w * 2.9), vd = 0.70 + 0.50 * fract(w * 4.3);
  if (f === 2) { const p = pdBowl(2, a, t * 0.985, w), v = max((t - 0.70) / 0.30, 0), k = sstep(0, 0.35, t) * sstep(1.0, 0.7, A); return [p[0] * (0.95 - 0.02 * k), p[1] + 0.0008 + 0.0032 * k * (1 - 0.95 * v), 0.0006 + max(p[2], 0) * (0.97 - 0.07 * k) - 0.0008 * v]; }
  // (it follows the lower one: flat over the ears, a dish between them)
  const q = 0.5 - 0.5 * cos(PI * t), e = sstep(f ? 0.84 : 0.50, 0.99, A), hm = mix(1, f ? 0.90 : 0.56, e), d = pow(max(1 - pow(abs(2 * pow(min(q / hm, 1), 0.86) - 1), 2.2), 0), 0.8) * mix(1, 0.34, e * e) * (1 - A ** 9), r = q * (f ? 0.92 : 0.955) * (1 - 0.04 * exp(-(((A - 0.66) / 0.14) ** 2)) * q);
  return [S * W * vx * sa * r, -D * vd * d * (1 - 0.10 * mid * q) - (f ? 0.0003 : 0.0010) + (f ? 0.0006 : 0.0022) * sstep(0.9, 1, q) * (1 - A ** 3) * (1 + 0.5 * sin(4 * a + w)), 0.0008 + L * vz * ca * r * 0.985];
}
// a spine: from p along d, bowed towards up by b, l long
function pdSpine(m, p, d, l, b, r, q, ao, wob = 0, even = 0) {
  const n = q > 1 ? 6 : 2, P = [], R = []; for (let i = 0; i <= n; i++) { const t = i / n, s = l * t; P.push([p[0] + d[0] * s + wob * l * 0.06 * sin(7 * t + wob * 9), p[1] + d[1] * s + b * l * t * t, p[2] + d[2] * s + wob * l * 0.06 * sin(5 * t + wob * 5)]); R.push(r * (even ? 1.05 - 0.30 * t : 1.25 - 0.95 * t ** 1.5) * (i ? 1 : 2.1)); }
  m.tube(P, (k) => R[k], q > 1 ? 6 : 3, true, () => -ao);
}
// part 0: the living animal; 1: its bowl alone; 2: its lid alone
function meshProductid(f, sd, q, part = 0) {
  const m = new Mesh(), h = (k) => pmHash(sd, k, 911 + f), w = 6 * h(1), { W, L, th } = PD[f], ni = [[9, 25, 59], [7, 15, 33], [9, 23, 49]][f][q], nj = [[5, 10, 22], [3, 7, 15], [4, 9, 20]][f][q], A = (i) => PI / 2 * clamp(-1 + 2 * i / (ni - 1), -0.9999, 0.9999);
  // (its edge: no even line, worn and here and there chipped)
  const chip = (i, j) => (q && j === nj ? 1 - 0.012 * h(i + 50) - (h(floor(i / 3) + 130) > (part ? 0.72 : 0.93) ? (part ? 0.06 : 0.018) * h(i + 170) : 0) : 1);
  if (part < 2) bzSheet(m, ni, nj, (i, j) => pdBowl(f, A(i), j / nj * chip(i, j), w), (i, j) => th * (1 + 0.5 * sstep(0.7, 0.95, j / nj) - 0.4 * (j === nj)), (i, j) => 1, 0, (i, j) => (part ? 0.75 : max(mix(0.06, 0.8, sstep(0.90, 1, j / nj)), 0.8 * sstep(0.66, 0.92, abs(A(i)) / (PI / 2)))));
  if (part !== 1) bzSheet(m, ni, nj, (i, j) => pdLid(f, A(i), max(j / nj, 0.02) * chip(i + 300, j), w), (i, j) => th * 0.7 * (1 - 0.4 * (j === nj)), () => (part ? 0.9 : 0.06), 0, (i, j) => 1 - (part ? 0.3 : 0.45) * sin(PI * pow(j / nj, 0.8)));
  // (the mud round a living one, heaped against its wall by the water and by its own weight: counted from the floor up, which the shader knows. -0.05 to -0.60: how far out)
  if (q && f !== 1 && !part) {
    const S = q > 1 ? 44 : 20, hi = f ? 0.0022 : 0.0052, vx = 0.90 + 0.10 * fract(w * 1.7), vz = 0.90 + 0.10 * fract(w * 2.9); let P = null; for (const [k, y] of [[0.95, -0.7], [1.005, 0.95], [1.08, 0.80], [1.18, 0.40], [1.34, 0.08], [1.60, -0.25]]) {
      // (its outline is the shell's: half a round at the front, the line of the hinge behind)
      const G = Array.from({ length: S }, (_, s) => { const a = TAU * s / S, c = cos(a), z = sin(a), e = pow(pow(abs(c), 2.5) + pow(abs(z), 2.5), -0.4), lu = 0.62 + 0.55 * vnoise(c * 1.7 + w, z * 1.7, 2) + 0.18 * sin(3 * a + w) - (z < 0 ? 0.95 * sstep(0.80, 0.30, abs(c)) : 0), d = (k - 1) * 0.5 * (W + L) * (k > 1 ? 0.55 + 0.9 * vnoise(c * 2.3, z * 2.3 + w, 5) : 1), nx = c, nz = z > 0 ? z : -1, nl = hypot(nx, nz); return m.v(W * vx * 0.985 * e * c + d * nx / nl, hi * y * (y > 0 ? lu : 1), (z > 0 ? L * vz * 0.985 : L * 0.03) * e * z + d * nz / nl, -0.05 - 0.55 * (k - 0.90) / 0.85); });
      if (P) for (let s = 0; s < S; s++) { const t = (s + 1) % S; m.quad(P[s], P[t], G[t], G[s]); } P = G; }
  }
  if (!q && f !== 2 && part === 0) for (let k = 0; k < (f ? 10 : 6); k++) { const s = k & 1 ? 1 : -1, a = s * (f ? 0.5 + 0.95 * h(k + 40) : 1.3 + 0.2 * h(k + 40)), p = pdBowl(f, a, 0.9, w), c = s * (0.8 + 0.2 * h(k + 60)), z = (h(k + 80) - 0.4) * 0.9, l = f ? 0.012 + 0.012 * h(k + 20) : 0.05, i = m.v(p[0], p[1] + 0.0012 * (f ? 0.3 : 1), p[2], -0.8), j = m.v(p[0], p[1] - 0.0008 * (f ? 0.3 : 1), p[2], -0.8), e = m.v(p[0] + c * l, p[1] + (f ? 0.1 : -0.55) * l, p[2] + z * l, -0.9); m.tri(i, j, e); m.tri(j, i, e); }
  if (!q || part === 2) return m.build();
  const nrm = (v) => { const l = hypot(...v) || 1; return v.map((x) => x / l); };
  if (f === 0) {
    for (let s = -1; s <= 1; s += 2) for (let k = 0; k < 34; k++) { const c = k + (s > 0 ? 60 : 0), p = pdBowl(0, s * mix(1.16, 1.555, sqrt(h(c + 200))), 0.66 + 0.335 * h(c + 330), w), d = nrm([s * 1, -0.45 - 0.75 * h(c + 460), (h(c + 590) - 0.60) * 1.3]), l = part || h(c + 1010) > 0.78 ? 0.003 + 0.009 * h(c + 720) : 0.030 + 0.036 * h(c + 720); pdSpine(m, p, d, l, part ? 0 : 0.5 * (h(c + 850) - 0.35), 0.00036 + 0.00034 * h(c + 980), q, 0.8, part ? 0 : 1.6 * (h(c + 990) - 0.5)); }
    // (and stubs in rows on the ribs)
    if (q > 1) for (let k = 0; k < 46; k++) { const a = 2.5 * (h(k + 1100) - 0.5), t = 0.25 + 0.68 * h(k + 1200), p = pdBowl(0, a, t, w), b = pdBowl(0, a, t + 0.01, w), c = pdBowl(0, a + 0.02, t, w), u = b.map((v, i) => v - p[i]), v = c.map((v, i) => v - p[i]), n = nrm([v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]]), g = n[0] * p[0] + n[1] * (p[1] + 0.01) + n[2] * (p[2] - 0.025) < 0 ? -1 : 1; pdSpine(m, p, n.map((x, i) => x * g + u[i] * 30), 0.0024, 0, 0.00036, 1, 0.8); }
  }
  if (f === 1) {
    for (let k = 0; k < 54; k++) {
      const s = k & 1 ? 1 : -1, a = s * (k % 3 ? 0.55 + 0.98 * h(k + 200) : 0.85 * h(k + 200)), t = 0.30 + 0.66 * h(k + 300), p = pdBowl(1, a, t, w), side = sstep(0.4, 1.0, abs(a)), o = nrm([p[0] * 1.3, (p[1] + 0.004) * 0.9, p[2] - 0.006]), d = nrm([o[0] + s * 0.5 * side + 0.35 * (h(k + 430) - 0.5), o[1] * 0.7 + 0.12 * side + 0.3 * (h(k + 460) - 0.5), o[2] + 0.9 * (h(k + 400) - 0.5)]);
      const l = part ? 0.0015 + 0.003 * h(k + 500) : mix(0.005, 0.011, h(k + 500)) * mix(1, 1.9, side * h(k + 600)); pdSpine(m, p, d, h(k + 1250) > 0.8 ? l * 0.3 : l, part ? 0 : (h(k + 700) - 0.3) * 0.9 * (0.3 + side), 0.00020 + 0.00020 * h(k + 1200), q, 0.85, part ? 0 : 1.8 * (h(k + 800) - 0.5));
    }
    // (the grille: from the edge of the lid in over the cup, across each other)
    if (!part) for (let k = 0; k < 17; k++) { const a = -1.45 + 2.9 * (k + 1.5 * h(k + 900)) / 18, p = pdLid(1, a, 0.99, w), g = [0.006 * (h(k + 1000) - 0.5), 0, 0.0062 + 0.005 * (h(k + 1050) - 0.5)], d = nrm([g[0] - p[0] + 0.006 * (h(k + 1060) - 0.5), 0.0018 + 0.003 * h(k + 1080), g[2] - p[2]]); pdSpine(m, p, d, 0.0035 + 0.007 * h(k + 1100), -0.5 * h(k + 1150), 0.00012 + 0.00010 * h(k + 1160), q, 0.95, 2 * (h(k + 1180) - 0.5)); }
  }
  if (f === 2) for (let k = 0; k < 4; k++) { const s = k & 1 ? 1 : -1, ear = k < 2, p = pdBowl(2, s * (ear ? 1.53 : 0.42), ear ? 0.93 : 0.80, w), d = ear ? nrm([s, 0.02, -0.25 - 0.5 * h(k + 10)]) : nrm([s * (0.25 + 0.35 * h(k + 10)), 0.01, 1]), l = part ? 0.002 + 0.003 * h(k + 20) : 0.017 + 0.010 * h(k + 20); pdSpine(m, [p[0], p[1] + (ear ? 0 : 0.0004), p[2] - (ear ? 0 : 0.0008)], d, l, -0.02, 0.00068, q, 0.9, part ? 0 : 1.1 * (h(k + 30) - 0.5), 1); }
  return m.build();
}

// An instance: its place (a.xyz), the middle of its rim; packed in a.w its kind (five more for a dead one), how the floor lies in its own frame and half its size; its turn (b: longer
// than 1 by 12 times how far its rim is over the floor). The drawn floor has no hollow under a shell, it would fill the dish to the brim: so the shader asks where the
// line of sight goes into the floor. Inside the rim, one looks into the shell, and what is there is drawn in front of the floor; outside it there is only mud
const pdPack = (k, nx, nz, s) => k + 10 * clamp(round(nx / 0.02 + 15.5), 0, 31) + 320 * clamp(round(nz / 0.02 + 15.5), 0, 31) + s * 0.5;
const S_PROD = /*wgsl*/`
struct PdO { @builtin(position) cp: vec4f, @location(0) wp: vec3f, @location(1) n: vec3f, @location(2) op: vec3f, @location(3) on: vec3f, @location(4) er: vec3f, @location(5) ea: vec3f, @location(6) @interpolate(flat) f: vec4f, @location(7) ao: f32, @location(8) @interpolate(flat) gn: vec4f, @location(9) @interpolate(flat) q: vec4f, @location(10) @interpolate(flat) at: vec3f };
struct PdF { @location(0) c: vec4f, @builtin(frag_depth) d: f32, @builtin(sample_mask) m: u32 };
@vertex fn vsProd(i: VI) -> PdO {
  var o: PdO; let sd = fract(dot(i.a.xyz, vec3f(13.71, 7.93, 17.17))); let ql = length(i.b); let q = i.b / ql; let cd = floor(i.a.w); let s = (i.a.w - cd) * 2.; let c1 = floor(cd / 10.); let fm = cd - c1 * 10.; let c2 = floor(c1 / 32.);
  // (the floor in the shell's frame: the way it faces, and how far it is under the middle of the rim)
  o.gn = vec4f(normalize(vec3f((c1 - c2 * 32. - 15.5) * .02, 1., (c2 - 15.5) * .02)), (ql - 1.) / 12.); o.q = q; o.at = i.a.xyz;
  var lp = i.p; if (i.n.w < -.02 && i.n.w > -.65) { let hi = select(.0052, .0022, fm > 1.5); lp.y *= (.5 * hi + .85 * o.gn.w / s) / hi; lp.y -= (dot(lp.xz, o.gn.xz) + o.gn.w / s) / o.gn.y; lp.y = min(lp.y, mix(select(-.0042, -.0066, fm > 1.5), select(.0022, -.0012, fm > 1.5), ss(.05, .35, lp.z / select(${PD[0].L}, ${PD[2].L}, fm > 1.5)))); } let w = i.a.xyz + qrot(q, lp) * s; o.wp = w; o.n = qrot(q, i.n.xyz); o.op = i.p; o.on = i.n.xyz; o.ao = i.n.w; o.f = vec4f(sd, 1., fm, s);
  let e = normalize(vec3f(i.p.x, 0., i.p.z + .0001)); o.er = qrot(q, e); o.ea = qrot(q, vec3f(e.z, 0., -e.x)); o.cp = g.vp * vec4f(w, 1.); return o;
}
// ribs that run out from the beak and fork, always about S apart: where across its rib the place lies (-1 to 1), and a number for the rib
fn pdRib(a: f32, r: f32, S: f32) -> vec2f {
  let R0 = .003; let lo = log2(max(r, R0 * 1.01) / R0); let k = floor(lo); let f = lo - k; let n = round(6.2831853 * R0 / S) * exp2(k); let X = (a / 6.2831853 + .5) * n; let j = floor(X); let x = X - j; let hj = pmHash(vec3i(i32(j), i32(k), 21)); let c = .25 * ss(hj * .6, hj * .6 + .35, f);
  let dl = x - .5 + c; let dr = x - .5 - c; let d = select(dl, dr, abs(dr) < abs(dl)); let hw = select(mix(.5, .25, c * 4.), .25, c > .249); return vec2f(clamp(d / max(hw, c + .01), -1., 1.), hj);
}
@fragment fn fsProd(i: PdO) -> PdF {
  var F: PdF; F.d = i.cp.z; F.m = 15u; let heap = i.ao < -.02 && i.ao > -.65; let out_ = (-.05 - i.ao) / .55;
  if (heap) { F.m = bzMask(ss(.95, .15, out_ + .7 * (textureSampleLevel(tD, sR, i.wp.xz * 3.1, 2.).a - .5)), i.cp.xy); if (F.m == 0u) { discard; } }
  if (i.gn.w > 0. && !heap) {
    let h = dot(i.op, i.gn.xyz) * i.f.w + i.gn.w;
    if (h < 0.) {
      let qi = vec4f(-i.q.xyz, i.q.w); let e = qrot(qi, g.cam.xyz - i.at); let he = dot(e, i.gn.xyz) + i.gn.w; let X = mix(i.op * i.f.w, e, h / (h - he)) / i.f.w; let kf = i.f.z - select(0., 5., i.f.z > 4.5);
      let W = select(${PD[0].W}, select(${PD[1].W}, ${PD[2].W}, kf > 1.5), kf > .5); let L = select(${PD[0].L}, select(${PD[1].L}, ${PD[2].L}, kf > 1.5), kf > .5);
      let in_ = he > 0. && X.z > 0. - .02 * L && pow(abs(X.x) / W, 2.4) + pow(max(X.z, 0.) / L, 2.4) < .97;
      if (in_) { let w = i.at + qrot(i.q, X * i.f.w); let V = normalize(g.cam.xyz - w); let c = g.vp * vec4f(w + V * (.17 * L * i.f.w - .02 * min(length(w - i.wp), .1)), 1.); F.d = c.z / c.w; } else if (h < -.002) { discard; }
    } else if (h < .012) {
      // (what is just over the floor is drawn as much nearer as what is just under it, or the underside of the lid would show as a dark ring along that line)
      let c = g.vp * vec4f(i.wp + normalize(g.cam.xyz - i.wp) * (.17 * select(${PD[0].L}, select(${PD[1].L}, ${PD[2].L}, i.f.z - select(0., 5., i.f.z > 4.5) > 1.5), i.f.z - select(0., 5., i.f.z > 4.5) > .5) * i.f.w * (1. - h / .012)), 1.); F.d = c.z / c.w;
    }
  }
  let n0 = normalize(i.n); let on = normalize(i.on); let dist = length(i.wp - g.cam.xyz); let t = i.f.x; let dead = i.f.z > 4.5; let fm = i.f.z - select(0., 5., dead); let s = i.f.w; let p = i.op * s + t * 3.; let px = dist * .0009 / s; let sp = i.ao < 0.;
  let A = pmTri(p, on, 7.); let B = pmTri(p, on, 31.); let C = pmTri(p, on, 110.); let nr = ss(.0011, .0002, px); let t1 = fract(t * 29.3);
  // a tone for each of the three, and a little of its own: horn brown, bone, slate
  var alb = mix(vec3f(.40, .30, .205), vec3f(.31, .255, .20), t1); if (fm > .5) { alb = mix(vec3f(.47, .43, .345), vec3f(.41, .355, .27), t1); } if (fm > 1.5) { alb = mix(vec3f(.285, .265, .235), vec3f(.34, .285, .225), t1) * (1. + .5 * ss(-.006, .0, i.op.y)); }
  if (dead) { alb = mix(alb, vec3f(.50, .47, .405), .55 + .3 * fract(t * 71.3)); } alb *= .78 + .40 * fract(t * 53.1);
  let a = atan2(i.op.x, i.op.z); let r = length(i.op.xz); var bn = vec3f(0.); var ao = mix(.36, 1., abs(i.ao)); let lw = select(.0385, select(.0152, .0185, fm > 1.5), fm > .5);
  if (!sp) {
    let S = select(.0022, select(.0011, .00046, fm > 1.5), fm > .5); let R = pdRib(a, r, S); let vis = ss(.75, .25, px / S); let way = r - .7 * i.op.y; let wr = way * (6.2831853 / select(.0021, .0014, fm > .5)) + (A.a - .5) * 7.;
    // (ribs; on the half by the hinge wrinkles cross them to a net; fine lines where it stopped growing, and ragged tiers at the edge of an old one)
    let rib = select(1., .16, fm > .5 && fm < 1.5) * vis; let net = ss(.030, .012, r) * step(fm, .5) * vis; bn += i.ea * (R.x * abs(R.x) * .85 * rib) + i.er * (cos(wr) * (.08 + .55 * net + .22 * ss(.5, .7, B.a)) * vis * select(1., .35 + .5 * B.g, dead) * select(1., .5, fm > .5));
    alb *= (1. - .26 * rib * ss(.30, 1., abs(R.x)) + .08 * rib * ss(.5, 0., abs(R.x))) * (1. + sin(wr) * (.03 + .08 * net) * vis * select(1., .3, dead)) * (1. + (R.y - .5) * .14 * rib);
    let tier = fract(way * 210. + (B.a - .5) * 1.2 + (A.b - .5) * .6); let old = ss(.72, .95, r / lw) * step(fm, .5) * ss(.0012, .0003, px); alb *= 1. - old * .20 * ss(.35, .0, tier); bn += i.er * (old * .8 * (ss(.75, 1., tier) - ss(.15, 0., tier)));
  } else { alb = mix(alb, vec3f(.47, .42, .335), .35); alb *= .86 + .3 * B.b; }
  alb *= mix(vec3f(.72, .70, .66), vec3f(1.20, 1.17, 1.12), sat(A.g * .8 + .5 * (B.b - .3))) * (.84 + .32 * C.b); bn += ((vec3f(B.r, B.g, B.b) - .5) * .5 + (vec3f(C.r, C.g, C.a) - .5) * .5) * nr;
  // (overgrown in spots by the crusts of moss animals; and dust lies in what is hollow, most in the dish of a living one)
  let cr = ss(.60, .66, A.b * .6 + A.r * .2 + B.b * .22 + .05 * fract(t * 91.)); alb = mix(alb, vec3f(.45, .425, .37) * (.8 + .4 * C.g), cr * .6);
  let up = ss(.35, .9, n0.y); let mud = i.wp.x > pmRimX(i.wp.z) + 4.5; let dust = select(MUDC * 1.15, vec3f(.40, .34, .25), !mud); let du = up * ss(.22, .52, (1. - ss(.3, 1.05, r / lw)) * .55 + B.a * .35 + A.a * .25 + .25 * fract(t * 37.) - .1) * select(1., .6, dead); alb = mix(alb, dust * (.8 + .4 * B.g), du * .85); bn *= 1. - .6 * du;
  if (heap) {
    // (the same mud or gravel as the floor round it)
    let P = i.wp.xz; let lv = max(log2(dist * .0009 * 2048.), 0.); let u1 = mat2x2f(.11, -.06, .05, .10) * P + .31; let u3 = mat2x2f(1.9, -.9, .8, 1.8) * P + .13; let q = pmOut(P); let m1 = textureSampleLevel(tD, sR, u1, max(lv - 3., 0.)).a; let m3 = textureSampleLevel(tD, sR, u3, lv + 1.).a; let m4 = textureSampleLevel(tD, sR, P * 14., lv + 4.);
    alb = mix(vec3f(.40, .34, .25), MUDC, ss(6., 12., q)) * (.8 + .4 * m1) * (.88 + .24 * m3) * mix(1.15, .8, ss(8., 30., q)); alb = mix(alb, vec3f(.335, .285, .225) * (.45 + .5 * m3 + .5 * m4.a), pmGrav(P, q)); ao = mix(.72, 1., ss(0., .3, out_)); bn = vec3f(m4.r - .5, 0., m4.g - .5) * .5;
    let gs = select(.0046, .0068, pmGrav(P, q) > .4); let gd = pmDots(i.wp, vec3f(0., 1., 0.), gs, .44, .9); let gk = ss(0., .35, gd.w) * max(ss(9., 6., q), ss(.35, .75, pmGrav(P, q))) * ss(.0022, .0006, px * s); alb = mix(alb, mix(vec3f(.44, .395, .315), vec3f(.36, .31, .24), sat(C.b * 1.6 - .3)), gk * .6) * (1. - .18 * (1. - gk) * step(.01, gk)); bn += gd.xyz * gk * .9;
  }
  let N = normalize(n0 + bn - n0 * dot(bn, n0)); let L = g.sun.xyz; let z = zone(i.wp); let v1 = vol(i.wp + n0 * 1.2); ao *= mix(.6, 1., sat(i.f.y)) * mix(.8, 1.04, ss(.30, .62, C.b * .5 + B.b * .5));
  let E = sunE(i.wp.y, z) * shadow4(i.wp + n0 * .12) * select(mix(.14, 1., ss(.10, .5, abs(i.ao))), 1., heap); let ndl = sat(dot(N, L));
  let c = alb * (E * ndl * (.10 + caus(i.wp, dist) * 2.5) + amb(i.wp, N, v1.g, z) * ao + side(i.wp, N, sat((v1.r - .3) * 1.4), z) * ao * .5 + BACK * (1.15 - .35 * n0.y) * ao);
  F.c = fin(fog(c, i.wp, z)); return F;
}
`;
