// ============================================================================
// permian: Cooperoceras, a relative of the nautilus with two rows of hollow spines
// ============================================================================
// Step 5 of docs/briefs/permian-plan.md. Sources for every number: docs/research/permian/cooperoceras.md (the best shell, measured on its picture, and the Treatise). The shell is 116 mm across; the unit of the mesh.
// Its turns touch, and the middle is open right through. From the middle of the coil to the outer edge 71, 57, 43, 31, 20 mm at 0, a quarter, a half, three quarters and one turn back; the turn there is 52, 43,
// 30, 20, 9 high, and a wedge: 59 wide at the opening, widest near its flat outer side, which has a shallow groove. About 22 ribs on the last half turn, on the inner half of the side only.
// Spines in pairs, 11 on the last turn, up to 50 mm long, 7 thick at the root and 4 at the tip, out to the sides and bent back; the last four worn short, with slanting ends; some broken, on each animal others.
// Estimates: its soft body (that of the living nautilus: a hood, 17 arms in sheaths on each side of which mostly the tips are seen, an eye with a pinhole and no lens, the funnel in the notch), its colour (none
// is known: plain horn, its lines of growth a little lighter and darker, no bands), how it moved (slow: its spines brake it; one jet in about two seconds), and that it lived on the reef itself. What is
// known: it swam so low that its last spines wore off
const CO_T = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.7], CO_RO = [0.612, 0.491, 0.371, 0.267, 0.172, 0.126, 0.106, 0.098], CO_H = [0.448, 0.371, 0.259, 0.172, 0.078, 0.034, 0.013, 0.004];
const coTab = (L, u) => { u = clamp(u, 0, 1.7); let i = 0; while (i < 6 && CO_T[i + 1] < u) i++; const k = (j) => L[clamp(j, 0, 7)], f = (u - CO_T[i]) / (CO_T[i + 1] - CO_T[i]), m0 = i ? (k(i + 1) - k(i - 1)) / 2 : k(1) - k(0), m1 = (k(i + 2) - k(i)) / 2; return k(i) + f * (m0 + f * (-3 * k(i) + 3 * k(i + 1) - 2 * m0 - m1 + f * (2 * k(i) - 2 * k(i + 1) + m0 + m1))); };
const CO_C = { G: 2.4, R: 0.612, ru: 0.164, at: -0.61, W: 0.254, e: (h) => 0.03 * sin(PI * clamp(h, 0, 1)) - 0.25 * amEase(0.66, 1, h),
  sec: [[0, 0.03], [0.26, 0.0], [0.42, 0.04], [0.54, 0.17], [0.67, 0.36], [0.81, 0.57], [0.93, 0.74], [1, 0.86], [0.97, 0.94], [0.83, 0.99], [0.52, 1.0], [0.2, 0.985], [0, 0.972]] };
