// ============================================================================
// devonian: Cladoselache
// ============================================================================
// An early shark, up to 1.8 m, in small groups of about 6. Its mesh, its shaders and, for the zoo, where it is at a
// time. world.js lists it as a kind and gives it its instances. What it shares with the other animals of this era
// (pieces for the mesh, the light on a skin, giving way to the viewer) is in swimmers.js.

// Cladoselache in the round, first version (brief: docs/briefs/cladoselache-build.md). One unit long, nose at +z, y
// up. Sources (see the brief and docs/research/devonian/cladoselache.md): W (Wikipedia, "Cladoselache"), H1938
// (Harris 1938, the dorsal spine), SK (the skeletal reconstruction "Cladoselache skeletal.png" on Wikimedia Commons,
// CC BY 4.0: measured from the side and from above, not copied), D1909 (Dean 1909, photographs of whole specimens).
//
// aux (what a vertex is; the shaders read it):
//    0     skin of the body
//    0.25  skin of the lower jaw: drops with the jaw
//    0.5   fins and the keels of the tail stalk
//    0.6   the fin spine (dentine and enamel)
//   -0.25  inside of the mouth and the throat, upper half (moves with the head)
//   -0.40  inside of the mouth and the throat, lower half (moves with the jaw)
//   -0.55  teeth of the upper jaw (move with the head)
//   -0.70  teeth of the lower jaw (move with the jaw)
//   -0.85  the ring of small plates around the eye
//   -1     eyes
function meshCladoselache() {
  const m = new Mesh();
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const pos = (i) => [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]];
  const band = (A, B, flip) => { for (let k = 0; k < A.length - 1; k++) flip ? m.quad(A[k], B[k], B[k + 1], A[k + 1]) : m.quad(A[k], A[k + 1], B[k + 1], B[k]); };

  // ---------------------------------------------------------------- the body: stations from snout to tail stalk
  // [s, back (y of the top), belly (y of the bottom), half width, roundness, height of the widest place]
  // Measured on SK from the side (back and belly) and from above (width). Slim like a mackerel shark (W): deepest 0.15
  // of the length at 0.30 to 0.35, about as wide as deep. The head low, flat and as wide as it is deep, with a short,
  // blunt snout and the mouth at the front (W). The tail stalk tapers to 0.03 deep and, with its keels, 0.09 wide:
  // "from above almost rectangular" (W). Roundness and the place of the widest point: estimates
  const ST = [
    [0.000, 0.008, -0.006, 0.016, 2.2, 0.45],
    [0.010, 0.020, -0.012, 0.034, 2.4, 0.45],
    [0.025, 0.028, -0.024, 0.045, 2.6, 0.45],
    [0.050, 0.036, -0.038, 0.053, 2.6, 0.45],
    [0.080, 0.046, -0.049, 0.057, 2.5, 0.46],
    [0.110, 0.054, -0.056, 0.062, 2.4, 0.47],
    [0.150, 0.063, -0.064, 0.066, 2.3, 0.48],
    [0.200, 0.072, -0.071, 0.070, 2.2, 0.49],
    [0.250, 0.077, -0.074, 0.072, 2.2, 0.50],
    [0.300, 0.078, -0.075, 0.072, 2.2, 0.50],
    [0.350, 0.078, -0.074, 0.071, 2.2, 0.50],
    [0.400, 0.077, -0.071, 0.070, 2.2, 0.50],
    [0.450, 0.074, -0.066, 0.068, 2.2, 0.50],
    [0.500, 0.071, -0.061, 0.064, 2.1, 0.50],
    [0.550, 0.067, -0.055, 0.060, 2.1, 0.50],
    [0.600, 0.061, -0.047, 0.055, 2.1, 0.50],
    [0.650, 0.053, -0.036, 0.050, 2.0, 0.50],
    [0.700, 0.045, -0.023, 0.044, 2.0, 0.50],
    [0.750, 0.037, -0.010, 0.036, 2.0, 0.50],
    [0.800, 0.032, -0.002, 0.028, 2.0, 0.50],
    [0.840, 0.031, 0.000, 0.024, 2.0, 0.50],
    [0.880, 0.033, 0.004, 0.015, 2.0, 0.50],
    [0.910, 0.038, 0.011, 0.006, 2.0, 0.50],
  ];
  const at = (s) => {
    let i = 0; while (i < ST.length - 2 && ST[i + 1][0] <= s) i++;
    const a = ST[max(i - 1, 0)], b = ST[i], c = ST[i + 1], d = ST[min(i + 2, ST.length - 1)], h = c[0] - b[0], u = clamp((s - b[0]) / h, 0, 1), o = [];
    for (let q = 1; q < 6; q++) {
      const m1 = (c[q] - a[q]) / (c[0] - a[0]) * h, m2 = (d[q] - b[q]) / (d[0] - b[0]) * h;
      o.push((2 * u * u * u - 3 * u * u + 1) * b[q] + (u * u * u - 2 * u * u + u) * m1 + (3 * u * u - 2 * u * u * u) * c[q] + (u * u * u - u * u) * m2);
    }
    return o;
  };
  // the mouth: at the front end, not under a snout (W). The jaws are long and reach back behind the eye (SK: the corner
  // at 0.135). The line of the closed mouth, from the side, slopes down towards the corner (SK)
  const S_C = 0.135;
  const mouthY = (s) => -0.004 - 0.034 * pow(clamp(s / S_C, 0, 1), 1.1);
  // five gill slits on each side (W), between 0.155 and 0.215 (SK), each a narrow groove from low on the flank to above
  // its middle (heights: estimate)
  const GS = [0.158, 0.172, 0.186, 0.200, 0.213];
  const gill = (s, y) => GS.reduce((a, g) => a + exp(-pow((s - g) / 0.0022, 2)), 0) * sm(-0.052, -0.040, y) * (1 - sm(0.018, 0.034, y));
  const skin = (s, a) => {
    const [T, B, W, n, q] = at(s), ym = B + (T - B) * q, c = cos(a), sn = sin(a);
    const x = W * (c < 0 ? -1 : 1) * pow(abs(c), 2 / n), y = sn >= 0 ? ym + (T - ym) * pow(sn, 2 / n) : ym - (ym - B) * pow(-sn, 2 / n);
    const k = 1 - 0.07 * gill(s, y) * sm(0.2, 0.6, abs(c));                      // the slits are grooves in the skin
    return [x * k, ym + (y - ym) * (1 - 0.3 * (1 - k)), 0.5 - s];
  };
  const angY = (s, y) => { let lo = -PI / 2, hi = PI / 2; for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; skin(s, mid)[1] < y ? lo = mid : hi = mid; } return (lo + hi) / 2; };
  const flank = (s, y, inset = 0) => { const p = skin(s, angY(s, y)); return [p[0] - inset, p[1], p[2]]; };

  // rings: every 0.004, every 0.002 over the gill slits, every 0.01 behind 0.40
  const MU = 36, ML = 26, MP = 12, RS = [], rings = [];
  for (let s = 0.004; s < 0.1505; s += 0.004) RS.push(+s.toFixed(4));
  for (let s = 0.152; s < 0.2225; s += 0.002) RS.push(+s.toFixed(4));
  for (let s = 0.226; s < 0.4005; s += 0.004) RS.push(+s.toFixed(4));
  for (let s = 0.41; s < 0.9105; s += 0.01) RS.push(+s.toFixed(4));
  const aC = angY(S_C, mouthY(S_C));
  // the lower jaw: as wide as the upper, its front a little behind the snout (SK)
  const jw = (s) => 1 - 0.10 * (1 - sm(0.004, 0.050, s)), jdrop = (s) => -0.003 * (1 - sm(0, 0.025, s));
  for (const s of RS) {
    const split = s < S_C, a0 = split ? angY(s, mouthY(s)) : aC, U = [], L = [], R = { s, split, a0, U, L };
    for (let k = 0; k <= MU; k++) U.push(m.v(...skin(s, a0 + (PI - 2 * a0) * k / MU), 0));
    for (let k = 0; k <= ML; k++) {
      if (!split && (k === 0 || k === ML)) { L.push(k ? U[0] : U[MU]); continue; }
      const q = skin(s, PI - a0 + (PI + 2 * a0) * k / ML);
      L.push(m.v(q[0] * jw(s), q[1] + jdrop(s), q[2], s < 0.160 ? 0.25 : 0));
    }
    if (split) {
      const [xr, ym] = pos(U[0]), xl = pos(L[ML])[0], [T, B] = at(s); R.pal = []; R.flo = [];
      for (let k = 0; k <= MP; k++) { const th = PI * k / MP; R.pal.push(m.v(xr * 0.97 * cos(th), ym + 0.45 * (T - ym) * pow(sin(th), 0.7), 0.5 - s, -0.25)); }
      for (let k = 0; k <= MP; k++) { const th = PI * k / MP; R.flo.push(m.v(-xl * 0.97 * cos(th), ym + jdrop(s) - 0.40 * (ym - B) * pow(sin(th), 0.7), 0.5 - s, -0.40)); }
    }
    rings.push(R);
  }
  // the cheeks: a short strip of skin from 0.105 to the corner of the mouth, coloured as the inside of the mouth
  for (const right of [true, false]) {
    const A = [], B = [];
    for (const R of rings) {
      if (!R.split || R.s < 0.105) continue;
      const pu = pos(right ? R.U[0] : R.U[MU]), pl = pos(right ? R.L[ML] : R.L[0]), w = right ? -0.002 : 0.002;
      A.push(m.v(pu[0] + w, pu[1] - 0.0004, pu[2], -0.25)); B.push(m.v(pl[0] + w, pl[1] - 0.0012, pl[2], -0.40));
    }
    band(A, B, right);
  }
  let js = 0;
  for (let j = 0; j < rings.length - 1; j++) {
    const A = rings[j], B = rings[j + 1];
    band(A.U, B.U, true); band(A.L, B.L, true);
    if (B.split) { band(A.pal, B.pal, false); band(A.flo, B.flo, false); js = j + 1; }
  }
  {
    const A = rings[0], y0 = mouthY(0), pu = m.v(0, y0 + 0.006, 0.5, 0), pl = m.v(0, y0 - 0.004 + jdrop(0), 0.4985, 0.25), pp = m.v(0, y0 + 0.003, 0.499, -0.25), pf = m.v(0, y0 - 0.003 + jdrop(0), 0.4985, -0.40);
    for (let k = 0; k < MU; k++) m.tri(pu, A.U[k], A.U[k + 1]);
    for (let k = 0; k < ML; k++) m.tri(pl, A.L[k], A.L[k + 1]);
    for (let k = 0; k < MP; k++) { m.tri(pp, A.pal[k + 1], A.pal[k]); m.tri(pf, A.flo[k + 1], A.flo[k]); }
    // the throat: from the corner of the mouth back past the gill slits (0.225), with five gill arches under them.
    // "The gill slits were separated by muscular flaps packed with fibrous overlapping gill filaments" (W); the shader
    // draws the filaments
    const C = rings[js];
    const xr = pos(C.pal[0])[0], ymc = pos(C.pal[0])[1], hu = pos(C.pal[MP / 2])[1] - ymc, hl = ymc - pos(C.flo[MP / 2])[1], sC = C.s, N = 22, S1 = 0.225;
    const arch = (s) => 1 - 0.14 * GS.reduce((a, g) => a + exp(-pow((s - g) / 0.0030, 2)), 0);
    const T = [C.pal.concat(C.flo)];
    for (let k = 1; k <= N; k++) {
      const u = k / N, s = sC + (S1 - sC) * u, yc = ymc + 0.012 * u, w = (xr + (0.045 - xr) * pow(u, 0.8)), a = arch(s);
      const up = (hu + (0.030 - hu) * u), lo = (hl + (0.028 - hl) * u) * a, ring = [];
      for (let j = 0; j <= MP; j++) { const th = PI * j / MP; ring.push(m.v(w * a * cos(th), yc + up * pow(sin(th), 0.8), 0.5 - s, -0.25)); }
      for (let j = 0; j <= MP; j++) { const th = PI * j / MP; ring.push(m.v(-w * a * cos(th), yc - lo * pow(sin(th), 0.8), 0.5 - s, -0.40)); }
      T.push(ring);
    }
    const a0 = pos(T[1][MP / 2]), f0 = crs(sub(pos(T[1][MP / 2 + 1]), a0), sub(pos(T[2][MP / 2]), a0)), fl = f0[1] > 0;
    const n2 = 2 * (MP + 1);
    for (let k = 0; k < N; k++) for (let e = 0; e < n2; e++) {
      const e2 = (e + 1) % n2; fl ? m.quad(T[k][e], T[k + 1][e], T[k + 1][e2], T[k][e2]) : m.quad(T[k][e], T[k][e2], T[k + 1][e2], T[k + 1][e]);
    }
    const E = T[N], ce = m.v(0, ymc + 0.012, 0.5 - S1 - 0.004, -0.25);
    for (let e = 0; e < n2; e++) { const e2 = (e + 1) % n2; fl ? m.tri(E[e], ce, E[e2]) : m.tri(E[e], E[e2], ce); }
    const D = rings[js + 1];
    m.tri(C.U[0], C.L[ML], D.U[0]); m.tri(C.L[0], C.U[MU], D.U[MU]);
    const Z = rings[rings.length - 1], [TT, BB] = at(Z.s), pe = m.v(0, (TT + BB) / 2, 0.5 - Z.s - 0.004, 0);
    for (let k = 0; k < MU; k++) m.tri(pe, Z.U[k + 1], Z.U[k]);
    for (let k = 0; k < ML; k++) m.tri(pe, Z.L[k + 1], Z.L[k]);
  }

  // ---------------------------------------------------------------- teeth
  // "Slender and smooth-edged, suitable for grasping" (W), of the cladodont kind that gave the genus its name: a tall
  // middle cusp with smaller cusps beside it. One row in each jaw from the front to 0.125, smaller towards the back.
  // Height of the middle cusp 0.005 in front, about a centimetre in a fish of 1.8 m (estimate). They stand just inside
  // the lips, upper ones pointing down, lower ones up, both leaning a little inward
  const cone = (base, dir, side, r, h, aux) => {
    const t2 = nrm(crs(dir, side)), V = [];
    for (let e = 0; e < 4; e++) { const w = e / 4 * TAU + PI / 4; V.push(m.v(base[0] + (side[0] * cos(w) + t2[0] * sin(w) * 0.6) * r, base[1] + (side[1] * cos(w) + t2[1] * sin(w) * 0.6) * r, base[2] + (side[2] * cos(w) + t2[2] * sin(w) * 0.6) * r, aux)); }
    const tip = m.v(base[0] + dir[0] * h, base[1] + dir[1] * h, base[2] + dir[2] * h, aux), c = [base[0] + dir[0] * h * 0.3, base[1] + dir[1] * h * 0.3, base[2] + dir[2] * h * 0.3];
    for (let e = 0; e < 4; e++) {
      const e2 = (e + 1) % 4, A = pos(V[e]), B = pos(V[e2]), n = crs(sub(B, A), sub(pos(tip), A));
      dot(n, sub(A, c)) > 0 ? m.tri(V[e], V[e2], tip) : m.tri(V[e2], V[e], tip);
    }
  };
  for (const R of rings) {
    if (!R.split || R.s < 0.006 || R.s > 0.126) continue;
    const k = round(R.s / 0.004); if (k % 2) continue;                                    // one tooth every 0.008
    const f = 1 - 0.45 * sm(0.02, 0.125, R.s), h = 0.0052 * f, r = 0.0010 * f;
    for (const [up, idx] of [[true, 0], [true, MP], [false, 0], [false, MP]]) {
      const P = pos(up ? R.pal[idx] : R.flo[idx]), sx = P[0] > 0 ? 1 : -1, inw = -sx * 0.25;
      const base = [P[0] - sx * 0.0032, P[1] + (up ? 0.0006 : -0.0006), P[2]], dir = nrm([inw, up ? -1 : 1, 0]), side = [0, 0, 1];
      const aux = up ? -0.55 : -0.70;
      cone(base, dir, side, r, h, aux);
      for (const o of [-1, 1]) cone([base[0], base[1], base[2] + o * 0.0019 * f], nrm([inw, up ? -1 : 1, o * 0.25]), side, r * 0.7, h * 0.45, aux);
    }
  }

  // ---------------------------------------------------------------- the eyes
  // Large and far forward, each with a ring of more than 20 small plates (W). SK: the ring 0.032 across, centred at
  // 0.070, a little above the line of the mouth. A dome in a ring of 22 small raised plates
  const EYE_S = 0.070, EYE_Y = 0.012, ER = 0.011;
  for (const sx of [1, -1]) {
    const a = angY(EYE_S, EYE_Y), c = skin(EYE_S, a), e = 1e-3;
    const t1 = nrm(sub(skin(EYE_S + e, a), skin(EYE_S - e, a))), n0 = nrm(crs(sub(skin(EYE_S, a + e), skin(EYE_S, a - e)), t1)), n = n0[0] < 0 ? n0.map((v) => -v) : n0, t2 = crs(n, t1), rows = [];
    for (let k = 1; k <= 5; k++) {
      const la = k / 5 * PI / 2, row = [];
      for (let q = 0; q <= 16; q++) { const b = q / 16 * TAU, r = ER * sin(la), h = 0.0040 * cos(la) - 0.0010; row.push(m.v(sx * (c[0] + t1[0] * r * cos(b) + t2[0] * r * sin(b) + n[0] * h), c[1] + t1[1] * r * cos(b) + t2[1] * r * sin(b) + n[1] * h, c[2] + t1[2] * r * cos(b) + t2[2] * r * sin(b) + n[2] * h, -1)); }
      rows.push(row);
    }
    const top = m.v(sx * (c[0] + n[0] * 0.0030), c[1] + n[1] * 0.0030, c[2] + n[2] * 0.0030, -1);
    for (let q = 0; q < 16; q++) sx > 0 ? m.tri(top, rows[0][q + 1], rows[0][q]) : m.tri(top, rows[0][q], rows[0][q + 1]);
    for (let k = 0; k < 4; k++) band(rows[k], rows[k + 1], sx > 0);
    const RG = [];
    for (let q = 0; q <= 44; q++) {
      const b = q / 44 * TAU, bump = 0.55 + 0.45 * abs(cos(b * 11)), row = [];
      for (let u = 0; u <= 6; u++) {
        const w = u / 6 * TAU, R0 = ER + 0.0028 + 0.0020 * cos(w), hh = -0.0004 + 0.0016 * bump * sin(w);
        row.push(m.v(sx * (c[0] + (t1[0] * cos(b) + t2[0] * sin(b)) * R0 + n[0] * hh), c[1] + (t1[1] * cos(b) + t2[1] * sin(b)) * R0 + n[1] * hh, c[2] + (t1[2] * cos(b) + t2[2] * sin(b)) * R0 + n[2] * hh, -0.85));
      }
      RG.push(row);
    }
    const a0 = pos(RG[0][0]), f0 = crs(sub(pos(RG[1][0]), a0), sub(pos(RG[0][1]), a0)), ctr = [sx * (c[0] + t1[0] * (ER + 0.0028) - n[0] * 0.0004), c[1] + t1[1] * (ER + 0.0028) - n[1] * 0.0004, c[2] + t1[2] * (ER + 0.0028) - n[2] * 0.0004];
    const fl = dot(f0, sub(a0, ctr)) < 0;
    for (let q = 0; q < 44; q++) band(RG[q], RG[q + 1], fl);
  }

  // ---------------------------------------------------------------- fins
  // A fin is a wing: front edge LE and rear edge TE as points from root to tip, a section like a wing between them.
  // th(t) is half its thickness. The root lies inside the body
  const wing = (LE, TE, th, aux = 0.5, N = 12) => {
    const le = curve(LE, N), te = curve(TE, N), C = [0, 0.08, 0.3, 0.62, 1], rs = []; let n = null;
    for (let k = 0; k <= N; k++) {
      const a = le[k], c = sub(te[k], a), sp = sub(le[min(k + 1, N)], le[max(k - 1, 0)]); let nn = nrm(crs(c, sp));
      if (hypot(c[0], c[1], c[2]) < 1e-4 || (n && dot(nn, n) < 0.5)) nn = n; n = nn;
      const h = th(k / N), ring = [], P = (q, sg) => { const f = sg * h * 2.598 * sqrt(C[q]) * (1 - C[q]); return m.v(a[0] + c[0] * C[q] + n[0] * f, a[1] + c[1] * C[q] + n[1] * f, a[2] + c[2] * C[q] + n[2] * f, aux); };
      for (let q = 0; q < 5; q++) ring.push(P(q, 1));
      for (let q = 3; q > 0; q--) ring.push(P(q, -1));
      rs.push(ring);
    }
    const q0 = pos(rs[0][2]), fn = crs(sub(pos(rs[0][3]), q0), sub(pos(rs[1][2]), q0)), n1 = nrm(crs(sub(te[0], le[0]), sub(le[1], le[0]))), flip = dot(fn, n1) < 0;
    for (let k = 0; k < N; k++) for (let e = 0; e < 8; e++) { const e2 = (e + 1) % 8; flip ? m.quad(rs[k][e], rs[k + 1][e], rs[k + 1][e2], rs[k][e2]) : m.quad(rs[k][e], rs[k][e2], rs[k + 1][e2], rs[k + 1][e]); }
  };
  const V = (s, x, y) => [x, y, 0.5 - s], mir = (P) => P.map((p) => [-p[0], p[1], p[2]]);
  const top = (s) => at(s)[0], bot = (s) => at(s)[1];
  // pectoral fins: "large, long, with a wide base, three-cornered, right behind the gills" (W). SK from above: the base
  // from 0.24 to 0.335 low on the flank, the tip 0.20 from the middle line at 0.305; from the side the tip 0.09 below the
  // middle: out and about 20 degrees down
  {
    const r0 = flank(0.238, -0.044, 0.010), r1 = flank(0.335, -0.050, 0.010);
    const LE = [r0, V(0.248, 0.105, -0.057), V(0.262, 0.150, -0.071), V(0.282, 0.183, -0.082), V(0.303, 0.200, -0.089)];
    const TE = [r1, V(0.342, 0.105, -0.062), V(0.337, 0.148, -0.075), V(0.324, 0.182, -0.085), V(0.306, 0.199, -0.089)];
    const th = (t) => 0.008 * pow(1 - t, 0.8) + 0.0012;
    wing(LE, TE, th, 0.5, 14); wing(mir(LE), mir(TE), th, 0.5, 14);
  }
  // pelvic fins: "small and low, about three times as long as high, far back on the belly" (W). SK: 0.565 to 0.64
  {
    const r0 = flank(0.562, bot(0.562) + 0.010, 0.006), r1 = flank(0.640, bot(0.640) + 0.008, 0.006);
    const LE = [r0, V(0.585, r0[0] + 0.012, bot(0.585) - 0.006), V(0.612, r0[0] + 0.022, bot(0.612) - 0.016), V(0.628, r0[0] + 0.028, bot(0.628) - 0.022)];
    const TE = [r1, V(0.643, r0[0] + 0.012, bot(0.643) - 0.006), V(0.640, r0[0] + 0.022, bot(0.640) - 0.016), V(0.632, r0[0] + 0.028, bot(0.632) - 0.022)];
    const th = (t) => 0.004 * (1 - t) + 0.0010;
    wing(LE, TE, th, 0.5, 10); wing(mir(LE), mir(TE), th, 0.5, 10);
  }
  // first dorsal fin: "clearly the larger" (W), over the pectoral fins. SK: base 0.285 to 0.385, 0.075 high, its
  // apex at 0.355, the rear edge falling steeply to a short free tip
  wing([V(0.284, 0, top(0.284) - 0.010), V(0.298, 0, top(0.298) + 0.018), V(0.318, 0, top(0.318) + 0.044), V(0.338, 0, top(0.338) + 0.062), V(0.352, 0, top(0.352) + 0.072), V(0.357, 0, top(0.357) + 0.074)],
    [V(0.386, 0, top(0.386) - 0.010), V(0.384, 0, top(0.384) + 0.010), V(0.377, 0, top(0.377) + 0.032), V(0.369, 0, top(0.369) + 0.052), V(0.362, 0, top(0.362) + 0.068), V(0.358, 0, top(0.358) + 0.073)],
    (t) => 0.006 * pow(1 - t, 0.6) + 0.0010, 0.5, 14);
  // second dorsal fin: over the pelvic fins (W), small and rounded. SK: 0.578 to 0.66, about 0.02 high
  wing([V(0.578, 0, top(0.578) - 0.006), V(0.592, 0, top(0.592) + 0.010), V(0.610, 0, top(0.610) + 0.018), V(0.628, 0, top(0.628) + 0.020)],
    [V(0.662, 0, top(0.662) - 0.006), V(0.664, 0, top(0.664) + 0.004), V(0.650, 0, top(0.650) + 0.014), V(0.632, 0, top(0.632) + 0.020)],
    (t) => 0.0035 * pow(1 - t, 0.6) + 0.0008, 0.5, 10);
  // tail fin: "a tall crescent on a narrow base" (W), the lobes nearly equal (SK: upper tip at 1.0 and 0.17 above the
  // middle, lower tip at 0.973 and 0.10 below it, the notch at 0.913)
  const thT = (t) => 0.007 * pow(1 - t, 0.6) + 0.0012;
  wing([V(0.836, 0, 0.026), V(0.865, 0, 0.056), V(0.900, 0, 0.098), V(0.950, 0, 0.145), V(0.985, 0, 0.165), V(1.000, 0, 0.170)],
    [V(0.905, 0, 0.012), V(0.925, 0, 0.040), V(0.942, 0, 0.068), V(0.962, 0, 0.100), V(0.985, 0, 0.140), V(0.999, 0, 0.167)], thT, 0.5, 18);
  wing([V(0.832, 0, 0.006), V(0.858, 0, -0.016), V(0.884, 0, -0.044), V(0.915, 0, -0.072), V(0.948, 0, -0.092), V(0.973, 0, -0.103)],
    [V(0.905, 0, 0.016), V(0.918, 0, -0.008), V(0.932, 0, -0.034), V(0.948, 0, -0.058), V(0.963, 0, -0.082), V(0.972, 0, -0.100)], thT, 0.5, 18);
  // the keels of the tail stalk (W: "a keel on each side"). SK from above: 0.78 to 0.89, 0.016 out from the flank
  {
    const yc = (s) => (top(s) + bot(s)) / 2, X = (s) => at(s)[2];
    const ks = [0.775, 0.800, 0.830, 0.860, 0.885], out = [0.000, 0.010, 0.016, 0.012, 0.000];
    const LE = ks.map((s, k) => V(s, X(s) - 0.006, yc(s) + 0.006 - 0.004 * out[k] / 0.016));
    const TE = ks.map((s, k) => V(s, X(s) - 0.006 + out[k] + 0.006, yc(s)));
    const th = (t) => 0.0030;
    const LE2 = ks.map((s) => V(s, X(s) - 0.006, yc(s) - 0.006));
    wing(LE, TE, th, 0.5, 10); wing(mir(LE), mir(TE), th, 0.5, 10);
    wing(LE2, TE, th, 0.5, 10); wing(mir(LE2), mir(TE), th, 0.5, 10);
  }

  // ---------------------------------------------------------------- the fin spine
  // One, in front of the first dorsal fin: "stout and curved back", in a fish of over 2 m about 8 cm high and almost as
  // long, 8 mm thick, "almost perpendicular to the body surface", sitting on the skin with no buried root (H1938). Its
  // front edge just ahead of the front edge of the pectoral fins (H1938); SK: from 0.225 to 0.285, 0.045 high. A blade,
  // flat from the sides, its base long, its tip bent back
  {
    const N = 16, Vr = [], mid = [];
    const P = (t) => { const s = 0.252 + 0.030 * pow(t, 1.6), y = top(0.252 + 0.030 * pow(t, 1.6)) - 0.003 + 0.048 * sin(t * PI / 2); return [s, y]; };
    for (let k = 0; k <= N; k++) {
      const t = k / N, [s, y] = P(t), hl = 0.022 * pow(1 - t, 1.2) + 0.0016, hw = 0.0022 * (1 - 0.6 * t) + 0.0005, ring = [];
      for (let e = 0; e < 10; e++) { const w = e / 10 * TAU; ring.push(m.v(sin(w) * hw, y, 0.5 - s + cos(w) * hl * (cos(w) > 0 ? 0.8 : 1.2), 0.6)); }
      Vr.push(ring); mid.push([0, y, 0.5 - s]);
    }
    const tubeFaces = (VV, md) => {
      const a0 = pos(VV[0][0]), f0 = crs(sub(pos(VV[1][0]), a0), sub(pos(VV[0][1]), a0)), fl = dot(f0, sub(a0, md[0])) < 0;
      for (let k = 0; k < VV.length - 1; k++) for (let e = 0; e < VV[k].length; e++) {
        const e2 = (e + 1) % VV[k].length; fl ? m.quad(VV[k][e], VV[k][e2], VV[k + 1][e2], VV[k + 1][e]) : m.quad(VV[k][e], VV[k + 1][e], VV[k + 1][e2], VV[k][e2]);
      }
      const ring = VV[VV.length - 1].map(pos), c = ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length, a[2] + p[2] / ring.length], [0, 0, 0]);
      const tip = m.v(c[0], c[1] + 0.001, c[2] - 0.001, 0.6), last = VV[VV.length - 1];
      for (let e = 0; e < last.length; e++) { const e2 = (e + 1) % last.length; fl ? m.tri(last[e], last[e2], tip) : m.tri(last[e2], last[e], tip); }
    };
    tubeFaces(Vr, mid);
  }
  return m;
}

