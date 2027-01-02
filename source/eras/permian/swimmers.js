// ============================================================================
// permian: what the animals that swim share
// ============================================================================
// Step 5 of docs/briefs/permian-plan.md: the shells that swim. The pieces their meshes are made of (a coiled shell, and the
// soft body in its opening), the one table of paths for the era (SEA_WAYS), the clocks that count the time (seaTurns) and the
// shader code they share (S_SEA). Paths and clocks are those of the Carboniferous (its swimmers.js says why each is as it is),
// with two changes: a way here lies in the water of the reef by its real height (y), not by its height over the floor, because
// the wall hangs over and no formula knows what stands on it; and how long a way is stands in the table before its first point.
// Each animal has a file of its own: swimmers_<name>.js.
// Each mesh is modelled around the middle of the coil, the opening to +z, y up, and is one unit across the shell: the instance
// says how large the animal is in the world. aux, the fourth number of a vertex, times 127, says which part it belongs to:
const SH_OUT = 0, SH_NEW = 1, SH_NAVEL = 2, SH_IN = 3, SH_SPINE = 4, SB_MANT = 9, SB_SKIN = 10, SB_PIT = 11, SB_EYE = 12, SB_LID = 13, SB_TUBE = 14, SB_IN = 15, SB_SHEATH = 20, SB_HOOD = 30, SB_ARM = 60;

// ---------------------------------------------------------------- pieces the meshes are made of
// a smooth line through the points P (Catmull-Rom), as n + 1 points
const curve = (P, n) => Array.from({ length: n + 1 }, (_, j) => {
  const s = j / n * (P.length - 1), i = min(floor(s), P.length - 2), u = s - i, k = (o) => P[clamp(i + o, 0, P.length - 1)];
  return P[0].map((_, q) => 0.5 * (2 * k(0)[q] + (k(1)[q] - k(-1)[q]) * u + (2 * k(-1)[q] - 5 * k(0)[q] + 4 * k(1)[q] - k(2)[q]) * u * u + (3 * k(0)[q] - k(-1)[q] - 3 * k(1)[q] + k(2)[q]) * u * u * u));
});
const shSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], shCrs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], shDot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], shNrm = (a) => { const l = hypot(...a) || 1; return a.map((v) => v / l); }, shAdd = (a, b, k) => a.map((v, i) => v + b[i] * k);
// the faces between rows of points, all turned the same way: so that the one at (j0, k0) looks the way `out` does. ring: each row is closed
const shGrid = (m, rows, out, ring, j0, k0) => {
  const N = rows[0].length, K = ring ? N : N - 1, pos = (i) => [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]], q = (j, k) => [rows[j][k], rows[j][(k + 1) % N], rows[j + 1][(k + 1) % N], rows[j + 1][k]];
  const [a, b, c, d] = q(j0, k0), pa = pos(a); let n = shCrs(shSub(pos(b), pa), shSub(pos(c), pa)); if (hypot(...n) < 1e-12) n = shCrs(shSub(pos(c), pa), shSub(pos(d), pa)); const fl = shDot(n, out) < 0;
  for (let j = 0; j < rows.length - 1; j++) for (let k = 0; k < K; k++) { const [a, b, c, d] = q(j, k); if (fl) m.quad(a, d, c, b); else m.quad(a, b, c, d); }
  return fl;
};
// A tube along the points P, each round with the radius R(t) (or [across, up]), closed at its end. U: what is up at its beginning
const shTube = (m, P, R, S, aux, U = [0.13, 0.9, 0.31]) => {
  const rows = []; let u = U;
  P.forEach((p, k) => {
    const t = shNrm(shSub(P[min(k + 1, P.length - 1)], P[max(k - 1, 0)])), s = shNrm(shCrs(t, u)); u = shCrs(s, t); const r = R(k / (P.length - 1)), [a, b] = r.length ? r : [r, r];
    rows.push(Array.from({ length: S }, (_, q) => { const e = TAU * (q + 0.5 * (k & 1)) / S; return m.v(...p.map((v, c) => v + s[c] * a * cos(e) + u[c] * b * sin(e)), aux / 127); }));
  });
  const o = shSub([0, 1, 2].map((c) => m.p[rows[0][0] * 3 + c]), P[0]), fl = shGrid(m, rows, o, true, 0, 0), e = m.v(...P[P.length - 1].map((v, c) => v + (v - P[P.length - 2][c]) * 0.15), aux / 127), L = rows[rows.length - 1];
  for (let q = 0; q < S; q++) { const a = L[q], b = L[(q + 1) % S]; if (fl) m.tri(a, e, b); else m.tri(a, b, e); }
};

