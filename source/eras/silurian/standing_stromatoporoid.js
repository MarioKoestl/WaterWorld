// ============================================================================
// silurian: stromatoporoids, the body of the reef (meshes)
// ============================================================================
// Sponges with a skeleton of lime, which they built under themselves layer on layer. Notes with every source and
// quotation: docs/research/silurian/stromatoporoid.md. What the figures here rest on:
//  - Kershaw and Mõtus 2016 (Acta Palaeontologica Polonica 61 (1), https://app.pan.pl/archive/published/app61/app000942014.pdf),
//    the bed at Katri on Saaremaa: domes "low to high domical", 2.5 to 30 cm basal length; laminar ones (crusts)
//    15 to 30 cm; the domes commonly overturned by storms; one grown on another.
//  - Webby and Kershaw 2011 (Treatise Online 25): the shape classes by height over basal length (laminar below
//    0.1, low domical 0.1 to 0.5, high domical 0.5 to 2); smooth flanks, where each layer covers the whole dome,
//    and ragged ones, where the layers end one above the other and reach out as tongues; the knobs (mamelons)
//    point up even on a steep flank; a basal layer with concentric wrinkles below.
//  - Stearn 2011 (Treatise Online 18): knobs "usually a few millimeters in diameter and a few millimeters high";
//    growth layers (latilaminae) "a few millimeters thick"; the living tissue "a film, probably only a few
//    millimeters thick"; star-shaped canal systems (astrorhizae) on and between the knobs.
//  - Kershaw, Da Silva and Sendino 2021 (after Mori 1970, Gotland): stars 4 to 11 mm across; layers 5 to 10 mm.
//  - One dome of Saaremaa measured on a picture with a scale (Densastroma pexisum, Wikimedia Commons, CC0):
//    100 mm wide, 58 mm high, a blunt cone on two or three stepped ledges 4 to 6 mm thick.
// Estimates: how many growth centres a dome has, how far the tongues of the margin reach (1 to 3 cm), how far up
// a ragged flank the ledges go, every tone. Which of the domes of Katri carried knobs is not known: some of
// these have strong ones, others nearly none.
// The living model (quality-gate.md) is a living coralline sponge, Astrosclera: a thin matte film of tissue drawn
// tight over stone, with the star-shaped canals as shallow furrows in it, and bare dead stone with growth lines
// below. Nothing stands up from it and nothing sways.
// The middle forms that are modelled: the swellings of a dome grown from several centres, with a crease where two
// meet; the ledges of the growth layers on the flank, each with a round edge over a groove; the tongues of the
// margin; low swells of a few centimetres; the basal skirt; and on the dead pieces the broken face with its
// layers and the wrinkled underside. The knobs (5 to 7 mm) and the stars are relief in look.js, in true size.
// A dome is a height over the plan (stH), meshed as rings round its middle; its foot is at y = 0, and below it
// hangs a skirt that the scatter sinks into the ground.
// aux: 0.10 to 1.00 the living surface, by how open the place is (a hollow, a crease and the foot of a ledge are
// low, a top and an edge high: colour follows relief); 0.02 to 0.08 the dead base and the underside; -0.4 and
// -0.6 the broken edge of a fragment, in two tones.
// The growth forms: basal length in metres, height over basal length, flank (0 smooth: each layer covers the
// whole dome, only the oldest end as ledges at its foot; 1 ragged: the layers end one above the other, far up
// the flank; 2 a crust), growth centres
const ST_D = [
  [0.30, 0.30, 0, 3], [0.24, 0.36, 1, 1], [0.22, 0.28, 0, 2], [0.20, 0.58, 1, 1],
  [0.16, 0.5, 0, 2], [0.12, 0.42, 0, 1], [0.30, 0.075, 2, 5], [0.20, 0.085, 2, 4],
];
// a smooth maximum: where two swellings meet there is a crease, not a cut
const stMax = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * 0.25; };
// What a dome is made of, from its row of ST_D and its seed. Every random number is drawn here, so the near and
// the far mesh are the same dome
function stMake(d, sd) {
  rseed(sd);
  const [B, vb, flank, nb] = d, R = B / 2, H = B * vb, crust = flank === 2;
  const P = { R, H, crust, flank, k: (crust ? 0.3 : 0.06) * H, bos: [], und: [], lay: [], ledge: 1 };
  // the growth centres: the first near the middle, the others out on its flank, lower
  for (let b = 0; b < nb; b++) {
    const an = rr(0, TAU) + b * 2.4, off = b === 0 ? R * rr(0, 0.12) : R * (crust ? rr(0.35, 0.62) : rr(0.42, 0.6));
    P.bos.push([cos(an) * off, sin(an) * off, R * (b === 0 ? rr(0.8, 0.9) : crust ? rr(0.4, 0.62) : rr(0.4, 0.56)),
      H * (b === 0 ? 1 : crust ? rr(0.7, 1) : rr(0.6, 0.9)), rr(0.05, 0.13), rr(0, TAU), rr(0.03, 0.08), rr(0, TAU)]);
  }
  // the outline of a swelling in section: a low dome is flat on top, a high one a blunt cone, a crust a plate
  P.p = crust ? rr(4, 6) : vb > 0.45 ? rr(1.7, 2.1) : rr(2.2, 2.8); P.q = crust ? 1.15 : vb > 0.45 ? rr(1.25, 1.5) : rr(1.4, 1.7);
  // the basal layer, which reaches out over the ground in tongues
  P.t0 = rr(0.005, 0.008); P.tn = []; const nt = flank ? 5 + (rnd() * 4 | 0) : 3 + (rnd() * 3 | 0);
  for (let t = 0; t < nt; t++) P.tn.push([rr(0, TAU), rr(0.25, 0.6), (flank === 1 ? rr(0.03, 0.09) : rr(0.01, 0.04)) * min(1, 0.12 / R)]);
  // the growth layers: how thick one is, how the line of its edge wanders round the dome, how far up the flank
  // the layers end as ledges (lz, a height), and how strong the ledges are on which side. No two layers are the
  // same: each has its own thickness (where it starts, in layers), its own strength, the side it is strong on
  // and its own wandering edge, so that two ledges run together in one place and apart in another
  P.tau = flank === 1 ? rr(0.007, 0.0085) : rr(0.0045, 0.006);
  P.lw = [rr(0.3, 0.5), rr(0, TAU), rr(0.12, 0.25), rr(0, TAU), rr(0, TAU), rr(0, TAU)];
  P.lz = flank === 1 ? 0.6 * H : crust ? 0.5 * H : min(0.3 * H, 0.016);
  for (let k = 0, b = 0; k < 40; k++) {
    P.lay.push([b, rr(0.55, 1), 1 + (rnd() * 3 | 0), rr(0, TAU), rr(0.06, 0.2), 3 + (rnd() * 5 | 0), rr(0, TAU)]);
    b += k % 3 === 2 ? rr(1.1, 1.5) : rr(0.55, 1);
    if (!P.K && b * P.tau > P.lz * 1.1 + 1.5 * P.tau) P.K = k + 1;
  }
  // low swells of a few centimetres over the whole surface
  for (let u = 0; u < 3; u++) { const an = rr(0, TAU), f = TAU / rr(0.022, 0.05); P.und.push([cos(an) * f, sin(an) * f, rr(0, TAU), rr(0.0007, 0.0015) * (crust ? 1.6 : 1)]); }
  P.nz = [rr(0, 50), rr(0, 50), (crust ? 0.005 : 0.011) * min(1, B / 0.2)];
  return P;
}
// the height of the dome P over a place of its plan, in metres (below 0: outside it). plain: without its swells
function stH(P, x, z, plain) {
  let h = -1;
  for (const b of P.bos) {
    const dx = x - b[0], dz = z - b[1], th = atan2(dz, dx);
    const u = hypot(dx, dz) / (b[2] * (1 + b[4] * cos(2 * th + b[5]) + b[6] * cos(3 * th + b[7])));
    const hb = b[3] * (u < 1 ? pow(1 - pow(u, P.p), 1 / P.q) : (1 - u) * 2);
    h = h < -0.99 ? hb : stMax(h, hb, P.k);
  }
  // the basal layer and its tongues
  const th = atan2(z, x), d = hypot(x, z);
  let ra = 1; for (const t of P.tn) { const c = cos(th - t[0]); if (c > 1 - t[1]) ra += t[2] * pow((c - 1 + t[1]) / t[1], 1.5); }
  const ua = d / (P.R * ra * (P.crust ? 0.84 : 0.98)), ap = ua < 1 ? P.t0 * (1 - sstep(0.72, 1, ua)) : (1 - ua) * 0.3;
  if (P.t0 > 0) h = stMax(h, ap, 0.004);
  if (plain || h <= 0) return h;
  const body = sstep(max(P.t0, 0.004) * 0.6, max(P.t0, 0.004) * 2.2, h);
  for (const u of P.und) h += u[3] * sin(x * u[0] + z * u[1] + u[2]) * body;
  return h + (fbm(x * 26 + P.nz[0], 1.3, z * 26 + P.nz[1], 3) - 0.5) * P.nz[2] * body;
}
// how far out the dome reaches in a direction: where its height comes down to the ground
function stRim(P, cx, cz) {
  let a = 0, b = 0; const st = P.R / 30;
  for (let r = st; r < P.R * 1.7; r += st) { if (stH(P, cx * r, cz * r, 1) > 0) a = r; else if (a > 0 && r > a + st * 2.5) break; }
  b = a + st;
  for (let i = 0; i < 9; i++) { const mid = (a + b) / 2; if (stH(P, cx * mid, cz * mid, 1) > 0) a = mid; else b = mid; }
  return a;
}
// how open a place of the dome is: its height against that of the ground round it, at the size of a swelling
function stOpen(P, x, z, h) {
  let s = 0;
  for (let k = 0; k < 6; k++) s += max(stH(P, x + cos(k * TAU / 6 + 0.4) * 0.022, z + sin(k * TAU / 6 + 0.4) * 0.022), 0);
  return 0.5 + (h - s / 6) / 0.012 * 0.3 + (h / P.H - 0.5) * 0.3;
}
// The rings a ledge is made of, from its foot inward: where in the band of its layer (0 its outer edge, 1 that of
// the next layer), how far out of line in metres, how high in layers, and how open the place is. The edge of a
// layer is round and hangs over its foot a little; the foot is a dark groove. Where a ledge fades out the rings
// lie evenly on the plain flank again (the last number)
const ST_LIP = [[0.1, -0.0008, 0.02, -0.5, 0], [0.04, 0.0006, 0.5, 0.1, 0.25], [0.14, 0, 0.87, 0.34, 0.5], [0.45, 0, 0.95, 0.06, 0.75]];
// The surface of a dome between two directions (a whole dome: all the way round), as rings from the rim to the
// top: first the ledges of the growth layers, each ring at one level of them, so that a ledge is a ledge on every
// side; then the top. X: where a point of the model goes (the dead pieces are turned over). lo: the far mesh,
// without ledges. Returns the first ring, the rims and, for every direction, radius and height of its rings
function stSkin(m, P, NS, lo, th0, th1, X) {
  const whole = th1 - th0 > TAU - 1e-6, n = whole ? NS : NS + 1, N = 140;
  // (a head without ledges needs no rings for them: a third of the vertices)
  const K = lo || !P.ledge ? 0 : P.K, NT = lo ? 5 : P.crust ? 16 : P.ledge && P.flank ? 9 : 14;
  const cols = [], w = P.lw, rims = [];
  for (let j = 0; j < n; j++) {
    const th = th0 + (th1 - th0) * j / NS, c = cos(th), s = sin(th), R = stRim(P, c, s), col = [[R, 0, P.ledge ? 0.07 : 0.13]];
    rims.push(R);
    // the height along this direction from the rim inward, made to rise all the way
    const M = [0]; for (let i = 1; i <= N; i++) M.push(max(M[i - 1], stH(P, c * R * (1 - i / N), s * R * (1 - i / N), 1)));
    const tAt = (lv) => { if (lv <= 0) return 0; for (let i = 1; i <= N; i++) if (M[i] >= lv) return (i - 1 + (lv - M[i - 1]) / max(M[i] - M[i - 1], 1e-9)) / N; return 1; };
    const sh = w[0] * sin(2 * th + w[1]) + w[2] * sin(5 * th + w[3]) + 0.75;
    const side = 0.78 + 0.22 * sin((P.flank === 1 ? 3 : 2) * th + w[4]);
    const at = (t, lift, a, lipO) => {
      const r = R * (1 - t), x = c * r, z = s * r, hf = max(stH(P, x, z), 0);
      const y = max(mix(hf, lift + hf - max(stH(P, x, z, 1), 0), a), 0);
      col.push([r, y, 0.1 + 0.9 * clamp(stOpen(P, x, z, hf) + lipO * a, 0, 1)]);
    };
    const lev = (k) => { const l = P.lay[k]; return (l[0] - sh + l[4] * sin(l[5] * th + l[6])) * P.tau; };
    for (let k = 0; k < K; k++) {
      const l = P.lay[k], L0 = lev(k), L1 = lev(k + 1), t0 = tAt(L0), t1 = tAt(L1);
      const a = P.ledge * side * l[1] * (0.45 + 0.55 * sstep(-0.4, 0.5, sin(l[2] * th + l[3]))) * sstep(P.lz * 1.1, P.lz * 0.7, L0) * sstep(-0.3 * P.tau, 0.4 * P.tau, L1);
      for (const q of ST_LIP) at(clamp(t0 + (t1 - t0) * mix(q[4], q[0], a) - q[1] * a / R * (t1 > t0 ? 1 : 0), 0, 1), L0 + q[2] * (L1 - L0), a, q[3]);
    }
    const tl = tAt(lev(K));
    for (let i = 0; i < NT; i++) at(1 - (1 - tl) * pow(cos(i / NT * PI / 2), 0.75), 0, 0, 0);
    cols.push([c, s, col]);
  }
  const NR = cols[0][2].length, rings = [];
  for (let i = 0; i < NR; i++) rings.push(cols.map(([c, s, col]) => m.v(...X(c * col[i][0], col[i][1], s * col[i][0]), col[i][2])));
  const h0 = stH(P, 0, 0), top = m.v(...X(0, h0, 0), 0.1 + 0.9 * clamp(stOpen(P, 0, 0, h0), 0, 1));
  for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NS; j++) { const j2 = whole ? (j + 1) % NS : j + 1; m.quad(rings[i][j], rings[i][j2], rings[i + 1][j2], rings[i + 1][j]); }
  for (let j = 0; j < NS; j++) { const j2 = whole ? (j + 1) % NS : j + 1; m.tri(rings[NR - 1][j], rings[NR - 1][j2], top); }
  return { rim: rings[0], rims, cols, h0 };
}
// v: which growth form (a row of ST_D). lo: the far mesh
function meshStrom(v, lo) {
  const d = ST_D[v], P = stMake(d, 700 + v), m = new Mesh();
  // A living head shows no layers and stands on no plate (step 2b of the plan): it grows out of what is under
  // it. Its layers are seen only on the dead, where a head is broken or lies on its side
  P.ledge = 0; if (!P.crust) { P.t0 = 0; P.tn = []; }
  const NS = lo ? 12 : d[0] < 0.14 ? 36 : 48;
  const S = stSkin(m, P, NS, lo, 0, TAU, (x, y, z) => [x, y, z]);
  // the foot: the older layers under the living one, a solid base that goes straight down into the ground, deep
  // enough for a dome that stands on a slope (a crust lies on its ground and needs little)
  const sk = [], s2 = [], dep = P.crust ? 0.03 : 0.42 * P.R + 0.02;
  for (let j = 0; j < NS; j++) {
    const th = j / NS * TAU, c = cos(th) * S.rims[j], s = sin(th) * S.rims[j];
    sk.push(m.v(c, 0 - dep * 0.5, s, 0.12)); s2.push(m.v(c * 0.98, 0 - dep, s * 0.98, 0.1));
  }
  for (let j = 0; j < NS; j++) { const j2 = (j + 1) % NS; m.quad(sk[j], sk[j2], S.rim[j2], S.rim[j]); m.quad(s2[j], s2[j2], sk[j2], sk[j]); }
  return m;
}
// The dead (rule L10): 0 a dome overturned by a storm, as they are commonly found at Katri, so that its underside
// is seen: the basal layer with its concentric wrinkles; 1 a fragment of a crust
function meshStromDead(v, lo) {
  const m = new Mesh();
  if (v === 0) {
    const P = stMake([0.2, 0.42, 1, 1], 712), NS = lo ? 10 : 48;
    // without the tongues of its margin: they broke off when it went over
    P.tn = []; P.t0 = 0.0015;
    // turned over and round, its lowest point a little in the ground
    const ca = cos(2.5), sa = sin(2.5), cb = cos(0.7), sb = sin(0.7);
    const X = (x, y, z) => { const y1 = y * ca - z * sa, z1 = y * sa + z * ca; return [x * cb + z1 * sb, y1, z1 * cb - x * sb]; };
    const S = stSkin(m, P, NS, lo, 0, TAU, X);
    // the underside: first the edge it was torn off along, 7 mm thick, then the basal layer, a little hollow,
    // with wrinkles that run round its middle
    const K = lo ? 2 : 9, un = [S.rim], mid = m.v(...X(0, 0.005, 0), 0.03);
    un.push(S.rims.map((R, j) => { const th = j / NS * TAU; return m.v(...X(cos(th) * R * 0.97, -0.007, sin(th) * R * 0.97), 0.045); }));
    for (let k = K - 1; k >= 1; k--) un.push(S.rims.map((R, j) => { const th = j / NS * TAU, r = R * 0.97 * k / K; return m.v(...X(cos(th) * r, 0.012 * (1 - pow(k / K, 2)) - 0.007 + 0.0013 * sin(k * 2.3 + 2 * th), sin(th) * r), 0.03 + 0.02 * (k % 2)); }));
    for (let k = 0; k < un.length - 1; k++) for (let j = 0; j < NS; j++) { const j2 = (j + 1) % NS; m.quad(un[k][j2], un[k][j], un[k + 1][j], un[k + 1][j2]); }
    for (let j = 0; j < NS; j++) m.tri(un[un.length - 1][(j + 1) % NS], un[un.length - 1][j], mid);
  } else {
    // a fragment of crust: a slab a hand long, its edges broken, lying tilted
    rseed(713);
    const n = lo ? 6 : 11, T = 0.017, ca = cos(0.26), sa = sin(0.26), out = [];
    for (let j = 0; j < n; j++) out.push(rr(0.036, 0.062) * (1 + 0.22 * sin(j * 2.2)));
    const X = (x, y, z) => [x, y * ca - z * sa, y * sa + z * ca];
    const top = [], in1 = [], e0 = [], e1 = [], e2 = [], bot = [], ph = rr(0, TAU);
    const hT = (x, z) => T + 0.002 * sin(x * 150 + ph) + 0.0016 * sin(z * 190 + 1.3 * ph);
    for (let j = 0; j < n; j++) {
      const th = j / n * TAU, c = cos(th), s = sin(th), r = out[j];
      in1.push(m.v(...X(c * r * 0.55, hT(c * r * 0.55, s * r * 0.55) + 0.002, s * r * 0.55), 0.75));
      top.push(m.v(...X(c * r, hT(c * r, s * r), s * r), 0.55));
      e0.push(m.v(...X(c * r, hT(c * r, s * r), s * r), -0.4));
      e1.push(m.v(...X(c * r * 0.975, T * 0.5, s * r * 0.975), -0.6));
      e2.push(m.v(...X(c * r * 1.01, 0, s * r * 1.01), -0.4));
      bot.push(m.v(...X(c * r * 1.01, 0, s * r * 1.01), 0.04));
    }
    const ct = m.v(...X(0, hT(0, 0) + 0.003, 0), 0.85), cb = m.v(...X(0, 0, 0), 0.03);
    for (let j = 0; j < n; j++) {
      const j2 = (j + 1) % n;
      m.tri(in1[j], in1[j2], ct); m.quad(top[j], top[j2], in1[j2], in1[j]);
      m.quad(e1[j], e1[j2], e0[j2], e0[j]); m.quad(e2[j], e2[j2], e1[j2], e1[j]);
      m.tri(bot[j2], bot[j], cb);
    }
  }
  // set down: the lowest point a few millimetres in the ground
  let lowest = 1e9; for (let k = 1; k < m.p.length; k += 3) lowest = min(lowest, m.p[k]);
  for (let k = 1; k < m.p.length; k += 3) m.p[k] -= lowest + 0.004;
  return m;
}
