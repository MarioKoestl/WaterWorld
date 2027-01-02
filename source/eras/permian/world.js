// ============================================================================
// permian: what is drawn, and where it stands (load-time only)
// ============================================================================
// The kinds are drawn in the order they are declared (see kind() in engine/tools.js). The reef itself is ground (ground.js); what
// is here is what is smaller than its mesh, and the shells of the sand (docs/briefs/permian-plan.md, step 2):
//   LOBE     the lobes of the crusts on all that is reef, a finger to a hand wide, sunk into it
//   STONE    stones broken off the rim, 20 cm to 1.3 m, on the slope and at the foot of the wall
//   CHIP     what is smaller, down to 2 cm, there and in the pockets of the rim
//   FUSU     the fusulinids round a small player (fusulinid.js)
const LOBES = [1, 2, 1].map((f, i) => kind({ solid: 1, cells: 8, far: 15, lodFrom: 2.5, mesh: () => meshLobe(f, i + 3, 9, 26), lod: () => meshLobe(f, i + 3, 2, 7, 1) }));
const STONES = [1, 2, 3].map((s) => kind({ solid: 1, shadow: 1, cells: 4, far: 60, lodFrom: 9, mesh: () => meshStone(s, 12), lod: () => meshStone(s, 5) }));
const CHIPS = [4, 5].map((s) => kind({ solid: 1, cells: 8, far: 13, lodFrom: 2.5, mesh: () => meshStone(s, 7), lod: () => meshStone(s, 3) }));
// the sponges, clumps of four forms and a ball (sponge.js): each variant near and simpler, and from 5 m on one plain form for all of a kind
const SPG_V = [3, 5, 5, 3, 1], SPG = SPG_V.map((n, f) => Array.from({ length: n }, (_, v) => kind({ id: 'sponge', cells: 16, far: 5, lodFrom: 0.8, mesh: () => meshSponge(f, v + 1, 2), lod: () => meshSponge(f, v + 1, 1), wgsl: f || v ? '' : S_SPG, vs: 'vsSpg', fs: 'fsSpg' })));
const SPGF = SPG_V.map((_, f) => kind({ shadow: 1, cells: 16, from: 5, far: f === 4 ? 20 : f === 2 ? 10 : 16, mesh: () => meshSponge(f, 1, 0), vs: 'vsSpgF', fs: 'fsSpgF', vsh: 'vsSpg' }));
const SPGP = [0, 1, 2, 3].map((f) => kind({ cells: 16, from: f === 2 ? 10 : 16, far: 36, mesh: () => meshSponge(f, 1, 0, 1), vs: 'vsSpgF', fs: 'fsSpgF' })); // (the same from further off)
const SPGB = [0, 1, 3].map((f) => kind({ cells: 16, far: 9, lodFrom: 0.8, mesh: () => meshSpongeBit(f, f + 1, 1), lod: () => meshSpongeBit(f, f + 1, 0), vs: 'vsSpg', fs: 'fsSpg' }));
// the cone shells: three cups with a fence, two with a grille, two dead ones, each near (to 70 cm), simpler, and from 3.5 m on one plain form for all
const CONES = [[1, 0, 0], [2, 0, 0], [3, 0, 0], [4, 0, 0], [5, 0, 0], [6, 1, 0], [7, 1, 0], [8, 1, 0], [9, 0, 1], [10, 0, 1]].map(([s, g, d], i) => kind({ id: 'coneshell', cells: 16, far: 3.5, lodFrom: 0.7, mesh: () => meshCone(s, g, d, 2), lod: () => meshCone(s, g, d, 1), wgsl: i ? '' : S_CONE, vs: 'vsCone', fs: 'fsCone' }));
const CONEF = kind({ cells: 16, from: 3.5, far: 15, mesh: () => meshCone(1, 0, 0, 0), vs: 'vsCone', fs: 'fsCone' });
// the moss animals: frills, funnels and fans of lace, ribbons, feathers, lumps and honeycombs (bryozoan.js), and bits of lace and feather
const BZ_V = [3, 3, 3, 2, 3, 3, 2], BRYO = BZ_V.map((n, f) => Array.from({ length: n }, (_, v) => kind({ id: 'bryozoan', cells: 16, far: [0.7, 0.7, 0.7, 4, 4, 3, 4][f], lodFrom: f === 5 ? 0.4 : 0.6, mesh: () => meshBryo(f, v + 1, 2), lod: f > 2 && (() => meshBryo(f, v + 1, 1)), wgsl: f || v ? '' : S_BRYO, vs: 'vsBryo', fs: 'fsBryo' })));
const BRYOM = [0, 1, 2].map((f) => BRYO[f].map((_, v) => kind({ cells: 16, from: 0.7, far: 4, mesh: () => meshBryo(f, v + 1, 1), vs: 'vsBryoM', fs: 'fsBryoM' }))); // (the lace from there on)
const BRYOF = BZ_V.map((_, f) => kind({ shadow: 1, cells: 16, from: f === 5 ? 3 : 4, far: f > 4 ? [12, 30][f - 5] : 9, mesh: () => meshBryo(f, 1, 0), vs: 'vsBryoF', fs: f === 4 ? 'fsBryoG' : 'fsBryoF', vsh: 'vsBryo' }));
const BRYOG = [0, 1, 2, 3, 4].map((f) => kind({ cells: 16, from: 9, far: f === 3 ? 30 : 23, mesh: () => meshBryo(f, 1, 0, 1), vs: 'vsBryoF', fs: f === 4 ? 'fsBryoG' : 'fsBryoF' })); // (the same ones from further off)
const BRYOB = [0, 1].map((k) => kind({ cells: 16, far: 6, lodFrom: 0.6, mesh: () => meshBryoBit(k, 1), lod: () => meshBryoBit(k, 0), vs: 'vsBryo', fs: 'fsBryo' }));
// the spiny lamp shells: three kinds alive, and what is left of them as single halves (productid.js)
const PD_V = [3, 3, 2], PROD = PD_V.map((n, f) => Array.from({ length: n }, (_, v) => kind({ id: 'productid', cells: 16, far: [4, 3, 4][f], lodFrom: [0.6, 0.35, 0.5][f], mesh: () => meshProductid(f, v + 1, 2), lod: () => meshProductid(f, v + 1, 1), wgsl: f || v ? '' : S_PROD, vs: 'vsProd', fs: 'fsProd' })));
const PRODF = PD_V.map((_, f) => kind({ shadow: 1, cells: 16, from: [4, 3, 4][f], far: [22, 9, 12][f], mesh: () => meshProductid(f, 1, 0), vs: 'vsProd', fs: 'fsProd' }));
const PRODD = [[0, 1], [0, 2], [1, 1], [2, 1]].map(([f, p], i) => kind({ id: 'productid', cells: 16, far: [18, 18, 7, 10][i], lodFrom: 0.7, mesh: () => meshProductid(f, i + 7, 2, p), lod: () => meshProductid(f, i + 7, f === 1 ? 0 : 1, p), vs: 'vsProd', fs: 'fsProd' }));
// the sea lilies (crinoid.js): three of the common one, one of the rare one, each near, simpler, and from 9 m on plain; stumps, their gravel, and the giant stems
const CRIN = [[0, 1], [0, 2], [0, 3], [1, 1]].map(([f, v], i) => kind({ id: 'crinoid', cells: 16, far: 9, lodFrom: 1.3, mesh: () => meshCrin(f, v, 2), lod: () => meshCrin(f, v, 1), wgsl: i ? '' : S_CRIN, vs: 'vsCrin', fs: 'fsCrin' }));
const CRINF = [0, 1].map((f) => kind({ shadow: 1, cells: 16, from: 9, far: 46, mesh: () => meshCrin(f, 1, 0), vs: 'vsCrin', fs: 'fsCrin' }));
const CRIND = [1, 2].map((v) => kind({ cells: 16, far: 14, lodFrom: 1, mesh: () => meshCrin(0, v, 2, 1), lod: () => meshCrin(0, v, 1, 1), vs: 'vsCrin', fs: 'fsCrin' }));
const CRINB = [0, 1, 2].map((v) => kind({ cells: 16, far: 6, lodFrom: 0.5, mesh: () => meshCrinBits(v, 2), lod: () => meshCrinBits(v, 1), vs: 'vsCrin', fs: 'fsCrin' }));
const CRING = [0, 1, 2].map((v) => kind({ shadow: 1, cells: 16, far: 24, lodFrom: 1.6, mesh: () => meshCrinBits(v, 2, 1), lod: () => meshCrinBits(v, 1, 1), vs: 'vsCrin', fs: 'fsCrin' }));
const FUSU = kind({ id: 'fusulinid', mesh: () => meshFusu(18, 16), lod: () => meshFusu(8, 6), lodFrom: 0.1, where: fuWhere, wide: 0.04, wgsl: S_FUSU, vs: 'vsFusu', fs: 'fsFusu' });
const FUSW = kind({ mesh: () => meshFusu(7, 6), wgsl: '', vs: 'vsFusu', fs: 'fsFusu' });