// A coiled shell. C says what it is like, everything as a part of its width across (D):
//   G    how many times wider a turn is than the one before      R   from the middle of the coil to the outer rim at the opening
//   ru   from there to the edge of the navel, at the opening      at  where the opening is, as an angle from straight ahead (up)
//   W    half its width there      sec  one side of its section: [how far to the side (1: W), how high (0 at the edge of the navel, 1 at
//        the outer rim)], from the wall of the navel to the middle of the outer side
//   e(h) how far a line of growth runs ahead (below 0: back) of a straight one at a height, in radians: the lip of the opening has its form
// A place on it: ph, how far back from the opening (radians), x and h as in sec
const shAt = (C, ph, x, h) => { const s = pow(C.G, -ph / TAU), r = (C.ru + (C.R - C.ru) * h) * s, t = C.at - ph; return [x * C.W * s, r * sin(t), r * cos(t)]; };
// N: rows of points on the last turn, K: on the turns in the navel, th: how thick the lip is. rough(ph, x, h): what its width is multiplied with
function shCoil(m, C, N, K, th, mv = (p) => p) {
  const half = C.sec, S = shSecs(C.fine ? { sec: curve(C.sec, C.fine) } : C), M = S.length, c0 = 0.62, rows = [], L = N * 1.06 | 0;
  const pt = (ph, [x, h], a) => m.v(...mv(shAt(C, ph, x, h), ph, x, h), a / 127);
  for (let j = 0; j <= L; j++) { const ph = TAU * j / N; rows.push(S.map((s) => pt(ph - C.e(s[1]), s, ph < 0.6 ? SH_NEW : SH_OUT))); }
  shGrid(m, rows, shNrm([0, sin(C.at - 0.3), cos(C.at - 0.3)]), false, max(1, N * 0.05 | 0), M >> 1);
  // the lip: round, and from it the inside of the shell back into the dark
  const ins = ([x, h], k0) => { const k = k0 * (h < 0.2 ? amEase(0.45, 0.95, abs(x)) : 1); return [x * (1 - k * C.R / C.W * 0.5), c0 + (h - c0) * (1 - k * 1.9)]; }, inn = [[0, 0], [-0.35 * th, 0.25 * th], [-0.1 * th, 0.8 * th], [0.06, th], [0.22, 1.1 * th], [0.7, 1.4 * th]].map(([ph, k]) => S.map((s) => pt(ph - C.e(s[1]), ins(s, k), SH_IN)));
  shGrid(m, inn, shNrm([0, -sin(C.at - 0.1), -cos(C.at - 0.1)]), false, 3, M >> 1);
  // the older turns, as far as they show in the navel: the wall of each, and a strip of its side
  for (const sd of [-1, 1]) {
    const Q = [[0.97, 0.16], [0.93, 0.05], [0.80, 0], [half[0][0], half[0][1]]], r2 = [], n = round(K * 1.6); for (let j = 0; j <= n; j++) { const ph = TAU * (0.97 + 1.6 * j / n); r2.push(Q.map(([x, h]) => pt(ph, [sd * x, h], SH_NAVEL))); }
    shGrid(m, r2, [sd, 0, 0], false, 1, 0); const e = m.v(sd * C.W * 0.12, 0, 0, SH_NAVEL / 127); for (let j = max(0, n - round(K)); j < n; j++) if (sd > 0) m.tri(e, r2[j][3], r2[j + 1][3]); else m.tri(e, r2[j + 1][3], r2[j][3]);
  }
  return S;
}
// the whole section of a turn, from one wall of the navel over the outer side to the other
const shSecs = (C) => [...C.sec.map(([x, h]) => [-x, h]), ...C.sec.slice(0, -1).reverse()];
// The soft body in the opening of the coil C. Nothing of one was ever found with these shells: its forms are those of the living nautilus and of a squid, their common kin. It fills the
// opening and lies against the shell with a soft edge, the mantle, which follows the lip; out of it comes the head, bends to the front (o.bend: by how many radians over how long a head), carries an eye on
// each side and ends in a ring of arms; the funnel lies under it, at the notch of the lip. o: bend, len (of the head), head [half as wide, half as high], eye [how far out, half across], arms (see shArms),
// tube [how long, how thick], M (points round it), F (rows: 1 fine)
const shBody = (m, C, S, o) => {
  const rc = mix(C.R / C.G, C.R, o.mid || 0.5), et = [cos(C.at), -sin(C.at)], er = [sin(C.at), cos(C.at)], O = [rc * sin(C.at), rc * cos(C.at)], M = o.M;
  // the line its middle runs along, and what is up for it (away from the outer rim: in the living nautilus that is where the hood lies)
  const kap = (s) => o.bend * sstep(-0.02, o.len * 1.05, s), P = []; { let y = O[0], z = O[1]; for (let k = 0; k <= 200; k++) { P.push([y, z]); const a = kap((k + 0.5) / 200 * o.len * 1.4); y += (et[0] * cos(a) + er[0] * sin(a)) * o.len * 1.4 / 200; z += (et[1] * cos(a) + er[1] * sin(a)) * o.len * 1.4 / 200; } }
  const axis = (s) => { if (s < 0) return [O[0] + et[0] * s, O[1] + et[1] * s]; const u = min(s / (o.len * 1.4), 1) * 200, i = min(floor(u), 199), f = u - i; return [0, 1].map((q) => mix(P[i][q], P[i + 1][q], f)); };
  const dir = (s) => { const a = kap(s); return [et[0] * cos(a) + er[0] * sin(a), et[1] * cos(a) + er[1] * sin(a)]; }, up = (s) => { const a = kap(s); return [et[0] * sin(a) - er[0] * cos(a), et[1] * sin(a) - er[1] * cos(a)]; };
  // the outline of the opening: along the shell from the middle of the outer rim to the wall of the navel, then over the turn before it to the middle; its right half, as [to the side, up]
  const h = S.slice(S.length >> 1), A = h.map(([x, v]) => [x * C.W, rc - (C.ru + (C.R - C.ru) * v)]), B = h.filter(([, v]) => v > 0.25).map(([x, v]) => [x * C.W / C.G * 1.02, rc - (C.ru + (C.R - C.ru) * v) / C.G * 1.01]).reverse();
  const len = (L) => { const l = [0]; for (let i = 1; i < L.length; i++) l.push(l[i - 1] + hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); return l; }, lA = len(A), lB = len([A[A.length - 1], ...B]), on = (L, l, u) => { const w = u * l[l.length - 1]; let i = 0; while (i < l.length - 2 && l[i + 1] < w) i++; const f = clamp((w - l[i]) / (l[i + 1] - l[i] || 1), 0, 1); return [0, 1].map((q) => mix(L[i][q], L[i + 1][q], f)); };
  // (a: the way round, 0 up, PI at the outer rim)
  const lipAt = (a) => { const b = abs(a > PI ? a - TAU : a), sg = a > PI ? -1 : 1, p = b > 0.95 ? on(A, lA, (PI - b) / (PI - 0.95)) : on([A[A.length - 1], ...B], lB, 1 - b / 0.95); return [sg * p[0], p[1]]; };
  // how far along the lip lies there: its form is that of the lines of growth
  const lipS = (a) => { const b = abs(a > PI ? a - TAU : a), y = lipAt(a)[1]; return rc * (b > 0.95 ? C.e(clamp((rc - y - C.ru) / (C.R - C.ru), 0, 1)) : C.e(0) * b / 0.95); }, sAt = (s, a) => s + lipS(a) * (1 - sstep(0, 0.14, s));
  // s: how far out of the shell, from the lip on; a: the way round
  const H = o.head, skin = (s0, a) => {
    const s = sAt(s0, a), b = abs(a > PI ? a - TAU : a), dor = sstep(1.1, 0.8, b), u = clamp(s / o.len, 0, 1), k = sstep(0.012, 0.095, s0), ins = (0.925 + 0.058 * sstep(-0.07, -0.03, s0) + 0.02 * dor) * (1 - (0.085 + 0.17 * sstep(1.9, 2.7, b)) * sstep(0.003, 0.024, s0) * (1 - 0.6 * dor)), [lx, ly] = lipAt(a), ey = exp(-pow((s - o.eye[0]) / (1.5 * o.eye[1]), 2));
    // (the head: widest behind the eyes, a little narrower at the ring of the arms; flatter below; it swells where an eye grows out of it, and low folds run round its neck and over its cheeks)
    const w = H[0] * (1 - 0.30 * sstep(0.45, 1, u) + 0.05 * sin(PI * u)), v = H[1] * (1 - 0.18 * sstep(0.45, 1, u)), side = pow(abs(sin(a)), 6), x = sin(a) * (w + o.eye[1] * 0.60 * side * ey), y = cos(a) * v * (cos(a) < 0 ? 0.92 : 1) * (1 - 0.12 * ey * (1 - side)) + (o.rise || 0) * sstep(0, 0.06, s);
    const sf = o.soft || 1, fo = 1 + k * sf * (0.018 * sin(3 * a + 1.3) + 0.014 * sin(7 * a + 40 * s) + 0.022 * sin(s * 190 + 1.5 * sin(3 * a)) * exp(-pow((s - 0.06) / 0.05, 2))) + 0.012 * sin(11 * a + 2 * sin(4 * a)) * exp(-pow(s0 / 0.02, 2));
    const X = mix(lx * ins, x, k) * fo, Y = mix(ly * ins, y, k) * fo;
    // (inside the shell it goes round with the turn, and gets narrower with it)
    if (s < 0) { const q = pow(C.G, s / rc / TAU), t = C.at + s / rc, R = rc * q - Y * q; return [X * q, R * sin(t), R * cos(t)]; }
    const c = axis(s), n = up(s); return [X, c[0] + n[0] * Y, c[1] + n[1] * Y];
  };
  const st = o.F ? [-0.22, -0.13, -0.075, -0.045, -0.022, -0.006, 0.005, 0.014, 0.025, 0.040, 0.056, 0.074, ...Array.from({ length: 8 }, (_, i) => mix(0.095, o.len, i / 7))] : [-0.05, 0.005, 0.03, 0.5 * o.len, o.len], rows = st.map((s) => Array.from({ length: M }, (_, i) => m.v(...skin(s, TAU * i / M), (s < 0.02 ? SB_MANT : SB_SKIN) / 127)));
  // its front: a low dome over the roots of the arms, in its middle the mouth between two rings of skin
  const e = o.len, c = axis(e), d = dir(e), n = up(e), front = (f, z, a) => { const q = skin(e, a), g = [q[0], q[1] - c[0], q[2] - c[1]]; return [g[0] * f, c[0] + g[1] * f + d[0] * z, c[1] + g[2] * f + d[1] * z]; };
  for (const [f, z, id] of o.F ? [[0.93, 0.012, SB_SKIN], [0.80, 0.020, SB_SKIN], [0.58, 0.024, SB_SKIN], [0.40, 0.022, SB_SKIN], [0.33, 0.034, SB_SKIN], [0.25, 0.038, SB_SKIN], [0.17, 0.030, SB_SKIN], [0.12, 0.012, SB_SKIN]] : [[0.6, 0.02, SB_SKIN]]) rows.push(Array.from({ length: M }, (_, i) => m.v(...front(f * (f < 0.3 ? 1 + 0.10 * sin(5 * TAU * i / M + 1) : 1), z, TAU * i / M), id / 127)));
  shGrid(m, rows, [0, n[0], n[1]], true, o.F ? 14 : 2, 0); { const L = rows[rows.length - 1], q = m.v(0, c[0] - d[0] * (o.F ? 0.01 : 0), c[1] - d[1] * (o.F ? 0.01 : 0), SB_SKIN / 127), pa = (i) => [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]]; for (let i = 0; i < M; i++) { const a = L[i], b = L[(i + 1) % M], t = shCrs(shSub(pa(b), pa(a)), shSub(pa(q), pa(a))); if (t[1] * d[0] + t[2] * d[1] > 0) m.tri(a, b, q); else m.tri(a, q, b); } }
  return { skin, axis, dir, up, C, rc, sAt };
};
// An eye on both sides of a skin: the ball (aux[0]) sunk into it, round it a low rim of skin (aux[1]) that it comes out from under, higher over it as a brow. skin(s, a) gives a place of the right side; at s0,
// a0 is the middle; A, B, D the half axes of the ball: along the body, up, outwards; sink: how deep it sits. (fishKit.eye of the Carboniferous)
const shEye = (m, skin, s0, a0, A, B, D, sink, rim, aux, Q = 16) => {
  const e = 1e-3, c = skin(s0, a0), t1 = shNrm(shSub(skin(s0 + e, a0), skin(s0 - e, a0))); let n = shNrm(shCrs(shSub(skin(s0, a0 + e), skin(s0, a0 - e)), t1)); if (n[0] < 0) n = n.map((v) => -v);
  let t2 = shCrs(n, t1); if (t2[1] < 0) t2 = t2.map((v) => -v);
  for (const sx of [1, -1]) {
    const at3 = (u, v, h) => { const p = shAdd(shAdd(shAdd(c, t1, u), t2, v), n, h); return [sx * p[0], p[1], p[2]]; }, nO = [sx * n[0], n[1], n[2]], rows = [], ring = [], top = m.v(...at3(0, 0, D - sink), aux[0] / 127);
    for (let k = 1; k <= 4; k++) { const la = k / 4 * 1.8; rows.push(Array.from({ length: Q }, (_, q) => { const b = q / Q * TAU; return m.v(...at3(A * sin(la) * cos(b), B * sin(la) * sin(b), D * cos(la) - sink), aux[0] / 127); })); }
    const pa = (i) => [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]]; for (let q = 0; q < Q; q++) { const a = rows[0][q], b = rows[0][(q + 1) % Q], t = shCrs(shSub(pa(a), pa(top)), shSub(pa(b), pa(top))); if (shDot(t, nO) > 0) m.tri(top, a, b); else m.tri(top, b, a); }
    shGrid(m, rows, nO, true, 0, 0);
    for (const [r, h] of [[1.42, -0.40], [1.32, 0.05], [1.20, 0.62], [1.04, 1.15], [0.88, 1.30], [0.76, 1.06], [0.69, 0.50], [0.67, -0.6]]) ring.push(Array.from({ length: Q }, (_, q) => {
      const b = q / Q * TAU, u = r * A * cos(b), v = r * B * sin(b) * (sin(b) > 0 && r < 1.2 ? 0.88 : 1), p = shAdd(shAdd(c, t1, u), t2, v), ss0 = max(s0 + u, 0.075), a1 = a0 - v / max(hypot(c[0], 1e-3), 0.02) * (t2[1] > 0 ? 1 : -1); let best = skin(ss0, a1), bd = 9; for (let i = -12; i <= 12; i++) { const g = skin(ss0, a0 + i * 0.07), w = hypot(...shSub(g, p)); if (w < bd) { bd = w; best = g; } }
      const g = shAdd(shAdd(p, n, clamp(shDot(shSub(best, p), n), -0.40 * A, 0.12 * A)), n, h * rim * (h > 0 ? 0.80 + 0.45 * sin(b) + 0.10 * sin(3 * b + 1) : 1)); return m.v(sx * g[0], g[1], g[2], aux[1] / 127);
    }));
    shGrid(m, ring, nO, true, 1, Q >> 2);
  }
  return { c: shAdd(c, n, -sink), n };
};
// The ten arms of an ammonoid, and a funnel: each is built on its own, straight, at the origin: its root there, its way +z, what is outward in the ring of arms +y. The shader
// bends it (shLimb) and then sets it in its place, which it reads from the list this returns: [P, L], [d, r], [u, 0] of each. list: [angle round the head, how far from the middle of its front (1: its rim), length, radius, splay]
// An arm gets thinner all the way and has a thin, soft end; the side that looks to the mouth is flat, with a shallow furrow between two soft edges
const SH_ROOT = 0.075, shArms = (m, B, len, list, S, zs, aux) => list.map(([a, f, L, r, sp], k) => {
  const prof = (t) => { const z = t * L - SH_ROOT; return (0.24 + 0.76 * pow(1 - t, 0.86)) * sqrt(max(0.05, 1 - pow(t, 18))) * (0.45 + 0.55 * sstep(-0.075, -0.01, z)) * (1 + 0.30 * exp(-pow((z - 0.005) / 0.045, 2))); };
  const c = B.axis(len), d0 = [0, ...B.dir(len)], q = B.skin(len, a), g = [q[0], q[1] - c[0], q[2] - c[1]], out = shNrm(g), P = [g[0] * f, c[0] + g[1] * f - d0[1] * SH_ROOT, c[1] + g[2] * f - d0[2] * SH_ROOT];
  const d = shNrm(shAdd(d0, out, sp)), u = shNrm(shAdd(out, d, -shDot(out, d)));
  const Z = zs.map((t) => t * L); let j = 0; const i0 = m.p.length; shTube(m, Z.map((z) => [0, 0, z]), () => r * prof(Z[j++] / L), S, aux + k, [0, 1, 0]);
  for (let i = i0; i < m.p.length; i += 3) if (m.p[i + 1] < 0) { const w = r * prof(clamp(m.p[i + 2] / L, 0, 1)), x = m.p[i] / max(w, 1e-5); m.p[i + 1] = m.p[i + 1] * 0.66 + 0.15 * w * exp(-x * x / 0.16); }
  return [[...P, L], [...d, r], [...u, 0]];
});
// A funnel is no pipe but a sheet of muscle rolled up, one flap over the other: lap says how far (radians), seam where (1.57: outward). It is broad where it comes out of the opening, gets narrower, and its thin, soft edge ends aslant and unevenly, turned out a little.
// Built straight at the origin like an arm, L long, r thick; o.from and o.to: how wide and how high it is at its foot and at its mouth (1: r); wave: how uneven its edge is. w goes round the sheet, out on its outer side and back on its inner one
const shFunnel = (m, L, r, o, n = 20, Z = [-0.70, -0.25, 0.02, 0.22, 0.42, 0.60, 0.76, 0.88, 0.96, 0.99, 1.005, 1.01]) => {
  const th = (z) => o.th * (1 - 0.55 * sstep(0.55, 1, z)) * (z > 1.007 ? 0.25 : z > 1 ? 0.75 : 1);
  const rows = Z.map((z) => Array.from({ length: 2 * n + 2 }, (_, i) => {
    const on = i <= n, w = on ? i / n : (2 * n + 1 - i) / n, a = o.seam + (TAU + o.lap) * (w - 0.5) + PI, e = sstep(-0.15, 0.80, z), q = 1 + 0.10 * sstep(0.84, 1, z), k = 1 + (o.th + 0.05) * (w - 0.5) + 0.025 * sin(3 * a + 5 * z + 1) + 0.025 * sin(5 * a - 4 * z) - 0.08 * (w < 0.5 ? sstep(0.10, 0, w) : 0), t = on ? 0 : th(z);
    const zz = z + max(z - 0.3, 0) / 0.7 * (o.slant * sin(a) + o.wave * (0.030 * sin(3 * a + 0.7) + 0.018 * sin(6 * a + 2)) - o.slit * exp(-pow(min(w, 1 - w) / 0.07, 2)));
    return m.v(r * (mix(o.from[0], o.to[0], e) * k * q - t) * cos(a), r * (mix(o.from[1], o.to[1], e) * k * q - t) * sin(a), L * zz, (on ? SB_TUBE : SB_IN) / 127);
  })); shGrid(m, rows, [-cos(o.seam), -sin(o.seam), 0], true, 1, n >> 1); const l = rows[rows.length - 1]; for (let i = 0; i < n; i++) m.quad(l[i], l[i + 1], l[2 * n - i], l[2 * n + 1 - i]);
};
// The funnel of an animal like a squid: a spout of muscle, closed all the way round; it gets narrower, is drawn in a little before its mouth, and ends in a thick soft lip that rolls inward, longer on its outer side and not quite even.
// o as in shFunnel, lip: how thick its lip is (half, 1: r), n: how many points round it
const shSpout = (m, L, r, o, n) => {
  const row = (z, d, id) => Array.from({ length: n }, (_, i) => {
    const a = TAU * i / n, e = sstep(-0.15, 0.80, z), q = 1 - 0.10 * exp(-pow((z - 0.80) / 0.10, 2)) + 0.018 * sin(3 * a + 5 * z + 1) + 0.014 * sin(5 * a - 9 * z), zz = z + max(z - 0.3, 0) / 0.7 * (o.slant * sin(a) + 0.016 * sin(3 * a + 0.7) + 0.008 * sin(5 * a + 2));
    return m.v(r * (mix(o.from[0], o.to[0], e) * q - d) * cos(a), r * (mix(o.from[1], o.to[1], e) * q - d) * sin(a), L * zz, id / 127);
  }), k = o.lip, R = [-0.70, -0.25, 0.02, 0.22, 0.42, 0.58, 0.70, 0.80, 0.88, 0.94].map((z) => row(z, 0, SB_TUBE));
  for (const t of [30, 60, 90, 120, 150].map((g) => g * PI / 180)) R.push(row(0.94 + k * r / L * 1.2 * sin(t), k * (1 - cos(t)), SB_TUBE)); for (const [z, d, id] of [[0.93, 2, SB_TUBE], [0.88, 2.1, SB_IN], [0.72, 1.9, SB_IN], [0.45, 1.9, SB_IN]]) R.push(row(z, k * d, id));
  shGrid(m, R, [0, 1, 0], true, 3, n >> 2); const l = R[R.length - 1], c = m.v(0, 0, L * 0.45, SB_IN / 127); for (let i = 0; i < n; i++) m.tri(l[i], l[(i + 1) % n], c);
};
// Where one part grows out of another there is no edge: near the skin of the other its light is that of the other. b: a built mesh, A: which parts grow (by their number), on: out of which, r: how far that reaches; Q: the roots of the arms, which are
// built at the origin (see shArms)
const shJoin = (b, A, on, r, Q) => {
  const f = new Float32Array(b.vb), s = new Int8Array(b.vb), T = []; for (let i = 0; i < b.nv; i++) if (on(s[i * 16 + 15])) T.push(i);
  for (let i = 0; i < b.nv; i++) {
    const id = s[i * 16 + 15]; if (!A(id)) continue; let p = [f[i * 4], f[i * 4 + 1], f[i * 4 + 2]], n = [s[i * 16 + 12], s[i * 16 + 13], s[i * 16 + 14]].map((v) => v / 127), R = null;
    if (Q) { const q = Q[id === SB_TUBE || id === SB_IN ? Q.length - 1 : id - SB_ARM], d = q[1], u = q[2], v = shCrs(u, d); if (p[2] > r * 5) continue; R = [v, u, d]; const tr = (w) => [0, 1, 2].map((c) => v[c] * w[0] + u[c] * w[1] + d[c] * w[2]); p = tr(p).map((x, c) => x + q[0][c]); n = tr(n); }
    let bd = 1e9, j = -1; for (const k of T) { const x = f[k * 4] - p[0], y = f[k * 4 + 1] - p[1], z = f[k * 4 + 2] - p[2], e = x * x + y * y + z * z; if (e < bd) { bd = e; j = k; } } if (bd > r * r * 9) continue;
    const g = [s[j * 16 + 12], s[j * 16 + 13], s[j * 16 + 14]].map((v) => v / 127), h = (p[0] - f[j * 4]) * g[0] + (p[1] - f[j * 4 + 1]) * g[1] + (p[2] - f[j * 4 + 2]) * g[2], w = 0.92 * (1 - sstep(0.15 * r, r, h)) * (shDot(n, g) < -0.5 ? 0 : 1); if (w < 0.01) continue;
    let o = shNrm(n.map((v, c) => v * (1 - w) + g[c] * w)); if (R) o = R.map((a) => shDot(a, o)); for (let c = 0; c < 3; c++) s[i * 16 + 12 + c] = round(o[c] * 127);
  }
  return b;
};
// the simple mesh of a kind says that it is one: the shader takes 8 off its heights again
const farMesh = (m) => { const b = m.vb ? m : m.build(), f = new Float32Array(b.vb); for (let i = 0; i < b.nv; i++) f[i * 4 + 1] += 8; return b; };

