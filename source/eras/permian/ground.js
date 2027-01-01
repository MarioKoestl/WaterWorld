// ============================================================================
// permian: the ground as it is drawn (load-time only)
// ============================================================================
// The engine draws the ground from a grid of 0.75 m: too coarse for a wall with ledges, and a smooth floor it draws
// about 0.15 m times its bend off, while the sand of this era has to be drawn to 5 mm. But the floor is nothing but a
// formula (floor.js), without anything that hangs over. So its mesh is made from the formula, as in the
// Carboniferous. Its rows follow the winding rim: one line of points is always the same distance from it, so the
// edge of the reef is a line of points and never a saw across them, and the points can stand close where the wall is
// (0.1 m) and further apart on the sand (0.22 m) and down the slope (0.3 m). Beyond the sea the player swims they stand
// further and further apart, up to where the haze has closed. Each point lies on the formula; between two
// points the flat triangle is off by the bend times the square of their distance over eight.
// It is put in the place of the engine's mesh before that goes to the graphics card, in the engine's own form
// (buildTerrain in tools.js). The player is kept off the ground by the density, which has the same formula. Step 2 of
// the plan makes the body of the reef out of this mesh
function pmGround(T) {
  // the distances from the rim, along x: [up to, in steps of]. Outside, the steps grow up to 1.4 m (the engine
  // cuts the ground into cells to leave out what is behind the camera, with 1.5 m to spare)
  const grow = (L, step, out) => { for (let d = step, a = 0; a < out; a += d) { d = min(d * 1.2, 1.4); L.push(L[L.length - 1] + d); L.unshift(L[0] - d); } return L; };
  const U = [-33];
  for (const [to, d] of [[-3, 0.22], [7, 0.1], [14, 0.2], [47, 0.3]]) { const a = U[U.length - 1], n = Math.ceil((to - a) / d - 1e-6); for (let i = 1; i <= n; i++) U.push(a + (to - a) * i / n); }
  for (let d = 0.22, a = 0; a < 62; a += d) { d = min(d * 1.2, 1.4); U.unshift(U[0] - d); }
  for (let d = 0.3; U[U.length - 1] < 66;) { d = min(d * 1.2, 1.4); U.push(U[U.length - 1] + d); }
  const Z = [], half = SEA[3] + 4, m = Math.ceil(2 * half / 0.2);
  for (let j = 0; j <= m; j++) Z.push(SEA[1] - half + 2 * half * j / m);
  grow(Z, 0.2, 72);
  const nx = U.length, nz = Z.length, nv = nx * nz;
  const wp = new Float32Array(nv * 3), wn = new Float32Array(nv * 3), vb = new ArrayBuffer(nv * 16), vf = new Float32Array(vb), v8 = new Int8Array(vb);
  const e = 0.04;
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0, z = Z[j], r = pmRimX(z); i < nx; i++, k++) {
    const x = r + U[i], y = pmFloor(x, z);
    let a = (pmFloor(x - e, z) - pmFloor(x + e, z)) / (2 * e), b = (pmFloor(x, z - e) - pmFloor(x, z + e)) / (2 * e);
    const l = 1 / hypot(a, 1, b);
    wp[k * 3] = vf[k * 4] = x; wp[k * 3 + 1] = vf[k * 4 + 1] = y; wp[k * 3 + 2] = vf[k * 4 + 2] = z;
    wn[k * 3] = a *= l; wn[k * 3 + 1] = l; wn[k * 3 + 2] = b *= l;
    v8[k * 16 + 12] = round(a * 127); v8[k * 16 + 13] = round(l * 127); v8[k * 16 + 14] = round(b * 127); v8[k * 16 + 15] = 127;
  }
  // the squares, each cut along the diagonal that keeps closer to the formula in its middle, sorted into the cells
  // by their middles
  const nq = (nx - 1) * (nz - 1), key = new Uint8Array(nq), start = new Uint32Array(CELLS * CELLS + 1);
  const lo = new Float32Array(CELLS * CELLS).fill(1e9), hi = new Float32Array(CELLS * CELLS).fill(-1e9);
  const cell = (v) => clamp(floor((v + 192) / CELLW), 0, CELLS - 1);
  for (let j = 0, q = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++, q++) {
    const a = i + nx * j, c = key[q] = cell((wp[a * 3] + wp[(a + nx + 1) * 3]) / 2) + CELLS * cell((Z[j] + Z[j + 1]) / 2); start[c + 1]++;
    for (const v of [a, a + 1, a + nx, a + nx + 1]) { const y = wp[v * 3 + 1]; if (y < lo[c]) lo[c] = y; if (y > hi[c]) hi[c] = y; }
  }
  for (let c = 0; c < CELLS * CELLS; c++) start[c + 1] += start[c];
  const ib = new Uint32Array(nq * 6), fill = start.slice();
  for (let j = 0, q = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++, q++) {
    const a = i + nx * j, b = a + 1, c = a + nx, d = c + 1, o = fill[key[q]]++ * 6, Y = (v) => wp[v * 3 + 1];
    const f = (s, t) => abs((Y(s) + Y(t)) / 2 - pmFloor((wp[s * 3] + wp[t * 3]) / 2, (Z[j] + Z[j + 1]) / 2));
    ib.set(f(a, d) <= f(b, c) ? [a, c, d, a, d, b] : [a, c, b, b, c, d], o);
  }
  T.vb = vb; T.ib = ib; T.nv = nv; T.wp = wp; T.wn = wn; T.start = start; T.lo = lo; T.hi = hi;
}
