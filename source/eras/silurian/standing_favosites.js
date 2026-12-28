// ============================================================================
// silurian: the honeycomb coral Favosites forbesi (meshes)
// ============================================================================
// A tabulate coral: a colony of thin stone tubes packed wall to wall, each with one polyp at its open end. Notes
// with every source and quotation: docs/research/silurian/favosites.md. What the figures here rest on:
//  - Kershaw and Mõtus 2016 (Acta Palaeontologica Polonica 61 (1), https://app.pan.pl/archive/published/app61/app000942014.pdf),
//    the bed at Katri on Saaremaa: "bulbous to high domical up to ca. 25 cm wide"; "average width 13 cm and
//    height 12 cm", in the other facies 8 cm and 9 cm; one columnar colony measured on figure 9D, 23 cm high and
//    8 cm wide; "adjacent dome-shaped forms within individual coral specimens" (figure 9A: fans of tubes 3 to
//    6 cm wide side by side); "most samples of this coral are found lying on their sides".
//  - Stel 1978 (Scripta Geologica 47), Gotland: cells of two sizes, small ones 0.6 to 1.8 mm and large rounded
//    ones 1.2 to 2.3 mm, 16 to 23 % of them large; "colonies with small knobs and ridges at their surface"; a
//    bare underside with growth bands (figure 48b).
// Estimates, after the living model (the lobe coral Porites lobata, a massive coral of the same build with cups
// of 1 to 2 mm wall to wall): the rolled growing edge at the foot with its undercut, the step round the flank
// where a colony went on from a narrower start, how many lobes a head has. (A dead patch with a raised rim can
// be made too, the last number of a form; no form has one: on this mesh its outline came out in corners.)
// The middle forms that are modelled: the lobes of the growth centres with the creases between them; knobs and
// ridges of 1 to 2 cm on some heads; the growing edge; the bare underside with its growth bands; the step round
// the flank; and on the broken piece the stepped break along the tubes. The cells themselves
// (1 to 2.4 mm) are relief in look.js, in true size.
// A head is a profile turned round its axis (FV_P) and pushed out along its normals by lobes and knobs. Its
// living surface ends at the growing edge. On a living head the skin runs on from its widest ring as a foot that
// spreads over the ground (step 2b of the plan: a head grows out of what is under it); the bare underside below
// the growing edge is seen only on the dead.
// aux: 0.10 to 1.00 the living surface, by how open the place is (a crease is low, the top of a lobe high);
// 0.06 to 0.09 a dead surface with empty cups, by how open; 0.02 to 0.05 the bare underside; -0.4 and -0.6 the
// bundles of tubes on a broken face, in turn.
// The forms: width and height in metres, profile (a row of FV_P), lobes, relief of the knobs in millimetres,
// a step round the flank, a dead patch
const FV_D = [
  [0.13, 0.12, 0, 5, 1.5, 0, 0], [0.15, 0.10, 1, 5, 4, 0, 0], [0.12, 0.16, 2, 5, 1.5, 1, 0], [0.085, 0.22, 3, 6, 3.5, 1, 0],
  [0.24, 0.17, 0, 10, 4, 0, 0], [0.08, 0.09, 0, 3, 1.5, 0, 0],
];
// The profiles, from the top to the growing edge, as shares of width and height, and the radius of the foot:
// 0 a bulb, narrow below; 1 a dome; 2 a high dome with nearly upright sides; 3 a column (the three outlines of
// figure 12 of Kershaw and Mõtus 2016, and the column of its figure 9D)
const FV_P = [
  [[[0, 1], [0.25, 0.965], [0.43, 0.8], [0.5, 0.56], [0.47, 0.38], [0.41, 0.27]], 0.13],
  [[[0, 1], [0.24, 0.95], [0.42, 0.72], [0.5, 0.42], [0.5, 0.22], [0.47, 0.11]], 0.36],
  [[[0, 1], [0.22, 0.96], [0.4, 0.84], [0.48, 0.6], [0.5, 0.35], [0.47, 0.15], [0.44, 0.09]], 0.3],
  [[[0, 1], [0.22, 0.975], [0.4, 0.91], [0.48, 0.78], [0.5, 0.55], [0.48, 0.3], [0.45, 0.13], [0.42, 0.08]], 0.28],
];
// a profile as a line of 160 points at equal distances along it, each with its normal: [r, y, nr, ny]
function fvLine(pts, W, H) {
  const d = [];
  for (let s = 0; s < pts.length - 1; s++) for (let k = 0; k < 24; k++) {
    const t = k / 24, p1 = pts[s], p2 = pts[s + 1], p0 = s ? pts[s - 1] : [0 - p2[0], p2[1]], p3 = pts[min(s + 2, pts.length - 1)];
    const c = (i) => 0.5 * (2 * p1[i] + (p2[i] - p0[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t * t + (3 * p1[i] - p0[i] - 3 * p2[i] + p3[i]) * t * t * t);
    d.push([c(0) * W, c(1) * H]);
  }
  d.push([pts[pts.length - 1][0] * W, pts[pts.length - 1][1] * H]);
  const L = [0]; for (let i = 1; i < d.length; i++) L.push(L[i - 1] + hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]));
  const out = [], N = 160;
  for (let i = 0, j = 1; i <= N; i++) {
    const l = L[L.length - 1] * i / N;
    while (j < d.length - 1 && L[j] < l) j++;
    const f = (l - L[j - 1]) / max(L[j] - L[j - 1], 1e-9), a = d[j - 1], b = d[j], tl = hypot(b[0] - a[0], b[1] - a[1]) || 1;
    out.push([mix(a[0], b[0], f), mix(a[1], b[1], f), 0 - (b[1] - a[1]) / tl, (b[0] - a[0]) / tl]);
  }
  out.len = L[L.length - 1];
  return out;
}
// What a head is made of, from its row of FV_D and its seed
function fvMake(d, sd) {
  rseed(sd);
  const [W, H, pf, nl, kn, step, dead] = d;
  const P = { W, H, line: fvLine(FV_P[pf][0], W, H), foot: FV_P[pf][1] * W, kn: kn * 0.001, lob: [] };
  P.ex = rr(0.92, 1.08); P.lean = [rr(-0.1, 0.1) * W, rr(-0.1, 0.1) * W]; P.nz = [rr(0, 50), rr(0, 50), rr(0, 50)];
  // how far down the living surface reaches: further on one side than on the other
  P.edge = [rr(0.05, 0.12), rr(0, TAU), rr(0.02, 0.05), rr(0, TAU)];
  // the lobes: growth centres 3 to 6 cm wide, spread over the surface
  for (let l = 0; l < nl; l++) {
    const b = fvBase(P, rr(0, TAU) + l * 2.4, l === 0 ? rr(0, 0.12) : rr(0.12, 0.95)), rad = rr(0.015, 0.03) * min(1, W / 0.1);
    P.lob.push([b[0], b[1], b[2], rad, rad * rr(0.34, 0.52)]);
  }
  // where the colony went on from a narrower start: how far down the profile, how deep the step, where round it
  P.step = step ? [rr(0.5, 0.66), rr(0.004, 0.006), rr(0, TAU), rr(0, TAU)] : null;
  // a dead patch: where on the head, and how wide
  P.dead = dead ? [...fvBase(P, rr(0, TAU), rr(0.25, 0.4)), rr(0.016, 0.022) * min(1.3, W / 0.15)] : null;
  return P;
}
// a point of the plain profile turned round the axis: th the direction, u how far down the profile (0 the top,
// 1 the growing edge). Returns the place and the normal
function fvBase(P, th, u) {
  const f = clamp(u, 0, 1) * 160, i = min(f | 0, 159), a = P.line[i], b = P.line[i + 1], t = f - i;
  const r = mix(a[0], b[0], t), c = cos(th), s = sin(th);
  return [r * c * P.ex, mix(a[1], b[1], t), r * s / P.ex, mix(a[2], b[2], t) * c, mix(a[3], b[3], t), mix(a[2], b[2], t) * s];
}
// how far the surface stands out from the plain profile at a place of it, in metres
function fvOut(P, b, u, th) {
  let d = -9;
  for (const l of P.lob) {
    const q = hypot(b[0] - l[0], b[1] - l[1], b[2] - l[2]) / l[3], v = max(l[4] * (1 - q * q), -0.0035);
    d = d < -8 ? v : stMax(d, v, 0.002);
  }
  d += (fbm(b[0] * 62 + P.nz[0], b[1] * 62 + P.nz[1], b[2] * 62 + P.nz[2], 2) - 0.5) * 2.4 * P.kn;
  if (P.step) d += P.step[1] * sstep(P.step[0] - 0.012, P.step[0] + 0.012, u) * (0.55 + 0.45 * sin(th + P.step[2]));
  if (P.dead) {
    const q = hypot(b[0] - P.dead[0], b[1] - P.dead[1], b[2] - P.dead[2]) / P.dead[6];
    d += 0.0013 * sstep(1.35, 1.08, q) * sstep(0.8, 1.02, q) - 0.003 * sstep(1, 0.82, q);
  }
  return d;
}
// A point of the surface, and its aux. deadAll: a dead head, every cup of it empty
function fvPoint(P, th, uu, deadAll) {
  // the line of the step wanders round the head, and the rings near it go with it
  const u = P.step ? clamp(uu + 0.035 * sin(2 * th + P.step[3]) * exp(0 - pow((uu - P.step[0]) / 0.16, 2)), 0, 1) : uu;
  const b = fvBase(P, th, u), d = fvOut(P, b, uu, th);
  // how open: against the surface 9 mm away on four sides
  let s = 0; const du = 0.009 / P.line.len, dt = 0.009 / max(hypot(b[0], b[2]), 0.012);
  for (const [a, c] of [[dt, 0], [0 - dt, 0], [0, du], [0, 0 - du]]) s += fvOut(P, fvBase(P, th + a, u + c), uu + c, th + a);
  const o = clamp(0.5 + (d - s / 4) / 0.003 * 0.3 + (b[1] / P.H - 0.5) * 0.25, 0, 1);
  const k = pow(clamp(b[1] / P.H, 0, 1), 2);
  let aux = deadAll ? 0.06 + 0.03 * o : 0.1 + 0.9 * o;
  if (P.dead && !deadAll) { const q = hypot(b[0] - P.dead[0], b[1] - P.dead[1], b[2] - P.dead[2]) / P.dead[6]; if (q < 0.95) aux = 0.06 + 0.03 * o; }
  return [b[0] + b[3] * d + P.lean[0] * k, b[1] + b[4] * d, b[2] + b[5] * d + P.lean[1] * k, aux, b];
}
// The whole surface between two directions: the living part as rings from the growing edge to the top, then
// the rolled edge and the bare underside. X: where a point of the model goes. Returns its columns (for every
// direction the points of its rings, from the foot up)
function fvSkin(m, P, NS, lo, th0, th1, X, deadAll) {
  const whole = th1 - th0 > TAU - 1e-6, n = whole ? NS : NS + 1, us = [], w = P.edge, NR = lo ? 5 : max(12, min(30, round(P.line.len / 0.0085)));
  for (let i = 1; i <= NR; i++) us.push(i / NR);
  if (P.step && !lo) { for (const o of [-0.012, -0.004, 0.004, 0.012]) us.push(P.step[0] + o); us.sort((a, b) => a - b); }
  us.reverse();
  const NU = lo ? 1 : 6, cols = [];
  for (let j = 0; j < n; j++) {
    const th = th0 + (th1 - th0) * j / NS, c = cos(th), s = sin(th), col = [];
    const ue = 1 - w[0] * (0.5 + 0.5 * sin(th + w[1])) - w[2] * (0.5 + 0.5 * sin(3 * th + w[3]));
    const e = fvPoint(P, th, ue, deadAll), er = hypot(e[0], e[2]), fr = P.foot * (1 + 0.08 * sin(3 * th + P.nz[0]));
    // a living head grows out of what is under it (step 2b of the plan): its skin goes on down into the ground.
    // The bare underside with its growth bands is seen only on the dead, from the ground up
    if (!deadAll) { col.push([e[0], -0.09, e[2], 0.11]); col.push([e[0], -0.03, e[2], 0.13]); col.push([e[0], min(0.012, e[1] * 0.5), e[2], 0.13]); }
    else for (let k = 0; k <= NU; k++) {
      const f = k / NU, r = mix(fr, er - 0.003, pow(f, 0.8)) + (k && k < NU ? 0.0009 * sin(k * 2.6 + th * 2) : 0);
      col.push([r * e[0] / er, mix(-0.02, e[1] - 0.0065, f), r * e[2] / er, 0.022 + 0.02 * (k % 2)]);
    }
    if (!lo && deadAll) {
      // the growing edge: the tissue thins out onto the underside
      col.push([e[0] - c * 0.0008, e[1] - 0.003, e[2] - s * 0.0008, deadAll ? 0.065 : 0.16]);
    }
    col.push(e);
    for (const u of us.slice(1)) col.push(fvPoint(P, th, u * mix(ue, 1, 1 - u), deadAll));
    // no stump: below its widest ring a living head runs out over what it grows on, lobes and all, as a foot
    // that spreads, and its tone goes on down with it (a bulb with a narrow foot is seen only on the dead)
    if (!deadAll) {
      let im = 0, rm = 0;
      for (let i = 0; i < col.length; i++) { const r = hypot(col[i][0], col[i][2]); if (r > rm) { rm = r; im = i; } }
      const ym = max(col[im][1], 0.01), am = col[im][3];
      for (let i = 0; i < im; i++) {
        const t = clamp((ym - col[i][1]) / ym, 0, 1.2), k = rm * (1 + 0.22 * pow(t, 1.25)) / (hypot(col[i][0], col[i][2]) || 1e-6);
        col[i][0] *= k; col[i][2] *= k; col[i][3] = mix(am, 0.42, min(t, 1));
      }
    }
    cols.push(col);
  }
  const rings = cols[0].map((_, i) => cols.map((col) => m.v(...X(col[i][0], col[i][1], col[i][2]), col[i][3])));
  const t = fvPoint(P, 0, 0, deadAll), top = m.v(...X(t[0], t[1], t[2]), t[3]), nr = rings.length;
  for (let i = 0; i < nr - 1; i++) for (let j = 0; j < NS; j++) { const j2 = whole ? (j + 1) % NS : j + 1; m.quad(rings[i][j], rings[i][j2], rings[i + 1][j2], rings[i + 1][j]); }
  for (let j = 0; j < NS; j++) { const j2 = whole ? (j + 1) % NS : j + 1; m.tri(rings[nr - 1][j], rings[nr - 1][j2], top); }
  return { cols, rings, t };
}
// v: which form (a row of FV_D). lo: the far mesh
function meshFavo(v, lo) {
  const d = FV_D[v], P = fvMake(d, 720 + v), m = new Mesh();
  fvSkin(m, P, lo ? 10 : max(24, min(48, round(d[0] * PI / 0.0105))), lo, 0, TAU, (x, y, z) => [x, y, z], 0);
  return m;
}
// The dead (rule L10). 0: a whole head lying on its side, as most of them were found, its cups empty and its bare
// underside turned to the light. 1: a piece broken out of a head, which shows the tubes from the side on its two
// broken faces. The tubes fan out from one point, and that point is the origin of this model, so that the
// material knows which way they run: the scatter has to lift it (fvLift says by how much)
function meshFavoDead(v, lo) {
  const m = new Mesh();
  if (v === 0) {
    const P = fvMake(FV_D[0], 732), ca = cos(1.75), sa = sin(1.75), cb = cos(0.9), sb = sin(0.9);
    const X = (x, y, z) => { const y1 = y * ca - z * sa, z1 = y * sa + z * ca; return [x * cb + z1 * sb, y1, z1 * cb - x * sb]; };
    const S = fvSkin(m, P, lo ? 10 : 44, lo, 0, TAU, X, 1);
    // the foot it stood on, now seen
    const mid = m.v(...X(0, -0.024, 0), 0.03), r0 = S.rings[0];
    for (let j = 0; j < r0.length; j++) m.tri(r0[(j + 1) % r0.length], r0[j], mid);
    let lowest = 1e9; for (let k = 1; k < m.p.length; k += 3) lowest = min(lowest, m.p[k]);
    for (let k = 1; k < m.p.length; k += 3) m.p[k] -= lowest + 0.006;
  } else {
    const P = fvMake(FV_D[1], 733), TH = 1.9, NS = lo ? 5 : 20, L = lo ? 2 : 9, cy = 0.02;
    const ca = cos(1.2), sa = sin(1.2), cb = cos(2.2), sb = sin(2.2);
    const X = (x, y, z) => { const yy = y - cy, y1 = yy * ca - z * sa, z1 = yy * sa + z * ca; return [x * cb + z1 * sb, y1, z1 * cb - x * sb]; };
    const S = fvSkin(m, P, NS, lo, 0, TH, X, 1);
    // the two broken faces, from the point the tubes fan out from to the outline of the head: bundles of tubes
    // 5 to 10 mm wide, each standing back by its own measure: a break is rough
    rseed(734);
    for (const j of [0, NS]) {
      const col = S.cols[j].concat([S.t]), th = j ? TH : 0, sg = j ? -1 : 1, nx = 0 - sin(th) * sg, nz = cos(th) * sg, rows = [], nr = col.length;
      const bk = [], gg = []; for (let i = 0, g = 0, b0 = 0; i < nr; i++) { if (i === 0 || rnd() < 0.45) { g ^= 1; b0 = rr(-0.003, 0.003); } bk.push(b0); gg.push(g); }
      for (let l = 1; l <= L; l++) {
        const f = l / L, row = [];
        for (let i = 0; i < nr; i++) {
          const g = gg[i], back = (bk[i] + 0.0012 * sin(l * 1.9 + i * 0.7)) * sstep(0, 0.4, f) * (l < L ? 1 : 0.3);
          row.push(m.v(...X(col[i][0] * f - nx * back, cy + (col[i][1] - cy) * f, col[i][2] * f - nz * back), g ? -0.4 : -0.6));
        }
        rows.push(row);
      }
      const mid = m.v(...X(0, cy, 0), -0.6);
      for (let i = 0; i < nr - 1; i++) if (j) m.tri(mid, rows[0][i], rows[0][i + 1]); else m.tri(mid, rows[0][i + 1], rows[0][i]);
      for (let l = 0; l < L - 1; l++) for (let i = 0; i < nr - 1; i++) {
        if (j) m.quad(rows[l][i], rows[l][i + 1], rows[l + 1][i + 1], rows[l + 1][i]); else m.quad(rows[l][i + 1], rows[l][i], rows[l + 1][i], rows[l + 1][i + 1]);
      }
    }
    // closed underneath: the part of the foot that broke out with it
    const fm = m.v(...X(0, cy, 0), 0.03), r0 = S.rings[0];
    for (let j = 0; j < r0.length - 1; j++) m.tri(r0[j + 1], r0[j], fm);
  }
  return m;
}
// how far above the ground the origin of the broken piece has to be, so that it lies on it
function fvLift() { const m = meshFavoDead(1, 1); let lowest = 1e9; for (let k = 1; k < m.p.length; k += 3) lowest = min(lowest, m.p[k]); return 0 - lowest - 0.005; }