// ---------------------------------------------------------------- where the swimmers swim
// Each path is a closed row of points at equal steps, the control points of a uniform cubic B-spline, so place, heading and bend never
// jump and a metre swum is a metre along it. A point has four numbers: its place (x, y, z) and the room there: how far from the way an
// animal of the group may swim, for a single one 1. The ways were found by a search in the water that is free of the drawn ground and of
// everything that stands on it (tools/wood.mjs measures every single animal against both: who moves the reef runs it).
// A waypoint: [x, y, z, room]. Before the first point of a way stands a point that says how many there are and how far apart (metres)
const seaRoute = (C, step) => {
  const K = C.length, D = [], M = 32; let L = 0;
  for (let k = 0; k <= K * M; k++) {
    const f = k % M / M, g = 1 - f, w = [g * g * g / 6, (3 * f * f * f - 6 * f * f + 4) / 6, (3 * (f + f * f - f * f * f) + 1) / 6, f * f * f / 6], p = [0, 0, 0, 0];
    for (let c = 0; c < 4; c++) for (let e = 0; e < 4; e++) p[e] += w[c] * C[(floor(k / M) + c) % K][e];
    if (k) L += hypot(p[0] - D[k - 1][0], p[1] - D[k - 1][1], p[2] - D[k - 1][2]);
    D.push([...p, L]);
  }
  const n = round(L / step), h = L / n, P = [n, h, 0, 0];
  for (let k = 0, j = 0; k < n + 3; k++) {
    const d = (k % n) * h; if (k === n) j = 0; while (D[j + 1][4] < d) j++;
    const u = (d - D[j][4]) / (D[j + 1][4] - D[j][4]);
    for (let e = 0; e < 4; e++) P.push(round((D[j][e] + (D[j + 1][e] - D[j][e]) * u) * 500) / 500);
  }
  return { P, n, h };
};
// The paths (how these animals moved is in no fossil: every number is an estimate)
const SEA_WAYS = {
  ammonoid: [
    // 0: before the first test pose
    [[-17.4, -4.5, 11.12, 0.62], [-16.97, -4.36, 11.94, 0.62], [-17.27, -4.25, 12.72, 0.62], [-18, -4.24, 13.09, 0.62], [-18.83, -4.31, 13.05, 0.62], [-19.53, -4.42, 12.54, 0.62],
      [-19.77, -4.48, 11.76, 0.62], [-19.39, -4.45, 11.02, 0.62], [-18.92, -4.63, 10.53, 0.62], [-18.16, -4.62, 10.65, 0.62]],
    // 1: low over the floor there
    [[-20.06, -5.24, 9.58, 0.36], [-20.3, -5.22, 10.02, 0.36], [-20.67, -5.22, 10.71, 0.36], [-21.06, -5.21, 11.23, 0.36], [-21.6, -5.21, 11.46, 0.36], [-22.1, -5.26, 11.29, 0.36],
      [-22.13, -5.31, 10.74, 0.36], [-21.69, -5.31, 10.12, 0.36], [-21.08, -5.3, 9.64, 0.36], [-20.43, -5.3, 9.39, 0.36]],
    // 2: before the second
    [[-10.89, -2.35, -19.32, 0.65], [-11.8, -2.53, -19.11, 0.65], [-12.64, -2.59, -19.35, 0.65], [-13.22, -2.49, -19.91, 0.65], [-13.17, -2.24, -20.69, 0.65], [-12.41, -1.96, -21.24, 0.65],
      [-11.54, -1.78, -21.4, 0.65], [-10.68, -1.64, -21.19, 0.65], [-10.11, -1.85, -20.71, 0.65], [-10.23, -2.11, -19.95, 0.65]],
    // 3: low over the foot of the wall there
    [[-9.61, -9.95, -23.11, 0.34], [-9.93, -10.05, -22.84, 0.34], [-10.25, -10.05, -22.98, 0.34], [-10.5, -9.95, -23.36, 0.34], [-10.5, -10.05, -23.75, 0.36], [-10.1, -10.5, -24.1, 0.36],
      [-9.5, -11.2, -24.1, 0.36], [-9.1, -11.5, -23.8, 0.36], [-8.95, -11.3, -23.46, 0.36], [-9.15, -10.6, -23.16, 0.36]],
    // 4: before the third, out from the wall
    [[2.98, -8.24, -1.03, 0.68], [2.47, -8.27, -1.76, 0.68], [2.7, -8.32, -2.47, 0.68], [3.33, -8.44, -2.84, 0.68], [4.18, -8.62, -2.75, 0.68], [4.98, -8.78, -2.16, 0.68],
      [5.45, -8.85, -1.3, 0.68], [5.31, -8.75, -0.58, 0.68], [4.62, -8.64, -0.33, 0.68], [3.87, -8.37, -0.6, 0.68]],
    // 5: and deeper, round the front of a nose of the wall
    [[8.43, -10.41, 0.6, 0.64], [8.18, -10.38, 1.68, 0.64], [7.4, -10.41, 2.41, 0.64], [6.43, -10.51, 2.72, 0.64], [5.64, -10.63, 2.25, 0.64], [5.26, -10.74, 1.05, 0.64],
      [5.31, -10.81, -0.19, 0.64], [5.74, -10.81, -1.08, 0.64], [6.46, -10.74, -1.64, 0.64], [7.32, -10.63, -1.6, 0.64], [8.08, -10.51, -0.7, 0.64]],
    // 6: before the fourth, over the upper slope
    [[10.75, -15.8, 15.1, 0.66], [10.61, -15.78, 15.93, 0.66], [9.91, -15.59, 16.5, 0.66], [8.89, -15.27, 16.77, 0.66], [7.98, -14.99, 16.41, 0.66], [7.55, -14.84, 15.43, 0.66],
      [7.68, -14.86, 14.44, 0.66], [8.22, -15.01, 13.76, 0.66], [8.96, -15.22, 13.31, 0.66], [9.72, -15.45, 13.31, 0.66], [10.39, -15.66, 14.04, 0.66]],
    // 7: before the fifth, over the rim
    [[-8.78, -3.28, -23.48, 0.65], [-9.1, -3.18, -22.63, 0.65], [-9.78, -3.15, -22.35, 0.65], [-10.51, -3.03, -22.77, 0.65], [-10.99, -2.88, -23.41, 0.65], [-11.07, -2.9, -24.28, 0.65],
      [-10.64, -3.04, -25.1, 0.65], [-9.89, -3.21, -25.48, 0.65], [-9.14, -3.32, -25.23, 0.65], [-8.77, -3.35, -24.42, 0.65]],
    // 8: over the sixth, under the window
    [[-17.15, -2.05, -8.96, 0.5], [-17.16, -2, -8.15, 0.5], [-17.63, -2.08, -7.55, 0.5], [-18.33, -2.24, -7.32, 0.5], [-19.05, -2.43, -7.56, 0.5], [-19.59, -2.58, -8.19, 0.5],
      [-19.68, -2.62, -9.01, 0.5], [-19.2, -2.54, -9.58, 0.5], [-18.46, -2.38, -9.71, 0.5], [-17.71, -2.19, -9.55, 0.5]],
    // 9: low over a mound of the western flat
    [[-21.31, -6.18, -2.55, 0.38], [-21.58, -6.18, -2.05, 0.38], [-22.19, -6.18, -1.75, 0.38], [-22.92, -6.17, -1.71, 0.38], [-23.57, -6.17, -1.95, 0.38], [-23.75, -6.18, -2.47, 0.38],
      [-23.38, -6.19, -2.96, 0.38], [-22.79, -6.27, -3.3, 0.38], [-22.06, -6.31, -3.38, 0.38], [-21.48, -6.18, -3.08, 0.38]],
    // 10: in the deep bay
    [[6.2, -12.82, -20.04, 0.75], [5.87, -12.82, -19.18, 0.75], [5.19, -12.71, -18.47, 0.75], [4.2, -12.54, -18.21, 0.75], [3.32, -12.36, -18.69, 0.75], [2.93, -12.22, -19.54, 0.75],
      [2.9, -12.17, -20.45, 0.75], [3.34, -12.22, -21.27, 0.75], [4.25, -12.36, -21.68, 0.75], [5.28, -12.55, -21.55, 0.75], [6.03, -12.72, -20.93, 0.75]],
    // 11: over the slope
    [[16.86, -20.72, -7.83, 0.8], [16.89, -20.26, -6.49, 0.8], [16.39, -19.31, -5.41, 0.8], [15.53, -18.28, -4.99, 0.8], [14.55, -17.5, -5.16, 0.8], [13.6, -17.19, -5.62, 0.8],
      [12.87, -16.97, -6.43, 0.8], [12.34, -16.96, -7.52, 0.8], [12.27, -17.1, -8.8, 0.8], [12.66, -17.37, -10.05, 0.8], [13.5, -17.85, -11.02, 0.8], [14.32, -18.8, -11.37, 0.8],
      [15.26, -19.63, -11.01, 0.8], [16.09, -20.26, -10.14, 0.8], [16.52, -20.63, -9.05, 0.8]],
    // 12: between the wall and the slope
    [[14.55, -15.62, 4.1, 0.75], [14.3, -15.95, 5.27, 0.75], [13.53, -15.97, 6.12, 0.75], [12.64, -15.6, 6.33, 0.75], [11.84, -14.91, 6.02, 0.75], [11.08, -14.02, 5.17, 0.75],
      [10.7, -13.38, 4.01, 0.75], [10.92, -13.02, 2.85, 0.75], [11.67, -13.11, 2.21, 0.75], [12.6, -13.41, 2.16, 0.75], [13.55, -13.98, 2.33, 0.75], [14.32, -14.8, 2.99, 0.75]],
    // 13: over the northern rim
    [[-0.57, -3.3, 22.75, 0.7], [-0.91, -3.33, 23.47, 0.7], [-1.67, -3.12, 24, 0.7], [-2.67, -2.59, 24.22, 0.7], [-4.17, -2.49, 24.11, 0.7], [-5.27, -2.46, 23.54, 0.7],
      [-5.36, -2.55, 22.83, 0.7], [-4.8, -2.59, 22.15, 0.7], [-3.98, -2.58, 21.58, 0.7], [-2.87, -2.81, 21.26, 0.7], [-1.67, -2.99, 21.42, 0.7], [-0.84, -3.16, 21.99, 0.7]],
    // 14: low over a mound in the north
    [[-14.6, -5.2, 20.04, 0.38], [-14.99, -5.34, 20.41, 0.38], [-15.62, -5.37, 20.52, 0.38], [-16.23, -5.37, 20.16, 0.38], [-16.49, -5.23, 19.59, 0.38], [-16.44, -5.18, 18.99, 0.38],
      [-16.06, -5.18, 18.59, 0.38], [-15.4, -5.17, 18.56, 0.38], [-14.77, -5.17, 18.91, 0.38], [-14.47, -5.18, 19.48, 0.38]],
    // 15: over the southwestern flat
    [[-20.52, -6.29, -17.94, 0.7], [-20.69, -5.94, -17.15, 0.7], [-21.5, -5.2, -16.76, 0.7], [-22.67, -4.8, -16.79, 0.7], [-23.71, -4.78, -17.21, 0.7], [-24.44, -5.35, -18.11, 0.7],
      [-24.44, -5.97, -18.71, 0.7], [-23.9, -6.26, -19.34, 0.7], [-22.9, -6.41, -19.57, 0.7], [-21.88, -6.48, -19.27, 0.7], [-21.05, -6.44, -18.7, 0.7]],
    // 16: low over the mounds by the rim
    [[-7.86, -3.57, -2.85, 0.38], [-8.37, -3.42, -2.61, 0.38], [-9.02, -3.14, -2.72, 0.38], [-9.77, -3.01, -3.09, 0.38], [-10.28, -3.19, -3.61, 0.38], [-10.45, -3.6, -4.06, 0.38],
      [-10.06, -3.51, -4.33, 0.38], [-9.28, -3.43, -4.23, 0.38], [-8.55, -3.39, -3.93, 0.38], [-7.95, -3.46, -3.4, 0.38]],
    // 17: over the flat by the rim
    [[-4.82, -2.69, -12.57, 0.7], [-5.17, -2.86, -11.55, 0.7], [-5.89, -2.78, -10.74, 0.7], [-6.85, -2.99, -10.21, 0.7], [-7.88, -3.47, -10.31, 0.7], [-8.41, -3.85, -11.25, 0.7],
      [-8.36, -3.67, -12.38, 0.7], [-8.07, -3.13, -13.43, 0.7], [-7.55, -2.48, -14.3, 0.7], [-6.59, -2.35, -14.72, 0.7], [-5.63, -2.39, -14.44, 0.7], [-4.98, -2.59, -13.64, 0.7]],
  ].map((C) => seaRoute(C, 0.9)),
  // small rounds just over the floor: the middle of the animal is never more than half a metre over it
  cooperoceras: [
    [[-17.81, -5.88, 15], [-18.98, -5.88, 14.9], [-19.74, -5.95, 13.75], [-19.81, -5.92, 12.44], [-19.12, -5.95, 11.69], [-18.26, -5.91, 11.11], [-17, -5.86, 11.43], [-16.87, -5.81, 12.97],
      [-17.31, -5.85, 13.93]],
    [[-12.51, -6.42, 25.25], [-12.93, -6.5, 26.27], [-13.6, -6.52, 26.86], [-14.28, -6.49, 26.62], [-14.64, -6.4, 25.55], [-14.11, -6.32, 24.32], [-13.51, -6.31, 23.76],
      [-12.75, -6.3, 23.03], [-12.19, -6.34, 23.86]],
    [[-13.9, -7.86, -13.6], [-15.15, -7.89, -13.62], [-15.92, -7.99, -14.08], [-15.84, -8.08, -14.76], [-15.57, -8.03, -15.48], [-14.53, -8.04, -16.28], [-13.18, -7.61, -16.12],
      [-12.83, -7.75, -15.44], [-12.39, -7.65, -14.92], [-12.6, -7.92, -14.09]],
    [[-22.24, -6.21, 21.64], [-22, -6.03, 20.87], [-21.68, -6.01, 20.17], [-20.84, -6.12, 19.92], [-20.02, -6.11, 20.29], [-19.75, -6.17, 21.14], [-20.31, -6.18, 21.77],
      [-20.84, -6.24, 22.29], [-21.83, -6.33, 22.53]],
    [[-25.24, -6.24, 16.01], [-25.75, -6.25, 14.96], [-24.63, -6.13, 14.14], [-23.46, -6.14, 14.37], [-22.5, -6.16, 14.63], [-22, -6.1, 15.52], [-22.51, -6.13, 16.56],
      [-23.66, -6.15, 17.13], [-24.65, -6.17, 16.64]],
    [[-27.41, -7.39, -6.51], [-28.16, -7.44, -6.96], [-27.97, -7.51, -8.02], [-27.05, -7.49, -8.67], [-26.15, -7.51, -8.88], [-25.47, -7.51, -8.54], [-25.13, -7.42, -7.87],
      [-25.04, -7.28, -6.89], [-25.86, -7.27, -6], [-26.81, -7.35, -6.21]],
    [[-24.11, -6.61, 28.55], [-24.88, -6.62, 28.08], [-24.63, -6.56, 27.2], [-23.99, -6.44, 26.83], [-23.38, -6.48, 26.37], [-22.56, -6.53, 26.65], [-22.43, -6.56, 27.51],
      [-22.72, -6.61, 28.23], [-23.38, -6.61, 28.54]],
    [[-17.09, -7, -3.87], [-17.99, -6.93, -3.29], [-18.96, -6.92, -3.32], [-19.43, -6.99, -4.05], [-19.63, -7.11, -4.82], [-19.67, -7.25, -5.91], [-18.71, -7.27, -6.61],
      [-17.81, -7.28, -6.11], [-17.26, -7.2, -5.62], [-16.73, -7.06, -4.88]],
    [[-18.04, -6.07, 6.18], [-18.42, -6.05, 6.76], [-19.03, -6.06, 7.4], [-19.96, -6.16, 7.23], [-20.14, -6.2, 6.31], [-20.09, -6.15, 5.65], [-19.97, -6.22, 4.85], [-19.2, -6.17, 4.45],
      [-18.4, -6.16, 4.76], [-17.91, -6.1, 5.42]],
    [[-25.25, -6.19, 12.65], [-26.03, -6.3, 12.39], [-26.5, -6.35, 11.69], [-26.76, -6.37, 10.96], [-26.61, -6.38, 10.24], [-26.18, -6.39, 9.69], [-25.44, -6.38, 9.55],
      [-24.91, -6.33, 10.34], [-24.96, -6.28, 11.13], [-24.87, -6.24, 11.88]],
    [[-20.14, -8.17, -20.45], [-21.07, -8.17, -20.43], [-21.75, -8.08, -21.08], [-21.9, -8.05, -21.94], [-21.5, -8.06, -22.59], [-20.9, -8.01, -23.22], [-19.9, -7.98, -23.07],
      [-19.74, -8.04, -22.04], [-19.83, -8.16, -21.31]],
    [[-25.84, -7.97, -19.56], [-26.07, -7.88, -20.32], [-25.87, -7.92, -20.99], [-25.35, -7.93, -21.41], [-24.56, -7.88, -21.62], [-23.81, -7.94, -21], [-23.91, -8.01, -20.13],
      [-24.09, -7.99, -19.54], [-24.4, -7.95, -18.79], [-25.27, -7.99, -18.82]],
    [[-18.26, -6.48, 26.44], [-19.4, -6.53, 26.69], [-20.2, -6.42, 25.65], [-19.88, -6.32, 24.49], [-19.68, -6.27, 23.59], [-19.05, -6.2, 22.55], [-17.89, -6.19, 22.79],
      [-17.26, -6.31, 23.84], [-17.08, -6.45, 24.92], [-17.5, -6.51, 25.83]],
    [[-11.59, -5.94, 20.09], [-12.2, -5.97, 19.16], [-12.13, -5.88, 18.09], [-11.1, -5.83, 18.09], [-10.32, -5.78, 18.42], [-9.29, -5.51, 18.94], [-9.15, -5.51, 20.07],
      [-9.93, -5.88, 20.53], [-10.75, -5.95, 20.62]],
    [[-18.01, -6.72, 29.54], [-18.49, -6.8, 30.51], [-19.24, -6.8, 30.94], [-19.96, -6.79, 30.76], [-20.38, -6.66, 30.08], [-20.73, -6.62, 29.24], [-20.57, -6.64, 28.06],
      [-19.65, -6.61, 27.82], [-19.03, -6.63, 28.28], [-18.38, -6.61, 28.59]],
    [[-26.8, -6.62, 0.66], [-26.56, -6.87, -0.17], [-25.76, -6.82, -0.41], [-25.1, -6.87, -0.32], [-24.24, -6.8, -0.23], [-23.8, -6.72, 0.61], [-24.42, -6.67, 1.32], [-25.05, -6.67, 1.63],
      [-25.77, -6.63, 1.84], [-26.47, -6.61, 1.44]],
    [[-13.97, -5.44, 6.13], [-13.88, -5.79, 5.22], [-13.54, -5.77, 4.4], [-12.7, -5.93, 3.95], [-11.64, -6.01, 3.93], [-10.81, -5.94, 4.63], [-11.14, -5.84, 5.67], [-11.75, -5.85, 6.27],
      [-12.4, -5.78, 7.09], [-13.58, -5.75, 7.13]],
    [[-27.01, -7.31, -30.07], [-27.09, -7.21, -30.92], [-27.05, -7.12, -31.57], [-26.66, -7.15, -32.04], [-25.93, -7.16, -31.97], [-25.16, -7.31, -31.46], [-24.87, -7.43, -30.57],
      [-25.27, -7.4, -30.07], [-25.58, -7.43, -29.62], [-26.27, -7.4, -29.32]],
    [[-18.56, -7.62, -29.98], [-19.14, -7.49, -31.15], [-18.98, -7.42, -32.06], [-18.29, -7.34, -32.49], [-17.11, -7.19, -32.51], [-16.14, -6.46, -31.23], [-16.36, -6.53, -30.26],
      [-16.43, -6.14, -29.33], [-17.39, -6.74, -28.96]],
    [[-18.2, -8.02, -15.69], [-18.96, -7.95, -15.5], [-19.66, -8.02, -15.83], [-19.94, -8.09, -16.56], [-19.53, -8.12, -17.38], [-18.62, -8.13, -17.45], [-17.95, -8.11, -17.32],
      [-17.1, -8.07, -16.96], [-17.36, -8.06, -16.06]],
    [[-13.09, -7.21, -7.87], [-13.01, -7.41, -8.63], [-12.99, -7.54, -9.32], [-12.42, -7.59, -10.14], [-11.6, -7.52, -9.92], [-11.24, -7.34, -9.34], [-11.13, -6.9, -8.66],
      [-11.6, -6.49, -8.02], [-12.39, -6.72, -7.56]],
    [[-14.3, -7.49, -8.98], [-14.95, -7.48, -8.51], [-15.45, -7.38, -8.24], [-16.15, -7.42, -8.03], [-16.74, -7.49, -8.53], [-16.8, -7.48, -9.28], [-16.46, -7.22, -9.91],
      [-15.82, -7.6, -10.09], [-15.21, -7.65, -10.05], [-14.44, -7.63, -9.79]],
    [[-19.18, -6.33, 2.57], [-19.72, -6.02, 3.23], [-20.54, -6.14, 3.11], [-21.1, -6.3, 2.65], [-21.28, -6.48, 1.97], [-21.05, -6.58, 1.34], [-20.63, -6.55, 0.67], [-19.77, -6.55, 0.47],
      [-19.33, -6.5, 1.2], [-19.31, -6.44, 1.85]],
    [[-7.53, -4.46, 24.54], [-8.35, -4.79, 24.37], [-8.96, -5.36, 23.8], [-9.16, -5.41, 22.97], [-9.01, -5.36, 21.97], [-8.08, -4.97, 21.5], [-7.28, -4.35, 22.1], [-6.75, -4.35, 22.6],
      [-6.13, -4.21, 23.39], [-6.55, -3.81, 24.35]],
    [[-10.47, -3.19, -29.84], [-11.29, -2.64, -29.33], [-11.94, -2.98, -29.32], [-12.65, -3.5, -29.45], [-12.64, -3.55, -30.45], [-12.04, -3.15, -31.1], [-11.46, -3.29, -31.67],
      [-10.71, -3.15, -31.62], [-10.3, -3.07, -30.91]],
    [[-8.35, -6.14, 1.34], [-8.56, -6.08, 2.35], [-9.24, -6.02, 3.03], [-9.87, -6.07, 2.38], [-10.11, -6.15, 1.61], [-10.42, -6.23, 0.61], [-9.84, -6.27, -0.28], [-9.08, -6.27, -0.04],
      [-8.55, -6.21, 0.44]],
    [[-8.45, -3.86, 10.85], [-8.49, -4.13, 9.8], [-8.03, -4.33, 9.39], [-7.61, -3.88, 8.81], [-6.7, -3.56, 9.22], [-6.43, -3.43, 10.35], [-6.52, -3.62, 11.16], [-6.95, -3.81, 11.67],
      [-7.71, -3.97, 11.57]],
    [[-13.01, -7, 31.01], [-13.1, -6.99, 30.36], [-13.18, -6.94, 29.81], [-12.89, -6.81, 29.22], [-12.24, -6.67, 29.02], [-11.59, -6.45, 29.23], [-11.34, -6.33, 29.84],
      [-11.57, -6.48, 30.4], [-11.78, -6.71, 30.95], [-12.4, -7.02, 31.44]],
    [[-27.9, -6.63, 30.54], [-28.13, -6.61, 29.75], [-27.6, -6.55, 28.98], [-26.67, -6.59, 28.66], [-26, -6.6, 29.22], [-25.78, -6.66, 29.88], [-25.59, -6.68, 30.79],
      [-26.47, -6.66, 31.38], [-27.31, -6.68, 30.96]],
    [[-17.2, -5.97, 18.56], [-18.08, -5.93, 18.99], [-18.65, -6.01, 18.45], [-18.75, -6.01, 17.87], [-18.87, -5.98, 17.26], [-18.36, -5.95, 16.6], [-17.52, -5.91, 16.39],
      [-16.81, -5.92, 16.61], [-16.66, -5.95, 17.25], [-16.9, -5.91, 17.84]],
    [[-23.45, -6.25, 9.68], [-23.64, -6.28, 9.04], [-23.52, -6.24, 8.31], [-22.98, -6.26, 7.67], [-22.18, -6.18, 7.21], [-21.4, -6.18, 7.42], [-21.46, -6.1, 8.29], [-21.71, -6.12, 8.94],
      [-22, -6.08, 9.79], [-22.89, -6.13, 10.21]],
    [[10.56, -16.61, 21.75], [9.6, -15.95, 22.43], [8.47, -15.32, 22.78], [8.3, -15.29, 21.9], [9.09, -16.19, 20.91], [9.71, -16.25, 19.98], [10.89, -16.66, 19.27], [11.37, -17.08, 19.91],
      [11.2, -16.63, 20.82]],
    [[-27.78, -6.51, 7.23], [-28.01, -6.59, 6.43], [-27.68, -6.61, 5.67], [-27.28, -6.67, 4.87], [-26.35, -6.52, 4.29], [-25.68, -6.42, 4.95], [-25.68, -6.35, 5.8], [-25.55, -6.39, 6.54],
      [-26.05, -6.45, 7.4], [-27, -6.47, 7.59]],
    [[-23.31, -7.21, -4.64], [-23.74, -7.25, -5.25], [-23.55, -7.26, -6.09], [-22.84, -7.33, -6.75], [-21.91, -7.33, -6.69], [-21.63, -7.33, -5.88], [-21.47, -7.27, -5.19],
      [-21.7, -7.16, -4.19], [-22.72, -7.15, -4.1]],
    [[-18.94, -7.29, -25.77], [-18.81, -7.03, -24.84], [-19.51, -7.58, -24.24], [-20.33, -8.03, -24.48], [-20.89, -7.99, -25.01], [-21.07, -7.94, -25.78], [-20.89, -7.81, -26.55],
      [-20.39, -7.66, -27.35], [-19.49, -7.79, -27.31], [-19.13, -7.51, -26.43]],
    [[-1.02, -15.65, -25.4], [-0.53, -15.56, -26.07], [-0.15, -15.97, -26.81], [0.7, -16.19, -26.94], [1.11, -16.57, -25.97], [1.08, -16.84, -25.07], [0.67, -17.06, -24.38],
      [-0.01, -16.87, -24.12], [-0.84, -16.36, -24.34]],
    [[-15.1, -6.29, 1.01], [-15.93, -6.43, 0.88], [-16.64, -6.53, 0.61], [-16.94, -6.51, -0.13], [-16.7, -6.6, -0.99], [-15.86, -6.67, -1.43], [-15.16, -6.46, -0.93],
      [-14.66, -6.38, -0.46], [-14.28, -5.7, 0.41]],
    [[-7.23, -3.88, 16.8], [-7.97, -4.17, 17.01], [-8.65, -4.54, 16.4], [-8.71, -4.61, 15.45], [-8.19, -4.57, 14.76], [-7.42, -4.21, 14.81], [-6.69, -3.76, 14.97], [-5.99, -3.71, 15.73],
      [-6.51, -3.69, 16.58]],
    [[5.76, -15.42, -11.17], [5.61, -14.9, -11.85], [5.85, -14.91, -12.54], [6.43, -14.92, -13.03], [7.2, -14.66, -13.42], [7.99, -15.18, -13.16], [7.88, -15.47, -12.29],
      [7.53, -15.87, -11.7], [7.19, -15.92, -10.96], [6.33, -15.55, -10.64]],
    [[-6.66, -5.57, -0.21], [-7.35, -5.95, -1.26], [-6.45, -5.16, -2.42], [-5.04, -4.12, -2.4], [-4.03, -3.67, -2.27], [-2.98, -3.17, -1.77], [-2.9, -3.25, -0.61], [-3.66, -3.89, 0.46],
      [-4.93, -4.73, 0.91], [-5.93, -5.37, 0.39]],
  ].map((C) => seaRoute(C.map((c) => [...c, 1]), 0.7)),
};
// (of each path: o, where its points begin in SEA_P; n, how many they are; h, the metres from one to the next)
{ let o = 0; for (const w of Object.values(SEA_WAYS).flat()) { w.o = o + 1; o += w.n + 4; w.room = min(...w.P.filter((_, i) => i > 3 && i % 4 === 3)); } }
const SEA_P = new Float32Array(Object.values(SEA_WAYS).flat().flatMap((w) => w.P));
// (the shaders read the same numbers from a buffer, which the engine fills with them once)
ERA.table = SEA_P;