// a place on it: ph back from the opening (radians), x to the side (1: half as wide as the turn), h from its inner (0) to its outer side (1)
const coAt = (ph, x, h) => { const u = ph / TAU, H = coTab(CO_H, u), r = coTab(CO_RO, u) - H * (1 - h), t = CO_C.at - ph; return [x * H * 0.567, r * sin(t), r * cos(t)]; };
// the spines of one side: how far back each stands (degrees), how long it is (mm). (The last one stands where the hood of the living animal lay: that it was a stump by then is an estimate, in the best shell half of all are; those before it lie under the hood)
const CO_SP = [[14, 27], [36, 34], [59, 40], [83, 47], [109, 51], [136, 50], [165, 46], [197, 40], [233, 33], [274, 24], [318, 7]];
// ---- the soft body: that of the living nautilus, measured on four side views (docs/research/permian/cooperoceras.md, "The head of a living nautilus"), as parts of the height of the opening, and set into this opening, which is as high as 0.448.
// Seen from the side the head is a wedge that goes on where the shell ends: the hood is its roof, from a low tip in front up to the shell; its lower edge runs nearly level; under that edge, without a gap, the eye, right at the lip; in front of the
// eye the sheaths, pressed together, from the lip to the tip. From the front: the hood as wide as the opening, blunt and hardly narrower at its front edge, narrow only where it climbs the older turn; the sheaths in two bundles, left and right;
// between and under them the funnel, two thirds as wide as the opening. No neck and no bare cheek anywhere. All places here are [up, ahead] in the plane of the coil
const coLine = (P) => { const L = curve(P, 48); return (u) => { const s = clamp(u, 0, 1) * 48, i = min(floor(s), 47), f = s - i; return L[i].map((v, q) => mix(v, L[i + 1][q], f)); }; };
// how wide the section of a turn is (half, 1: its widest) at the height h
const coW = (h) => { const S = CO_C.sec; h = clamp(h, 0, 0.86); let i = 1; while (i < 6 && S[i + 1][1] < h) i++; return mix(S[i][0], S[i + 1][0], clamp((h - S[i][1]) / (S[i + 1][1] - S[i][1]), 0, 1)); };
// keeps a place out of the older turn of the shell, which the hood lies against: m the gap
const coOff = ([x, y, z], m) => {
  const r = hypot(y, z); let ph = CO_C.at - Math.atan2(y, z); ph += TAU * (ph < 0.6 ? 1 : 0); if (ph < 3.2 || ph > 6.9) return [x, y, z]; const u = ph / TAU, R = coTab(CO_RO, u), H = coTab(CO_H, u), w = coW((r - R + H) / H) * H * 0.567 + m;
  if (r > R + m || r < R - H || abs(x) > w) return [x, y, z]; if (w - abs(x) < R + m - r) return [x < 0 ? -w : w, y, z]; const k = (R + m) / r; return [x, y * k, z * k];
};
// the head inside all that: its top, its bottom, half its width, from the lip on
const CO_IN = coLine([[-0.094, 0.134, -0.400, 0.440, 0.225], [-0.050, 0.215, -0.395, 0.465, 0.212], [-0.030, 0.290, -0.362, 0.490, 0.170], [-0.060, 0.385, -0.330, 0.528, 0.150], [-0.130, 0.475, -0.300, 0.560, 0.125], [-0.190, 0.540, -0.275, 0.580, 0.095]]);
const coIn = (s, a) => { const [ty, tz, by, bz, w] = CO_IN(s), c = cos(a), n = sin(a); return [w * (n < 0 ? -1 : 1) * pow(abs(n), 0.62), (ty + by) / 2 + (ty - by) / 2 * c, (tz + bz) / 2 + (tz - bz) / 2 * c]; };
// half its width where one sees [y, z] from the side
const coSide = (y, z) => { let b = 9, w = 0; for (let k = 0; k <= 50; k++) { const [ty, tz, by, bz, W] = CO_IN(k / 50), hy = (ty - by) / 2, hz = (tz - bz) / 2, py = y - (ty + by) / 2, pz = z - (tz + bz) / 2, l2 = hy * hy + hz * hz, c = (py * hy + pz * hz) / l2, d = abs(py * hz - pz * hy) / sqrt(l2) + max(abs(c) - 1, 0); if (d < b) { b = d; w = W * pow(max(1 - c * c, 0), 0.31); } } return w; };
// the lip of the opening, all the way round: a 0 at its inner side, PI at the notch; ins how far in from the shell, bk how far back from the lip (radians)
const coLip = (() => { const h = CO_C.sec.map(([x, v]) => [x, v]).reverse(), l = [0]; for (let i = 1; i < h.length; i++) l.push(l[i - 1] + hypot((h[i][0] - h[i - 1][0]) * 0.57, h[i][1] - h[i - 1][1])); return (a, ins, bk) => { const b = abs(a > PI ? a - TAU : a), w = (1 - b / PI) * l[l.length - 1]; let i = 0; while (i < l.length - 2 && l[i + 1] < w) i++; const f = clamp((w - l[i]) / (l[i + 1] - l[i]), 0, 1), x = mix(h[i][0], h[i + 1][0], f), v = mix(h[i][1], h[i + 1][1], f); return coAt(max(-CO_C.e(v), 0) + bk, (a > PI ? -1 : 1) * x * ins, 0.5 + (v - 0.5) * ins); }; })();
function coCore(m, far) {
  const M = far ? 10 : 36, rows = [], row = (f, id) => rows.push(Array.from({ length: M }, (_, i) => m.v(...f(TAU * i / M), id / 127)));
  // (the mantle: it lies against the shell inside, swells to a soft edge at the lip and folds back down to the head)
  for (const [ins, bk, id] of far ? [[0.93, 0.3, SB_MANT], [0.95, 0.0, SB_MANT]] : [[0.90, 0.5, SB_MANT], [0.93, 0.24, SB_MANT], [0.955, 0.08, SB_MANT], [0.965, 0.02, SB_MANT], [0.945, -0.012, SB_MANT], [0.905, -0.020, SB_MANT], [0.865, -0.006, SB_SKIN]]) row((a) => coLip(a, ins * (id === SB_MANT ? 1 + 0.008 * sin(9 * a + 2) : 1), bk), id);
  for (const s of far ? [0.3, 0.7, 1] : [0.05, 0.11, 0.18, 0.26, 0.36, 0.48, 0.60, 0.72, 0.84, 0.93, 1]) row((a) => { const k = 1 - amEase(0, 0.30, s), p = coIn(s, a), q = coIn(0, a), l = coLip(a, 0.84, 0.01); return p.map((v, c) => v + (l[c] - q[c]) * k); }, SB_SKIN);
  const e = CO_IN(1), c = m.v(0, (e[0] + e[2]) / 2, (e[1] + e[3]) / 2 + 0.01, SB_SKIN / 127), L = rows[rows.length - 1]; shGrid(m, rows, [0, 1, 0], true, far ? 3 : 10, 0); for (let i = 0; i < M; i++) m.tri(L[i], L[(i + 1) % M], c);
}
// The hood: one thick leathery shield from edge to edge, broad and blunt in front, flat on its back there, its sides steep; behind, a narrow part of it climbs the older turn, and below that it goes on to both sides along the flank of it. SB_HOOD + 8: its
// edge and its under side
const CO_RIDGE = coLine([[-0.196, 0.634], [-0.156, 0.596], [-0.096, 0.528], [-0.022, 0.441], [0.056, 0.345], [0.105, 0.262], [0.112, 0.208]]), CO_EDGE = coLine([[-0.216, 0.630], [-0.196, 0.565], [-0.164, 0.478], [-0.134, 0.395], [-0.116, 0.322], [-0.112, 0.262], [-0.098, 0.206]]), CO_HW = coLine([[0.098], [0.136], [0.158], [0.176], [0.190], [0.180], [0.128]]);
function coHood(m, far) {
  const V = far ? 6 : 26, U = far ? 5 : 26, th = 0.028, R = [], at3 = (u, v, k, dz) => {
    // v: -1 to 1 from edge to edge; k: how far in from its outer skin
    const [ry, rz] = CO_RIDGE(u), [ey, ez] = CO_EDGE(u), W = CO_HW(u)[0] - k, f = abs(v), sv = pow(sin(f * PI / 2), 0.92), g = amEase(0.35, 1, u), c = mix(pow(max(1 - pow(sv, 3.0), 0), 0.66), 0.66 * (1 - amEase(0.22, 0.80, sv)) + 0.34 * pow(max(1 - pow(sv, 3.0), 0), 0.66), g);
    const fold = k ? 0 : (-0.0045 * exp(-pow(sv / 0.06, 2)) + 0.0035 * exp(-pow((sv - 0.30) / 0.10, 2))) * amEase(0, 0.15, u) + (0.0030 * sin(u * 21 + v * 4) * sin(v * 13 + 1) - 0.0050 * exp(-pow((u - 0.60 - 0.10 * v * v) / 0.045, 2)) + 0.0030 * exp(-pow((u - 0.70 - 0.10 * v * v) / 0.06, 2))) * c, back = 0.020 * amEase(0.30, 0.75, f) * amEase(0.55, 1, u) + 0.042 * pow(f, 5) * amEase(0.22, 0, u);
    return coOff([W * sv * (v < 0 ? -1 : 1), ey + (ry - ey) * c - k * 0.9 * (c > 0.02 ? 1 : 0) + fold, ez + (rz - ez) * c - back + dz + 0.006 * sin(v * 7 + 0.6) * amEase(0.12, 0, u)], k ? 0.004 : 0.010);
  };
  const ring = (u, dz, k0) => { const q = [], P = (v, k, id, dy = 0) => { const p = at3(u, v, k, dz); q.push(m.v(p[0], p[1] + dy, p[2], id / 127)); }, e = (v) => 0.0035 * sin(u * 31 + 4 * v) + 0.0025 * sin(u * 67 + 2 * v);
    for (const sd of [-1, 1]) { const E = [[0.90, k0 + th, 8, 0.008], [0.97, k0 + th * 0.9, 8, -0.003], [1, k0 + th * 0.45, 7, -0.009]]; if (sd > 0) { for (let i = 0; i <= V; i++) { const v = -1 + 2 * i / V; P(v, k0, SB_HOOD + (k0 ? min(8, 4 + round(k0 * 300)) : round(6 * max(amEase(0.90, 1, abs(v)), amEase(0.92, 0.99, u), amEase(0.04, 0, u))))); } E.reverse(); } for (const [v, k, i, dy] of E) P(sd * v, k, SB_HOOD + i, dy + e(sd)); } return q; };
  if (!far) R.push(ring(0, -0.030, 0.020), ring(0, -0.004, 0.018), ring(0, 0.005, 0.011), ring(0, 0.0045, 0.004)); for (let j = 0; j <= U; j++) R.push(ring(j / U, 0, 0)); R.push(ring(1, -0.006, 0.006)); if (!far) R.push(ring(1, -0.004, 0.014), ring(0.96, 0, 0.022), ring(0.86, 0, 0.024));
  shGrid(m, R, [0, 1, 0], false, R.length >> 1, (V >> 1) + 3);
}
// The sheaths of one side: [from: up, ahead, to: up, ahead, aside, how thick]. The first ones lie on the head below the hood, each pressed against the next; some end early and turn out. The others fill the front, and one sees only their ends
const CO_SHE = [[-0.138, 0.384, -0.214, 0.605, 0.118, 0.0205], [-0.162, 0.382, -0.227, 0.632, 0.110, 0.0175], [-0.188, 0.380, -0.236, 0.572, 0.131, 0.0215], [-0.214, 0.364, -0.257, 0.634, 0.110, 0.0155], [-0.241, 0.346, -0.274, 0.540, 0.138, 0.0225], [-0.267, 0.346, -0.286, 0.612, 0.112, 0.0185], [-0.292, 0.354, -0.300, 0.566, 0.126, 0.0205], [-0.316, 0.352, -0.319, 0.596, 0.104, 0.0185], [-0.339, 0.362, -0.335, 0.545, 0.112, 0.0175],
  [-0.226, 0.49, -0.226, 0.628, 0.013, 0.0150], [-0.222, 0.49, -0.224, 0.640, 0.041, 0.0150], [-0.226, 0.49, -0.228, 0.615, 0.070, 0.0150], [-0.240, 0.49, -0.240, 0.622, 0.096, 0.0145], [-0.250, 0.49, -0.251, 0.612, 0.027, 0.0150], [-0.252, 0.49, -0.254, 0.626, 0.056, 0.0150], [-0.266, 0.49, -0.268, 0.604, 0.084, 0.0145], [-0.276, 0.49, -0.278, 0.598, 0.066, 0.0140]];
