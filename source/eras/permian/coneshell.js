// ============================================================================
// permian: the cone shells, lamp shells in the shape of a cup
// ============================================================================
// Two kinds of these very rocks, as the plates of Cooper and Grant show them (docs/research/permian/coneshell.md has every measure and its source):
//   Hercosia uddeni        over the front half of the cup a fence of stout spines that lean in
//   Hercosestria cribrosa  over the whole opening a grille of fine bars
// The lower shell is a cup of 2 to 5 cm, a D from above (flat on the side of the hinge), wrinkled, with old lips left standing under the new one in
// ragged tiers. It stands on hollow roots that come off all round and run down to the reef. The upper shell is a thin lid INSIDE the cup, on a shelf a
// third of the way down; it swings up against the flat side. How far the lids stand open in life no source says: here each has an angle of its
// own, and now and then one shuts at once and opens again slowly, as living lamp shells do (Rudwick 1961, p. 459). No source gives a colour.
// Model space: one unit is the height of the cup. The middle of the cup is over the origin, +y up, the hinge at -z. What the fourth number of
// a point says: how open to the light it lies (0 to 1); below 0 it is a part of the lid, which the shader turns about its hinge.
const CS_HY = 0.62, CS_HZ = -0.245; // where the hinge is, in every cup
const PM_LID = /*wgsl*/`
// how far a lid stands open at a time (radians): each at an angle of its own, one in seven shut for good while one looks. Every minute or two it shuts
// within a fifth of a second and takes some ten seconds to open again
fn csOpen(sd: f32, t: f32) -> f32 {
  let b = select(.30 + .55 * fract(sd * 37.7), .03, fract(sd * 91.3) < .14); let T = 50. + 80. * fract(sd * 53.9); let u = fract(t / T + sd * 7.) * T;
  return b * (1. - ss(0., .2, u) * (1. - ss(2. + 6. * fract(sd * 17.), 14. + 6. * fract(sd * 17.), u)));
}
`;

// a tube along the points P, as thick as the numbers R say, with S sides, closed by a round end. ao: one number, or one to a point
function pmTube(m, P, R, S, ao, cap = 1) {
  const n = P.length, L = [], A = (i) => (ao.length ? ao[i] : ao); let ux = 0, uy = 0, uz = 0;
  for (let i = 0; i < n; i++) {
    const a = P[max(i - 1, 0)], b = P[min(i + 1, n - 1)]; let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const l = hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
    if (!i) { if (abs(ty) < 0.8) { uy = 1; } else { ux = 1; } } // (a first side, then carried along without turning round the tube)
    const d = ux * tx + uy * ty + uz * tz; ux -= d * tx; uy -= d * ty; uz -= d * tz; const k = hypot(ux, uy, uz) || 1; ux /= k; uy /= k; uz /= k;
    const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux, ring = [];
    for (let s = 0; s < S; s++) { const c = cos(TAU * s / S) * R[i], e = sin(TAU * s / S) * R[i]; ring.push(m.v(P[i][0] + ux * c + vx * e, P[i][1] + uy * c + vy * e, P[i][2] + uz * c + vz * e, A(i))); }
    L.push(ring);
    if (i === n - 1 && cap) { const e = m.v(P[i][0] + tx * R[i] * 0.8, P[i][1] + ty * R[i] * 0.8, P[i][2] + tz * R[i] * 0.8, A(i)); for (let s = 0; s < S; s++) m.tri(e, ring[s], ring[(s + 1) % S]); }
  }
  for (let i = 0; i < n - 1; i++) for (let s = 0; s < S; s++) { const t = (s + 1) % S; m.quad(L[i][s], L[i][t], L[i + 1][t], L[i + 1][s]); }
}

