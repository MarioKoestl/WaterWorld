// ============================================================================
// permian: the ground as it is drawn, with the body of the reef in it (load-time only)
// ============================================================================
// The engine draws the ground from a grid of 0.75 m: too coarse for a reef, and a smooth floor it draws about 0.15 m
// times its bend off, while the sand of this era has to be drawn to 5 mm. So the whole mesh is made here and put in
// the place of the engine's (G: what buildTerrain in tools.js makes) before that goes to the graphics card.
//
// THE NET. Points in rows that keep one distance from the winding rim (q, pmOut in floor.js), 0.2 m apart on the flat, closer
// on the wall, where a step goes down more than out. They lie on pmFloor, and on the wall they are pushed out by pmTier: that is
// the ground as the density has it. A square of four points is cut into nine (PG_N) where it is reef, and where the sand
// is so bent that a flat square would be half a millimetre off; the points between are laid on a smooth curve through
// the sixteen round them. So the mesh is 7 cm fine on the reef and the sand is drawn to half a millimetre. A
// square beside a finer one is cut as a fan from its middle, or the ground would tear between the two.
//
// THE BODY. What the density cannot carry is moved INTO the rock, never out of it: the player is kept away from the density,
// so nothing of the reef can come closer to the eye than that, and nothing of the sand moves (pmRock is 0 there):
//   heads     many heads grown into one: 1.2 m, half a metre and a quarter of a metre across (pgHeads), with a crease between two
//   shelves   on steep faces: crusts a third of a metre high that lie over each other like roof tiles, in places
//   holes     PG_HOLES, a few dozen: one can look into them, half a metre to a metre and a half deep
// The fourth number of a point says how open it lies (1 open, 0 deep in a crease or a hole): look.js darkens the stone with it.
const PG_N = 3;
// Heads of about S metres: how far inside the nearest of them a place is (1 in its middle, 0 at its rim or outside all), with
// a soft crease where two meet. They differ in size by more than two to one, and PG_ID is a number of the one that rules the place
let PG_ID = 0;
const pgHeads = (x, y, z, S, sd) => {
  const fx = x / S, fy = y / S, fz = z / S, ix = floor(fx - 0.5), iy = floor(fy - 0.5), iz = floor(fz - 0.5);
  let B = 0, best = 0;
  for (let a = 0; a < 8; a++) {
    const i = ix + (a & 1), j = iy + (a >> 1 & 1), k = iz + (a >> 2), h = pmHash(i + sd, j, k), h2 = h * 157.31 % 1, h3 = h * 313.7 % 1, h4 = h * 71.9 % 1;
    const dx = fx - i - 0.24 - 0.52 * h2, dy = fy - j - 0.24 - 0.52 * h3, dz = fz - k - 0.24 - 0.52 * h4, r = 0.42 + 0.36 * h;
    const v = 1 - (dx * dx + dy * dy + dz * dz) / (r * r);
    if (v <= 0) continue;
    if (v > best) { best = v; PG_ID = h4; }
    const m = max(0.3 - abs(B - v), 0) / 0.3; B = max(B, v) + (B > 0 ? m * m * 0.075 : 0);
  }
  return min(B, 1);
};
// The body at a place of the reef: how far the drawn ground lies inside the density's, in metres (0 or more), and PG_CAV, how deep
// in a crease that is (0 to 1). steep: 1 on a wall, 0 on level ground
let PG_CAV = 0;
const pgBody = (x0, y0, z0, steep) => {
  // (the space is bent first, so that no head is a ball)
  const x = x0 + 0.19 * sin(2.3 * y0 + 1.7 * z0 + 1) + 0.08 * sin(5.3 * z0 - 3.1 * y0), y = y0 + 0.17 * sin(2.1 * z0 - 1.9 * x0) + 0.07 * sin(4.7 * x0 + 3.9 * z0), z = z0 + 0.19 * sin(1.9 * x0 - 2.2 * y0 + 2) + 0.08 * sin(4.9 * y0 + 3.3 * x0);
  const m = vnoise(x0 * 0.55 + 3, y0 * 0.55, z0 * 0.55), m2 = vnoise(x0 * 0.8, y0 * 0.8 + 9, z0 * 0.8);
  const c1 = 1 - pgHeads(x, y * 1.15, z, 1.25, 11), id = PG_ID, c2 = 1 - sqrt(pgHeads(x, y, z, 0.55, 301)), c3 = 1 - sqrt(pgHeads(x + 0.5 * id, y, z, 0.26, 707));
  // the shelves: going up, one leans out of the rock as far as its lip; over the lip the next begins further back
  // Each reaches out as far as its own number says, more here and less there, and they dip and rise
  const t = (y + 1.3 * m) / 0.37, k = floor(t), f = t - k, sh = steep * sstep(0.4, 0.66, m2) * sstep(0.3, 0.7, vnoise(x0 * 0.9 + k * 3.7, k * 5.3, z0 * 0.9)), s = 1 - (f < 0.78 ? sstep(-0.1, 0.78, f) : sstep(1.05, 0.78, f));
  const a2 = 0.5 + 0.9 * sstep(0.35, 0.65, m), a3 = 0.35 + 1.1 * sstep(0.62, 0.38, m2);
  PG_CAV = min(1, 0.62 * c1 * c1 + 0.42 * a2 * c2 * c2 + 0.22 * a3 * c3 * c3 + 0.6 * sh * s * s);
  return 0.3 * pow(c1, 1.4) + 0.13 * a2 * c2 * (1 - 0.5 * sh) + 0.045 * a3 * c3 + 0.17 * sh * s;
};
// The holes: [x, y, z of the mouth, the way in (a unit vector), radius, depth]. Made by pmGround on the net itself
const PG_HOLES = [];
// how many points and triangles there were before the finer cut, and after it (only the checks read it)
let PG_MORE = null;
const PG_CELLS = 8, PG_FAR = 13;