const coHs = (k) => { const q = sin(k * 78.233 + 4.1) * 4373.1; return q - floor(q); };
// gives where each ends: for the thin tip that comes out of it, see CO_TIP
function coSheaths(m, far) {
  const Q = []; CO_SHE.forEach(([y0, z0, y1, z1, xe, th], k) => { if (far && (k > 8 || k & 1)) return; for (const sd of [1, -1]) {
    const e = k * 2 + (sd < 0), h1 = coHs(e), h2 = coHs(e + 50), h3 = coHs(e + 100), on = k < 9, z2 = z1 + 0.030 * (h1 - 0.5), free = (on ? [0.006, 0.004, 0.022, 0.006, 0.034, 0.008, 0.024, 0.016, 0.020][k] : 0.004) * (0.7 + 0.6 * h2), x0 = on ? coSide(y0, z0) - (1.15 + 0.5 * h2) * th : xe * 1.1;
    const P = [0, 0.14, 0.3, 0.52, 0.76, 1].map((t) => { const y = mix(y0, y1, t) + 0.0065 * sin(5 * t + 6 * h3) - free * 0.5 * t * t * t * (h3 - 0.2), z = mix(z0, z2, t), w = on ? (t === 0 ? x0 : mix(coSide(y, min(z, 0.55)) + mix(-0.75, 0.45, amEase(0.05, 0.45, t)) * th, xe, amEase(0.35, 1, t))) : mix(x0, xe, t); return [sd * (w + free * amEase(0.62, 1, t) + 0.003 * sin(7 * t + 9 * h2)), y, z]; });
    const n = far ? 3 : 13, C = curve(P, n), S = far ? 4 : 9, R = [], pr = (t) => mix(0.72, 1, amEase(0, 0.3, t)) * (1 - 0.34 * amEase(0.55, 1, t)) * (1 + 0.05 * sin(t * 17 + 6 * h1)) * (0.92 + 0.18 * h3);
    const ring = (j, k1, bk, id) => { const c = C[j], t = shNrm(shSub(C[min(j + 1, n)], C[max(j - 1, 0)])), o0 = on ? [c[0], (c[1] + 0.235) * 0.6, 0] : [c[0] - 0.06, c[1] + 0.255, 0], o = shNrm(shAdd(o0, t, -shDot(o0, t))), b = shCrs(t, o), r = th * pr(j / n) * k1; R.push(Array.from({ length: S }, (_, i) => { const g = TAU * i / S, u = cos(g) * r * (on ? 1.16 : 1), v = sin(g) * r * (on ? 0.88 : 1); return m.v(...c.map((x, q) => x + b[q] * u + o[q] * v + t[q] * bk), (id < 0 ? SB_SHEATH + round(8 * clamp(0.52 - 0.55 * sin(g) + 0.5 * amEase(0.2, 0, j / n), 0, 1)) : id) / 127); })); return [c, t, o]; };
    let E; for (let j = 0; j <= n; j++) E = ring(j, 1, 0, -1); if (!far) { ring(n, 0.90, 0.004, SB_SHEATH + 2); ring(n, 0.66, 0.002, SB_SHEATH + 5); ring(n, 0.50, -0.006, SB_SHEATH + 8); } shGrid(m, R, E[2], true, 1, S >> 2); { const L = R[R.length - 1], c = m.v(...E[0].map((x, q) => x - 0.014 * E[1][q]), (SB_SHEATH + 8) / 127); for (let i = 0; i < S; i++) m.tri(L[i], L[(i + 1) % S], c); }
    const lg = k === 6 ? 0.24 : k === 8 ? 0.17 : (on ? 0.070 : 0.052) * (0.45 + 1.15 * h2) + 0.02; Q.push([[...E[0].map((x, q) => x - 0.020 * E[1][q]), lg + 0.02], [...E[1], 0.0068 * (0.85 + 0.3 * h1)], [...E[2], 0]]);
  } }); return Q;
}
// The eye: no ball and no lens, but a broad soft body that swells out from the side of the head on a short thick foot, under the edge of the hood, blunt below and wider above; in its middle a small dark hole, and from that a fine furrow down to
// its rim. CO_EY: its middle [aside, up, ahead], half its length and height
const CO_EY = [0.172, -0.166, 0.322, 0.060, 0.051];
function coEye(m, far) {
  const Q = far ? 8 : 32, [X, Y, Z, A, B] = CO_EY, pr = [[1.02, -0.050, SB_LID], [0.90, -0.030, SB_LID], [0.86, -0.016, SB_LID], [0.91, -0.005, SB_LID], [1.00, 0.004, SB_LID], [1.03, 0.012, SB_EYE], [1.00, 0.0195, SB_EYE], [0.92, 0.0255, SB_EYE], [0.80, 0.0300, SB_EYE], [0.64, 0.0335, SB_EYE], [0.48, 0.0355, SB_EYE], [0.34, 0.0365, SB_EYE], [0.24, 0.0360, SB_EYE], [0.185, 0.0335, SB_EYE], [0.160, 0.0270, SB_PIT], [0.140, 0.012, SB_PIT]].filter((_, i) => !far || [0, 5, 8, 15].includes(i));
  for (const sx of [1, -1]) {
    const rows = pr.map(([r, h, id]) => Array.from({ length: Q }, (_, q) => { const b = TAU * q / Q, c = cos(b), s = sin(b), dn = max(-s, 0), w = r * (1 - 0.15 * dn * dn) * (s > 0 ? 1 - 0.14 * s * s * s : 1) * (1 + (0.022 * sin(3 * b + 1 + sx) + 0.014 * sin(7 * b + 2 * sx)) * (r > 0.5 ? 1 : 0)), gr = h > 0.008 && id === SB_EYE && s < 0 ? exp(-pow(c * r / 0.070, 2)) : 0, x = X + h - 0.0085 * gr + 0.014 * c * r - 0.012 * s * r * r; return m.v(sx * x, Y + B * w * s, Z + A * w * c, id / 127); }));
    shGrid(m, rows, [sx, 0, 0], true, far ? 1 : 9, 0); const L = rows[rows.length - 1], c = m.v(sx * (X + 0.010), Y, Z, SB_PIT / 127); for (let i = 0; i < Q; i++) m.tri(L[i], L[(i + 1) % Q], c);
  }
}
// the funnel: where it comes out (in the notch, under the sheaths), which way, and what is up for it
const CO_TUBE = [[0, -0.392, 0.425, 0.165], [...shNrm([0, 0.28, 1]), 0.060], [...shNrm([0, -1, 0.28]), 0]];
let CO_Q = 0;
function meshCoop(v, far) {
  const m = new Mesh(), S0 = CO_C.sec, sec = far ? [0, 2, 4, 6, 7, 9, 12].map((i) => S0[i]) : curve(S0, 26), ring = [...sec, ...sec.slice(1, -1).reverse().map(([x, h]) => [-x, h])], hs = (k) => { const q = sin(k * 91.7 + v * 37.3) * 4373.1; return q - floor(q); };
  // (the wall of the shell swells out to each spine, at the corner and a little up the side: inside, a turn is a polygon)
  const sw = (ph, h) => { let b = 0; for (const [d] of CO_SP) { const q = (ph - d * PI / 180) / (0.10 + 0.012 * ph); if (q * q < 9) b += exp(-q * q); } return b * amEase(0.34, 0.80, h) * (1 - 0.7 * amEase(0.90, 1, h)); };
  const pt = (ph, [x, h], id) => { const b = sw(ph, h), p = coAt(ph, x * (1 + 0.085 * b), h), k = 1 + 0.022 * b; return m.v(p[0], p[1] * k, p[2] * k, id / 127); }, N = far ? 16 : 120, rows = [], in_ = [], r2 = [];
  for (let j = 0; j <= N; j++) { const ph = TAU * j / N; rows.push(ring.map((q) => pt(max(ph - CO_C.e(q[1]) * (1 - j / N), 0), q, ph < 0.6 ? SH_NEW : SH_OUT))); } const c0 = coAt(0, 0, 0.55), o3 = shNrm(shSub(coAt(0.9, 0, 1), coAt(0.9, 0, 0))); shGrid(m, rows, o3, true, round(N * 0.9 / TAU), sec.length - 1);
  const n2 = far ? 7 : 24; for (let j = 0; j <= n2; j++) { const ph = TAU * (1 + 0.68 * j / n2); r2.push(ring.map((q) => pt(ph, q, SH_NAVEL))); } shGrid(m, r2, shNrm(shSub(coAt(TAU * 1.1, 0, 1), coAt(TAU * 1.1, 0, 0))), true, round(n2 * 0.1 / 0.68), sec.length - 1);
  // the lip, and from it the inside of the shell back into the dark
  for (const [ph, k] of [[0, 0], [-0.006, 0.01], [-0.002, 0.03], [0.05, 0.045], [0.2, 0.06], [0.6, 0.09]]) in_.push(ring.map(([x, h]) => pt(max(ph - CO_C.e(h), -0.01), [x * (1 - 1.6 * k), 0.55 + (h - 0.55) * (1 - 1.7 * k)], SH_IN))); shGrid(m, in_, o3.map((q) => -q), true, 3, sec.length - 1);
  // the spines: out of the outer corners, hollow, bent back; each with a root that runs out into the shell
  CO_SP.forEach(([d, L0], k) => { if (k < 10) for (const sd of [-1, 1]) {
    const e0 = k * 2 + (sd > 0), ph = d * PI / 180, worn = k < 4, brk = !worn && hs(e0) < 0.20, L = (brk ? L0 * (0.22 + 0.45 * hs(k + 31)) : L0 * (0.84 + 0.26 * hs(e0 + k + 50))) / 116, root = coAt(ph, sd * 0.90, 0.77), ax = coAt(ph, 0, 0.5), up = shNrm(shSub(coAt(ph, 0, 1), ax)), bk = shNrm(shSub(coAt(ph + 0.02, 0, 0.9), coAt(ph, 0, 0.9)));
    const al = ((k < 7 ? 20 : 20 + (k - 6) * 6) + 16 * (hs(e0 + 9) - 0.5)) * PI / 180, be = (62 + 26 * (hs(e0 + 70) - 0.5)) * PI / 180 * min(1, L0 / 40), R0 = 3.7 / 116 * mix(0.55, 1, amEase(10, 36, L0)) * (0.86 + 0.26 * hs(e0 + 90)), Lf = L0 / 116, zs = far ? [-0.022, L * 0.5, L] : [-0.022, -0.008, 0.005, 0.018, 0.032, 0.050, 0.072, 0.098, 0.128, 0.160, 0.195, 0.232, 0.270, 0.310, 0.350, 0.392, 0.435].filter((z) => z < L - 0.02).concat(L), P = [];
    { let q = shAdd(root, [-sd, 0, 0], 0.022), z = -0.022; for (const z1 of zs) { const n = max(1, round((z1 - z) / 0.006)), h = (z1 - z) / n; for (let j = 0; j < n; j++) { const t = max(z + (j + 0.5) * h, 0) / Lf, b = be * t * (0.55 + 0.45 * t), dr = [sd * cos(al) * cos(b), 0, 0].map((x, c) => x + up[c] * sin(al) * cos(b) + bk[c] * sin(b)); q = shAdd(q, dr, h); } z = z1; P.push(q); } }
    const radz = (z) => R0 * (1 + 0.72 * exp(-max(z, 0) / 0.017) + 0.25 * sstep(0, -0.02, z)) * (1 - 0.56 * max(z, 0) / max(Lf, L)) * (1 + 0.05 * sin(z * 95 + k * 2.1) + 0.03 * sin(z * 230 + e0)), rad = (t) => radz(zs[round(t * (zs.length - 1))]), Sd = far ? 3 : 11;
    // (a worn or broken one ends in a cut that slants and shows that it is hollow; a whole one is rounded)
    const cut = worn || brk, R = [], e = P.length - 1, ro = (g) => 1 + (brk ? 0.16 * sin(g * 3 + k) : 0.05 * sin(g * 2 + k)), T = shNrm(shSub(P[e], P[e - 1])), A = shNrm(shCrs(T, up)), B = shCrs(A, T), fr = P.map((p, j) => { const t = shNrm(shSub(P[min(j + 1, e)], P[max(j - 1, 0)])), a = shNrm(shCrs(t, up)); return [p, t, a, shCrs(a, t)]; });
    const ringAt = ([p, t, a, b], r, sl, back, id) => R.push(Array.from({ length: Sd }, (_, i) => { const g = TAU * i / Sd, u = r * cos(g), w = r * sin(g); return m.v(...p.map((x, c) => x + a[c] * u + b[c] * w + t[c] * (sl * w * ro(g) - back)), id / 127); }));
    fr.forEach((f, j) => ringAt(f, rad(j / e), cut && j === e ? -0.9 : 0, 0, SH_SPINE)); const r1 = rad(1);
    if (cut) { ringAt(fr[e], r1 * 0.86, -0.9, -0.001, SH_SPINE); ringAt(fr[e], r1 * 0.48, -0.9, 0, SH_SPINE); R.push(R[R.length - 1].map((i) => m.v(m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2], SH_IN / 127))); ringAt(fr[e], r1 * 0.38, -0.9, 0.05, SH_IN); } else { ringAt([shAdd(P[e], T, r1 * 0.55), T, A, B], r1 * 0.78, 0, 0, SH_SPINE); ringAt([shAdd(P[e], T, r1 * 0.9), T, A, B], r1 * 0.3, 0, 0, SH_SPINE); }
    const f0 = fr[0], g0 = shGrid(m, R, f0[2], true, 1, 0), last = R[R.length - 1], mid = [0, 1, 2].map((c) => last.reduce((s, i) => s + m.p[i * 3 + c], 0) / Sd), ce = m.v(...mid, (cut ? SH_IN : SH_SPINE) / 127); for (let i = 0; i < Sd; i++) { if (g0) m.tri(last[i], ce, last[(i + 1) % Sd]); else m.tri(last[i], last[(i + 1) % Sd], ce); }
  } });
  coCore(m, far); coHood(m, far); const Q = coSheaths(m, far); coEye(m, far);
  // (the thin tips are built at the origin, like the funnel, and bent and set in their place by the shader)
  if (!far) Q.forEach(([p, d], k) => { const L = p[3]; shTube(m, (L > 0.15 ? [0, 0.07, 0.15, 0.24, 0.34, 0.45, 0.56, 0.67, 0.78, 0.88, 0.96, 1] : [0, 0.14, 0.27, 0.40, 0.52, 0.64, 0.75, 0.85, 0.93, 0.98, 1]).map((t) => [0, 0, t * L]), (t) => d[3] * (1 - 0.35 * t) * (t > 0.99 ? 0.5 : 1), 6, SB_ARM + k, [0, 1, 0]); });
  shFunnel(m, CO_TUBE[0][3], CO_TUBE[1][3], { from: [3.10, 1.75], to: [1.00, 1.05], lap: 1.35, seam: 1.30, slant: -0.06, slit: 0.10, wave: 0.5, th: 0.26 }, far ? 3 : 30, far ? [-0.3, 0.3, 1] : undefined);
  if (far) return m; CO_Q = [...Q, CO_TUBE]; return shJoin(shJoin(m.build(), (i) => i === SH_SPINE, (i) => i === SH_OUT || i === SH_NEW || i === SH_NAVEL, 0.030), (i) => (i >= SB_SHEATH && i <= SB_SHEATH + 8) || i === SB_LID, (i) => i === SB_SKIN, 0.016);
}
const CO_M = [1, 2, 3].map((v) => meshCoop(v)), CO_MF = farMesh(meshCoop(1, 1)), CO_QW = CO_Q.flat().map((v) => 'vec4f(' + v.map((x) => +x.toFixed(4)).join(',') + ')').join(','), CO_RW = Array.from({ length: 15 }, (_, i) => 'vec2f(' + [CO_RO, CO_H].map((L) => coTab(L, i / 8).toFixed(4)).join(',') + ')').join(','), CO_EW = CO_EY.map((x) => x.toFixed(4)).join(',');