const PM_COUNT = [];
function makeWorld(W) {
  // the ground with the body of the reef, in the place of the engine's (ground.js)
  pmGround(W.T); W.keepOut(W.T.wp, W.T.nv);
  const { wp, wn, ib } = W.T, nt = ib.length / 3;
  // a place on the drawn ground: somewhere on one of its triangles (they are all about as large where there is reef). Writes x, y, z, the way it faces, how open it lies (0 to 1), and how even the
  // triangle is (1: its three corners face the same way)
  const S = [0, 0, 0, 0, 1, 0, 1, 1], open = W.T.ao, DARK2 = [], SPN = [0, 0, 0, 0, 0];
  const some = (t = ((rnd() * nt) | 0) * 3) => {
    const a = ib[t] * 3, b = ib[t + 1] * 3, c = ib[t + 2] * 3; let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v;
    for (let i = 0; i < 3; i++) { S[i] = w * wp[a + i] + u * wp[b + i] + v * wp[c + i]; S[i + 3] = w * wn[a + i] + u * wn[b + i] + v * wn[c + i]; } const l = hypot(S[3], S[4], S[5]) || 1; S[3] /= l; S[4] /= l; S[5] /= l;
    S[6] = w * open[a / 3] + u * open[b / 3] + v * open[c / 3]; const d = (i, j) => wn[i] * wn[j] + wn[i + 1] * wn[j + 1] + wn[i + 2] * wn[j + 2]; S[7] = min(d(a, b), d(b, c), d(c, a));
  };
  // which way the triangle faces that the last ray met, on the side of N; and how flat the ground is round it (the fourth: 1 where the normals of its corners agree with it)
  const faceN = (N) => { const q = W.hitDrawn.tri, a = ib[q] * 3, b = ib[q + 1] * 3, c = ib[q + 2] * 3, [x1, y1, z1, x2, y2, z2] = [wp[b] - wp[a], wp[b + 1] - wp[a + 1], wp[b + 2] - wp[a + 2], wp[c] - wp[a], wp[c + 1] - wp[a + 1], wp[c + 2] - wp[a + 2]], n = [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2], l = (hypot(...n) || 1) * (n[0] * N[0] + n[1] * N[1] + n[2] * N[2] < 0 ? -1 : 1); const f = (i) => (n[0] * wn[i] + n[1] * wn[i + 1] + n[2] * wn[i + 2]) / l; return [n[0] / l, n[1] / l, n[2] / l, min(f(a), f(b), f(c))]; };
  const turn = (nx, ny, nz) => qMul(qFromY(nx, ny, nz), qAxis(0, 1, 0, rnd() * TAU));
  // --- the sponges: in clumps of one kind each, half a metre to two across, as their finds say. Tall ones where the stone faces up, plates on what is steep.
  // Each stands on the drawn ground with its foot in the stone and grows away from it and up; none stands in another
  rseed(26);
  // (what stands already, in cells of 0.3 m: for each cell the last one put into it, and for each of them the one before. x, y, z, its radius and its kind)
  const HAVE = new Int32Array(1 << 18).fill(-1), prev = [], hv = [], hk = (i, j, k) => (Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791)) & 262143;
  const taken = (x, y, z, r, f = -1) => {
    const a = floor(x / 0.3), b = floor(y / 0.3), c = floor(z / 0.3);
    for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (let k = c - 1; k <= c + 1; k++) for (let e = HAVE[hk(i, j, k)]; e >= 0; e = prev[e]) {
      const u = hv[e * 5] - x, v = hv[e * 5 + 1] - y, w = hv[e * 5 + 2] - z, g = hv[e * 5 + 4], R = hv[e * 5 + 3] + r + (f < 0 || g === f ? 0 : f > 9 ? (g === 2 ? 0.03 : f === 11 ? 0.014 : 0.006) : g === 2 || f === 2 ? 0.075 : 0.045); if (u * u + v * v + w * w < R * R) return true;
    } return false;
  }, take3 = (x, y, z, r, f) => { const k = hk(floor(x / 0.3), floor(y / 0.3), floor(z / 0.3)); prev.push(HAVE[k]); HAVE[k] = prev.length - 1; hv.push(x, y, z, r, f); };
  const SPR = [0.046, 0.043, 0.062, 0.050, 0.055]; // how much room one takes (the radius); another kind keeps a hand's breadth more away
  // (the foot of a tube and the root of a plate are broad: every side of them has to be in the stone, or it stands out over an edge)
  const sunk = (x, y, z, P, n) => P.every((v) => { const d = W.hitDrawn(x + v[0] + 0.2 * n[0], y + v[1] + 0.2 * n[1], z + v[2] + 0.2 * n[2], -n[0], -n[1], -n[2], 0.45); return d >= 0 && d < 0.2; });
  const sponge = (f, x, y, z, nx, ny, nz, s, op, flat = 1) => {
    // (halfway between up and out of the stone: its shader counts on that, sponge.js)
    const u = f === 4 ? [nx, ny, nz] : [nx, ny + 1, nz], l = hypot(...u), q0 = qFromY(u[0] / l, u[1] / l, u[2] / l);
    // (a plate turns its long side away from the wall: +x of its mesh to where the ground faces)
    const [a, b, c, w] = [-q0[0], -q0[1], -q0[2], q0[3]], tx = 2 * (b * nz - c * ny), ty = 2 * (c * nx - a * nz), tz = 2 * (a * ny - b * nx), lx = nx + w * tx + b * tz - c * ty, lz = nz + w * tz + a * ty - b * tx, q = qMul(q0, qAxis(0, 1, 0, f === 2 && hypot(lx, lz) > 0.15 ? atan2(-lz, lx) + rr(-0.5, 0.5) : rnd() * TAU)), L = 1 + 0.5 * clamp(op, 0, 1);
    if (f === 1 || (f === 2 && flat < 0.99)) {
      const n = [nx, ny, nz], [t, b] = W.tangent(n), at = (p) => { const tx = 2 * (q[1] * p[2] - q[2] * p[1]), ty = 2 * (q[2] * p[0] - q[0] * p[2]), tz = 2 * (q[0] * p[1] - q[1] * p[0]); return [s * (p[0] + q[3] * tx + q[1] * tz - q[2] * ty), s * (p[1] + q[3] * ty + q[2] * tx - q[0] * tz), s * (p[2] + q[3] * tz + q[0] * ty - q[1] * tx)]; };
      if (!sunk(x, y, z, f === 2 ? [[-0.07, -0.045, 0.036], [-0.07, -0.045, -0.036], [0, -0.045, 0.036], [0, -0.045, -0.036]].map(at) : [0, 1, 2, 3, 4, 5].map((i) => { const a = i * PI / 3, u = 0.062 * s * cos(a), v = 0.062 * s * sin(a); return [0, 1, 2].map((j) => t[j] * u + b[j] * v - n[j] * 0.036 * s); }), n)) return 0;
    }
    const I = [x, y, z, f * 10 + s, q[0] * L, q[1] * L, q[2] * L, q[3] * L], V = SPG[f]; V[(rnd() * V.length) | 0].at.push(...I); SPGF[f].at.push(...I); take3(x, y, z, SPR[f] * s, f); DARK2.push(x, y, z, SPR[f] * s * (f === 1 ? 1.5 : 1)); SPN[f]++; return 1;
  };
  {
    const onGround = (x, y, z, n) => { const d = W.hitDrawn(x + n[0] * 0.3, y + n[1] * 0.3, z + n[2] * 0.3, -n[0], -n[1], -n[2], 0.6); return d < 0 ? null : [x + n[0] * (0.3 - d), y + n[1] * (0.3 - d), z + n[2] * (0.3 - d)]; };
    for (let k = 0; k < 12500; k++) {
      some(); const [x, y, z, nx, ny, nz, op, ev] = S, r1 = rnd(), r2 = rnd(), q = pmOut(x, z), R = pmRock(x, z); if (seaOut(x, z) > 3 || R < 0.75 || q > 15 || op < 0.5 || ny < -0.3) continue;
      // (fewer down the slope, where it is dark)
      if (r2 > 1 - 0.85 * sstep(4, 14, q)) continue;
      const f = ny < 0.5 ? (r1 < 0.66 ? 2 : r1 < 0.84 ? 0 : 3) : r1 < 0.30 ? 1 : r1 < 0.54 ? 0 : r1 < 0.78 ? 3 : 2, rho = [0.22, 0.42, 0.42, 0.28][f] * (0.6 + 1.1 * rnd()), N = [nx, ny, nz], [t, b] = W.tangent(N), want = round(rho * rho * [150, 120, 48, 110][f]);
      // (and round each clump its young, smaller the further out. Where a dozen tries in a row find no place, there is none: on to the young, or to the next)
      let got = 0, miss = 0; for (let n = 0; n < want * 3.8; n++) {
        if (++miss > 12) { if (n > want * 3) break; n = round(want * 3); miss = 0; }
        const yg = n > want * 3, a = rnd() * TAU, r = rho * (yg ? 0.9 + 0.9 * rnd() : sqrt(rnd())) * (0.75 + 0.35 * sin(2 * a + 7 * x) + 0.2 * sin(5 * a + 9 * z)), u = r * cos(a), v = r * sin(a), gx = x + t[0] * u + b[0] * v, gy = y + t[1] * u + b[1] * v, gz = z + t[2] * u + b[2] * v;
        // (a rough look first: the ray is what costs time)
        if (taken(gx, gy, gz, SPR[f] * 0.3, f) || seaOut(gx, gz) > 3) continue; const p = onGround(gx, gy, gz, N); if (!p) continue; let n1 = faceN(N); const even = n1[0] * nx + n1[1] * ny + n1[2] * nz; if (even < 0.72 || n1[1] < -0.35 || n1[3] < [0.95, 0.9, 0.86, 0.95][f]) continue; const flat = n1[3]; if (f === 2) n1 = [0, 1, 2].map((i) => (n1[i] + N[i]) / hypot(n1[0] + nx, n1[1] + ny, n1[2] + nz));
        const s = (0.66 + 0.58 * rnd()) * (yg ? 0.62 - 0.2 * r / rho : mix(1.08, 0.82, r / rho)); if (taken(p[0], p[1], p[2], SPR[f] * s * 0.92, f) || seaOut(p[0], p[2]) > 3 || pmRock(p[0], p[2]) < 0.5 || (f === 1 && W.nearPose(p[0], p[2], 0.6))) continue;
        // (the upper plates root further up the slope: where the stone ends there, on a crest, none can stand)
        if (f === 2 && ny < 0.97) { const g = sqrt(1 - ny * ny), d = [-nx * ny / g, g, -nz * ny / g], a = [p[0] + 0.08 * d[0], p[1] + 0.08 * d[1], p[2] + 0.08 * d[2]], e = onGround(a[0], a[1], a[2], N); if (!e || hypot(e[0] - a[0], e[1] - a[1], e[2] - a[2]) > 0.03) continue; }
        if (sponge(f, p[0], p[1], p[2], n1[0], n1[1], n1[2], s, op, flat)) { got++; miss = 0; }
      }
      if (got > 3) W.place('sponge', x - t[0] * rho * 0.5, y - t[1] * rho * 0.5, z - t[2] * rho * 0.5, x + t[0] * rho * 0.5, y + t[1] * rho * 0.5, z + t[2] * rho * 0.5, 2, rho);
    }
    // the balls, on the sand near the foot of the mounds
    for (let n = 0; n < 9000 && SPN[4] < 130; n++) { some(); const [x, y, z, nx, ny, nz] = S, R = pmRock(x, z), q = pmOut(x, z), s = 0.45 + 1.1 * rnd() * rnd(); if (seaOut(x, z) > 2 || q > -3 || R > 0.25 || ny < 0.9 || rnd() > 0.1 + 0.9 * sstep(0, 0.1, R) || taken(x, y, z, 0.07, 4) || W.nearPose(x, z, 0.5)) continue; sponge(4, x, y - 0.014 * s, z, 0, 1, 0, s, 1); }
  }
  // --- the lobes of the crusts: in colonies (a broad pattern says where they are many), larger ones fewer
  // (none in another: each keeps a room of its own)
  rseed(21);
  const room = new Map(), rk = (x, y, z) => (floor(x / 0.13) * 1031 + floor(z / 0.13)) * 1031 + floor(y / 0.13);
  const crowded = (x, y, z, s) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { const L = room.get(rk(x + i * 0.13, y + j * 0.13, z + k * 0.13)); if (L) for (let m = 0; m < L.length; m += 4) if (hypot(L[m] - x, L[m + 1] - y, L[m + 2] - z) < 0.95 * (L[m + 3] + s)) return true; } return false; };
  for (let n = 0; n < 150000; n++) {
    some(); const [x, y, z, nx, ny, nz, op, ev] = S, r1 = rnd(), r2 = rnd(), r3 = rnd();
    if (seaOut(x, z) > 2.5 || pmRock(x, z) < 0.7 || r1 > 0.12 + 0.88 * sstep(0.42, 0.66, vnoise(x * 0.9, y * 0.9 + 7, z * 0.9))) continue;
    // (the larger ones only where the stone is even, or one side of them would stand off it)
    const s = 0.016 + 0.075 * r2 * r2 * r2 + 0.012 * r3; if (ev < 0.8 + 2.2 * (s - 0.02) || crowded(x, y, z, s)) continue;
    { const k = rk(x, y, z), L = room.get(k); if (L) L.push(x, y, z, s); else room.set(k, [x, y, z, s]); } const q = turn(nx, ny, nz), f = vnoise(x * 1.7 + 30, y * 1.7, z * 1.7) + 0.5 * (r3 - 0.5), d = s * 0.03;
    LOBES[f < 0.42 ? 0 : f < 0.6 ? 1 : 2].at[W.cellOf(x, z, 8)].push(x - nx * d, y - ny * d, z - nz * d, s, ...q, 2, op, 1, 0);
  }
  // --- the stones of the slope: most at the foot of the wall, fewer and larger further down. Each is bedded: half of it is in the ground, the mud
  // has banked up behind it, smaller ones have caught on its upper side and lie below it, and the ground is dark round its foot
  rseed(22);
  const own = new Map(), cell = (v) => floor(v / 1.2), free = (x, z, r) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const p of own.get((cell(x) + i) * 4096 + cell(z) + j) || []) if (hypot(p[0] - x, p[1] - z) < p[2] + r) return false; return true; };
  const take = (x, z, r) => { const k = cell(x) * 4096 + cell(z); if (!own.has(k)) own.set(k, []); own.get(k).push([x, z, r]); };
  const inBlock = (x, z, r) => PM_BLOCKS.some((b) => hypot(b.c[0] - x, b.c[2] - z) < b.L * 0.42 + r), ground = (x, z) => { const y = pmFloor(x, z) + 0.6, h = W.hitDrawn(x, y, z, 0, -1, 0, 1.6); return h < 0 ? NaN : y - h; };
  const DARK = []; // x, z, how far
  const stone = (x, z, L, in_) => {
    const sd = rnd(), a = rnd() * TAU, t1 = rr(-0.25, 0.25), t2 = rr(-0.25, 0.25), k = (rnd() * 3) | 0, e = 0.2, gx = (pmFloor(x + e, z) - pmFloor(x - e, z)) / (2 * e), gz = (pmFloor(x, z + e) - pmFloor(x, z - e)) / (2 * e), y = ground(x, z); if (!(y > -99)) return false;
    const l = hypot(gx, 1, gz), q4 = qMul(qFromY(-gx / l * 0.8 + t1, 1 / l, -gz / l * 0.8 + t2), qAxis(0, 1, 0, a)), ql = hypot(...q4);
    (L > 0.1 ? STONES[k] : CHIPS[k & 1]).at[W.cellOf(x, z, L > 0.1 ? 4 : 8)].push(x, y - L * in_, z, L, ...q4.map((v) => v / ql), 3, sd, 1.2, 0); if (L > 0.06) DARK.push(x, z, L); return true;
  };
  for (let n = 0; n < 1900; n++) {
    const z = rr(-38, 38), q = 3.9 + 22 * pow(rnd(), 2.2), L = 0.09 + 0.36 * pow(rnd(), 3) * (0.7 + 0.03 * q), x = pmRimX(z) + q, in_ = rr(0.02, 0.22), many = L > 0.15 ? 4 + 9 * rnd() : 0;
    if (seaOut(x, z) > 2 || inBlock(x, z, L * 0.8) || !free(x, z, L * 0.95) || W.nearPose(x, z, 1.6) || !stone(x, z, L, in_)) continue;
    take(x, z, L * 0.95);
    for (let i = 0; i < many; i++) { const a = PI * (i % 3 ? 1 : 0) + rr(-1.1, 1.1), d = L * rr(0.75, 1.25) + (i % 3 ? 0 : L * rnd()), s = L * rr(0.06, 0.3), u = x + d * cos(a), v = z + d * sin(a); if (free(u, v, s * 0.3) || i % 2) stone(u, v, s, 0.1); }
  }
  // (the ground is darker round them: the fourth number of its points, which is packed with them)
  {
    const near = new Map(), vb = new Int8Array(W.T.vb), c = (v) => floor(v / 0.5); for (let i = 0; i < DARK.length; i += 3) { const [x, z, L] = [DARK[i], DARK[i + 1], DARK[i + 2]], R = L * 1.3; for (let a = c(x - R); a <= c(x + R); a++) for (let b = c(z - R); b <= c(z + R); b++) { const k = a * 4096 + b; if (!near.has(k)) near.set(k, []); near.get(k).push(i); } }
    for (let v = 0; v < W.T.nv; v++) { const x = wp[v * 3], z = wp[v * 3 + 2], M = near.get(c(x) * 4096 + c(z)); if (!M) continue; let f = 1; for (const i of M) { const L = DARK[i + 2], d = hypot(DARK[i] - x, DARK[i + 1] - z) / L; if (d < 1.3) f = min(f, mix(0.42, 1, sstep(0.55, 1.3, d))); } if (f < 1) vb[v * 16 + 15] = round(vb[v * 16 + 15] * f); }
  }
  // --- the chips: round the stones, at the foot of the wall and of the mounds, and in the pockets of the rim
  rseed(23);
  for (let n = 0; n < 60000; n++) {
    some(); const [x, y, z, nx, ny, nz, op, ev] = S, r1 = rnd(), r2 = rnd(), sd = rnd(); if (ny < 0.72 || ev < 0.9 || seaOut(x, z) > 2) continue; const q = pmOut(x, z), R = pmRock(x, z);
    const foot = q > 3.2 ? sstep(12, 3.5, q) * 0.5 + 0.05 : R > 0.01 && R < 0.5 ? 0.4 : R < 0.01 && q > -6.5 ? 0.25 : R > 0.5 ? 0.05 : 0.006; if (r1 > foot) continue;
    const L = 0.014 + 0.06 * r2 * r2 * r2, q4 = qMul(qFromY(nx, ny, nz), qRand()); CHIPS[n & 1].at[W.cellOf(x, z, 8)].push(x - nx * L * 0.1, y - ny * L * 0.1, z - nz * L * 0.1, L, ...q4, 3, sd, 1 + 0.2 * op, 0);
  }
  // --- the cone shells, in clusters of a dozen to some hundred on the rim and on the mounds. Each stands on the drawn ground by its tip and looks out from the
  // middle of its cluster, and up; no two rims run into each other; a third have settled on the ones below. In a cluster is one kind, and one in nine is dead
  rseed(25);
  {
    const cluster = (x, y, z, nx, ny, nz, rho, form) => {
      const C = [], [t, b] = W.tangent([nx, ny, nz]), want = round(min(12000 * rho * rho, 190)), N = [nx, ny, nz]; let miss = 0;
      // (and a few stand alone round it)
      for (let n = 0; n < want * 16 && C.length < want && miss < 60; n++) {
        const a = rnd() * TAU, r = rho * (n % 23 ? sqrt(rnd()) * (0.8 + 0.3 * sin(3 * a + 9 * nx)) : 1.1 + 0.9 * rnd()), u = r * cos(a), v = r * sin(a), s = clamp(0.0145 + 0.019 * rnd() + 0.019 * rnd() * rnd() * rnd(), 0.014, 0.05) * mix(1.05, 0.8, min(r / rho, 1)), up2 = n % 3 ? -0.26 : -0.2 + 0.24 * rnd(); // (most sit a quarter of their height deep between old roots and rubble)
        let o = [x + t[0] * u + b[0] * v, y + t[1] * u + b[1] * v, z + t[2] * u + b[2] * v]; if (C.some((e) => hypot(e[4] - u, e[5] - v) < 0.72 * (e[3] + s * 0.58))) continue; miss++; const d = W.hitDrawn(o[0] + nx * 0.14, o[1] + ny * 0.14, o[2] + nz * 0.14, -nx, -ny, -nz, 0.3); if (d < 0) continue; const n1 = faceN(N); if (n1[0] * nx + n1[1] * ny + n1[2] * nz < 0.6 || n1[3] < 0.86) continue;
        o = [o[0] + nx * (0.14 - d), o[1] + ny * (0.14 - d), o[2] + nz * (0.14 - d)];
        const k = 0.75 * min(r / rho, 1), g = [nx + k * (t[0] * cos(a) + b[0] * sin(a)) + rr(-0.22, 0.22), ny + k * (t[1] * cos(a) + b[1] * sin(a)) + 0.45 + rr(-0.1, 0.1), nz + k * (t[2] * cos(a) + b[2] * sin(a)) + rr(-0.22, 0.22)], l = hypot(...g); for (let i = 0; i < 3; i++) { g[i] /= l; o[i] += g[i] * s * up2; }
        // (its rim is a round plate at the top of it: two of them keep their distance)
        const c = [o[0] + g[0] * s, o[1] + g[1] * s, o[2] + g[2] * s, s * 0.60, u, v]; if (C.some((e) => hypot(e[0] - c[0], e[1] - c[1], e[2] - c[2]) < 0.99 * (e[3] + c[3]) || hypot(e[0] - o[0], e[1] - o[1], e[2] - o[2]) < e[3] * 1.15) || taken(o[0], o[1], o[2], s * 0.6, 9)) continue; C.push(c);
        miss = 0; const f = rnd() < 0.11 ? 8 + (C.length & 1) : form ? 5 + C.length % 3 : C.length % 5, q = qMul(qFromY(g[0], g[1], g[2]), qAxis(0, 1, 0, rnd() * TAU)), tp = csTip(f + 1), w = q[3], tx = 2 * (q[1] * tp[1]), ty = 2 * (q[2] * tp[0] - q[0] * tp[1]), tz = 2 * (-q[1] * tp[0]), R = [tp[0] + w * tx + q[1] * tz - q[2] * ty, w * ty + q[2] * tx - q[0] * tz, tp[1] + w * tz + q[0] * ty - q[1] * tx], L = 1 + 0.5 * mix(0.35, 1, clamp(r / rho, up2 ? 0.8 : 0.3, 1));
        const I = [o[0] - R[0] * s, o[1] - R[1] * s, o[2] - R[2] * s, csPack(n1, q, f + 1, up2, s), q[0] * L, q[1] * L, q[2] * L, q[3] * L]; CONES[f].at.push(...I); CONEF.at.push(...I); DARK2.push(o[0], o[1], o[2], s * 1.1); SPC.push(o[0], o[1], o[2], s * 0.55);
      }
      if (C.length > 9) W.place('coneshell', x - t[0] * rho * 0.6, y - t[1] * rho * 0.6, z - t[2] * rho * 0.6, x + t[0] * rho * 0.6, y + t[1] * rho * 0.6, z + t[2] * rho * 0.6, 1.4, rho);
    };
    const own = [], SPC = []; let n = 0;
    // (one each where the second and the fifth test pose look past it, a good metre from the eye)
    for (const v of [W.views[1], W.views[4]]) for (let k = 0, f = [v[3] - v[0], v[4] - v[1], v[5] - v[2]], l = hypot(...f); k < 60000; k++) {
      some(); const [x, y, z, nx, ny, nz, op, ev] = S, d = [x - v[0], y - v[1], z - v[2]], e = hypot(...d); if (e < 1.1 || e > 2.3 || ny < 0.2 || op < 0.6 || ev < 0.85 || (d[0] * f[0] + d[1] * f[1] + d[2] * f[2]) / (e * l) < 0.80) continue;
      if (taken(x, y, z, 0.10) || (d[0] * nx + d[1] * ny + d[2] * nz) / e > -0.2 || W.hitDrawn(v[0], v[1], v[2], d[0] / e, d[1] / e, d[2] / e, e - 0.05) >= 0) continue;
      own.push([x, y, z, 0.17]); cluster(x, y, z, nx, ny, nz, 0.17, 0); break;
    }
    for (let k = 0; k < 60000 && n < 290; k++) {
      some(); const [x, y, z, nx, ny, nz, op, ev] = S, r1 = rnd(), r2 = rnd(), q = pmOut(x, z); if (seaOut(x, z) > 2 || pmRock(x, z) < 0.8 || q > 3.4 || ny < 0.15 || op < 0.6 || ev < 0.9 || vnoise(x * 0.45 + 9, y * 0.4, z * 0.45) < 0.5 + 0.1 * r1) continue;
      const rho = 0.05 + 0.13 * r2 * r2; if (own.some((e) => hypot(e[0] - x, e[1] - y, e[2] - z) < e[3] + rho + 0.1) || taken(x, y, z, rho * 0.3)) continue; own.push([x, y, z, rho]); n++; cluster(x, y, z, nx, ny, nz, rho, rnd() < 0.35);
    }
    for (let i = 0; i < SPC.length; i += 4) take3(SPC[i], SPC[i + 1], SPC[i + 2], SPC[i + 3], 9);
  }
  // --- the moss animals: in patches of one kind, up to half a square metre, rim to rim, on all stone the sponges and the cone shells have left bare, also on steep
  // walls. Each grows out of the stone and up, and looks any way: no source says that these turned across the current
  rseed(28);
  {
    const BZR = [0.044, 0.034, 0.030, 0.044, 0.040, 0.021, 0.050], BZS = [[0.9, 1.9], [0.8, 1.7], [0.8, 1.45], [0.85, 1.3], [0.9, 2.0], [0.7, 1.9], [0.8, 1.4]], BZN = [0, 0, 0, 0, 0, 0, 0];
    const ground = (x, y, z, n) => { const d = W.hitDrawn(x + n[0] * 0.25, y + n[1] * 0.25, z + n[2] * 0.25, -n[0], -n[1], -n[2], 0.5); return d < 0 ? null : [x + n[0] * (0.25 - d), y + n[1] * (0.25 - d), z + n[2] * (0.25 - d)]; };
    // (evenly over the face of the stone: the triangles of the ground are smaller where it bends)
    const sum = new Float32Array(nt); let all = 0; for (let t = 0; t < nt; t++) { const a = ib[t * 3] * 3, b = ib[t * 3 + 1] * 3, c = ib[t * 3 + 2] * 3, x1 = wp[b] - wp[a], y1 = wp[b + 1] - wp[a + 1], z1 = wp[b + 2] - wp[a + 2], x2 = wp[c] - wp[a], y2 = wp[c + 1] - wp[a + 1], z2 = wp[c + 2] - wp[a + 2]; if (abs(wp[a]) < 34 && abs(wp[a + 2]) < 39) all += sqrt((y1 * z2 - z1 * y2) ** 2 + (z1 * x2 - x1 * z2) ** 2 + (x1 * y2 - y1 * x2) ** 2); sum[t] = all; }
    const even = () => { const v = rnd() * all; let a = 0, b = nt - 1; while (a < b) { const c = (a + b) >> 1; if (sum[c] < v) a = c + 1; else b = c; } some(a * 3); };
    for (let k = 0; k < 60000; k++) {
      even(); const [x, y, z, nx, ny, nz, op, ev] = S, r1 = rnd(), r2 = rnd(), q = pmOut(x, z); if (seaOut(x, z) > 3 || pmRock(x, z) < 0.7 || q > 17 || op < 0.4 || ny < -0.35 || r2 > 1 - 0.7 * sstep(5, 16, q)) continue;
      const f = r1 < 0.30 ? 0 : r1 < 0.44 ? 1 : r1 < 0.56 ? 2 : r1 < 0.68 ? 3 : r1 < 0.84 ? 4 : r1 < 0.975 ? 5 : 6, N = [nx, ny, nz]; if (f === 6 && ny < 0.5) continue; if (taken(x, y, z, 0.01, 10)) continue;
      const rho = f === 6 ? 0.12 : 0.12 + 0.32 * rnd() * rnd(), [t, b] = W.tangent(N), R = BZR[f], want = f === 6 ? 1 + 3 * rnd() : min(40, 0.9 * rho * rho / (R * R * 0.55)), [s0, s1] = BZS[f]; let got = 0, miss = 0;
      for (let n = 0; n < want * 4 && got < want && miss < 9; n++) {
        const a = rnd() * TAU, r = n ? rho * sqrt(rnd()) * (1 + 0.3 * sin(2 * a + 7 * x)) : 0, u = r * cos(a), v = r * sin(a), gx = x + t[0] * u + b[0] * v, gy = y + t[1] * u + b[1] * v, gz = z + t[2] * u + b[2] * v, c = rnd(), s = (s0 + (s1 - s0) * c * rnd()) * (1 - 0.35 * r / rho); miss++;
        if (taken(gx, gy, gz, R * s * 0.6, 10)) continue; const p = ground(gx, gy, gz, N); if (!p) continue; const n1 = faceN(N), w = n1[0] * nx + n1[1] * ny + n1[2] * nz; if (w < 0.5 || n1[1] < -0.45 || n1[3] < (f > 4 ? 0.95 : 0.80)) continue;
        if (taken(p[0], p[1], p[2], R * s * 0.88, 10) || seaOut(p[0], p[2]) > 3 || pmRock(p[0], p[2]) < 0.5 || W.nearPose(p[0], p[2], 0.35)) continue;
        if (f === 6 && !sunk(p[0], p[1], p[2], [0, 1, 2, 3, 4, 5].map((i) => { const e = i * PI / 3, [T, B] = W.tangent(n1), c = 0.040 * s * cos(e), d = 0.040 * s * sin(e); return [0, 1, 2].map((j) => T[j] * c + B[j] * d - n1[j] * 0.022 * s); }), n1)) continue;
        // (a lump sits flat on the stone, all others turn up from it)
        const up = f === 5 ? 0 : f === 6 ? 0.35 : 0.75, g = [n1[0] + rr(-0.16, 0.16), n1[1] + up + rr(-0.1, 0.1), n1[2] + rr(-0.16, 0.16)], l = hypot(...g), q4 = qMul(qFromY(g[0] / l, g[1] / l, g[2] / l), qAxis(0, 1, 0, rnd() * TAU)), L = 1 + 0.5 * clamp(op, 0, 1), dp = f === 6 ? 0.010 * s : 0, I = [p[0] - n1[0] * dp, p[1] - n1[1] * dp, p[2] - n1[2] * dp, f * 10 + s, q4[0] * L, q4[1] * L, q4[2] * L, q4[3] * L], V = BRYO[f];
        V[(rnd() * V.length) | 0].at.push(...I); BRYOF[f].at.push(...I); take3(p[0], p[1], p[2], R * s, 10); DARK2.push(p[0], p[1], p[2], R * s * 0.8); BZN[f]++; got++; miss = 0;
      }
      if (got > 3) W.place('bryozoan', x - t[0] * rho * 0.5, y - t[1] * rho * 0.5, z - t[2] * rho * 0.5, x + t[0] * rho * 0.5, y + t[1] * rho * 0.5, z + t[2] * rho * 0.5, 1.6, rho);
    }
    SPGP.forEach((k, f) => { k.at = SPGF[f].at; }); BRYOM.forEach((L, f) => L.forEach((k, v) => { k.at = BRYO[f][v].at; })); BRYOG.forEach((k, f) => { k.at = BRYOF[f].at; }); PM_COUNT.push(...BZN);
  }
  // --- the sea lilies: meadows of 15 to 40 on the gravel of the slope, and smaller ones on the coarse sand at the foot of the mounds. All crowns look down the current. None stands in
  // another, none on mud or stone, and where a crown would touch the rock none grows
  rseed(31);
  {
    const CRN = [0, 0, 0, 0, 0], toFlow = (q0) => { const w = q0[3], [a, b, c] = [-q0[0], -q0[1], -q0[2]], [vx, vz] = FLOWJ, tx = 2 * b * vz, ty = 2 * (c * vx - a * vz), tz = -2 * b * vx; return atan2(-(vz + w * tz + a * ty - b * tx), vx + w * tx + b * tz - c * ty); };
    // (the drawn ground under a place: its height and the way it faces, or 0 where it is uneven)
    const G = [0, 0, 0, 0], floorAt = (x, z, even) => { const y0 = pmFloor(x, z) + 0.5, d = W.hitDrawn(x, y0, z, 0, -1, 0, 1); if (d < 0) return 0; const n = faceN([0, 1, 0]); if (n[3] < even || n[1] < 0.8) return 0; G[0] = y0 - d; G[1] = n[0]; G[2] = n[1]; G[3] = n[2]; return 1; };
    const lily = (f, x, z, s) => {
      if (taken(x, pmFloor(x, z), z, 0.02, 12) || !floorAt(x, z, 0.97)) return 0; const [y, nx, ny, nz] = G, H = CR_H[f] * s, c = [x + FLOWJ[0] * H * 0.5, y + H * 0.92, z + FLOWJ[1] * H * 0.5], R = (f ? 0.085 : 0.092) * s;
      if (taken(x, y, z, R * (rnd() < 0.2 ? 0.62 : 0.84), 12)) return 0; for (const d of [[0, -1, 0], [FLOWJ[1], 0, -FLOWJ[0]], [-FLOWJ[1], 0, FLOWJ[0]], [FLOWJ[0], 0, FLOWJ[1]], [-FLOWJ[0], 0, -FLOWJ[1]]]) if (W.hitDrawn(c[0], c[1], c[2], ...d, R * 1.1) >= 0) return 0;
      const q0 = qFromY(...(() => { const u = [nx * 0.45, ny * 0.45 + 0.55, nz * 0.45], l = hypot(...u); return u.map((v) => v / l); })()), q4 = qMul(q0, qAxis(0, 1, 0, toFlow(q0) + rr(-0.55, 0.55))), I = [x, y, z, f * 10 + s, ...q4.map((v) => v * 1.5)]; CRIN[f ? 3 : (rnd() * 3) | 0].at.push(...I); CRINF[f].at.push(...I); take3(x, y, z, R * 0.8, 12); DARK2.push(x, y, z, 0.022 * s); CRN[f]++;
      // (its foot stands in a heap of loose discs)
      { const q5 = turn(nx, ny, nz); CRINB[(rnd() * 3) | 0].at.push(x + nx * 0.0012, y + ny * 0.0012, z + nz * 0.0012, 30 + 0.45 + 0.3 * rnd(), ...q5.map((v) => v * 1.4)); } return 1;
    };
    const lie = (K, k, x, z, s, up, even, r) => { if ((r && taken(x, pmFloor(x, z), z, r, 12)) || !floorAt(x, z, even)) return 0; const [y, nx, ny, nz] = G, q4 = turn(nx, ny, nz); K[(rnd() * K.length) | 0].at.push(x + nx * up, y + ny * up, z + nz * up, k * 10 + s, ...q4.map((v) => v * 1.5)); if (r > 0.01) take3(x, y, z, r, 12); CRN[k]++; return 1; };
    for (let k = 0, slope = 0, flat = 0; k < 40000 && (slope < 46 || flat < 12); k++) {
      some(); const [x, y, z, nx, ny, nz] = S, r1 = rnd(), q = pmOut(x, z), R = pmRock(x, z), sl = q > 4; if (seaOut(x, z) > 2 || ny < 0.85 || R > 0.3 || W.nearPose(x, z, 1.2)) continue; if (sl ? slope >= 46 || pmGrav(x, z, q) < 0.6 : flat >= 12 || q > -3 || R < 0.02) continue;
      const rho = sl ? 0.5 + 0.8 * r1 : 0.35 + 0.4 * r1, want = round((sl ? 15 + 25 * rnd() : 6 + 9 * rnd())), big = 0.72 + 0.35 * rnd(); let got = 0, rare = r1 > 0.35; const cl = [0, 1, 2, 3].map(() => { const a = rnd() * TAU, r = rho * 0.85 * sqrt(rnd()); return [x + r * cos(a), z + r * sin(a), rho * (0.18 + 0.30 * rnd())]; }); for (let n = 0; n < want * 9 && got < want; n++) { const c4 = cl[(rnd() * 4) | 0], a = rnd() * TAU, r = c4[2] * pow(rnd(), 0.6) * (1 + 0.35 * sin(2 * a + 5 * x)) * (rnd() < 0.12 ? 2.4 : 1), u = c4[0] + r * cos(a), v = c4[1] + r * sin(a); if (sl && pmGrav(u, v, pmOut(u, v)) < 0.45 || pmRock(u, v) > 0.4) continue; const f = rare && n > 5 ? 1 : 0, g = lily(f, u, v, big * (0.60 + 0.62 * pow(rnd(), 0.8))); got += g; if (f && g) rare = 0; }
      if (got < 4) continue; if (sl) slope++; else flat++; W.place('crinoid', x - rho * 0.5, pmFloor(x, z) + 0.1, z, x + rho * 0.5, pmFloor(x, z) + 0.24, z, 3, rho);
      for (let n = 0; n < got * 0.3; n++) { const a = rnd() * TAU, r = rho * (0.3 + rnd()); lie(CRIND, 2, x + r * cos(a), z + r * sin(a), 0.8 + 0.5 * rnd(), 0, 0.96, 0.02); } for (let n = 0; n < (sl ? 62 : 14) * rho * rho + 6; n++) { const a = rnd() * TAU, r = rho * 1.3 * sqrt(rnd()); if (sl || pmRock(x + r * cos(a), z + r * sin(a)) < 0.2) lie(CRINB, 3, x + r * cos(a), z + r * sin(a), 0.75 + 0.6 * rnd(), 0, 0.98, 0); }
    }
    for (let n = 0; n < 26000 && CRN[3] < 3000; n++) { some(); const [x, y, z, nx, ny] = S, q = pmOut(x, z); if (ny > 0.85 && seaOut(x, z) < 1 && pmRock(x, z) < 0.3 && pmGrav(x, z, q) > 0.35 + 0.5 * rnd()) lie(CRINB, 3, x, z, 0.7 + 0.6 * rnd(), 0, 0.99, 0); }
    // (the giant stems: a few patches at the foot of the mounds and of the wall, every piece on its side and half in the ground)
    for (let k = 0, p = 0; k < 9000 && p < 11; k++) { some(); const [x, y, z, nx, ny] = S, q = pmOut(x, z), R = pmRock(x, z); if (seaOut(x, z) > 0 || ny < 0.8 || !(q > 3.6 && q < 6.5 || q < -3 && R > 0.01) || R > 0.25 || W.nearPose(x, z, 1)) continue; let got = 0; for (let n = 0; n < 60 && got < 22; n++) { const a = rnd() * TAU, r = 0.85 * sqrt(rnd()), s = 0.8 + 0.55 * rnd(); got += lie(CRING, 4, x + r * cos(a), z + r * sin(a), s, 0.010 * s * (0.4 + rnd()), 0.95, 0.042 * s); } if (got > 5) p++; }
    PM_COUNT.push(...CRN);
  }
  // --- the spiny lamp shells, each where its finds say: the large ones in beds on the mud below the wall, the small ones in crowds at the foot of the mounds and in
  // the pockets of the rim, the ones with the runners on the mud. Single halves lie round them, and on the sand of the flat there is little else
  rseed(29);
  {
    const PDN = [0, 0, 0, 0, 0, 0, 0], lie = (f, x, z, s, part = 0) => {
      const y0 = pmFloor(x, z) + 0.5, d = W.hitDrawn(x, y0, z, 0, -1, 0, 1); if (d < 0) return 0; let y = y0 - d, n = faceN([0, 1, 0]); const R = PD[f].W * s * 1.15; if (n[3] < 0.985 || n[1] < 0.8 || taken(x, y, z, R, 11)) return 0;
      // (a large living one wants a floor that is a plane as far as its rim reaches, or the floor would stand in its dish)
      if (!part && f !== 1) { const r = PD[f].L * s * 0.9, g = [[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, b]) => { const h = W.hitDrawn(x + a, y0, z + b, 0, -1, 0, 1); return h < 0 ? 9 : y0 - h; }), a = (g[0] - g[1]) / (2 * r), b = (g[2] - g[3]) / (2 * r), m = (g[0] + g[1] + g[2] + g[3]) / 4, l = hypot(a, 1, b); if (abs(m - y) > 0.0016 || abs(g[0] + g[1] - g[2] - g[3]) > 0.005 || l > 1.25) return 0; y = (y + m) / 2; n = [-a / l, 1 / l, -b / l, 1]; }
      const up = part && rnd() < 0.5 ? -1 : 1, tl = part ? (up > 0 && part === 1 ? 0.38 : 0.12) : f === 2 ? 0.05 : f ? 0.22 : 0.055, q = qMul(qFromY(n[0] + rr(-tl, tl), n[1], n[2] + rr(-tl, tl)), qMul(qAxis(0, 1, 0, rnd() * TAU), up < 0 ? qAxis(1, 0, 0, PI) : [0, 0, 0, 1]));
      const H = PD[f].H * s, e = part === 2 ? (up < 0 ? 0.002 : PD[f].D * s * 0.7) : part ? (up < 0 ? -0.10 * H : (0.42 + 0.2 * fract(x * 91)) * H) : [0.0002 + 0.0026 * rnd(), 0.0012 + 0.0025 * rnd(), H - 0.0016][f], l = hypot(...q), [a, b, c, w] = [-q[0] / l, -q[1] / l, -q[2] / l, q[3] / l], tx = 2 * (b * n[2] - c * n[1]), ty = 2 * (c * n[0] - a * n[2]), tz = 2 * (a * n[1] - b * n[0]), L = (1 + (part ? 0 : 12 * e)) / l, I = [x + n[0] * e, y + n[1] * e, z + n[2] * e, pdPack((part ? 5 : 0) + f, n[0] + w * tx + b * tz - c * ty, n[2] + w * tz + a * ty - b * tx, s), q[0] * L, q[1] * L, q[2] * L, q[3] * L];
      if (part) PRODD[f ? f + 1 : part - 1].at.push(...I); else { const V = PROD[f]; V[(rnd() * V.length) | 0].at.push(...I); PRODF[f].at.push(...I); } take3(x, y, z, R, 11); if (!part) DARK2.push(x, y, z, R); PDN[part ? f + 3 : f]++; return 1;
    };
    const size = (f) => (f === 0 ? 0.62 + 0.46 * rnd() : f === 1 ? 0.75 + 0.4 * rnd() : 0.7 + 0.4 * rnd());
    for (let k = 0, beds = 0; k < 9000 && beds < 330; k++) {
      some(); const [x, y, z, nx, ny, nz] = S, r1 = rnd(), q = pmOut(x, z), R = pmRock(x, z); if (seaOut(x, z) > 2 || ny < 0.8 || R > 0.5) continue;
      const mud = q > 4, near = R > 0.01; if (!mud && !near && r1 > 0.05) continue; const f = mud ? (r1 < 0.5 ? 0 : r1 < 0.78 ? 2 : 1) : 1; if (mud && (q > 20 || f === 2 && q < 9)) continue;
      const rho = f === 1 ? 0.25 + 0.5 * rnd() : 0.7 + 1.1 * rnd(), want = f === 0 ? 5 + 24 * rnd() : f === 1 ? 10 + 45 * rho * rnd() : 4 + 12 * rnd(); let got = 0;
      for (let n = 0; n < want * 2; n++) { const a = rnd() * TAU, r = rho * sqrt(rnd()) * (1 + 0.35 * sin(2 * a + 7 * x)), u = x + r * cos(a), v = z + r * sin(a), die = rnd(); const rk = pmRock(u, v); if (rk > (f === 1 ? 0.6 : 0.25) || (f === 1 && !mud && rk < 0.23) || W.nearPose(u, v, 0.4)) continue; got += lie(f, u, v, size(f), die < 0.24 ? (f || die < 0.14 ? 1 : 2) : 0); }
      if (got > 4) { beds++; W.place('productid', x - rho * 0.5, pmFloor(x - rho * 0.5, z), z, x + rho * 0.5, pmFloor(x + rho * 0.5, z), z, 1.5, rho); }
    }
    for (let n = 0; n < 9000 && PDN[3] + PDN[4] + PDN[5] < 1500; n++) { some(); const [x, y, z, nx, ny, nz] = S, r1 = rnd(); if (seaOut(x, z) > 2 || ny < 0.85 || pmOut(x, z) > -2 || pmRock(x, z) > 0.1 || vnoise(x * 0.5, 3, z * 0.5) < 0.42) continue; const f = r1 < 0.45 ? 0 : r1 < 0.8 ? 1 : 2; lie(f, x, z, size(f), !f && r1 < 0.2 ? 2 : 1); }
    PM_COUNT.push(...PDN);
  }
  // --- the empty shells of the ammonoids (swimmers_ammonoid_empty.js): drifts of them in the pockets of the rim, at the foot of the mounds and on the gravel, and single ones on the sand
  rseed(30);
  {
    let all = 0; const lie = (x, z, D, rk) => {
      const y0 = pmFloor(x, z) + 0.5, d = W.hitDrawn(x, y0, z, 0, -1, 0, 1); if (d < 0) return 0; const y = y0 - d, n = faceN([0, 1, 0]), R = 0.5 * D; if (n[3] < (rk ? 0.93 : 0.98) || n[1] < 0.8 || taken(x, y, z, R, 11)) return 0;
      const r = rnd(), v = r < 0.22 ? 0 : r < 0.57 ? 1 : r < 0.70 ? 2 : r < 0.82 ? 3 : 4; emPut(v, x, y, z, n, v === 3 ? D * 0.85 : D, (v === 3 ? 0.16 : 0.34) + 0.24 * rnd(), v === 2 ? 0.30 : v === 3 ? 0.10 : 0.24, rnd); take3(x, y, z, R, 11); DARK2.push(x, y, z, R * 0.9); all++; return 1;
    };
    for (let k = 0, p = 0; k < 9000 && p < 64; k++) {
      some(); const [x, y, z, nx, ny] = S, q = pmOut(x, z), R = pmRock(x, z), r1 = rnd(); if (seaOut(x, z) > 1 || ny < 0.82 || R > 0.5 || q > 16 || q > -1 && q < 3) continue; if (!(R > 0.01 || q > 3 && pmGrav(x, z, q) > 0.3) && r1 > 0.10 || W.nearPose(x, z, 0.8)) continue;
      const rho = 0.28 + 0.5 * rnd(), want = 5 + 11 * rnd(), a0 = rnd() * TAU; let got = 0; for (let n = 0; n < 70 && got < want; n++) { const a = rnd() * TAU, r = rho * sqrt(rnd()), u = r * cos(a) * 1.5, w = r * sin(a) * 0.8; got += lie(x + u * cos(a0) - w * sin(a0), z + u * sin(a0) + w * cos(a0), 0.045 + 0.085 * pow(rnd(), 1.2), R > 0.01); } if (got > 3) p++;
    }
    for (let n = 0, got = 0; n < 9000 && got < 260; n++) { some(); const [x, , z, , ny] = S; if (seaOut(x, z) > 1 || ny < 0.85 || pmOut(x, z) > -1.5 && pmOut(x, z) < 4 || pmRock(x, z) > 0.3 || W.nearPose(x, z, 0.6)) continue; got += lie(x, z, 0.035 + 0.095 * pow(rnd(), 1.3), 0); }
    PM_COUNT.push(all);
  }
  // (the stone is dark round every foot: the fourth number of the points of the ground, asked in space)
  {
    const near = new Map(), D2 = new Float64Array(DARK2), vb = new Int8Array(W.T.vb), c = (v) => floor(v / 0.25); for (let i = 0; i < DARK2.length; i += 4) { const R = DARK2[i + 3] * 1.5; for (let a = c(DARK2[i] - R); a <= c(DARK2[i] + R); a++) for (let b = c(DARK2[i + 2] - R); b <= c(DARK2[i + 2] + R); b++) { const k = a * 4096 + b; let L = near.get(k); if (!L) near.set(k, L = []); L.push(i); } }
    for (let v = 0; v < W.T.nv; v++) { const x = wp[v * 3], y = wp[v * 3 + 1], z = wp[v * 3 + 2], M = near.get(c(x) * 4096 + c(z)); if (!M) continue; let f = 1; for (let m = 0; m < M.length; m++) { const i = M[m], e = D2[i + 1] - y, R = 1.51 * D2[i + 3]; if (e > R || e < -R) continue; const d = hypot(D2[i] - x, e, D2[i + 2] - z) / D2[i + 3]; if (d < 1.5) f = min(f, 0.42 + 0.58 * sstep(0.7, 1.5, d)); } vb[v * 16 + 15] = round(vb[v * 16 + 15] * f); }
  }
  // --- the pieces of sponges: in the pockets, at the foot of the wall and of the mounds
  rseed(27);
  for (let n = 0; n < 50000; n++) {
    some(); const [x, y, z, nx, ny, nz, op, ev] = S, r1 = rnd(); if (ny < 0.75 || ev < 0.9 || seaOut(x, z) > 2) continue; const q = pmOut(x, z), R = pmRock(x, z);
    const foot = q > 3.2 ? sstep(11, 3.5, q) * 0.35 : R > 0.01 && R < 0.5 ? 0.35 : R < 0.01 && q > -6.5 ? 0.16 : R > 0.5 ? 0.03 : 0.002; if (r1 > foot || taken(x, y, z, 0.03)) continue;
    const k = (rnd() * 3) | 0, f = [0, 1, 3][k], s = 0.75 + 0.5 * rnd(), q4 = qMul(qFromY(nx, ny, nz), qMul(qAxis(0, 1, 0, rnd() * TAU), qAxis(1, 0, 0, rnd() * TAU))), up = [0.0012, -0.010, 0.0008][k] * s, L = 1 + 0.5 * op; if (k === 1 && rnd() > 0.35) continue;
    SPGB[k].at.push(x + nx * up, y + ny * up, z + nz * up, 50 + f * 10 + s, ...q4.map((v) => v * L));
  }
  // --- the bits of lace and feather, flat on what faces up, in the pockets and at the foot of the wall and of the mounds
  rseed(30);
  for (let n = 0; n < 60000; n++) {
    some(); const [x, y, z, nx, ny, nz, op, ev] = S, r1 = rnd(); if (ny < 0.75 || ev < 0.93 || seaOut(x, z) > 2) continue; const q = pmOut(x, z), R = pmRock(x, z);
    const foot = q > 3.2 ? sstep(13, 3.5, q) * 0.5 : R > 0.01 && R < 0.5 ? 0.5 : R < 0.01 && q > -6.5 ? 0.25 : R > 0.5 ? 0.06 : 0.01; if (r1 > foot || taken(x, y, z, 0.012, 10)) continue;
    const k = n & 1, s = 0.6 + 0.7 * rnd(), q4 = qMul(qMul(qFromY(nx + rr(-0.12, 0.12), ny, nz + rr(-0.12, 0.12)), qAxis(0, 1, 0, rnd() * TAU)), qAxis(1, 0, 0, -PI / 2)), l = hypot(...q4), [a, b, c, w] = q4.map((v) => v / l), h = -(BZ_MID[k] - (k ? 0 : 0.004)) * s, e = k ? 0.0006 : 0.0022 * s, L = 1 + 0.5 * op;
    BRYOB[k].at.push(x + 2 * (a * b - w * c) * h + nx * e, y + (1 - 2 * (a * a + c * c)) * h + ny * e, z + 2 * (b * c + w * a) * h + nz * e, 70 + (k ? 40 : 20) + s, a * L, b * L, c * L, w * L);
  }
  PM_COUNT.push(...SPN, CONEF.at.length / 8, ...SPGB.map((k) => k.at.length / 8));
  // --- the shells of the sand: one tile of the heap, which its shader lays round the camera (fusulinid.js)
  rseed(24);
  FUSU.data = fuHeap(); FUSW.data = fuFar(FUSU.data); fuStart();
  // --- the zoo (zoo.js): the sand where the player is over it, and the reef wherever nothing else is looked at
  for (let z = -33; z <= 33; z += 3) for (let x = -29; x < 2; x += 3) if (pmRock(x, z) < 0.05 && pmOut(x, z) < -2.5) W.place('fusulinid', x - 1, pmFloor(x - 1, z), z, x + 1, pmFloor(x + 1, z), z, 1.6, 0.9);
  // ---- what swims (step 5): see swimmers_ammonoid.js
  { const am = [], gr = []; amMake(am, gr); AMMO.forEach((k, f) => { k.data = new Float32Array(am.filter((_, j) => floor(am[(j & ~7) + 6]) === f)); }); zooMove('ammonoid', new Float32Array(gr), zooAmmonoid, 5); }
  { const co = [[], [], []]; rseed(5202); coMake(rnd, co); COOP.forEach((k, v) => { k.data = new Float32Array(co[v]); }); zooMove('cooperoceras', coAll(), zooCoop, 3); }
  for (let z = -33; z <= 33; z += 6) { const a = pmRimX(z), b = pmRimX(z + 6); W.backdrop('reef', a + 1.5, -8, z, b + 1.5, -8, z + 6, 14, 6); }
  // --- the drifting specks: very few
  rseed(14);
  W.snow(9000);
}