function pmGround(T) {
  // --- the net: the distances from the rim, q, and the places along it, z
  const grow = (L, step, out) => { for (let d = step, a = 0; a < out; a += d) { d = min(d * 1.2, 1.4); L.push(L[L.length - 1] + d); L.unshift(L[0] - d); } return L; };
  const U = [-33], HALF = SEA[3] + 6;
  for (let q = -33; q < 47;) {
    // (on the wall the step is as long down the wall as it is on the flat; its tiers make it half as long again)
    const t = clamp((q + 1.5) / 4.9, 0, 1), s = 12 * t * (1 - t);
    q += q < 7 ? max(0.2 / sqrt(1 + s * s), 0.065) : q < 14 ? 0.2 : 0.28; U.push(q);
  }
  for (let d = 0.2, a = 0; a < 62; a += d) { d = min(d * 1.2, 1.4); U.unshift(U[0] - d); }
  for (let d = 0.28; U[U.length - 1] < 66;) { d = min(d * 1.2, 1.4); U.push(U[U.length - 1] + d); }
  const Z = [], mz = Math.ceil(2 * HALF / 0.19);
  for (let j = 0; j <= mz; j++) Z.push(SEA[1] - HALF + 2 * HALF * j / mz);
  grow(Z, 0.19, 68);
  const nx = U.length, nz = Z.length, NB = nx * nz, at = (i, j) => i + nx * j;
  // its points: place, how much reef there is (am: 0 none, 1 all of the body), what q is
  const bp = new Float32Array(NB * 3), am = new Float32Array(NB), nb = new Float32Array(NB * 3);
  for (let j = 0, k = 0; j < nz; j++) {
    const z = Z[j], rx = pmRimX(z), lo = pmLobe(z);
    for (let i = 0; i < nx; i++, k++) {
      const q = U[i]; let u = q; if (q > -7.5 && q < 17.5) for (let n = 0; n < 7; n++) u = q + lo * sstep(-7, -1, u) * sstep(17, 7, u);
      const x = rx + u, y = pmFloor(x, z), w = pmTierAt(q);
      bp[k * 3] = w ? x + w * pmTier(y, z) : x; bp[k * 3 + 1] = y; bp[k * 3 + 2] = z;
      if (abs(z) < HALF && q > -33 && q < 47) am[k] = sstep(0.42, 0.85, pmRock(x, z)) * sstep(HALF, HALF - 2, abs(z)) * sstep(-33, -31, q) * mix(1, 0.7, sstep(5, 9, q)) * sstep(23, 18, q);
    }
  }
  // the way the ground faces at each point, as it is; then the same as the mean of a patch of a metre, which is the way the body is
  // moved: along the sharp one the two sides of a lip would run through each other
  const nrm = (o) => { const l = hypot(nb[o], nb[o + 1], nb[o + 2]) || 1; nb[o] /= l; nb[o + 1] /= l; nb[o + 2] /= l; };
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
    const a = at(max(i - 1, 0), j) * 3, b = at(min(i + 1, nx - 1), j) * 3, c = at(i, max(j - 1, 0)) * 3, d = at(i, min(j + 1, nz - 1)) * 3, o = k * 3;
    const ux = bp[b] - bp[a], uy = bp[b + 1] - bp[a + 1], uz = bp[b + 2] - bp[a + 2], vx = bp[d] - bp[c], vy = bp[d + 1] - bp[c + 1], vz = bp[d + 2] - bp[c + 2];
    nb[o] = vy * uz - vz * uy; nb[o + 1] = vz * ux - vx * uz; nb[o + 2] = vx * uy - vy * ux; nrm(o);
  }
  const dir = nb.slice();
  for (let r = 0; r < 2; r++) for (const [st, n1, n2, lim] of [[1, nz, nx, 3], [nx, nx, nz, 3]]) {
    const L = new Float32Array(n2 * 3);
    for (let j = 0; j < n1; j++) {
      const base = st === 1 ? j * nx : j;
      for (let i = 0; i < n2; i++) for (let c = 0; c < 3; c++) { let s = 0; for (let e = -lim; e <= lim; e++) s += dir[(base + st * clamp(i + e, 0, n2 - 1)) * 3 + c]; L[i * 3 + c] = s; }
      for (let i = 0; i < n2; i++) { const o = (base + st * i) * 3, l = hypot(L[i * 3], L[i * 3 + 1], L[i * 3 + 2]) || 1; dir[o] = L[i * 3] / l; dir[o + 1] = L[i * 3 + 1] / l; dir[o + 2] = L[i * 3 + 2] / l; }
    }
  }
  // --- the holes: on the wall, in the sides of the mounds and in the rim, where their own numbers say
  for (let n = 0; n < PM_HOLES.length; n++) {
    const [q, z, r, dp, tilt] = PM_HOLES[n]; let i = 0, j = 0, all = 1; while (i < nx - 1 && U[i] < q) i++; while (j < nz - 1 && Z[j] < z) j++;
    // (only where it is stone all round: a hole in the sand would be a pit)
    for (let b = -4; b <= 4; b += 2) for (let a = -4; a <= 4; a += 2) all = min(all, am[at(i + a, clamp(j + b, 0, nz - 1))]); if (all < 0.9) continue;
    const o = at(i, j) * 3, v = [-dir[o], -dir[o + 1] + tilt, -dir[o + 2]], l = hypot(...v);
    PG_HOLES.push([bp[o], bp[o + 1], bp[o + 2], v[0] / l, v[1] / l, v[2] / l, r, dp]);
  }
  // --- which squares are cut into nine: reef, and sand that is too bent
  const fine = new Uint8Array(NB);
  let nf = 0;
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = at(i, j), b = a + 1, c = a + nx, d = c + 1; let f = am[a] > 0 || am[b] > 0 || am[c] > 0 || am[d] > 0;
    if (!f && i > 0 && j > 0 && i < nx - 2 && j < nz - 2 && abs(Z[j]) < HALF && U[i] > -33 && U[i] < 24) {
      const Y = (k) => bp[k * 3 + 1], e = abs(Y(a - 1) + Y(b) - 2 * Y(a)) + abs(Y(a - nx) + Y(c) - 2 * Y(a)) + abs(Y(d + 1) + Y(c) - 2 * Y(d)) + abs(Y(d + nx) + Y(b) - 2 * Y(d)); f = e > (U[i] < 5 ? 0.01 : 0.06);
    }
    if (f) { fine[a] = 1; nf++; }
  }
  // --- the points of the mesh: those of the net, then those between, each made once
  const maxV = NB + nf * 12 + (nx + nz) * 8 + 60000, NV0 = maxV; let wp = new Float32Array(NV0 * 3), ao = new Float32Array(NV0).fill(1);
  wp.set(bp); let nv = NB;
  const move = (v, dx, dy, dz, a) => {
    const o = v * 3; if (a <= 0) return;
    const x = wp[o], y = wp[o + 1], z = wp[o + 2], l = hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
    let h = a * pgBody(x, y, z, sstep(0.8, 0.45, dy)), open = 1 - 0.85 * a * PG_CAV, mx = 0, my = 0, mz = 0;
    for (const H of PG_HOLES) {
      const ex = x - H[0], ey = y - H[1], ez = z - H[2]; if (ex * ex + ey * ey + ez * ez > 4) continue;
      // (t: how far from the middle of the mouth, 1 at its rim, which is uneven. A hole widens a little behind its mouth)
      const s = ex * H[3] + ey * H[4] + ez * H[5], px = ex - s * H[3], py = ey - s * H[4], pz = ez - s * H[5], d = hypot(px, py, pz), t = d / (H[6] * (0.75 + 0.5 * vnoise(x * 3.1, y * 3.1, z * 3.1))); if (t >= 1.25) continue;
      const g = t < 1 ? pow(1 - t * t, 0.55) : 0, w = 0.45 * g * sstep(0, 0.5, t) * H[6]; h *= 1 - g; mx += a * (H[3] * H[7] * g + px / (d + 0.01) * w); my += a * (H[4] * H[7] * g + py / (d + 0.01) * w); mz += a * (H[5] * H[7] * g + pz / (d + 0.01) * w);
      open *= mix(1, 0.1, sstep(0, 0.5, g));
    }
    // (a foot of stone that stands in sand does not go down under it, or the sand beside it would be drawn sloping into the gap)
    if (dy > 0.2 && pmOut(x, z) < -2) h = min(h, max(y - pmSand(x, z) - 0.004, 0) / dy);
    wp[o] = x - dx * h + mx; wp[o + 1] = y - dy * h + my; wp[o + 2] = z - dz * h + mz; ao[v] = open;
  };
  // (the curve through four points: the weights of the four at a third and at two thirds between the middle two)
  const CR = [1, 2].map((n) => { const t = n / PG_N, t2 = t * t, t3 = t2 * t; return [0.5 * (-t3 + 2 * t2 - t), 0.5 * (3 * t3 - 5 * t2 + 2), 0.5 * (-3 * t3 + 4 * t2 + t), 0.5 * (t3 - t2)]; }), one = [0, 1, 0, 0];
  const mid = (i, j, s, t) => {
    const A = s ? CR[s - 1] : one, B = t ? CR[t - 1] : one, v = nv++, o = v * 3; let x = 0, y = 0, z = 0, dx = 0, dy = 0, dz = 0;
    for (let b = 0; b < 4; b++) if (B[b]) for (let a = 0; a < 4; a++) if (A[a]) { const w = A[a] * B[b], k = at(clamp(i + a - 1, 0, nx - 1), clamp(j + b - 1, 0, nz - 1)) * 3; x += w * bp[k]; y += w * bp[k + 1]; z += w * bp[k + 2]; dx += w * dir[k]; dy += w * dir[k + 1]; dz += w * dir[k + 2]; }
    wp[o] = x; wp[o + 1] = y; wp[o + 2] = z; const k = at(i, j), fs = s / PG_N, ft = t / PG_N, k1 = s ? k + 1 : k, k2 = t ? k + nx : k, k3 = s ? k2 + 1 : k2;
    // (where sand meets stone the curve would cut the corner at the foot of the stone: there the formula itself is asked)
    if (U[i] < -2.8 && U[i] > -33 && min(am[k], am[k1], am[k2], am[k3]) < 0.5) wp[o + 1] = pmFloor(x, z);
    move(v, dx, dy, dz, (am[k] * (1 - fs) + am[k1] * fs) * (1 - ft) + (am[k2] * (1 - fs) + am[k3] * fs) * ft); return v;
  };
  const eh = new Uint32Array(NB), ev = new Uint32Array(NB); // the first of the two points on the edge to the next point along q, and along z (0: none)
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = at(i, j), f = fine[k], l = i > 0 && fine[k - 1], d = j > 0 && fine[k - nx];
    if (i < nx - 1 && (f || d)) { eh[k] = mid(i, j, 1, 0); mid(i, j, 2, 0); }
    if (j < nz - 1 && (f || l)) { ev[k] = mid(i, j, 0, 1); mid(i, j, 0, 2); }
  }
  // --- the triangles, in pairs (the engine counts them so), with the cell of each pair
  let ib = new Uint32Array((NB + nf * 8 + nf * 6) * 6), ni = 0;
  const quad = (a, b, c, d) => {
    // (cut along the shorter way across)
    const p = a * 3, q = b * 3, r = c * 3, s = d * 3, e = hypot(wp[p] - wp[s], wp[p + 1] - wp[s + 1], wp[p + 2] - wp[s + 2]), f = hypot(wp[q] - wp[r], wp[q + 1] - wp[r + 1], wp[q + 2] - wp[r + 2]);
    if (e <= f) { ib[ni] = a; ib[ni + 1] = c; ib[ni + 2] = d; ib[ni + 3] = a; ib[ni + 4] = d; ib[ni + 5] = b; } else { ib[ni] = a; ib[ni + 1] = c; ib[ni + 2] = b; ib[ni + 3] = b; ib[ni + 4] = c; ib[ni + 5] = d; }
    ni += 6;
  };
  const g = new Uint32Array(16);
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = at(i, j), b = a + 1, c = a + nx, d = c + 1;
    if (fine[a]) {
      g[0] = a; g[3] = b; g[12] = c; g[15] = d; g[1] = eh[a]; g[2] = eh[a] + 1; g[13] = eh[c]; g[14] = eh[c] + 1; g[4] = ev[a]; g[8] = ev[a] + 1; g[7] = ev[b]; g[11] = ev[b] + 1;
      g[5] = mid(i, j, 1, 1); g[6] = mid(i, j, 2, 1); g[9] = mid(i, j, 1, 2); g[10] = mid(i, j, 2, 2);
      for (let t = 0; t < 3; t++) for (let s = 0; s < 3; s++) { const k = s + 4 * t; quad(g[k], g[k + 1], g[k + 4], g[k + 5]); }
    } else if (eh[a] || eh[c] || ev[a] || ev[b]) {
      // (round it, from a along z: every point there is on its edge; then a fan from its middle)
      const R = [a]; if (ev[a]) R.push(ev[a], ev[a] + 1); R.push(c); if (eh[c]) R.push(eh[c], eh[c] + 1); R.push(d); if (ev[b]) R.push(ev[b] + 1, ev[b]); R.push(b); if (eh[a]) R.push(eh[a] + 1, eh[a]);
      const m = nv++; for (let n = 0; n < 3; n++) wp[m * 3 + n] = (bp[a * 3 + n] + bp[b * 3 + n] + bp[c * 3 + n] + bp[d * 3 + n]) / 4;
      for (let n = 0; n < R.length; n++) { ib[ni++] = m; ib[ni++] = R[n]; ib[ni++] = R[(n + 1) % R.length]; }
    } else quad(a, b, c, d);
  }
  // (the points of the net that are reef are moved last: until here the points between were laid by where they were)
  for (let k = 0; k < NB; k++) if (am[k] > 0) move(k, dir[k * 3], dir[k * 3 + 1], dir[k * 3 + 2], am[k]);
  // --- the blocks of the slope, each a closed body of its own in the same mesh: what its planes leave, its edges rounded, with the
  // heads of the reef on the sides that were its surface and the plain break on the others. They stand in the mud, and it is dark round their foot
  for (let n = 0; n < PM_BLOCKS.length; n++) {
    const B = PM_BLOCKS[n], K = clamp(round(B.L / 0.12), 9, 24), [cx, cy, cz] = B.c, side = pmHash(n, 3, 77) * TAU, v0 = nv, key = new Map(), X = [];
    // (ten more breaks, each a fifth of the way in: they take the corners off, or one of them would stand there like a die on its point)
    for (let k = 0; k < 10; k++) { const t = TAU * (k * 0.618 + 0.2 * pmHash(n, k, 83)), y = -0.9 + 0.19 * k + 0.1 * pmHash(n, k, 84), e = sqrt(1 - y * y), x = e * cos(t), z = e * sin(t); let s = 0; for (const p of B.P) { const d = (x * p[0] + y * p[1] + z * p[2]) / p[3]; if (d > 0) s += pow(d, 16); } X.push([x, y, z, pow(s, -1 / 16) * (0.74 + 0.14 * pmHash(n, k, 85))]); }
    const pt = (x, y, z) => {
      const id = round(x * 1e4) + ',' + round(y * 1e4) + ',' + round(z * 1e4); let v = key.get(id); if (v !== undefined) return v; key.set(id, v = nv++);
      const l = hypot(x, y, z); x /= l; y /= l; z /= l; let s = 0; for (const p of B.P) { const d = (x * p[0] + y * p[1] + z * p[2]) / p[3]; if (d > 0) s += pow(d, 16); }
      for (const p of X) { const d = (x * p[0] + y * p[1] + z * p[2]) / p[3]; if (d > 0) s += pow(d, 16); }
      let r = pow(s, -1 / 16), px = cx + x * r, py = cy + y * r, pz = cz + z * r; const own = sstep(-0.3, 0.3, x * cos(side) + z * sin(side) + 0.6 * y);
      const h = min(pgBody(px * 2.1, py * 2.1, pz * 2.1, 0.3) * (0.1 + 0.4 * own), 0.2 * r), rough = 0.05 * (fbm(px * 2.2 + 50, py * 2.2, pz * 2.2, 3) - 0.1); r -= h + max(rough, 0);
      wp[v * 3] = cx + x * r; wp[v * 3 + 1] = cy + y * r; wp[v * 3 + 2] = cz + z * r; ao[v] = (1 - 0.7 * own * PG_CAV) * mix(0.35, 1, sstep(-0.05, 0.35, wp[v * 3 + 1] - pmFloor(wp[v * 3], wp[v * 3 + 2]))); return v;
    };
    if (ni + 36 * K * K > ib.length) { const t = new Uint32Array(ib.length + 36 * K * K * (PM_BLOCKS.length - n)); t.set(ib); ib = t; }
    for (let f = 0; f < 6; f++) for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) {
      const c = (s, t) => { const u = Math.tan((2 * s / K - 1) * PI / 4), w = Math.tan((2 * t / K - 1) * PI / 4); return f === 0 ? pt(1, u, w) : f === 1 ? pt(-1, w, u) : f === 2 ? pt(w, 1, u) : f === 3 ? pt(u, -1, w) : f === 4 ? pt(u, w, 1) : pt(w, u, -1); };
      quad(c(i, j), c(i, j + 1), c(i + 1, j), c(i + 1, j + 1));
    }
    // (the mud round it lies in its shade)
    const o = B.L * 0.5; for (let k = 0; k < NB; k++) { const dx = bp[k * 3] - cx; if (dx > 4 || dx < -4) continue; const dz = bp[k * 3 + 2] - cz; if (dz > 4 || dz < -4) continue; let e = -9; for (const p of B.P) e = max(e, dx * p[0] + (bp[k * 3 + 1] - cy) * p[1] + dz * p[2] - p[3]); ao[k] *= mix(0.45, 1, sstep(0, 0.45, e)); }
  }
  // --- the way each point faces: the mean of its triangles
  let wn = new Float32Array(nv * 3);
  for (let t = 0; t < ni; t += 3) {
    const a = ib[t] * 3, b = ib[t + 1] * 3, c = ib[t + 2] * 3, ux = wp[b] - wp[a], uy = wp[b + 1] - wp[a + 1], uz = wp[b + 2] - wp[a + 2], vx = wp[c] - wp[a], vy = wp[c + 1] - wp[a + 1], vz = wp[c + 2] - wp[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    wn[a] += x; wn[a + 1] += y; wn[a + 2] += z; wn[b] += x; wn[b + 1] += y; wn[b + 2] += z; wn[c] += x; wn[c + 1] += y; wn[c + 2] += z;
  }
  // --- where the stone bends sharply, its triangles of 7 cm would show as the corners of a polygon against the water: there an edge is cut in
  // two, and the new point laid on the round between the ways its two ends face, a little rough. Twice where it bends most, down to 3 cm. What is done
  // to an edge follows from its two ends alone, so both its triangles do the same and no gap opens
  {
    let wp2 = new Float32Array(nv * 3 + 2400000), wn2 = new Float32Array(wp2.length), ao2 = new Float32Array(wp2.length / 3), n2 = nv, out = new Uint32Array(ni + 4800000), no = 0; wp2.set(wp.subarray(0, nv * 3)); ao2.set(ao.subarray(0, nv));
    for (let k = 0; k < nv; k++) { const o = k * 3, l = hypot(wn[o], wn[o + 1], wn[o + 2]) || 1; wn2[o] = wn[o] / l; wn2[o + 1] = wn[o + 1] / l; wn2[o + 2] = wn[o + 2] / l; }
    // (only where it stands out: in a crease no corner shows. And an edge that runs up or down between two ends which both face along it is a step:
    // there the stone bends twice within one triangle. And none that is steep stays longer than 14 cm: where the stone is pulled out it would be a straight blade)
    const bent = (a, b, len) => { a *= 3; b *= 3; const x = wp2[a] - wp2[b], y = wp2[a + 1] - wp2[b + 1], z = wp2[a + 2] - wp2[b + 2], l = x * x + y * y + z * z; if (l < len * len || ao2[a / 3] + ao2[b / 3] < 1.1) return false; if (wn2[a] * wn2[b] + wn2[a + 1] * wn2[b + 1] + wn2[a + 2] * wn2[b + 2] < 0.94) return x * (wn2[a] - wn2[b]) + y * (wn2[a + 1] - wn2[b + 1]) + z * (wn2[a + 2] - wn2[b + 2]) > 0; if (l > 0.02 && y * y > 0.5 * l) return true; if (l < 0.0064) return false; const d = x * (wn2[a] + wn2[b]) + y * (wn2[a + 1] + wn2[b + 1]) + z * (wn2[a + 2] + wn2[b + 2]); return d * d > 1.5 * l; };
    const cut = new Uint8Array(wp2.length / 3); // the points of what was cut: the way they face is worked out again below
    const half = (a, b) => {
      const v = n2++, o = v * 3; ao2[v] = (ao2[a] + ao2[b]) / 2; a *= 3; b *= 3;
      const x = (wp2[a] + wp2[b]) / 2, y = (wp2[a + 1] + wp2[b + 1]) / 2, z = (wp2[a + 2] + wp2[b + 2]) / 2, da = (x - wp2[a]) * wn2[a] + (y - wp2[a + 1]) * wn2[a + 1] + (z - wp2[a + 2]) * wn2[a + 2], db = (x - wp2[b]) * wn2[b] + (y - wp2[b + 1]) * wn2[b + 1] + (z - wp2[b + 2]) * wn2[b + 2];
      let nx = wn2[a] + wn2[b], ny = wn2[a + 1] + wn2[b + 1], nz = wn2[a + 2] + wn2[b + 2]; const l = hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const r = 0.010 * sin(41 * x + 23 * z) * sin(37 * y - 29 * x + 2) + 0.007 * sin(83 * z + 61 * y) * sin(71 * x + 1);
      wp2[o] = x - 0.4 * (da * wn2[a] + db * wn2[b]) + nx * r; wp2[o + 1] = y - 0.4 * (da * wn2[a + 1] + db * wn2[b + 1]) + ny * r; wp2[o + 2] = z - 0.4 * (da * wn2[a + 2] + db * wn2[b + 2]) + nz * r; wn2[o] = nx; wn2[o + 1] = ny; wn2[o + 2] = nz; return v;
    };
    const put = (a, b, c, lv) => {
      if (lv < 2 && n2 * 3 < wp2.length - 99 && no < out.length - 99) {
        const len = lv ? 0.028 : 0.045, p = bent(a, b, len), q = bent(b, c, len), r = bent(c, a, len);
        if (p || q || r) {
          cut[a] = cut[b] = cut[c] = 1;
          const d = p ? half(a, b) : 0, e = q ? half(b, c) : 0, f = r ? half(c, a) : 0, L = lv + 1;
          if (p && q && r) { put(a, d, f, L); put(d, b, e, L); put(f, e, c, L); put(d, e, f, L); } else if (p && q) { put(d, b, e, L); put(a, d, e, L); put(a, e, c, L); } else if (q && r) { put(e, c, f, L); put(b, e, f, L); put(b, f, a, L); } else if (r && p) { put(f, a, d, L); put(c, f, d, L); put(c, d, b, L); }
          else if (p) { put(a, d, c, L); put(d, b, c, L); } else if (q) { put(b, e, a, L); put(e, c, a, L); } else { put(c, f, b, L); put(f, a, b, L); } return;
        }
      }
      out[no++] = a; out[no++] = b; out[no++] = c;
    };
    for (let t = 0; t < ni; t += 3) {
      const a = ib[t], x = wp[a * 3], z = wp[a * 3 + 2]; if (abs(z) > HALF || ao[a] > 0.995 && ao[ib[t + 1]] > 0.995 && ao[ib[t + 2]] > 0.995 || abs(x) > 40) { out[no++] = a; out[no++] = ib[t + 1]; out[no++] = ib[t + 2]; } else put(a, ib[t + 1], ib[t + 2], 0);
    }
    if (no % 6) { out[no++] = 0; out[no++] = 0; out[no++] = 0; }
    for (let k = 0; k < n2; k++) if (k >= nv || cut[k]) { cut[k] = 1; wn2[k * 3] = wn2[k * 3 + 1] = wn2[k * 3 + 2] = 0; }
    for (let t = 0; t < no; t += 3) {
      const a = out[t], b = out[t + 1], c = out[t + 2]; if (!(cut[a] | cut[b] | cut[c])) continue; const A = a * 3, B = b * 3, C = c * 3, ux = wp2[B] - wp2[A], uy = wp2[B + 1] - wp2[A + 1], uz = wp2[B + 2] - wp2[A + 2], vx = wp2[C] - wp2[A], vy = wp2[C + 1] - wp2[A + 1], vz = wp2[C + 2] - wp2[A + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      if (cut[a]) { wn2[A] += nx; wn2[A + 1] += ny; wn2[A + 2] += nz; } if (cut[b]) { wn2[B] += nx; wn2[B + 1] += ny; wn2[B + 2] += nz; } if (cut[c]) { wn2[C] += nx; wn2[C + 1] += ny; wn2[C + 2] += nz; }
    }
    PG_MORE = [nv, n2, ni / 3, no / 3]; if ((ni / 3) & 1) { ib[ni] = ib[ni + 1] = ib[ni + 2] = 0; ni += 3; } T.far = { ib: ib.subarray(0, ni) }; wp = wp2; wn = wn2; ao = ao2; ib = out; nv = n2; ni = no;
  }
  // --- packed as the engine packs it: 16 bytes a point, the pairs of triangles sorted into the culling cells by their first point
  const vb = new ArrayBuffer(nv * 16), vf = new Float32Array(vb), v8 = new Int8Array(vb);
  for (let k = 0; k < nv; k++) {
    const o = k * 3, l = hypot(wn[o], wn[o + 1], wn[o + 2]) || 1;
    vf[k * 4] = wp[o]; vf[k * 4 + 1] = wp[o + 1]; vf[k * 4 + 2] = wp[o + 2];
    v8[k * 16 + 12] = round((wn[o] /= l) * 127); v8[k * 16 + 13] = round((wn[o + 1] /= l) * 127); v8[k * 16 + 14] = round((wn[o + 2] /= l) * 127); v8[k * 16 + 15] = round(clamp(ao[k], 0, 1) * 127);
  }
  // (cells of 3 m, and the same for the list as it was before the edges were cut, which is enough from PG_FAR metres on: what was cut moved by half a
  // centimetre at the most)
  const G = CELLS * PG_CELLS, cell = (v) => clamp(floor((v + 192) / (CELLW / PG_CELLS)), 0, G - 1), sorted = (ib, ni, first) => {
    const np = ni / 6, cellK = new Uint16Array(np), start = new Uint32Array(G * G + 1), lo = new Float32Array(G * G).fill(1e9), hi = new Float32Array(G * G).fill(-1e9);
    for (let p = 0; p < np; p++) {
      const a = ib[p * 6] * 3, c = cellK[p] = cell(wp[a]) + G * cell(wp[a + 2]); start[c + 1]++;
      for (let n = 0; n < 6; n++) { const y = wp[ib[p * 6 + n] * 3 + 1]; if (y < lo[c]) lo[c] = y; if (y > hi[c]) hi[c] = y; }
    }
    for (let c = 0; c < G * G; c++) start[c + 1] += start[c];
    const out = new Uint32Array(ni), fill = start.slice();
    for (let p = 0; p < np; p++) { const o = fill[cellK[p]]++ * 6, e = p * 6; for (let n = 0; n < 6; n++) out[o + n] = ib[e + n]; }
    for (let c = 0; c <= G * G; c++) start[c] += first; return { ib: out, start, lo, hi, cells: PG_CELLS };
  };
  T.far = sorted(T.far.ib, T.far.ib.length, ni / 6); T.lodFrom = PG_FAR; T.rays = 7;
  Object.assign(T, sorted(ib, ni, 0), { vb, nv, wp: wp.slice(0, nv * 3), wn: wn.slice(0, nv * 3), ao });
}