const S_COOP = /*wgsl*/`
const COQ = array<vec4f, ${CO_Q.length * 3}>(${CO_QW});
const COR = array<vec2f, 15>(${CO_RW});
// What it does at the time t, all from its instance: a.x where its way begins in SEA_P, a.y where on it it is at the time 0 (a part of the round); b.x its seed, b.y how many rounds a second (below 0: the other way
// round), b.z its width (metres), b.w above 0: it swims shell first. coMove in JavaScript below is its twin: change one, change the other. It goes on alone, now a little faster and now slower, one jet after the other
fn coMove(a: vec4f, b: vec4f, t: f32) -> ShMove {
  var m: ShMove; let o = i32(a.x); let hd = SEA_P[o - 1]; let n = hd.x; let h = hd.y; let s = b.x; let dr = sign(b.y); let V = abs(b.y) * n * h; let kj = (1750. + floor(seaH(s, 7.31) * 800.)) / 4096.; let jx = fract(seaTurns(t, kj, 1024.) + seaH(s, 3.7)); let dth = shGone(jx) / kj;
  let k1 = (30. + floor(seaH(s, 57.1) * 30.)) / 4096.; let q1 = TAU * (seaTurns(t, k1, 4096.) + k1 * dth + seaH(s, 61.7)); let k2 = (150. + floor(seaH(s, 131.3) * 150.)) / 4096.; let q2 = TAU * (seaTurns(t, k2, 4096.) + k2 * dth + seaH(s, 17.9));
  var u = (seaTurns(t, abs(b.y), 4096.) * dr + a.y) * n + dr * (V * dth + .5 * V / (TAU * k1) * sin(q1)) / h; u -= n * floor(u / n); let j = min(floor(u), n - 1.); let pt = seaPathF(o + i32(j), u - j); let Th = normalize(vec3f(pt.d.x, 0., pt.d.z)) * dr;
  m.p = pt.p + vec3f(0., .008 * sin(q2), 0.); let yw = .10 * sin(q2 + 2.) + .07 * sin(q1 * 1. + 1.); let f = Th * select(1., -1., b.w > 0.); m.T = f * cos(yw) + vec3f(f.z, 0., 0. - f.x) * sin(yw);
  m.kl = 0.; m.vr = shJet(jx); m.bp = TAU * jx; m.amp = 1.; m.mo = sat((m.vr - .25) / 1.7); m.fin = vec2f(.085 * (sin(m.bp - .5) + .35 * sin(2. * m.bp - .9)), .05 * sin(q2 + 4.) + .08 * (seaH(s, 29.9) - .5)); m.rb = .06 * sin(q2 + 1.3); m.bd = V * (t + dth); return m;
}
@vertex fn vsCoop(i: VI) -> AmO {
  var o: AmO; let t = g.cam.w; let m = coMove(i.a, i.b, t); let s = i.b.x; let D = i.b.z; let id = round(i.n.w * 127.); var p = i.p; var n = i.n.xyz; let far = p.y > 4.; if (far) { p.y -= 8.; } o.op = p; o.on = n; o.ar = 0.; o.q = vec3f(0.); let tube = id == 14. || id == 15.;
  if (id > 59. || tube) {
    let k = select(id - 60., ${CO_Q.length - 1}., tube); let q = i32(k * 3.); let P = COQ[q]; let d = COQ[q + 1]; let w = COQ[q + 2].xyz; let sk = fract(s * 7.13 + k * .381966); o.ar = p.z / P.w; var r: ShP; let cv = cross(w, d.xyz); o.op = P.xyz + cv * p.x + w * p.y + d.xyz * p.z; o.on = cv * n.x + w * n.y + d.xyz * n.z; o.q = vec3f(n.y, n.x, k);
    // the funnel: it points ahead, or back under the shell when the animal swims arms first; it swells before a jet
    if (tube) { let bk = select(.05, .80, i.b.w < 0.); r = shLimb(vec3f(p.xy * (1. + .14 * (1. - m.mo) * sat(o.ar)), p.z), n, P.xyz, d.xyz, w, P.w, vec4f(.12 * sin(s * 40.), 0., 0., 0.), vec4f(bk, .2 * bk, 0., 0.)); }
    else {
      // the tips come out of their sheaths and go in again, each by itself; the long ones come out to feel for the floor, and hang down. All are soft: waves run out along them
      let lg = P.w > .15; let w1 = TAU * (seaTurns(t, (260. + floor(sk * 400.)) / 4096., 1024.) + sk * 3.); let w2 = TAU * (seaTurns(t, (90. + floor(seaH(s, 83.1) * 60.)) / 4096., 4096.) + seaH(s, 41.3)); let out_ = select(.80 + .20 * sin(w1), .62 + .38 * ss(-.2, .7, sin(w2)), lg);
      let L = P.w * out_; p.z *= out_ * (1. - .12 * m.mo); let dn = vec2f(-cv.y, -w.y) * select(.35, 1.5, lg); let h1 = fract(sk * 13.) - .5; let h2 = fract(sk * 31.) - .5;
      r = shLimb(p, n, P.xyz, d.xyz, w, L, vec4f(.5 * h1 + .3 * dn.x, dn.x + 1.3 * h2, select(.16, .30, lg), 0. - w1), vec4f(.3 * dn.y - .25 * m.mo, dn.y + 1.3 * h1, select(.16, .30, lg), 2. - w1));
    }
    p = r.p; n = r.n;
  }
  if (id > 9.5) { p -= COQ[${CO_Q.length * 3 - 2}].xyz * (.018 * m.mo); }
  let b = m.fin.x + m.fin.y; let cb = cos(b); let sb = sin(b); p = vec3f(p.x, p.y * cb - p.z * sb, p.y * sb + p.z * cb); n = vec3f(n.x, n.y * cb - n.z * sb, n.y * sb + n.z * cb);
  let T = m.T; let S0 = vec3f(T.z, 0., 0. - T.x); let cr = cos(m.rb); let sr = sin(m.rb); let S = S0 * cr - vec3f(0., sr, 0.); let U = vec3f(0., cr, 0.) + S0 * sr;
  let c = m.p; o.wp = c + (S * p.x + U * p.y + T * p.z) * D; o.cp = g.vp * vec4f(o.wp, 1.); o.n = S * n.x + U * n.y + T * n.z; o.id = id; o.f = vec4f(s, 0., D, 1.); o.c = c; o.s = S; return o;
}
@fragment fn fsCoop(i: AmO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let ns = normalize(i.n) * select(-1., 1., ff); let dist = length(i.wp - g.cam.xyz); let D = i.f.z; let sd = i.f.x; let px = dist * .0009 / D; let id = round(i.id); let t1 = fract(sd * 29.3); let t2 = fract(sd * 53.1); let t3 = fract(sd * 71.7); let on = normalize(i.on);
  var alb = vec3f(0.); var bn = vec3f(0.); var ao = 1.; var th = 0.; var gl = .5;
  // where on the coil: f back from the opening (radians), h from the inner (0) to the outer side (1) of the turn
  var f = ${CO_C.at} - atan2(i.op.y, i.op.z); f -= TAU * floor(f / TAU); if (id > .5 && id < 1.5 && f > 5.) { f -= TAU; } if (id == 2.) { f += TAU; } if (id == 10. && f > 5.) { f -= TAU; }
  let x8 = clamp(f / TAU * 8., 0., 13.99); let j8 = i32(x8); let rh = mix(COR[j8], COR[j8 + 1], fract(x8)); let h = sat((length(i.op.yz) - rh.x) / rh.y + 1.); let gw = f + .03 * sin(3.1416 * h) - .25 * ss(.66, 1., h);
  if (id < 4.5) {
    let er = normalize(i.wp - i.c - i.s * dot(i.wp - i.c, i.s)); let eg = cross(i.s, er); let A = shTri(i.op + t1 * 7., on, 2.3, px); let B = shTri(i.op + t2 * 5., on, 7.1, px); let C = shTri(i.op, on, 24., px);
    // one plain colour, horn: none is known for it. It grew unevenly, so its lines of growth are a little lighter and darker, as in a relative from the same rocks (Treatise p. K25), and here and there it had stopped; no bands
    alb = mix(vec3f(.54, .47, .355), vec3f(.58, .49, .355), t1); let L = shT(vec2f(gw * .33 + t3 * 3., h * .05 + t2), px * .7); let M = shT(vec2f(gw * 1.21 + t2 * 3., h * .08 + t1), px * 2.4); let F = shT(vec2f(gw * 3.9, h * .12 + t3), px * 8.); let vf = ss(.016, .004, px); let f2 = ss(.0045, .0012, px);
    alb *= (.91 + .18 * L.a) * mix(1., .94 + .12 * M.b, vf) * mix(.96, 1.03, ss(.30, .70, L.g * .8 + A.g * .2)) * (1. + (F.a - .5) * .14 * f2); let stop = ss(.63, .69, L.r) * vf; alb *= 1. - .14 * stop; bn += eg * ((M.r - .5) * (.20 + .40 * ss(.35, .65, B.a)) * vf + (F.g - .5) * .42 * ss(.40, .62, A.b * .5 + B.r * .5) * f2);
    if (id < 1.5) {
      // the ribs of the last half turn, in a soft S on the inner half of the side; they end before the spines
      let rw = gw * 22. / 3.1416 + .35 * sin(h * 7.) + .5 * (L.b - .5); let r = ss(.62, .34, h) * ss(3.5, 2.7, f) * ss(.02, .08, h) * ss(.03, .012, px); let w = cos(rw * 6.2832); bn += eg * (sin(rw * 6.2832) * -.50 * r); alb *= 1. - .24 * r * ss(.1, -.9, w) + .08 * r * ss(.3, 1., w);
    }
    if (id > 3.5) { let w = abs(i.op.x) - .5 * 1.134 * rh.y * .90; let q = ss(.02, .20, w); let y = shT(vec2f(i.op.x * 5. + sd, i.op.y * .6), px * 5.); alb = mix(alb, mix(vec3f(.40, .265, .175), vec3f(.63, .565, .46), ss(.03, .34, w + .16 * (B.a - .5))) * (.84 + .32 * B.g), q) * (.90 + .20 * y.a); bn *= 1. - .7 * q; ao = 1.; alb *= mix(1.10, 1., q); let gr = shT(vec2f(w * 6. + sd * 3. + gw, .2 + gw * .3), px * 7.); alb *= mix(1., .80 + .40 * gr.a, q) * mix(1., 1.12, ss(.22, .40, w)); alb = mix(alb, vec3f(.30, .245, .17), ss(.56, .66, A.b * .5 + B.b * .5) * ss(.28, .06, w) * .5 * q); bn += i.s * ((gr.r - .5) * .5 * q * ss(.012, .003, px)) + (vec3f(B.r, B.g, B.b) - .5) * .35 * q; }
    if (id < 2.5) { alb *= mix(1., .74, ss(.70, .98, h + .22 * (A.b - .5))); } let old = ss(1.4, 6., f); let st = A.a * .5 + B.g * .35 + C.b * .15; alb *= mix(vec3f(1.03), vec3f(.91, .91, .88), ss(.34, .72, st * .4 + M.a * .6) * (.25 + .55 * old)); let cr = ss(.60, .78, B.a * .45 + A.r * .30 + C.r * .25) * (.10 + .4 * old); alb = mix(alb, vec3f(.45, .44, .37) * (.75 + .5 * C.g), cr * .6);
    bn += (vec3f(C.r, C.g, C.b) - .5) * (.08 + .9 * cr) * ss(.010, .002, px); gl = .5 - .3 * max(old, cr); th = .15 * ss(.5, 0., f) * select(1., 0., id > 1.5); if (id == 2.) { ao = mix(.45, .85, h); } else if (id < 1.5) { let sh = ss(.20, .98, dot(abs(ns), abs(i.s))); ao = mix(.50, 1., ss(.0, .55, h)) * mix(1., .9, ss(.93, 1., h) * ss(.2, .0, abs(i.op.x))); alb *= mix(1., mix(.80, 1.10, ss(.15, .80, h)), sh); }
    if (id == 3.) { alb = vec3f(.52, .47, .38) * (.8 + .4 * B.a); ao = mix(.95, .06, ss(.0, .5, f)); if (abs(i.op.x) > .26) { alb = vec3f(.05, .04, .035); ao = .5; } gl = .7; }
  } else {
    let arm = id > 59.; let A = shTri(i.op + t2 * 3., on, 3.7, px); let B = shTri(i.op + t1 * 3., on, 13., px); let C = shTri(i.op, on, 41., px); let up = on.y * .8 - on.z * .2;
    let c0 = mix(vec3f(.53, .395, .295), vec3f(.49, .36, .265), t3); let c1 = mix(vec3f(.34, .17, .10), vec3f(.30, .185, .11), t2); alb = mix(c0, c1, sat(ss(.42, .66, A.a * .5 + B.g * .5) * .45 + .25 * ss(0., .9, up))); alb *= .84 + .32 * C.b; bn += (vec3f(A.r, A.g, A.b) - .5) * .25 + (vec3f(B.r, B.g, B.b) - .5) * .26 * ss(.020, .005, px) + (vec3f(C.r, C.g, C.b) - .5) * .20 * ss(.008, .002, px); th = .2; gl = .7;
    let pale = mix(vec3f(.62, .535, .43), vec3f(.58, .505, .42), t3) * (.86 + .28 * C.b);
    if (id > 29.5 && id < 38.5) {
      // the hood: leathery, brown, set with low pale warts, small in front and along its edge, large on its back; the edge itself is pale, its under side in the dark
      let e = sat((i.id - 30.) / 8.); let w = pmDots(i.op + (vec3f(B.r, B.g, B.b) - .5) * .005, on, .0155, .35, .95); let wa = ss(.02, .40, w.w); let f0 = c1 * vec3f(.90, 1.0, 1.0) * (.80 + .40 * A.a) * (.84 + .32 * B.a);
      alb = mix(f0, pale, wa * (.34 + .46 * ss(.40, .60, A.g * .5 + B.b * .5))); alb = mix(alb, pale * 1.05, ss(.30, .78, e + .30 * (B.g - .5))); bn += (i.s * w.x + vec3f(0., w.y, 0.) + cross(i.s, vec3f(0., 1., 0.)) * w.z) * (.42 * wa * ss(.014, .004, px) * ss(.8, .5, e)); th = .05; gl = .8; ao = mix(1., .30, ss(.88, 1., e));
    } else if (id > 19.5 && id < 28.5) {
      // a sheath: pale below, brown above, in fine rings across; between two of them it is dark
      let q = sat((i.id - 20.) / 8.); alb = mix(pale, c1 * (.85 + .5 * A.a), ss(-.05, .75, on.y + .5 * (B.g - .5)) * .85); let f = shT(vec2f(i.op.z * 3.1 + i.op.y * .7 + t1, .21 + i.op.x * .4), px * 9.); alb *= 1. + (f.a - .5) * .30 * ss(.008, .002, px); bn += cross(i.s, vec3f(0., 1., 0.)) * ((f.r - .5) * .40 * ss(.008, .002, px)); ao = mix(1., .16, ss(.25, 1., q)); th = .28; gl = .9;
    } else if (arm) { let f = shT(vec2f(i.ar * 2.3 + i.q.z * .31, .05 * i.q.y + t1), px * 9.); alb = pale * mix(vec3f(.94, .88, .80), vec3f(1.05), ss(.3, -.6, on.y)) * (1. + (f.a - .5) * .30 * ss(.006, .0015, px)); th = .35; ao = mix(.35, 1., ss(.06, .24, i.ar)); }
    else if (id == 14.) { th = .32; alb = mix(pale * .92, c0, .25 * ss(.4, .0, i.ar) + .35 * ss(.40, .64, A.a * .5 + B.g * .5)); let f = shT(vec2f(i.q.x * .22 + i.q.y * .17 + t2, i.ar * .35), px * 4.); alb *= .90 + .20 * f.a; ao = mix(.45, 1., ss(.02, .55, i.ar)) * mix(1., .6, ss(.2, -.9, i.q.x)); }
    else if (id == 15.) { alb = c0 * .8; ao = mix(.06, .6, ss(.55, 1.02, i.ar)); th = .1; }
    else if (id == 12. || id == 13.) {
      // the eye of a nautilus: as pale as the skin, brown along its upper edge, with faint rays and a small dark hole
      let E = array<f32, 5>(${CO_EW}); let d = vec2f((i.op.z - E[2]) / E[3], (i.op.y - E[1]) / E[4]); let r = length(d); let ry = shT(vec2f(atan2(d.y, d.x) * .48 + t2, r * .10), px * 7.); let st = ss(.10, .03, abs(d.x)) * ss(.0, -.15, d.y); alb = mix(pale * vec3f(.98, .95, .90), c1 * 1.1, max(ss(.10, .80, d.y + .5 * (B.g - .5)), .55 * ss(.52, .66, B.a * .6 + A.g * .4) * ss(.3, .9, r)) * .92); alb *= (.78 + .44 * ry.a) * mix(1., .55, max(ss(.42, .16, r), st * .9)); ao = mix(1., .40, ss(.45, 1.0, d.y)) * mix(1., .40, st); gl = 1.5; th = .1; bn *= .5; if (id == 13.) { ao = .28; }
    } else if (id == 11.) { alb = vec3f(.016, .012, .011); ao = .10; th = 0.; gl = .3; bn = vec3f(0.);
    } else { let fo = shT(vec2f(i.op.y * 2.9 + .05 * sin(i.op.z * 11.) + t2, i.op.z * .22 + .3), px * 7.); let fl = ss(.34, .66, fo.g); alb = mix(pale, c1 * (.9 + .4 * A.a), fl * .30 * ss(-.40, -.20, i.op.y)); bn += vec3f(0., 1., 0.) * ((fo.r - .5) * .9); let m1 = ss(9.75, 9.05, i.id); alb = mix(alb, mix(pale, c1, ss(.46, .68, C.a * .5 + B.b * .5) * .5), m1); ao = mix(mix(.85, .60, ss(-.27, -.33, i.op.y)) * mix(1., .45, ss(.44, .52, i.op.z)) * mix(.7, 1., fl), .95, m1) * mix(1., .30, exp(-pow((i.id - 9.6) / .30, 2.))) * mix(1., .25, ss(.0, .14, gw) * ss(4., 3., f) * ss(1.25, 1., h) * m1); }
  }
  let N = normalize(ns + bn - ns * dot(bn, ns) * .6); let z = zone(i.wp); let c = shLit(i.wp, N, ns, alb * (.88 + .24 * t2), ao, th, gl); return fin(fog(c, i.wp, z));
}
`;