// ---------------------------------------------------------------- shaders
const S_CLADOSELACHE = /*wgsl*/`
// Instance: a.x = where the path of its group begins in SEA_P (swimmers.js), a.y = how many points that path has,
// a.z = the metres from one point to the next, a.w = how far along it the group is at time 0, in metres. b.x = seed
// of the animal, b.y = cruising speed of the group in m/s (the sign is the direction), b.z = length in metres, b.w =
// its place in the group (0 at the rear to 5 in front) plus the seed of the group (below 1, a multiple of 1/1024:
// so every animal of a group reads exactly the same seed).
// (A dead one on the floor: a.xyz its place, a.w its turn, b.y = 0.0001.)

// What one animal is doing at a moment: where it is and how it holds itself (qa/devonian.md, section S; every number
// is an estimate). vsCladoselache draws that. cladoMove in JavaScript, below the shaders, is its twin for the zoo and
// for the checks: change one, change the other (node tools/motion.mjs devonian says whether the two agree).
// p: its middle. T: the way it swims. kl: how sharply its way bends, per body length (+ toward its right side S).
// vr: its speed along the path, in cruising speeds. bp: the phase of the tail beat. amp: how wide the tail beats (1:
// cruising). mo: how far the mouth is open (0 to 1). fin: the pectoral fins, x what both do together (+ up), y what
// they do against each other (steering). rb: its bank. bd: the metres its tail has beaten for
struct CladoMove { p: vec3f, T: vec3f, kl: f32, vr: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32 }
fn cladoMove(a: vec4f, b: vec4f, t: f32) -> CladoMove {
  var m: CladoMove;
  let s = b.x; let sj = floor(b.w); let gs = b.w - sj; let sz = b.z; let live = abs(b.y) >= .001;
  let v0 = max(abs(b.y), .01); let dr = select(-1., 1., b.y >= 0.);
  // ---- the group cruises: fast, as the mackerel sharks it is compared with (W). Its speed swells and ebbs slowly
  // (two waves, 7 and 3 %, its own for each group): with the three paces of world.js, the drift of each animal in its
  // group and the longer way on the outside of a bend, each one stays within 0.9 to 1.4 m/s while it cruises
  let f1 = .031 + .02 * fract(gs * 7.31); let f2 = .083 + .03 * fract(gs * 3.17);
  let q1 = f1 * t + 6.3 * fract(gs * 5.13); let q2 = f2 * t + 6.3 * fract(gs * 9.71);
  let dW = v0 * (.07 / f1 * sin(q1) + .03 / f2 * sin(q2));          // (what the swells add to its way)
  let vC = v0 * (1. + .07 * cos(q1) + .03 * cos(q2));
  // ---- its place in the group: loose, not a formation. Six places in a zigzag along the path, 2.2 m apart along it,
  // 1.1 m to either side, each at a height of its own; and each animal drifts slowly round its place, on two slow
  // waves of its own for every direction (23 to 80 s): 0.35 m along the path, 0.35 m sideways, 0.3 m up and down. So
  // the next animal is 1 to 3 body lengths away, never at the same distance for long. (..1: how fast it drifts)
  let sA = (sj - 2.5) * 2.2;
  let sS = (1. - 2. * (sj - 2. * floor(.5 * sj))) * 1.1;
  let sV = .7 * sin(2.4 * sj + 6.3 * fract(gs * 4.7));
  let k1 = fract(s * 3.3); let k2 = fract(s * 5.9); let k3 = fract(s * 7.7);
  let k4 = fract(s * 9.1); let k5 = fract(s * 11.9); let k6 = fract(s * 2.3);
  let wa = .10 + .06 * k1; let wb = .19 + .08 * k2; let aA = wa * t + 6.3 * k3; let aB = wb * t + 6.3 * k4;
  let dA = .35 * (.6 * sin(aA) + .4 * sin(aB)); let dA1 = .35 * (.6 * wa * cos(aA) + .4 * wb * cos(aB));
  let wc = .09 + .05 * k5; let wd = .17 + .07 * k6; let lA = wc * t + 6.3 * k2; let lB = wd * t + 6.3 * k1;
  let dL = .35 * (.6 * sin(lA) + .4 * sin(lB)); let dL1 = .35 * (.6 * wc * cos(lA) + .4 * wd * cos(lB));
  let we = .08 + .05 * k3; let wf = .15 + .06 * k4; let uA = we * t + 6.3 * k6; let uB = wf * t + 6.3 * k5;
  let dV = .3 * (.6 * sin(uA) + .4 * sin(uB)); let dV1 = .3 * (.6 * we * cos(uA) + .4 * wf * cos(uB));
  // ---- now and then the whole group veers and speeds up. Its time is cut into cycles of 38 to 58 s, one veer in
  // each at a place that changes from cycle to cycle (seaScat): the veers come 23 to 81 s apart, never on a beat. A
  // veer: the group swerves 2.2 m to one side over 5 s (which side changes too) and swings back to its path over the
  // next 11 s; from half a second before it is faster by vb (0.55 to 0.8 m/s) for 4 s and slows down again over 3 s.
  // The front ones turn first: the animal furthest back is 0.9 s behind. tau: seconds since the swerve of this
  // animal began (below 0: not yet in this cycle). Every veer adds the same distance, so the distance needs no sum
  // over the veers before: vk veers have added vk times as much, and dR is what this one has added so far. yv: how far
  // to the side, yv1: how fast, yv2: how hard it turns. The swerved way is longer than the path, and the tail beats
  // for that too: by xk * 0.4155844 for a whole veer, by xR so far in this one
  // (The cycles a second, kv, are a whole number of 4096ths: the same number in the shader and in the zoo, and
  // seaTurns counts with it for hours without loss. vp: how far into this cycle, vk: which cycle)
  let kv = (70. + floor(fract(gs * 13.7) * 38.)) / 4096.; let vPer = 1. / kv;
  let vf = fract(gs * 2.9) - .08 * (5.5 - sA) * kv;
  let vp = fract(seaTurns(t, kv, 4096.) + vf); let vk = round(t * kv + vf - vp);
  let tau = vp * vPer - vPer * (.08 + .40 * seaScat(vk, gs));
  let sg = select(-1., 1., seaScat(vk, gs + .43) > .5);
  let vb = .55 + .25 * fract(gs * 8.3); let tb = tau + .5;
  let dR = vb * (seaRamp(tb) - 3. * seaRamp((tb - 4.5) / 3.));
  let hard = ss(0., 1., tb) - ss(4.5, 7.5, tb);
  let x1 = tau / 5.; let x2 = (tau - 5.) / 11.;
  let yv = sg * 2.2 * (seaQ(x1) - seaQ(x2));
  let yv1 = sg * 2.2 * (seaQ1(x1) / 5. - seaQ1(x2) / 11.);
  let yv2 = sg * 2.2 * (seaQ2(x1) / 25. - seaQ2(x2) / 121.);
  let xk = 2.42 / (v0 + .5 * vb); let xR = xk * (seaQI(x1) / 5. + seaQI(x2) / 11.);
  // ---- the strike of one animal: in cycles of 40 to 90 s (its own), at a place in the cycle that changes, it
  // shoots 2 m ahead of its place in 1.3 s (up to 2.9 m/s faster) and falls back over the next 15 s, slower than
  // the group swims: so it never swims backwards. ts: seconds since the strike began. ld: its lead, ld1: how fast
  // that changes. All of it is over before the cycle ends: nothing is left at the seam. A strike that would begin
  // while its group veers is left out (go, one number for the whole cycle: tauS is where in the veer of its group the
  // strike would begin): swerving and shooting ahead at once would turn the animal on the spot
  // (ns 4096ths of a cycle a second. For tauS the cycles of the veer that fit into sk cycles of the strike are
  // counted in whole numbers, nv / ns for each: nothing is lost)
  let ns = 46. + floor(fract(s * 13.7) * 57.); let kq = ns / 4096.; let sPer = 1. / kq; let sf = fract(s * 2.9);
  let sp = fract(seaTurns(t, kq, 4096.) + sf); let sk = round(t * kq + sf - sp);
  let sAt = .05 + .25 * seaScat(sk, s + .2);
  let ts = (sp - sAt) * sPer;
  let nv = kv * 4096.; let rv = sk * nv; let vr0 = (sAt - sf) * nv / ns + vf;
  let vpS = fract((rv - ns * floor(rv / ns)) / ns + vr0);
  let tauS = vpS * vPer - vPer * (.08 + .40 * seaScat(round(rv / ns + vr0 - vpS), gs));
  let go = 1. - ss(-2.5, -2., tauS) * (1. - ss(16.5, 17., tauS));
  let ld = go * 2. * (seaQ(ts / 1.3) - ss(2.5, 18., ts));
  let ld1 = go * 2. * (seaQ1(ts / 1.3) / 1.3 - seaS1(2.5, 18., ts));
  let push = go * ss(0., .15, ts) * (1. - ss(.5, .9, ts));       // the tail drives hard into the strike
  let glide = go * ss(.8, 1.2, ts) * (1. - ss(2.5, 6., ts));     // and nearly rests while it glides after it
  // ---- the mouth. Slightly open while it swims (a shark that breathes by swimming, as the mackerel sharks: estimate).
  // In the strike: open in 0.08 s, open 0.15 s, shut in 0.10 s; then two swallows. Its prey was swallowed whole, tail
  // first (W)
  let sT = ts - .35;
  let snap = sat(sT / .08) * (1. - sat((sT - .23) / .10));
  let cq = ts - 1.2;
  let cw = sin(3.14159 * sat(fract(cq) / .55));
  let chew = (.30 - .10 * floor(cq)) * cw * cw * step(0., cq) * step(cq, 1.999);
  m.mo = go * max(snap, chew);
  // ---- where on the path of its group, and which way it swims. The path is a table (seaPath), and a metre swum is a
  // metre along it. Its place beside the path goes with it; the way it swims is the way its own place moves, with the
  // slope of the path (its nose follows it up and down), its drift and the swerve of a veer. dS: its metres along
  // the path besides those that grow with the time; those are counted in rounds of the path at once (seaTurns)
  let dS = dW + dR + sA + dA + ld;
  let va = vC + vb * hard + dA1 + ld1;
  let pn = select(8., a.y, live); let ph = select(1., a.z, live);
  let Lp = pn * ph;
  let lap = dr * (seaTurns(t, v0 / Lp, 131072.) + fract(vk * (5.5 * vb / Lp)) + dS / Lp) + select(0., a.w, live) / Lp;
  let pt = seaPath(select(0, i32(a.x), live), pn, fract(lap) * pn);
  let dl = length(pt.d); let T0 = pt.d / dl * dr;
  let S0 = normalize(cross(vec3f(0., 1., 0.), T0));
  let ks = dot(pt.c, S0) / (dl * dl);
  let lat = sS + dL + yv; let lat1 = dL1 + yv1;
  m.p = pt.p + S0 * lat + vec3f(0., sV + dV, 0.);
  m.T = normalize(T0 * (va * (1. - lat * ks)) + S0 * lat1 + vec3f(0., dV1, 0.));
  m.kl = clamp((ks + yv2 * va / pow(va * va + lat1 * lat1, 1.5)) * sz, -.5, .5);
  m.vr = va / v0;
  // ---- the tail beat: one beat per 0.6 body lengths swum, so it beats faster when it swims faster; wider in the
  // push of a strike and while the group speeds up, small while it glides after a strike. half: the beats so far,
  // halved (the fins scull once in two beats) and without the whole ones
  m.amp = (.85 + .15 * min(m.vr, 2.)) * (1. + .6 * push + .3 * hard) * (1. - .7 * glide);
  m.bd = v0 * t + vb * vk * 5.5 + dS + xk * vk * .4155844 + xR;
  let st = .6 * sz;
  let half = seaTurns(t, .5 * v0 / st, 512.) + fract(vk * (2.75 * vb / st)) + fract(vk * (.2077922 * xk / st)) + .5 * (dS + xR) / st + s * 2.385;
  m.bp = TAU * fract(2. * half);
  // ---- the pectoral fins: they scull a little (once in two beats), spread down to brake while it glides after a
  // strike, and steer: the fin on the inside of the turn goes down
  m.fin = vec2f(.06 * sin(TAU * fract(half) + 6.3 * s) * (1. - glide) - .25 * glide, clamp(1.5 * m.kl, -.25, .25));
  // ---- it banks into the turn, more when fast: up to 14 degrees, in a veer all of them
  m.rb = 0. - clamp(.6 * m.kl * min(m.vr, 1.5), -.25, .25);
  return m;
}
// the line of the shut mouth (it reaches back to 0.135), and behind its corner the line to the hinge
fn cladoMouthY(s: f32) -> f32 { return 0. - .004 - .034 * pow(sat(s / .135), 1.1) - .9 * max(s - .135, 0.); }
// back (x) and belly (y) of the body at s, every 0.05 from the snout: read off the mesh
fn cladoTB(s: f32) -> vec2f {
  var T = array<f32, 19>(.013, .038, .053, .064, .073, .077, .078, .078, .077, .074, .071,
    .067, .061, .053, .045, .037, .032, .031, .036);
  var B = array<f32, 19>(-.011, -.041, -.055, -.065, -.071, -.074, -.075, -.074, -.071, -.066, -.061,
    -.055, -.047, -.036, -.023, -.010, -.002, .001, .008);
  let f = clamp(s * 20., 0., 17.999); let k = i32(f); let u = f - f32(k);
  return vec2f(mix(T[k], T[k + 1], u), mix(B[k], B[k + 1], u));
}
// a line of half width w at distance d. Where a pixel is wider than the line, the line gets wider and fainter
fn cladoLine(d: f32, w: f32, fw: f32) -> f32 {
  let ww = max(w, 1.2 * fw); let q = d / ww; return exp(0. - q * q) * (w / ww);
}
// is a detail of size p still larger than a pixel?
fn cladoNear(p: f32, fw: f32) -> f32 { return 1. - ss(.2 * p, .5 * p, fw); }
// the five gill slits (s of each), and how near a point is to one of them on the flank
fn cladoGill(s: f32, y: f32, fw: f32) -> f32 {
  var g = 0.;
  for (var k = 0; k < 5; k++) { g += cladoLine(abs(s - (.158 + .01375 * f32(k))), .0013, fw); }
  return sat(g) * ss(-.052, -.040, y) * (1. - ss(.018, .034, y));
}
// The light: that of the Titanichthys (titanLight). The sun through the flecks of the surface; the light from around
// darkened in cavities (ao); the sheen on the surface with its relief; a wet sheen on the smooth shape only where wet
// says so
fn cladoLight(alb: vec3f, n: vec3f, ns: vec3f, wp: vec3f, spec: f32, shin: f32, wet: f32, ao: f32, sun: f32) -> vec3f {
  let V = normalize(g.cam.xyz - wp); let z = zone(wp); let L = g.sun.xyz; let H = normalize(V + L);
  let E = sunE(wp.y, z) * shadow4(wp + n * .3);
  let Ec = E * sun * (.45 + .55 * caus(wp, length(g.cam.xyz - wp)));
  let around = amb(wp, vec3f(n.x, abs(n.y) * .55 + .25, n.z), vol(wp).g, z) * 1.1 + side(wp, n, 1., z) * .8;
  return alb * (Ec * sat(dot(n, L)) * .65 + around * ao)
    + Ec * spec * (shin + 8.) / 40. * pow(sat(dot(n, H)), shin)
    + E * wet * pow(sat(dot(ns, H)), 70.);
}
// a positive angle turns the nose DOWN
fn cladoRotY(p: vec3f, pivot: vec3f, angle: f32) -> vec3f {
  let d = p - pivot; let ca = cos(angle); let sa = sin(angle);
  return pivot + vec3f(d.x, d.y * ca - d.z * sa, d.y * sa + d.z * ca);
}
fn cladoRotN(nn: vec3f, angle: f32) -> vec3f {
  let ca = cos(angle); let sa = sin(angle); return vec3f(nn.x, nn.y * ca - nn.z * sa, nn.y * sa + nn.z * ca);
}

@vertex fn vsCladoselache(i: VI) -> VO {
  var o: VO;
  let s = i.b.x; let sz = i.b.z;
  // ---- what it is doing now (cladoMove), and its own frame: T the way it swims, S its right side, Up its back
  let m = cladoMove(i.a, i.b, g.cam.w);
  let T = m.T; let S = normalize(cross(vec3f(0., 1., 0.), T)); let Up = cross(T, S);
  let kl = m.kl; let mo = m.mo; let amp = m.amp; let bp = m.bp;
  var l = i.p; var n = i.n.xyz;
  let lt = i.n.w; let sR = .5 - i.p.z;
  let isFin = step(.4, lt);
  let isJaw = sat(step(abs(lt - .25), .04) + step(abs(lt + .40), .04) + step(abs(lt + .70), .04));
  let wJ = (1. - ss(.13, .17, sR)) * isJaw;
  let wH = (1. - ss(.14, .22, sR)) * (1. - isFin);
  let jawA = (.07 + .55 * mo) * wJ;                 // the jaw drops about its hinge: 4 degrees swimming, 36 in the snap
  let headA = (0. - .01 - .07 * mo) * wH;           // the head lifts a little
  l = cladoRotY(l, vec3f(0., -.040, .365), jawA);
  l = cladoRotY(l, vec3f(0., .050, .320), headA);
  n = cladoRotN(cladoRotN(n, jawA), headA);
  // ---- the pectoral fins turn about a hinge at their root
  let sx = select(-1., 1., i.p.x >= 0.);
  let pw = isFin * ss(.225, .235, sR) * (1. - ss(.35, .37, sR)) * ss(.075, .11, abs(i.p.x));
  let fa = sx * (m.fin.x - m.fin.y * sx) * pw;
  let hg = vec2f(sx * .075, -.050); let dq = l.xy - hg;
  l = vec3f(hg + vec2f(dq.x * cos(fa) - dq.y * sin(fa), dq.x * sin(fa) + dq.y * cos(fa)), l.z);
  n = vec3f(n.x * cos(fa) - n.y * sin(fa), n.x * sin(fa) + n.y * cos(fa), n.z);
  // ---- the body. The front swings a little against the tail (recoil). The wave runs back from the middle, its
  // wavelength about one body length, so the tail lags behind the stalk; most of the bending in the rear, as in the
  // mackerel sharks it is compared with (W). In a turn the body lies along the curve of its way
  let yr = .025 * amp * sin(bp - .9);
  let u = max(0., .05 - l.z);
  let wv = bp + 6. * l.z;
  let Aw = .20 * amp;
  let bw = .3 + .7 * ss(-.05, .25, 0. - l.z);
  let zc = l.z;
  l.x += yr * (zc - .1) + Aw * u * u * sin(wv) + .5 * kl * zc * zc * bw;
  let sl = yr + Aw * (6. * u * u * cos(wv) - 2. * u * sin(wv)) + kl * zc * bw;
  n = vec3f(n.x + sl * n.z, n.y, n.z - sl * n.x);
  // ---- it banks into the turn
  let rb = m.rb;
  l = vec3f(l.x * cos(rb) - l.y * sin(rb), l.x * sin(rb) + l.y * cos(rb), l.z);
  n = vec3f(n.x * cos(rb) - n.y * sin(rb), n.x * sin(rb) + n.y * cos(rb), n.z);
  let w = dodge(m.p, .5 * sz + 2. * g.fwd.w, 0., 0.) + (S * l.x + Up * l.y + T * l.z) * sz;
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = S * n.x + Up * n.y + T * n.z; o.op = i.p; o.sd = s; o.lt = lt;
  // ---- dead on the floor (devonian-remains.md): b.y = 0.0001 marks an animal that lies still on its left side on the
  // mud, at a.xyz (world.js has raised a.y so that it is sunk in by a fifth of its width), turned by a.w
  if (abs(i.b.y) < .001) {
    let Td = vec3f(sin(i.a.w), 0., cos(i.a.w)); let Sd = vec3f(0., 1., 0.); let Ud = cross(Td, Sd);
    let pd = i.p;
    let wd = i.a.xyz + (Sd * pd.x + Ud * pd.y + Td * pd.z) * i.b.z;
    o.cp = g.vp * vec4f(wd, 1.); o.wp = wd; o.n = Sd * i.n.x + Ud * i.n.y + Td * i.n.z; o.sd = i.b.x + 10.;
  }
  return o;
}

@fragment fn fsCladoselache(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let ns = normalize(i.n) * select(-1., 1., ff);
  let lt = i.lt; let sd = i.sd; let op = i.op;
  let ax = abs(op.x); let y = op.y; let s = .5 - op.z; let p2 = vec2f(s, y);
  let fw = max(fwidth(op.x), max(fwidth(op.y), fwidth(op.z)));        // how much of the body one pixel covers
  // ---- parts by aux
  let hull = step(-.13, lt) * step(lt, .35); let fins = step(.4, lt) * step(lt, .55); let spineP = step(.55, lt);
  let mouthP = step(-.47, lt) * step(lt, -.13); let teethP = step(-.75, lt) * step(lt, -.47);
  let ringP = step(-.92, lt) * step(lt, -.75); let eyeP = step(lt, -.92);
  let tb = cladoTB(s); let v = sat((y - tb.y) / (tb.x - tb.y));     // v: 0 at the belly, 1 at the back
  let my = cladoMouthY(s); let dl = abs(y - my);
  let big = fbm(op * 6. + sd * 11., 3); let mid = fbm(op * 28. + sd * 3., 3); let hue = fbm(op * 3. + sd * 23. + 5., 2);
  let n4 = cladoNear(.004, fw); let n2 = cladoNear(.002, fw); let n1 = cladoNear(.001, fw);
  // ---- colour. Nothing is known of its colour: one plain tone, no pattern. Dark grey along the back, paler on the
  // flank, a pale belly with a soft border, as in nearly every shark of the open water today (estimate)
  let BACK = vec3f(.110, .120, .130); let FLANK = vec3f(.240, .250, .250); let BELLY = vec3f(.580, .570, .530);
  let tint = mix(vec3f(.94, 1., 1.06), vec3f(1.06, 1., .92), hue);
  var alb = mix(FLANK, BACK, ss(.45, .85, v)) * tint;
  let vb = .36 + .10 * (fbm(vec3f(s * 6., sd * 3., ax * 3.), 2) - .5);
  alb = mix(alb, BELLY * (.92 + .16 * mid), (1. - ss(vb - .07, vb + .07, v)));
  alb *= (.86 + .28 * big) * (.92 + .16 * mid);
  // ---- the skin: "mostly naked" (W): smooth, with faint folds over the muscle and fine pores, not glossy. Tiny blunt
  // denticles only "on the edges of the fins, around mouth and eyes and along the lateral line" (W): there a fine grain
  var fine = .5; var grain = .5;
  if (n2 > .01) { fine = fbm(op * vec3f(40., 120., 120.) + sd * 7., 2); }
  if (n1 > .01) { grain = wor(op * 900. + sd * 3.); }
  var hgt = .00025 * (fine - .5) * n2 * hull;
  // the lateral line: from behind the eye to the tail, a third of the way down from the back (estimate), a fine groove
  // with a row of denticles
  let latY = tb.x - .33 * (tb.x - tb.y);
  let lat = cladoLine(abs(y - latY), .0012, fw) * ss(.09, .12, s) * hull;
  let ed0 = length(p2 - vec2f(.070, .012));
  let den = max(max(lat, (1. - ss(.016, .024, ed0)) * hull),
    max((1. - ss(.004, .012, dl)) * step(s, .14) * hull, fins * .6)) + ringP;
  hgt += 0. - .0004 * lat + .00025 * (.5 - grain) * n1 * den;
  alb *= (1. - .25 * lat) * (1. + .12 * (.5 - grain) * n1 * den);
  // the gill slits: five narrow dark grooves
  let gl = cladoGill(s, y, fw) * hull;
  alb = mix(alb, vec3f(.025, .02, .02), .85 * gl); hgt -= .0012 * gl;
  // the nostrils: large, far forward (W)
  let nose = (1. - ss(.0030, .0042, length(vec2f(s - .016, y - .012)))) * hull * step(.010, ax);
  alb *= 1. - .75 * nose; hgt -= .0015 * nose;
  // the lips: a little paler
  alb = mix(alb, FLANK * 1.25, (1. - ss(.002, .006, dl)) * step(s, .136) * hull);
  // ---- fins: the tone of the body where they sit; the pectoral fins pale below (the side that looks down)
  let finC = mix(FLANK, BACK, ss(-.02, .06, y)) * tint * (.86 + .28 * big) * (.92 + .16 * mid);
  alb = mix(alb, mix(finC, BELLY * .85, ss(-.3, -.8, ns.y) * step(y, -.03)), fins);
  // ---- the fin spine: dentine and enamel (a summary on the Fossil Wiki; not checked against a paper), colour:
  // estimate. Pale grey, lines of growth along it, glossy
  let growth = .5 + .5 * cos((y - tb.x) * TAU / .003);
  alb = mix(alb, vec3f(.50, .48, .43) * (.94 + .06 * growth * n2) * (.9 + .2 * mid), spineP);
  hgt += .00008 * growth * n2 * spineP;
  // ---- teeth: off white, greyer at the base
  alb = mix(alb, mix(vec3f(.45, .43, .38), vec3f(.78, .75, .66), ss(.002, .007, dl)), teethP);
  // ---- inside the mouth: wet flesh. Grey at the lips, then mottled grey pink with fine dark red veins and folds;
  // darker the deeper; at the back five gill arches, deep red with fine filaments, under the slits
  let deep = ss(0., .22, s);
  let mot = fbm(op * 45. + sd * 5., 3);
  var inner = mix(vec3f(.32, .19, .18), vec3f(.20, .08, .075), ss(.35, .70, mot));
  inner = mix(FLANK * 1.3, inner, ss(.002, .010, dl));
  let vein = (1. - ss(0., .03, abs(fbm(op * vec3f(60., 90., 90.) + sd * 3., 2) - .5))) * cladoNear(.004, fw);
  inner *= 1. - .40 * vein;
  let rug = 1. - ss(0., .14, abs(vn(vec3f(s * 25., y * 180., ax * 180.)) - .5));
  var arch = 0.;
  for (var k = 0; k < 5; k++) { arch += cladoLine(abs(s - (.158 + .01375 * f32(k))), .0030, fw); }
  let ang = atan2(y + .02, op.x);
  let fil = .5 + .5 * cos(ang * 160.);
  inner = mix(inner, vec3f(.40, .05, .045) * (.65 + .6 * fil * cladoNear(.0015, fw)), sat(arch) * ss(.14, .15, s));
  inner *= (.80 + .35 * rug) * mix(1., .18, pow(deep, .8));
  alb = mix(alb, inner * (.88 + .24 * mid), mouthP);
  hgt += (.0016 * rug + .0010 * sat(arch) * fil - .0005 * vein) * mouthP;
  let mao = mix(.75, .20, deep) * (.65 + .35 * rug);
  // ---- the eye: large. Black pupil in a dark iris; around it the ring of small plates under the skin (W), in the tone
  // of the skin with its grain
  let ev = p2 - vec2f(.070, .012); let ed = length(ev);
  let iris = vec3f(.20, .21, .17) * (.7 + .5 * fract(atan2(ev.y, ev.x) * 2.6));
  var eyeC = mix(iris, vec3f(.012, .012, .014), step(ed, .0075));
  alb = mix(alb, eyeC, eyeP);
  alb = mix(alb, finC * 1.15, ringP);
  alb *= .92 + .16 * fract(sd * 13.7);
  // ---- dead on the floor (devonian-remains.md): duller and darker, black mud settled on what faces up
  let deadF = step(5., i.sd); let deadUp = ss(.15, .75, normalize(i.n).y);
  alb = mix(alb, mix(alb * .55, vec3f(.030, .028, .024) * (.8 + .4 * vn(i.wp * 6.)), .85 * deadUp), deadF);
  // ---- light. The relief is in body lengths: times the length of the animal (about 1.8 m)
  let n = skinRelief(ns, i.wp, hgt * 1.8);
  let pup = eyeP * step(ed, .0075);
  let spec = .16 * hull + .10 * fins + .45 * spineP + .40 * teethP + .55 * mouthP * mao + .10 * ringP;
  let shin = 14. + 26. * spineP + 30. * teethP + 60. * mouthP;
  let wet = .06 * hull + .30 * teethP + .08 * mouthP + 2.5 * eyeP;
  let c = cladoLight(alb, n, ns, i.wp, spec, shin, wet, mix(1., mao, mouthP), mix(1., mao, mouthP));
  return fin(fog(c, i.wp, zone(i.wp)));
}
`;