// What the motion of the swimmers needs between calls (nothing in a frame allocates). 0 to 8: a path at a point, see seaAt; 10, 11: the room there and how it changes
const SK = new Float64Array(16);
// The path that begins at o in SEA_P and has n points, at SK[9] (0 to n, in points): its place into SK[0..2], the way it goes there (by SK[9]) into SK[3..5], how it bends
// (twice by SK[9]) into SK[6..8], the room into SK[10] and how the room changes (by SK[9]) into SK[11]. seaPathF of the shaders
const seaAt = (o, n) => {
  let k = floor(SK[9]); if (k > n - 1) k = n - 1; if (k < 0) k = 0;
  const f = SK[9] - k, e = 1 - f, j = (o + k) * 4, P = SEA_P;
  const b0 = e * e * e / 6, b1 = (3 * f * f * f - 6 * f * f + 4) / 6, b2 = (3 * (f + f * f - f * f * f) + 1) / 6, b3 = f * f * f / 6;
  const d0 = -e * e / 2, d1 = (3 * f * f - 4 * f) / 2, d2 = (2 * f + 1 - 3 * f * f) / 2, d3 = f * f / 2;
  for (let q = 0; q < 3; q++) {
    const A = P[j + q], B = P[j + 4 + q], C = P[j + 8 + q], D = P[j + 12 + q];
    SK[q] = b0 * A + b1 * B + b2 * C + b3 * D; SK[3 + q] = d0 * A + d1 * B + d2 * C + d3 * D; SK[6 + q] = e * A + (3 * f - 2) * B + (1 - 3 * f) * C + f * D;
  }
  const A = P[j + 3], B = P[j + 7], C = P[j + 11], D = P[j + 15];
  SK[10] = b0 * A + b1 * B + b2 * C + b3 * D; SK[11] = d0 * A + d1 * B + d2 * C + d3 * D;
};
// What the clocks are made of: the twins of the functions of that name in S_SEA below (change one, change the other).
// (seaTurns of the shader needs no twin: JavaScript counts with 16 digits, t * k loses nothing there)
const seaFr = (x) => x - floor(x);
const seaQ = (x) => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * x * (10 + x * (6 * x - 15)); };
// seaH: a number from 0 to 1 from a seed, exactly as the shader gets it from fract(s * K): there the product is rounded to a float first. seaHN: a whole number from 0 to n - 1 from it
const seaH = (s, K) => { const p = Math.fround(s * Math.fround(K)); return p - floor(p); };
const seaHN = (s, K, n) => floor(Math.fround(seaH(s, K) * n));
// One jet of a shell is one cycle (x: 0 to 1). How fast it swims in it, as a part of its pace: it is pushed up to twice that in a tenth of the cycle and coasts down to less than half; its mean is 1.
// shJet: that; shGone: how much of a cycle it is ahead of an even pace by then
const shJet = (x) => 0.25 + 3.160916 * (exp(-2.5 * x) - 0.082085 - 0.917915 * exp(-19.2 * x));
const shGone = (x) => 3.160916 * ((1 - exp(-2.5 * x)) / 2.5 - 0.082085 * x - 0.047808 * (1 - exp(-19.2 * x))) - 0.75 * x;
// What the twins of the kinds write, for the scene time in GK[60]: 0..2 the middle of the animal, 3..5 the way it looks (its opening), 6 how sharply it turns, 7 how fast it is against its pace, 8 the phase
// of its jet, 9 how wide that is, 10 how far its arms are drawn together, 11 and 12 two angles of its pose, 13 its lean, 14 the metres it has swum, from 16 on its clocks. seaQaJs: that, as tools/motion.mjs wants it
const GK = new Float64Array(64);
const seaQaJs = (move) => (a, i, t, o) => {
  GK[60] = t; move(a, i);
  for (let q = 0; q < 6; q++) o[q] = GK[q];
  o[6] = GK[13]; o[7] = GK[8] / TAU; o[8] = GK[9]; o[9] = GK[10]; o[10] = GK[11]; o[11] = GK[12]; o[12] = GK[6]; o[13] = GK[14];
  for (let q = 0; q < 18; q++) o[14 + q] = GK[16 + q];
};
// how fast an animal goes on the mean of one jet round the time t (metres a second): half a jet before it to half a jet after it, beat(a, i) jets a second
const seaPace = (move, beat) => (a, i, t) => { const h = 0.5 / beat(a, i); GK[60] = t - h; move(a, i); const x = GK[0], y = GK[1], z = GK[2]; GK[60] = t + h; move(a, i); return hypot(GK[0] - x, GK[1] - y, GK[2] - z) / (2 * h); };
// for tools/motion.mjs --map: every path of SEA_WAYS by its kind, as points [x, z, y]
const qaPaths = () => ({
  ways: Object.entries(SEA_WAYS).map(([name, ws]) => ({ name, ways: ws.map((w) => Array.from({ length: w.n }, (_, k) => [w.P[k * 4 + 4], w.P[k * 4 + 6], w.P[k * 4 + 5]])) })),
  rings: [], views: ERA.views.map((v) => [v[0], v[2]]),
});