// One cup. sd: which one; grille: a mesh over it and not a fence; dead: no lid, the wall broken; q: 2 near, 1 from some 80 cm on, 0 far
function meshCone(sd, grille, dead, q) {
  const m = new Mesh(), h = (k) => pmHash(sd, k, 131), secs = q > 1 ? 56 : q ? 20 : 8;
  // --- its form. W: how far the wall is from the middle at a height; D: the D of its cross-section; bend: how far the middle has wandered off
  const wide = 0.9 + 0.24 * h(1), ba = TAU * h(2), bl = 0.10 + 0.22 * h(3), tw = 1.2 * (h(4) - 0.5), tip = 0.055;
  const W = (y) => tip + (0.43 * wide - tip) * pow(max(y, 0), 0.50 + 0.20 * h(5)) + 0.07 * sstep(0.44, 0.22, y), bend = (y) => { const u = max(1 - y, 0); return bl * u * u; };
  const D = (a) => { const s = sin(a); return s < 0 ? pow(1 + pow(-s / 0.77, 9), -1 / 9) : 1 + 0.03 * sin(2 * a + 6 * h(6)); };
  const n1 = (a, k, f) => vnoise(cos(a) * f + k * 7.1 + sd * 3.3, sin(a) * f + k * 3.7, k * 1.9 + sd); // (uneven round the cup, 0 to 1)
  // the lips: the height of each, how far it stands out, and where it is broken away
  const K = [], nl = 2 + (h(7) > 0.45 ? 1 : 0); for (let k = 0; k < nl; k++) K.push([mix(0.52, 0.84, nl > 1 ? k / (nl - 1) : 1) + 0.13 * (h(k + 10) - 0.5), 0.05 + 0.06 * h(k + 20), k]); K.push([0.955, 0.08 + 0.06 * h(30), 9]);
  const lip = (a, L) => L[1] * (L[2] === 9 ? 0.45 + 1.1 * n1(a, 9, 1.9) + (q > 1 ? 0.5 * (n1(a, 12, 7) - 0.5) - 0.55 * sstep(0.70, 0.80, n1(a, 14, 4.3)) : 0) : max(0.04, 1.7 * sstep(0.30, 0.62, n1(a, L[2], 1.7)) * (0.6 + 0.8 * n1(a, L[2] + 20, 3.3)))) * mix(0.75, 1, sstep(-1, -0.4, sin(a))) * (dead ? sstep(-0.02, 0.14, cut(a) - L[0]) : 1);
  // (a dead one is broken down on one side)
  const br = TAU * h(40), cut = (a) => (dead ? 1.02 - 0.55 * sstep(0.1, 0.9, 0.5 + 0.5 * cos(a - br) + 0.35 * (n1(a, 31, 3.1) - 0.5)) + 0.05 * sin(5 * a + 3 * sin(3 * a)) : 9);
  const rows = [], put = (f) => { const r = []; for (let s = 0; s < secs; s++) { const a = TAU * (s + 0.5 * (q > 1 ? rows.length & 1 : 0)) / secs; let [R, y, ao, in_] = f(a); const c = cut(a); if (y > c) { y = c - 0.02 * (y - c); R = W(c) - (in_ ? 0.05 : 0); ao = max(ao, in_ ? 0.3 : 0.8); } const t = a + tw * (1 - min(y, 1)), e = bend(y); r.push(m.v(R * D(a) * cos(t) - e * cos(ba), y, R * D(a) * sin(t) - e * sin(ba), ao)); } rows.push(r); };
  const wr = (a, y) => (q > 1 ? 0.011 * sin(TAU * (y * 15 + 1.6 * n1(a, 50, 1.2) + 0.8 * sin(y * 9))) + 0.012 * (vnoise(cos(a) * 3 + sd, y * 9, sin(a) * 3) - 0.5) : 0);
  let y0 = -0.05;
  for (const L of K) {
    if (!q && L[2] !== 9) continue;
    const y1 = L[0], n = q > 1 ? round((y1 - y0) * 32) : q ? max(2, round((y1 - y0) * 5)) : L[2] === 9 ? 1 : 0;
    for (let i = y0 < 0 ? 0 : 1; i <= n; i++) { const y = mix(y0, y1, i / n), up = (y1 - y) / 0.10; put((a) => [W(y) + wr(a, y), y, mix(0.5, 1, clamp(up, 0, 1)) * mix(0.55, 1, sstep(-0.05, 0.3, y))]); }
    if (L[2] !== 9) {
      if (q > 1) { put((a) => { const l = lip(a, L); return [W(y1) + 0.55 * l, y1 + 0.16 * l, 0.55]; }); put((a) => { const l = lip(a, L); return [W(y1) + l, y1 + 0.42 * l, 0.95]; }); }
      put((a) => { const l = lip(a, L); return [W(y1) + l * 0.98, y1 + 0.42 * l + 0.016, 1]; });
      if (q > 1) put((a) => { const l = lip(a, L); return [W(y1) + 0.5 * l, y1 + 0.2 * l + 0.022, 0.85]; });
      put((a) => [W(y1 + 0.03) + 0.004, y1 + 0.03, 0.6]); y0 = y1 + 0.03;
    }
  }
  // the rim: the last lip with a round edge, then the ring that is its top, and down into the cup to the shelf
  const T = K[K.length - 1], yt = T[0], wt = W(yt), ro = (a) => wt + lip(a, T), wave = (a) => (q ? 0.085 * (n1(a, 60, 2.1) - 0.5) + 0.03 * max(0, -sin(a)) : 0), Ys = CS_HY, Ri = W(Ys) * 0.86;
  if (q > 1) put((a) => [mix(wt, ro(a), 0.55), yt + 0.010 + wave(a) * 0.5, 0.6]);
  put((a) => [ro(a), yt + 0.030 + wave(a), 1]);
  if (q > 1) put((a) => [ro(a) - 0.006, yt + 0.046 + wave(a), 1]);
  if (q) put((a) => [mix(wt * 0.93, ro(a), 0.45), yt + 0.046 + wave(a) * 0.5, 0.95]);
  put((a) => [wt * 0.92, yt + 0.030, 0.85, 1]);
  if (q > 1) for (let i = 1; i <= 5; i++) { const y = mix(yt + 0.02, Ys, i / 5); put((a) => [mix(wt * 0.90, Ri, pow(i / 5, 0.8)), y, mix(0.7, 0.34, i / 5), 1]); } else put(() => [Ri, Ys, 0.34, 1]);
  // (under the shelf: the room the animal lived in, dark. In a dead cup one sees down to its floor, and the blade that stands on it)
  if (q) { put(() => [Ri * 0.84, Ys - 0.03, 0.22, 1]); put(() => [Ri * 0.72, Ys - 0.20, dead ? 0.14 : 0.05, 1]); if (q > 1) put(() => [Ri * 0.45, Ys - 0.32, dead ? 0.10 : 0.03, 1]); }
  const e9 = bend(q ? 0.3 : Ys), bot = m.v(-e9 * cos(ba), q ? 0.28 : Ys - 0.02, -e9 * sin(ba), q ? 0.04 : 0.24);
  for (let i = 0; i < rows.length - 1; i++) for (let s = 0; s < secs; s++) { const t = (s + 1) % secs, a = rows[i][s], b = rows[i][t], c = rows[i + 1][s], d = rows[i + 1][t]; if (q > 1 && i & 1) { m.tri(a, c, b); m.tri(b, c, d); } else if (q > 1) { m.tri(a, c, d); m.tri(a, d, b); } else { m.tri(a, c, b); m.tri(b, c, d); } }
  const last = rows[rows.length - 1]; for (let s = 0; s < secs; s++) m.tri(last[s], bot, last[(s + 1) % secs]);
  const wall = (a, y, f = 1) => { const t = a + tw * (1 - min(y, 1)), e = bend(y), R = W(y) * f * D(a); return [R * cos(t) - e * cos(ba), y, R * sin(t) - e * sin(ba)]; };
  if (dead && q > 1) { const z = -Ri * 0.55, e = bend(0.4); for (const s of [1, -1]) { const g = [[z, 0.26], [z + 0.20, 0.26], [z + 0.16, 0.46], [z, 0.58]].map(([c, y]) => m.v(s * 0.014 - e * cos(ba), y, c - e * sin(ba), 0.3)); if (s > 0) m.quad(g[0], g[3], g[2], g[1]); else m.quad(g[0], g[1], g[2], g[3]); } }
  // --- the lid, as it lies shut: a thin plate of the form of the cup, sagging in its middle, with a rim; under its front edge a row of needles
  if (!dead && q) {
    const N = q > 1 ? 26 : 9, rr = Ri * 0.95, G = q > 1 ? [0.35, 0.68, 0.93, 1] : [1], e = bend(Ys), P = (a, r) => [rr * r * D(a) * cos(a) - e * cos(ba), rr * r * D(a) * sin(a) - e * sin(ba)], sag = (r, z) => -0.055 * (1 - r * r) + 0.02 * (z + 0.3);
    const up = [], dn = [], gs = grille ? 0.5 : 1, c0 = m.v(0, Ys + sag(0, 0), 0, -0.55 * gs), c1 = m.v(0, Ys + sag(0, 0) - 0.02, 0, -0.2);
    for (const r of G) { const u = [], d = []; for (let s = 0; s < N; s++) { const a = TAU * s / N, [x, z] = P(a, r), y = Ys + sag(r, z) + (r === 1 && q > 1 ? -0.004 : 0) + (r === 0.93 ? 0.006 : 0); u.push(m.v(x, y, z, -0.6 * gs)); d.push(m.v(x * 0.985, y - 0.017, z * 0.985, -0.3)); } up.push(u); dn.push(d); }
    for (let s = 0; s < N; s++) { const t = (s + 1) % N; m.tri(c0, up[0][t], up[0][s]); m.tri(c1, dn[0][s], dn[0][t]); for (let g = 0; g < G.length - 1; g++) { m.quad(up[g][s], up[g][t], up[g + 1][t], up[g + 1][s]); m.quad(dn[g][s], dn[g + 1][s], dn[g + 1][t], dn[g][t]); } const g = G.length - 1; m.quad(up[g][s], up[g][t], dn[g][t], dn[g][s]); }
    if (q > 1) { const z = -rr * 0.76 - e * sin(ba), y = Ys + 0.012, x = (c) => c * rr * 0.62 - e * cos(ba); pmTube(m, [[x(-1), y - 0.01, z + 0.03], [x(-0.8), y, z], [x(-0.2), y + 0.006, z - 0.006], [x(0.2), y + 0.006, z - 0.006], [x(0.8), y, z], [x(1), y - 0.01, z + 0.03]], [0.012, 0.024, 0.030, 0.030, 0.024, 0.012], 7, -0.7); }
    if (q > 1) for (let k = 0; k < 11; k++) { const a = PI * (0.16 + 0.68 * (k + 0.5 * h(k + 300)) / 11), [x, z] = P(a, 0.86), l = 0.07 + 0.06 * h(k + 320); pmTube(m, [[x, Ys + sag(0.86, z) - 0.012, z], [x * 0.97, Ys + sag(0.86, z) - 0.012 - l, z * 0.96]], [0.013, 0.005], 4, -0.35); }
  }
  // --- over it
  if (grille && !dead && q) csGrille(m, sd, (a) => wall(a, yt, 0.99), yt + 0.022, q > 1 ? 0.118 : 0.2, q);
  else if (!grille && q) {
    const N = q > 1 ? 13 + floor(5 * h(70)) : 6;
    for (let k = 0; k < N; k++) {
      const u = (k + 0.25 + 0.5 * h(k + 80)) / N, a = PI * (0.03 + 0.94 * u), p = wall(a, 0.90, 0.90), l = (0.17 + 0.13 * h(k + 100)) * (dead && h(k + 90) > 0.4 ? 0.3 : 1) * (0.75 + 0.5 * sin(PI * u)); if (dead && cut(a) < 1.0) continue;
      const g = atan2(p[2], p[0]) + 0.5 * (h(k + 120) - 0.5), di = [-cos(g), 0.75 + 0.5 * h(k + 140), -sin(g)], r = 0.019 + 0.007 * h(k + 160), at = (t, c = 0) => [p[0] + di[0] * l * t - c * sin(g), p[1] + di[1] * l * t * (1 - 0.18 * t), p[2] + di[2] * l * t + c * cos(g)];
      if (q > 1) { pmTube(m, [at(-0.12), at(0.3), at(0.65), at(1, 0.02 * (h(k + 150) - 0.5))], [r * 1.7, r * 1.02, r * 0.86, r * 0.40], 7, [0.5, 0.75, 1, 1]); if (h(k + 180) > 0.78) { const c = h(k + 190) > 0.5 ? 0.07 : -0.07; pmTube(m, [at(0.48), at(0.72, c * 0.7), at(0.96, c)], [r * 0.8, r * 0.7, r * 0.32], 6, [0.7, 0.9, 1]); } } else pmTube(m, [at(0), at(1)], [r * 1.3, r], 3, 0.8, 0);
    }
  }
  // --- its roots: from under the lips all round, down and outwards, bent where they meet the reef; and the stubs of those that broke
  if (q) {
    const N = q > 1 ? 32 : 10;
    for (let k = 0; k < N; k++) {
      const a = TAU * (k * 0.618 + 0.12 * h(k + 200)), y = 0.24 + 0.58 * h(k + 210), p = wall(a, y, 0.97), g = atan2(p[2] + bend(y) * sin(ba), p[0] + bend(y) * cos(ba)) + 0.9 * (h(k + 220) - 0.5), o = 0.05 + 0.27 * h(k + 230), r = 0.013 + 0.010 * h(k + 240), foot = -0.10 - 0.04 * h(k + 250), c = 0.5 * (h(k + 260) - 0.5), wb = 0.018 + 0.03 * h(k + 280), w1 = 5 + 6 * h(k + 290), w2 = TAU * h(k + 295), gd = (t) => o * (0.55 * t + 0.45 * t * t) + 0.20 * pow(max(t - 0.55, 0) / 0.45, 1.6), at = (t) => [p[0] + cos(g) * gd(t) - c * t * t * sin(g) + wb * t * sin(w1 * t + w2), mix(p[1], foot, 1 - pow(1 - min(t, 1), 1.55)), p[2] + sin(g) * gd(t) + c * t * t * cos(g) + wb * t * cos(w1 * t + 2 * w2)];
      if (dead && y > cut(a) - 0.10) continue;
      if (q > 1 && h(k + 270) < 0.2) { pmTube(m, [at(-0.04), at(0.05), at(0.10)], [r * 2.1, r * 1.2, r * 0.9], 6, 0.7); continue; }
      if (q > 1) pmTube(m, [-0.02, 0.04, 0.12, 0.30, 0.50, 0.70, 0.86, 1].map((t) => at(t)), [r * 3.1, r * 1.8, r * 1.2, r, r * 0.92, r * 0.92, r * 0.95, r * 0.8], 7, [0.5, 0.65, 0.8, 0.85, 0.8, 0.65, 0.5, 0.35], 0); else pmTube(m, [at(0), at(0.5), at(1)], [r * 1.4, r * 1.2, r * 1.2], 3, [0.5, 0.75, 0.35], 0);
    }
  }
  // --- its young, three to six millimetres high, on the lip and in the corner under it
  if (q > 1) for (let k = h(390) > 0.6 && !dead ? 0 : 1; k < 4; k++) {
    const a = TAU * h(k + 400), y = k ? 0.35 + 0.5 * h(k + 410) : yt + 0.01, p = wall(a, y, k ? 1.02 : 1.12), t = a, s = 0.06 + 0.09 * h(k + 420), R = [], V = 15, ca = k ? 0.80 : 0.30, sa = sqrt(1 - ca * ca), A = [cos(t) * ca, sa, sin(t) * ca], E = [-sin(t), 0, cos(t)], F = [A[1] * E[2] - A[2] * E[1], A[2] * E[0] - A[0] * E[2], A[0] * E[1] - A[1] * E[0]]; if (dead && y > cut(a) - 0.12) continue; 
    for (const [r, v, ao] of [[0.62, -0.12, 0.45], [0.36, 0.10, 0.5], [0.30, 0.35, 0.7], [0.42, 0.72, 0.85], [0.66, 0.90, 1], [0.64, 0.97, 1], [0.44, 0.96, 0.8], [0.33, 0.66, 0.2]]) { const g = []; for (let i = 0; i < V; i++) { const b = TAU * i / V, w = 1 + 0.13 * sin(2 * b + k) + 0.10 * sin(3 * b + 2 * k) + (v > 0.8 ? 0.06 * sin(5 * b + 3 * k) : 0); const x = s * r * w * cos(b), z = s * r * w * sin(b), u = s * v; g.push(m.v(p[0] + A[0] * u + E[0] * x + F[0] * z, p[1] + A[1] * u + E[1] * x + F[1] * z, p[2] + A[2] * u + E[2] * x + F[2] * z, ao)); } R.push(g); }
    const c = m.v(p[0] + A[0] * s * 0.6, p[1] + A[1] * s * 0.6, p[2] + A[2] * s * 0.6, 0.15); for (let i = 0; i < V; i++) { const j = (i + 1) % V; for (let r = 0; r < 7; r++) m.quad(R[r][i], R[r + 1][i], R[r + 1][j], R[r][j]); m.tri(R[7][i], c, R[7][j]); }
  }
  return m.build();
}