// ---------------------------------------------------------------- zoo
// Where a Cladoselache is and what it does: cladoMove of the shader, step for step (change one, change the other;
// node tools/motion.mjs devonian says whether the two agree). For the animal at i in the list a, at the scene time
// SK[60], into SK (swimmers.js): 10..12 its middle, 13..15 the way it swims, 16 kl, 17 vr, 18 bp, 19 amp, 20 mo, 21
// and 22 fin, 23 rb, 24 bd. And for the checks its clocks: 26 the cycles of the veer, 27 seconds since its swerve
// began, 28 the cycles of the strike, 29 seconds since its strike began, 30 its tail beats, 31 where on the path (in
// points), 32 the rounds of the path, 33 how far beside the path it is, in metres, 36 how much of the strike of this cycle there is (go). (The time comes in SK[60], not as
// an argument: a float handed to a function can allocate, and this runs in every frame. Nothing here allocates)
const cladoMove = (a, i) => {
  SK[63] = 0;
  const t = SK[60], s = a[i + 4], sj = floor(a[i + 7]), gs = a[i + 7] - sj, sz = a[i + 6], v = a[i + 5], v0 = abs(v), dr = v < 0 ? -1 : 1;
  // the group cruises
  const f1 = 0.031 + 0.02 * seaFr(gs * 7.31), f2 = 0.083 + 0.03 * seaFr(gs * 3.17);
  const q1 = f1 * t + 6.3 * seaFr(gs * 5.13), q2 = f2 * t + 6.3 * seaFr(gs * 9.71);
  const dW = v0 * (0.07 / f1 * sin(q1) + 0.03 / f2 * sin(q2)), vC = v0 * (1 + 0.07 * cos(q1) + 0.03 * cos(q2));
  // its place in the group, and its drift round it
  const sA = (sj - 2.5) * 2.2, sS = (1 - 2 * (sj - 2 * floor(0.5 * sj))) * 1.1, sV = 0.7 * sin(2.4 * sj + 6.3 * seaFr(gs * 4.7));
  const k1 = seaFr(s * 3.3), k2 = seaFr(s * 5.9), k3 = seaFr(s * 7.7), k4 = seaFr(s * 9.1), k5 = seaFr(s * 11.9), k6 = seaFr(s * 2.3);
  const wa = 0.10 + 0.06 * k1, wb = 0.19 + 0.08 * k2, aA = wa * t + 6.3 * k3, aB = wb * t + 6.3 * k4;
  const dA = 0.35 * (0.6 * sin(aA) + 0.4 * sin(aB)), dA1 = 0.35 * (0.6 * wa * cos(aA) + 0.4 * wb * cos(aB));
  const wc = 0.09 + 0.05 * k5, wd = 0.17 + 0.07 * k6, lA = wc * t + 6.3 * k2, lB = wd * t + 6.3 * k1;
  const dL = 0.35 * (0.6 * sin(lA) + 0.4 * sin(lB)), dL1 = 0.35 * (0.6 * wc * cos(lA) + 0.4 * wd * cos(lB));
  const we = 0.08 + 0.05 * k3, wf = 0.15 + 0.06 * k4, uA = we * t + 6.3 * k6, uB = wf * t + 6.3 * k5;
  const dV = 0.3 * (0.6 * sin(uA) + 0.4 * sin(uB)), dV1 = 0.3 * (0.6 * we * cos(uA) + 0.4 * wf * cos(uB));
  // the veer of the group
  const kv = (70 + floor(seaFr(gs * 13.7) * 38)) / 4096, vPer = 1 / kv, vf = seaFr(gs * 2.9) - 0.08 * (5.5 - sA) * kv, vc = t * kv + vf, vk = floor(vc);
  const tau = (vc - vk) * vPer - vPer * (0.08 + 0.40 * seaScat(vk, gs)), sg = seaScat(vk, gs + 0.43) > 0.5 ? 1 : -1;
  const vb = 0.55 + 0.25 * seaFr(gs * 8.3), tb = tau + 0.5;
  const dR = vb * (seaRamp(tb) - 3 * seaRamp((tb - 4.5) / 3)), hard = sstep(0, 1, tb) - sstep(4.5, 7.5, tb);
  const x1 = tau / 5, x2 = (tau - 5) / 11;
  const yv = sg * 2.2 * (seaQ(x1) - seaQ(x2)), yv1 = sg * 2.2 * (seaQ1(x1) / 5 - seaQ1(x2) / 11), yv2 = sg * 2.2 * (seaQ2(x1) / 25 - seaQ2(x2) / 121);
  const xk = 2.42 / (v0 + 0.5 * vb), xR = xk * (seaQI(x1) / 5 + seaQI(x2) / 11);
  // the strike of this animal, and its mouth
  const kq = (46 + floor(seaFr(s * 13.7) * 57)) / 4096, sPer = 1 / kq, sf = seaFr(s * 2.9), sc = t * kq + sf, sk = floor(sc);
  const sAt = 0.05 + 0.25 * seaScat(sk, s + 0.2), ts = (sc - sk - sAt) * sPer;
  const vcS = (sk + sAt - sf) * kv / kq + vf, vkS = floor(vcS);
  const tauS = (vcS - vkS) * vPer - vPer * (0.08 + 0.40 * seaScat(vkS, gs)), go = 1 - sstep(-2.5, -2, tauS) * (1 - sstep(16.5, 17, tauS));
  const ld = go * 2 * (seaQ(ts / 1.3) - sstep(2.5, 18, ts)), ld1 = go * 2 * (seaQ1(ts / 1.3) / 1.3 - seaS1(2.5, 18, ts));
  const push = go * sstep(0, 0.15, ts) * (1 - sstep(0.5, 0.9, ts)), glide = go * sstep(0.8, 1.2, ts) * (1 - sstep(2.5, 6, ts));
  const sT = ts - 0.35, snap = clamp(sT / 0.08, 0, 1) * (1 - clamp((sT - 0.23) / 0.10, 0, 1));
  const cq = ts - 1.2, cw = sin(3.14159 * clamp(seaFr(cq) / 0.55, 0, 1));
  const chew = cq >= 0 && cq <= 1.999 ? (0.30 - 0.10 * floor(cq)) * cw * cw : 0;
  SK[20] = go * (snap > chew ? snap : chew);
  // where on the path, and which way it swims
  const dS = dW + dR + sA + dA + ld, va = vC + vb * hard + dA1 + ld1, n = a[i + 1], Lp = Math.fround(n * a[i + 2]);
  const lap = dr * (t * Math.fround(v0 / Lp) + vk * 5.5 * vb / Lp + dS / Lp) + a[i + 3] / Lp;
  SK[9] = (lap - floor(lap)) * n; seaAt(a[i] | 0, n | 0);
  const dl = sqrt(SK[3] * SK[3] + SK[4] * SK[4] + SK[5] * SK[5]), tx = SK[3] / dl * dr, ty = SK[4] / dl * dr, tz = SK[5] / dl * dr;
  // (S0: level, to the right of the way the path goes)
  const sl = sqrt(tx * tx + tz * tz), sx = tz / sl, sz0 = -tx / sl, ks = (SK[6] * sx + SK[8] * sz0) / (dl * dl);
  const lat = sS + dL + yv, lat1 = dL1 + yv1, f = va * (1 - lat * ks);
  SK[10] = SK[0] + sx * lat; SK[11] = SK[1] + sV + dV; SK[12] = SK[2] + sz0 * lat;
  const hx = tx * f + sx * lat1, hy = ty * f + dV1, hz = tz * f + sz0 * lat1, hl = sqrt(hx * hx + hy * hy + hz * hz);
  SK[13] = hx / hl; SK[14] = hy / hl; SK[15] = hz / hl;
  const kl = clamp((ks + yv2 * va / pow(va * va + lat1 * lat1, 1.5)) * sz, -0.5, 0.5), vr = va / v0;
  SK[16] = kl; SK[17] = vr;
  SK[19] = (0.85 + 0.15 * (vr < 2 ? vr : 2)) * (1 + 0.6 * push + 0.3 * hard) * (1 - 0.7 * glide);
  SK[24] = v0 * t + vb * vk * 5.5 + dS + xk * vk * 0.4155844 + xR;
  const st = Math.fround(Math.fround(0.6) * sz), half = t * Math.fround(0.5 * v0 / st) + vk * 2.75 * vb / st + vk * 0.2077922 * xk / st + 0.5 * (dS + xR) / st + s * 2.385, turns = 2 * half;
  SK[18] = TAU * seaFr(turns);
  SK[21] = 0.06 * sin(TAU * seaFr(half) + 6.3 * s) * (1 - glide) - 0.25 * glide; SK[22] = clamp(1.5 * kl, -0.25, 0.25);
  SK[23] = -clamp(0.6 * kl * (vr < 1.5 ? vr : 1.5), -0.25, 0.25);
  SK[26] = vc; SK[27] = tau; SK[28] = sc; SK[29] = ts; SK[30] = turns; SK[31] = SK[9]; SK[32] = lap; SK[33] = lat; SK[36] = go;
};
// part 0: from its middle to the tail, part 1: from its middle to the snout (the last line points the way it swims).
// The zoo asks for both, one after the other: the second is read from what the first has left in SK (SK[61..63]: which
// animal that was, at what time, of which kind. cladoMove itself clears that mark, so nobody else's numbers are taken)
const zooCladoselache = (a, i, part) => {
  if (SK[63] !== 1 || SK[61] !== i || SK[62] !== F[TIME]) { SK[60] = F[TIME]; cladoMove(a, i); SK[61] = i; SK[62] = F[TIME]; SK[63] = 1; }
  const k = (part * 2 - 1) * 0.5 * a[i + 6];
  ZP[0] = SK[10]; ZP[1] = SK[11]; ZP[2] = SK[12];
  ZP[3] = SK[13] * k; ZP[4] = SK[14] * k; ZP[5] = SK[15] * k; ZP[7] = 0.25 * a[i + 6];
};
// For the checks. tools/motion.mjs (see there for what each part means): the twin of the shader's cladoMove with its
// state and its clocks, what the path and the beat are, what the pose is worth in body lengths and in degrees, and
// what section S asks this kind to keep
const cladoQa = {
  fn: 'cladoMove',
  js: (a, i, t, o) => {
    SK[60] = t; cladoMove(a, i);
    for (let q = 0; q < 6; q++) o[q] = SK[10 + q];
    o[6] = SK[23]; o[7] = SK[18] / TAU; o[8] = SK[19]; o[9] = SK[20]; o[10] = SK[21]; o[11] = SK[22]; o[12] = SK[16]; o[13] = SK[24];
    const tau = SK[27], tb = tau + 0.5, ts = SK[29], sT = ts - 0.35, cq = ts - 1.2;
    o[14] = SK[26]; o[15] = (tb >= 0) + (tb >= 1) + (tau >= 0) + (tb >= 4.5) + (tau >= 5) + (tb >= 7.5) + (tau >= 16);
    o[16] = SK[28]; o[17] = (ts >= 0) + (ts >= 0.15) + (sT >= 0) + (sT >= 0.08) + (ts >= 0.5) + (sT >= 0.23) + (sT >= 0.33) + (ts >= 0.8) + (ts >= 0.9) + (ts >= 1.3) + (ts >= 2.5) + (ts >= 6) + (ts >= 18);
    o[18] = clamp(cq, -0.5, 2.5) + (cq >= 1.999 ? 1 : 0); o[19] = SK[30]; o[20] = 0.5 * SK[30]; o[21] = SK[31]; o[22] = SK[32]; o[23] = t;
  },
  clocks: ['the cycle of the veer ends', 'a veer: its burst and its swerve begin, turn and end', 'the cycle of the strike ends', 'a strike: its stages and the snap', 'the swallows after a strike', 'a tail beat ends', 'two tail beats end (the fins)', 'the next point of the path', 'a round of the path ends', 'a second of the scene time ends'],
  // (is it doing nothing but cruise at the time of the last call of js: no veer and no strike)
  plain: () => (SK[27] < -1 || SK[27] > 17) && (SK[29] < -0.5 || SK[29] > 18.5),
  len: (a, i) => a[i + 1] * a[i + 2], cruise: (a, i) => abs(a[i + 5]), stride: (a, i) => 0.6 * a[i + 6],
  // the tail tip swings 0.10 body lengths to a side and turns by 35 degrees; the jaw is 0.13 long and drops by 32
  // degrees; a pectoral fin is 0.2 long
  tail: 0.10, tailDeg: 35, jaw: 0.13, jawDeg: 32, fin: 0.2,
  keep: { length: [300, 500], depth: [5, 25], far: 120, floor: 3, bend: 2, cruise: [0.9, 1.4], beat: 0.15 },
};
// tools/turntable.mjs --qa: the scene time, at or after t, from which the animal at i does nothing but cruise for
// 2.5 s: no veer and no strike in them, and its way bends by less than 0.1 per body length
const cladoNextCruise = (a, i, t) => {
  const plain = (T) => { SK[60] = T; cladoMove(a, i); return (SK[27] < -2 || SK[27] > 17.5) && (SK[29] < -1.5 || SK[29] > 19) && abs(SK[16]) < 0.1; };
  let T = t; while (!(plain(T) && plain(T + 1.25) && plain(T + 2.5))) T += 0.25;
  return T;
};
// ... and the scene time, at or after t, at which the next veer of the group of the animal at i begins (the animal in
// front swerves from then on, the one furthest back 0.9 s later), and where the middle of the group is at the scene
// time T, into o: its place, the way it swims and how many metres it spans
const cladoNextVeer = (a, i, t) => {
  const gs = seaFr(a[i + 7]), vPer = 4096 / (70 + floor(seaFr(gs * 13.7) * 38));
  for (let k = floor(t / vPer + seaFr(gs * 2.9)) - 1; ; k++) {
    const tv = (k - seaFr(gs * 2.9) + 0.08 + 0.40 * seaScat(k, gs)) * vPer;
    if (tv >= t) return tv;
  }
};
const cladoGroupAt = (a, i, T, o) => {
  let n = 0; o[0] = o[1] = o[2] = o[3] = o[4] = o[5] = 0; SK[60] = T;
  for (let j = 0; j < a.length; j += 8) if (seaFr(a[j + 7]) === seaFr(a[i + 7])) { cladoMove(a, j); for (let q = 0; q < 6; q++) o[q] += SK[10 + q]; n++; }
  for (let q = 0; q < 6; q++) o[q] /= n;
  o[6] = 16;
};