// ---------------------------------------------------------------- shaders
const S_SEA = /*wgsl*/`
// where the swimmers swim: the points of seaRoute (see there), one path after the other, before each the point that says how long it is
@group(0) @binding(9) var<uniform> SEA_P: array<vec4f, ${SEA_P.length / 4}>;
struct SeaAt { p: vec3f, d: vec3f, r: vec2f }
// (the piece of the path that begins at the point j of SEA_P, at f of the way to the next point: its place p, the way it goes there d by points, in r the room there and how it changes)
fn seaPathF(j: i32, f: f32) -> SeaAt {
  let e = 1. - f; let A = SEA_P[j]; let B = SEA_P[j + 1]; let C = SEA_P[j + 2]; let D = SEA_P[j + 3]; var r: SeaAt;
  let q = B + (e * e * e * (A - B) + (3. * (f + f * f - f * f * f) + 1.) * (C - B) + f * f * f * (D - B)) / 6.;
  let d = .5 * ((3. * f * f - 4. * f) * B + (2. * f + 1. - 3. * f * f) * C + f * f * D - e * e * A);
  r.p = q.xyz; r.d = d.xyz; r.r = vec2f(q.w, d.w); return r;
}
// a step from 0 to 1 over x = 0 to 1 that starts and ends without a bend
fn seaQ(x0: f32) -> f32 { let x = sat(x0); return x * x * x * (10. + x * (6. * x - 15.)); }
// fract(t * k): how far into its turn something is that turns k times a second, kept exact for hours: the whole seconds are multiplied with the first bits of k apart, where nothing is lost,
// and only what is left over is rounded. Q: a power of two with k * Q below 1024
fn seaTurns(t: f32, k: f32, Q: f32) -> f32 { let tH = floor(t); let kH = floor(k * Q) / Q; return fract(fract(tH * kH) + fract(tH * (k - kH)) + (t - tH) * k); }
// seaH: a number from 0 to 1 from a seed (never hs(): its sine is not the same in the zoo)
fn seaH(s: f32, K: f32) -> f32 { return fract(s * K); }
// an animal gives way to the viewer: c its place, r how far it keeps off, lv how much of that is level
fn dodge(c: vec3f, r: f32, lv: f32, h: f32) -> vec3f {
  let v = c - g.cam.xyz; let d = length(vec3f(v.x, max(abs(v.y) - h, 0.), v.z));
  return c + normalize(vec3f(v.x + 1e-4, v.y * (1. - lv), v.z)) * (.6 * r * (1. - ss(0., r, d)));
}
fn shJet(x: f32) -> f32 { return .25 + 3.160916 * (exp(-2.5 * x) - .082085 - .917915 * exp(-19.2 * x)); }
fn shGone(x: f32) -> f32 { return 3.160916 * ((1. - exp(-2.5 * x)) / 2.5 - .082085 * x - .047808 * (1. - exp(-19.2 * x))) - .75 * x; }
// what tools/motion.mjs reads of an animal: its place, the way it looks, how sharply it turns, its speed, the phase and the width of its jet, its arms, its pose, its lean, the metres swum
struct ShMove { p: vec3f, T: vec3f, kl: f32, vr: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32 }
struct ShP { p: vec3f, n: vec3f }
// How far a limb has turned by the part u of its length (0 its root, 1 its tip), in radians: evenly (k.x), more and more to the tip (k.y), and a wave that runs out along it (k.z how wide, k.w its phase)
fn shTurn(k: vec4f, u: f32) -> f32 { let v = u * u; return k.x * u + k.y * (v + .8 * v * v * u) + k.z * (sin(k.w + 5.4 * u) - sin(k.w)); }
// The place l (and the way n) on a limb built straight along z and L long, bent along its whole length: kx aside (to u x d), ky outward (to u); then set on its root P, d its way, u its outward side
fn shLimb(l: vec3f, n: vec3f, P: vec3f, d: vec3f, u: vec3f, L: f32, kx: vec4f, ky: vec4f) -> ShP {
  let U = max(l.z, 0.) / L; var q = vec3f(0.); for (var i = 0; i < 8; i++) { let w = (f32(i) + .5) / 8. * U; let a = shTurn(kx, w); let b = shTurn(ky, w); q += vec3f(sin(a) * cos(b), sin(b), cos(a) * cos(b)); }
  let a = shTurn(kx, U); let b = shTurn(ky, U); let T = vec3f(sin(a) * cos(b), sin(b), cos(a) * cos(b)); let X = vec3f(cos(a), 0., -sin(a)); let Y = cross(T, X);
  let e = q * (l.z / 8.) + X * l.x + Y * l.y; let m = X * n.x + Y * n.y + T * n.z; let v = cross(u, d); var o: ShP; o.p = P + v * e.x + u * e.y + d * e.z; o.n = v * m.x + u * m.y + d * m.z; return o;
}
// the mottling of the detail texture, asked so that it may stand in a branch: w is how wide a pixel is in it (1: the whole picture). shTri: laid on from three sides, px how wide a pixel is on the thing
fn shT(uv: vec2f, w: f32) -> vec4f { return textureSampleLevel(tD, sR, uv, log2(max(w * 1024., 1.))); }
fn shTri(p: vec3f, n: vec3f, s: f32, px: f32) -> vec4f { var w = pow(abs(n), vec3f(4.)); w /= w.x + w.y + w.z; return shT(p.zy * s, px * s) * w.x + shT(p.xz * s, px * s) * w.y + shT(p.xy * s, px * s) * w.z; }
// The light on a thing that swims here, the same as on what stands (fsBryo): alb its colour, N the way its skin looks with its relief, ns without, ao how open the place is, th how much of the sun comes through it,
// gl how wet it shines. What swims is seen from below too, against the bright window: then it is dark before it
fn shLit(wp: vec3f, N: vec3f, ns: vec3f, alb: vec3f, ao: f32, th: f32, gl: f32) -> vec3f {
  let dist = length(wp - g.cam.xyz); let z = zone(wp); let v1 = vol(wp + ns * .3); let L = g.sun.xyz; let E = sunE(wp.y, z) * shadow9(wp + ns * .03); let nl = dot(N, L); let V = normalize(g.cam.xyz - wp);
  let ca = .10 + caus(wp, dist) * 2.5; let up = (wp.y - g.cam.y) / max(dist, .01); let dk = 1. - .45 * ss(.25, .85, up);
  var c = alb * (E * ca * (sat(nl) + th * sat(.4 - nl)) + (amb(wp, N, v1.g, z) + side(wp, N, sat((v1.r - .3) * 1.4), z) * .5 + BACK * (1.15 - .35 * N.y)) * ao) * dk;
  let H = normalize(V + L); let fr = pow(1. - sat(dot(N, V)), 4.); c += (E * ca * pow(sat(dot(N, H)), 26.) * .10 + amb(wp, vec3f(0., 1., 0.), v1.g, z) * fr * .22) * gl * ao; return c;
}
`;