// where the tip of a cup is, off from under its middle, in its own height (the same numbers as above)
const csTip = (sd) => { const a = TAU * pmHash(sd, 2, 131), b = 0.10 + 0.22 * pmHash(sd, 3, 131); return [-b * cos(a), -b * sin(a)]; };

// The grille: a net of uneven holes, its bars round, a little domed. rim(a): a point of the cup's inner edge at an angle. p: from one hole to the next
function csGrille(m, sd, rim, y0, p, q) {
  const N = Math.ceil(1.1 / p), h = (i, j, k) => pmHash(i + 97 * sd, j, k) - 0.5, C = (i, j) => [p * (i + 0.5 * j + 0.66 * h(i, j, 211)), p * (0.866 * j + 0.66 * h(i, j, 212))], V = new Map();
  const at = (x, z, dy) => { let r = hypot(x, z); const a = atan2(z, x), e = rim(a), t = min(r, 1); return [e[0] * t, y0 + 0.05 * (1 - t * t) + dy, e[2] * t]; };
  // (a corner of the net is the middle of three holes)
  const vert = (i, j, up) => { const k = i * 4096 + j * 2 + up; let v = V.get(k); if (v === undefined) { const a = C(i, j), b = up ? C(i, j + 1) : C(i + 1, j - 1), c = C(i + 1, j), x = (a[0] + b[0] + c[0]) / 3, z = (a[1] + b[1] + c[1]) / 3; V.set(k, v = [m.v(...at(x, z, 0.012), 1), x, z]); } return v; };
  for (let j = -N * 2; j <= N * 2; j++) for (let i = -N * 2; i <= N * 2; i++) {
    const c = C(i, j); if (hypot(c[0], c[1]) > 1 - p * 0.15) continue;
    const R = [vert(i, j, 1), vert(i - 1, j + 1, 0), vert(i - 1, j, 1), vert(i - 1, j, 0), vert(i, j - 1, 1), vert(i, j, 0)], A = [], B = [], cx = R.reduce((s, r) => s + r[1], 0) / 6, cz = R.reduce((s, r) => s + r[2], 0) / 6;
    // (round: as wide as the nearest side of its cell allows)
    let w = 9; for (let k = 0; k < 6; k++) w = min(w, hypot((R[k][1] + R[(k + 1) % 6][1]) / 2 - cx, (R[k][2] + R[(k + 1) % 6][2]) / 2 - cz)); w *= (0.74 + 0.34 * h(i, j, 213)) * mix(1, 0.45, sstep(0.66, 0.97, hypot(cx, cz)));
    const hole = (k, f) => { const a = R[k >> 1], b = R[((k >> 1) + 1) % 6], x = (k & 1 ? (a[1] + b[1]) / 2 : a[1]) - cx, z = (k & 1 ? (a[2] + b[2]) / 2 : a[2]) - cz, l = (hypot(x, z) || 1) / (w * f); return [cx + x / l, cz + z / l]; };
    for (let k = 0; k < 12; k += q > 1 ? 1 : 2) { const [x, z] = hole(k, 1); A.push(m.v(...at(x, z, 0), 0.7)); }
    const n = A.length, st = n / 6; if (q > 1) for (let k = 0; k < 12; k++) { const [x, z] = hole(k, 0.94); B.push(m.v(...at(x, z, -0.030), 0.16)); }
    for (let k = 0; k < 6; k++) {
      const a = R[k][0], b = R[(k + 1) % 6][0], i0 = k * st, i2 = (i0 + st) % n;
      if (q > 1) { const i1 = i0 + 1; m.tri(a, A[i0], A[i1]); m.tri(a, A[i1], b); m.tri(b, A[i1], A[i2]); } else m.quad(a, A[i0], A[i2], b);
      if (q > 1) for (const [s, t] of [[i0, i0 + 1], [i0 + 1, i2]]) m.quad(A[s], B[s], B[t], A[t]);
    }
  }
}

