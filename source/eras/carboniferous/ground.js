// ============================================================================
// carboniferous: the ground as it is drawn (load-time only)
// ============================================================================
// The engine draws the ground from a grid of 0.75 m, and such a grid cannot show the bank of a channel two metres
// wide: it draws a bend about 0.15 m times its sharpness off, and the floor of this era has to be drawn to 5 mm, or
// an animal on the bank sinks in or floats. But the floor is nothing but a formula (floor.js), without rock and
// without anything that hangs over. So its mesh is made from the formula: rows of points 0.18 m apart in the sea
// the player swims, further and further apart beyond it, up to where the haze has long closed (nothing is seen
// 45 m beyond the edge of the sea, so nothing is drawn there). Each point lies on the formula; between two points
// the flat triangle is off by the bend times the square of their distance over eight, 4 mm on the sharpest bank.
// It is put in the place of the engine's mesh before that goes to the graphics card, in the engine's own form
// (buildTerrain in tools.js). The player is still kept off the ground by the density, which has the same formula
function cbGround(T) {
  // the lines of the grid: from lo to hi in even steps of FS, outside in steps that grow up to 1.4 m (the engine
  // cuts the ground into cells to leave out what is behind the camera, with 1.5 m to spare)
  const FS = 0.18, OUT = 45;
  const lines = (lo, hi) => {
    const n = Math.ceil((hi - lo) / FS), L = [];
    for (let i = 0; i <= n; i++) L.push(lo + i * FS);
    for (let d = FS, a = 0; a < OUT; a += d) { d = min(d * 1.25, 1.4); L.push(L[L.length - 1] + d); L.unshift(L[0] - d); }
    return L;
  };
  const X = lines(-32.5, SEA[0] + SEA[2] + 4), Z = lines(SEA[1] - SEA[3] - 4, SEA[1] + SEA[3] + 4), nx = X.length, nz = Z.length, nv = nx * nz;
  const wp = new Float32Array(nv * 3), wn = new Float32Array(nv * 3), vb = new ArrayBuffer(nv * 16), vf = new Float32Array(vb), v8 = new Int8Array(vb);
  const e = 0.04;
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) {
    const x = X[i], z = Z[j], y = cbFloor(x, z);
    let a = (cbFloor(x - e, z) - cbFloor(x + e, z)) / (2 * e), b = (cbFloor(x, z - e) - cbFloor(x, z + e)) / (2 * e);
    const l = 1 / hypot(a, 1, b);
    wp[k * 3] = vf[k * 4] = x; wp[k * 3 + 1] = vf[k * 4 + 1] = y; wp[k * 3 + 2] = vf[k * 4 + 2] = z;
    wn[k * 3] = a *= l; wn[k * 3 + 1] = l; wn[k * 3 + 2] = b *= l;
    v8[k * 16 + 12] = round(a * 127); v8[k * 16 + 13] = round(l * 127); v8[k * 16 + 14] = round(b * 127); v8[k * 16 + 15] = 127;
  }
  // the squares, each cut along the diagonal that keeps closer to the formula in its middle, sorted into the cells
  const nq = (nx - 1) * (nz - 1), key = new Uint8Array(nq), start = new Uint32Array(CELLS * CELLS + 1);
  const lo = new Float32Array(CELLS * CELLS).fill(1e9), hi = new Float32Array(CELLS * CELLS).fill(-1e9);
  const cell = (v) => clamp(floor((v + 192) / CELLW), 0, CELLS - 1);
  for (let j = 0, q = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++, q++) {
    const c = key[q] = cell(X[i]) + CELLS * cell(Z[j]), a = i + nx * j; start[c + 1]++;
    for (const v of [a, a + 1, a + nx, a + nx + 1]) { const y = wp[v * 3 + 1]; if (y < lo[c]) lo[c] = y; if (y > hi[c]) hi[c] = y; }
  }
  for (let c = 0; c < CELLS * CELLS; c++) start[c + 1] += start[c];
  const ib = new Uint32Array(nq * 6), fill = start.slice();
  for (let j = 0, q = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++, q++) {
    const a = i + nx * j, b = a + 1, c = a + nx, d = c + 1, m = cbFloor((X[i] + X[i + 1]) / 2, (Z[j] + Z[j + 1]) / 2), o = fill[key[q]]++ * 6;
    const ad = abs((wp[a * 3 + 1] + wp[d * 3 + 1]) / 2 - m) <= abs((wp[b * 3 + 1] + wp[c * 3 + 1]) / 2 - m);
    ib.set(ad ? [a, c, d, a, d, b] : [a, c, b, b, c, d], o);
  }
  T.vb = vb; T.ib = ib; T.nv = nv; T.wp = wp; T.wn = wn; T.start = start; T.lo = lo; T.hi = hi;
}