// ---------------------------------------------------------------- what it does, in JavaScript: coMove of the shader once more (see amMove)
const coMove = (a, i) => {
  const t = GK[60], o = a[i], n = SEA_P[o * 4 - 4], h = SEA_P[o * 4 - 3], s = a[i + 4], dr = a[i + 5] < 0 ? -1 : 1, V = abs(a[i + 5]) * n * h, kj = (1750 + seaHN(s, 7.31, 800)) / 4096, jc = t * kj + seaH(s, 3.7), jx = jc - floor(jc), dth = shGone(jx) / kj;
  const k1 = (30 + seaHN(s, 57.1, 30)) / 4096, c1 = (t + dth) * k1 + seaH(s, 61.7), q1 = TAU * (c1 - floor(c1)), k2 = (150 + seaHN(s, 131.3, 150)) / 4096, c2 = (t + dth) * k2 + seaH(s, 17.9), q2 = TAU * c2;
  const u0 = (t * a[i + 5] + a[i + 1]) * n + dr * (V * dth + 0.5 * V / (TAU * k1) * sin(q1)) / h; SK[9] = u0 - n * floor(u0 / n); seaAt(o, n); const hl = sqrt(SK[3] * SK[3] + SK[5] * SK[5]) * dr * (a[i + 7] > 0 ? -1 : 1), fx = SK[3] / hl, fz = SK[5] / hl, yw = 0.10 * sin(q2 + 2) + 0.07 * sin(q1 + 1), cy = cos(yw), sy = sin(yw), bp = TAU * jx;
  GK[0] = SK[0]; GK[1] = SK[1] + 0.008 * sin(q2); GK[2] = SK[2]; GK[3] = fx * cy + fz * sy; GK[4] = 0; GK[5] = fz * cy - fx * sy; GK[6] = 0; GK[7] = shJet(jx); GK[8] = bp; GK[9] = 1; GK[10] = clamp((GK[7] - 0.25) / 1.7, 0, 1);
  GK[11] = 0.085 * (sin(bp - 0.5) + 0.35 * sin(2 * bp - 0.9)); GK[12] = 0.05 * sin(q2 + 4) + 0.08 * (seaH(s, 29.9) - 0.5); GK[13] = 0.06 * sin(q2 + 1.3); GK[14] = V * (t + dth); GK[16] = jc; GK[17] = c1; GK[18] = c2; GK[19] = u0; GK[20] = u0 / n; GK[21] = t;
};
// The animals: three on each round (as far apart as they can be, give or take), one in four of them arms first
const coMake = (rnd, out) => SEA_WAYS.cooperoceras.forEach((W, k) => { const v = (0.032 + 0.04 * rnd()) * (k & 1 ? -1 : 1), u = rnd(); for (let j = 0; j < 3; j++) { const q = u + (j + 0.5 * (rnd() - 0.5)) / 3; let s = 1 + 90 * rnd(); while (abs(seaH(Math.fround(s), 7.31) - (j + 0.5) / 3) > 0.12) s = 1 + 90 * rnd(); out[(k + j) % 3].push(W.o, q - floor(q), 0, 0, s, Math.fround(v / (W.n * W.h)), 0.095 + 0.035 * sqrt(rnd()), (k * 3 + j) % 4 === 1 ? -1 : 1); } });
const coWhere = (d, o) => { GK[60] = F[TIME]; coMove(d, o); ZP[0] = GK[0]; ZP[1] = GK[1]; ZP[2] = GK[2]; };
const zooCoop = (a, i) => { GK[60] = F[TIME]; coMove(a, i); const D = a[i + 6]; ZP[0] = GK[0] - 0.5 * D * GK[3]; ZP[1] = GK[1]; ZP[2] = GK[2] - 0.5 * D * GK[5]; ZP[3] = D * GK[3]; ZP[4] = 0; ZP[5] = D * GK[5]; ZP[7] = 0.5 * D; };
const coAll = () => new Float32Array(COOP.flatMap((k) => Array.from(k.data)));
const coQa = {
  fn: 'coMove', list: () => { const d = coAll(), o = []; SEA_WAYS.cooperoceras.forEach((W, k) => { if (k % 8 === 0) for (let i = 0; i < d.length; i += 8) if (d[i] === W.o) o.push(...d.slice(i, i + 8)); }); return new Float32Array(o); }, js: seaQaJs(coMove), pace: seaPace(coMove, (a, i) => (1750 + seaHN(a[i + 4], 7.31, 800)) / 4096), clocks: ['a jet', 'a turn of its dawdling ends', 'a turn of its wobble ends', 'the next point of the path', 'a round of the path ends', 'a second of the scene time ends'],
  plain: () => true, len: (a, i) => SEA_P[a[i] * 4 - 4] * SEA_P[a[i] * 4 - 3], cruise: (a, i) => abs(a[i + 5]) * SEA_P[a[i] * 4 - 4] * SEA_P[a[i] * 4 - 3], stride: (a, i) => abs(a[i + 5]) * SEA_P[a[i] * 4 - 4] * SEA_P[a[i] * 4 - 3] * 4096 / (1750 + seaHN(a[i + 4], 7.31, 800)),
  tail: 0.05, tailDeg: 7, jaw: 0, jawDeg: 0, fin: 0.5, keep: { length: [5, 20], depth: [1, 40], far: 60, beat: 0.15, mates: true },
};
const coNext = (a, i, t) => { const s = a[i + 4], kj = (1750 + seaHN(s, 7.31, 800)) / 4096, o = seaH(s, 3.7); return (floor(t * kj + o) + 1 - o) / kj; };
// (with its spines it reaches as far to the sides as it is high)
const COOP = CO_M.map((q, v) => kind({ id: 'cooperoceras', mesh: () => q, lod: () => CO_MF, lodFrom: 2.4, far: 32, wide: 0.13, where: coWhere, wgsl: v ? '' : S_COOP, vs: 'vsCoop', fs: 'fsCoop' }));