// An instance: where it is (a.xyz), how it is turned (b: a quaternion; how much longer than 1 it is says how open its place is), and in a.w ten times its height in
// metres plus a whole number that says how the ground lies under it, for its roots to reach it: csPack. N: the way the ground faces, q: the turn of the cup, sd: which
// cup, up: how far its foot is raised over the ground (in heights of the cup)
const csPack = (N, q, sd, up, s) => {
  const [a, b, c, w] = [-q[0], -q[1], -q[2], q[3]], tx = 2 * (b * N[2] - c * N[1]), ty = 2 * (c * N[0] - a * N[2]), tz = 2 * (a * N[1] - b * N[0]), x = N[0] + w * tx + b * tz - c * ty, y = max(N[1] + w * ty + c * tx - a * tz, 0.4), z = N[2] + w * tz + a * ty - b * tx, tp = csTip(sd);
  const di = round(atan2(z, x) / TAU * 32 + 32) % 32, mg = min(round(hypot(x, z) / y / 0.05), 31), kx = -cos(di * TAU / 32) * mg * 0.05, kz = -sin(di * TAU / 32) * mg * 0.05; return clamp(round((-kx * tp[0] - kz * tp[1] - up + 0.8) * 10), 0, 15) * 1024 + di * 32 + mg + s * 10;
};
const S_CONE = PM_LID + /*wgsl*/`
struct CsO { @builtin(position) cp: vec4f, @location(0) wp: vec3f, @location(1) n: vec3f, @location(2) op: vec3f, @location(3) on: vec3f, @location(4) @interpolate(flat) f: vec4f, @location(5) ao: f32, @location(6) lid: f32 };
@vertex fn vsCone(i: VI) -> CsO {
  var o: CsO; let sd = fract(dot(i.a.xyz, vec3f(13.71, 7.93, 17.17))); let ql = length(i.b); let q = i.b / ql; var p = i.p; var n = i.n.xyz; o.lid = select(0., 1., i.n.w < 0.); let cd = floor(i.a.w); let sc = (i.a.w - cd) * .1; p.x *= .86 + .28 * fract(sd * 61.3);
  if (i.n.w < 0.) { let a = csOpen(sd, g.cam.w); let c = cos(a); let s = sin(a); let y = p.y - ${CS_HY}; let z = p.z - (${CS_HZ}); p = vec3f(p.x, ${CS_HY} + y * c + z * s, ${CS_HZ} + z * c - y * s); n = vec3f(n.x, n.y * c + n.z * s, n.z * c - n.y * s); }
  else {
    // (below the middle of the cup everything is drawn out, or pushed up, along its axis until it stands on the ground that lies aslant under it)
    let c2 = cd % 1024.; let di = floor(c2 / 32.); let k = -vec2f(cos(di * .196350), sin(di * .196350)) * ((c2 - di * 32.) * .05); let cl = min(1., .8 / max(length(p.xz), .001)); let f = ss(.62, -.05, p.y);
    p.y += (dot(k, p.xz) * cl + floor(cd / 1024.) * .1 - .8) * f; n = normalize(vec3f(n.x - k.x * f * n.y, n.y, n.z - k.y * f * n.y));
  }
  let w = i.a.xyz + qrot(q, p) * sc; o.wp = w; o.n = qrot(q, n); o.op = i.p; if (o.lid > .5) { o.op = p; } o.on = n; o.ao = abs(i.n.w); o.f = vec4f(sd, (ql - 1.) * 2., sc, 0.); o.cp = g.vp * vec4f(w, 1.); return o;
}
fn pmTri(p: vec3f, n: vec3f, s: f32) -> vec4f { var w = pow(abs(n), vec3f(4.)); w /= w.x + w.y + w.z; return textureSample(tD, sR, p.zy * s) * w.x + textureSample(tD, sR, p.xz * s) * w.y + textureSample(tD, sR, p.xy * s) * w.z; }
@fragment fn fsCone(i: CsO) -> @location(0) vec4f {
  let n0 = normalize(i.n); let on = normalize(i.on); let dist = length(i.wp - g.cam.xyz); let t = i.f.x; let p = i.op + t * 9.; let px = dist * .0009 / i.f.z;
  let A = pmTri(p, on, .22); let B = pmTri(p, on, .9); let C = pmTri(p, on, 3.1); let nr = ss(.05, .012, px); let y = i.op.y;
  // its lime: cream, grey or tan, no two alike, and older the lower down: dirtier, browner, overgrown in patches. The lip that grew last is clean and pale
  let t1 = fract(t * 29.3); var lime = mix(mix(vec3f(.56, .50, .40), vec3f(.44, .43, .40), ss(.35, .55, t1)), vec3f(.50, .40, .29), ss(.72, .9, t1)) * (.50 + .46 * fract(t * 53.1));
  let rad = length(i.op.xz); let rt = ss(.07, .24, rad - .44 * pow(max(y, .001), .6)) * ss(.84, .76, y) * (1. - i.lid); let col = ss(.90, .96, y) * (1. - i.lid);
  let old = sat(ss(.95, .35, y + (B.a - .5) * .5) * .75 + ss(.42, .86, A.a + .5 * (B.b - .5)) * .6) * (1. - i.lid); lime = mix(lime, mix(vec3f(.27, .225, .165), vec3f(.30, .29, .25), ss(.4, .6, A.b)), old * .72);
  lime *= mix(vec3f(1.), vec3f(.66, .56, .46), rt * (.7 + .6 * B.b));
  lime = mix(lime, vec3f(.56, .505, .41), ss(.93, 1.0, y + (B.b - .5) * .05) * ss(.6, .9, i.ao) * .45 * (1. - i.lid));
  // (the lip grew outwards in bands, its worn edge is pale, and silt lies where it dips)
  let bd = sin(rad * 95. + (A.b - .5) * 14. + (B.b - .5) * 5.); lime *= 1. + col * (.10 * bd * nr + .05 * sin(rad * 31. + A.a * 9.)); lime = mix(lime, vec3f(.30, .25, .18), col * ss(.50, .68, B.a * .6 + A.b * .4) * .62);
  // (the crusts of the reef grow over old shells too, in patches; and from some way off a rim is no brighter than its wall)
  lime = mix(lime, mix(ROCK2, ROCK0, ss(.4, .6, B.b)) * .62, (1. - i.lid) * ss(.56, .66, A.a * .55 + A.b * .2 + B.g * .3 + .10 * fract(t * 71.) - .05) * .75); lime *= 1. - .30 * col * ss(.03, .09, px);
  lime *= (.72 + .56 * B.b) * (.86 + .28 * C.b) * (.88 + .24 * C.a);
  // fine growth lines round the cup, each uneven, lost in places
  let g0 = y * 118. + (B.b - .5) * 9. + (A.b - .5) * 12.; let gl = sin(g0) * ss(.45, .62, A.a + .5 * (B.a - .5) + .1) * nr * (1. - i.lid) * (1. - rt); lime *= 1. + .07 * gl;
  // the lid and the wall behind it are set with blunt grains
  let gp = i.op * 42. + vec3f(0., 0., .5 * floor(i.op.x * 42.)); let gc = fract(gp) - .5; let hv = length(gc.xz + .25 * (vec2f(fract(floor(gp.x) * .37 + floor(gp.z) * .71), fract(floor(gp.z) * .53 + floor(gp.x) * .19)) - .5)); let gr = ss(.42, .12, hv) * i.lid * nr;
  lime = mix(lime, mix(vec3f(.36, .27, .185), vec3f(.27, .225, .18), ss(.35, .65, A.b)) * (.60 + .6 * B.b + .22 * gr) * (1. + .14 * sin(rad * 80. + (A.b - .5) * 9.) * nr), i.lid * .88);
  // (skin lined the inside of the lip and the top of the lid: a little darker and warmer than bare lime)
  let inn = ss(.62, .30, i.ao) * (1. - i.lid) * ss(.5, .62, y); lime = mix(lime, lime * vec3f(.80, .68, .58), inn);
  let hv3 = vec3f(0., -cos(g0) * .22 * abs(gl), 0.) + vec3f(i.op.x, 0., i.op.z) / max(rad, .01) * (.22 * cos(rad * 95. + (A.b - .5) * 14. + (B.b - .5) * 5.) * col * nr); let bn = (vec3f(B.r, B.g, B.b) - .5) * .8 + (vec3f(C.r, C.g, C.a) - .5) * (.9 * nr) + hv3 - vec3f(gc.x, 0., gc.z) * (gr * 1.);
  let N = normalize(n0 + bn - n0 * dot(bn, n0)); let L = g.sun.xyz; let z = zone(i.wp); let v1 = vol(i.wp + n0 * 1.2);
  let ao = i.ao * i.ao * mix(.55, 1., sat(i.f.y)) * mix(.42, 1., ss(-.05, .45, y)); let hl = ss(.30, .62, C.b * .5 + B.b * .5);
  let E = sunE(i.wp.y, z) * shadow4(i.wp + n0 * .12) * mix(.06, 1., ss(.18, .62, i.ao)); let ndl = sat(dot(N, L)); let V = normalize(g.cam.xyz - i.wp);
  var c = lime * mix(.72, 1.05, hl) * (E * ndl * (.10 + caus(i.wp, dist) * 2.5) + amb(i.wp, N, v1.g, z) * ao + side(i.wp, N, sat((v1.r - .3) * 1.4), z) * ao * .5 + BACK * (1.15 - .35 * n0.y) * ao);
  c += E * pow(sat(dot(N, normalize(V + L))), 14.) * .02 * ndl;
  return fin(fog(c, i.wp, z));
}
`;
