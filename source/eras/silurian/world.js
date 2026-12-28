// ============================================================================
// silurian: what is drawn, and where it stands (load-time only)
// ============================================================================
// The kinds are drawn in the order they are declared (see kind() in engine/tools.js).
// Step 1 of docs/briefs/silurian-plan.md is the place with nothing alive: besides the floor itself only the stone
// the reef sheds. Blocks and rubble of reef stone, and grit.
// Where what lies:
//   blocks (STONE)   a rubble apron at the foot of the reef's slope in the lagoon; cobbles along the walls of the
//                    channels; blocks of up to 1.6 m on the shoulders and at the foot of the fore reef; a few at
//                    the feet of the headlands; single stones on the open mud, fewer towards the shore
//   grit (GRIT)      thick in the apron, in the channels and on the fore reef, thin on the open mud of the lagoon
//                    (which the animals of steps 5 and 6 will fill)
// All of it thins out over the 15 m beyond the edge of the sea (seaOut in era.js).
const stone = (sd, sub, det) => () => meshChunk(sd, sub, det).build();
const STONE = [4, 15, 27].map((sd) => kind({ solid: 1, shadow: 1, cells: 1, far: 70, lodFrom: 25, mesh: stone(sd, 3), lod: stone(sd, 2, 1) }));
const GRIT = kind({ solid: 1, shadow: 1, cells: 1, far: 25, mesh: stone(9, 1) });

function makeWorld(W) {
  const { T, Dw, cellOf, nearFly, nearPose } = W;
  // life and stone are dense in the sea and thin out over the 15 m beyond its edge
  const thin = (x, z) => 1 - sstep(0, 15, seaOut(x, z));
  // the foot field: a soft splat under every stone, summed here and written to the ground map's red byte below;
  // look.js darkens the ground there (mud and rock: a stone whose ground has no shade under it seems to hang in
  // the water) and on the mud tilts the light as if it were drawn up against the foot
  const FOOT = new Float32Array(512 * 512);
  const foot = (x, z, r, amt) => {
    const u = (x / 384 + 0.5) * 512 - 0.5, v = (z / 384 + 0.5) * 512 - 0.5, R = (r + 0.8) / 0.75;
    const i0 = max(0, floor(u - R) + 1), i1 = min(511, floor(u + R)), j0 = max(0, floor(v - R) + 1), j1 = min(511, floor(v + R));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const d = hypot(i - u, j - v) / R;
      if (d < 1) FOOT[i + 512 * j] += amt * (1 - d) * (1 - d);
    }
  };
  const footAt = (x, z) => FOOT[((x / 384 + 0.5) * 512 | 0) + 512 * ((z / 384 + 0.5) * 512 | 0)];
  // Both scatters go over the terrain's own vertices and set down what the place calls for, each piece scattered
  // over the third of a metre round its vertex: a random pick of vertices could never lay two pieces closer than
  // the grid of the density field, 0.75 m.
  // The ground under a piece is the drawn ground: of the triangles that meet at its vertex the one it lies over
  // (on lumpy rock the tangent plane of the vertex is up to a hand's breadth off, and a pebble hung in the water).
  // NB, NA: for every vertex its triangles, as places in the index buffer
  const NV = T.wp.length / 3, NB = new Int32Array(NV + 1), NA = new Int32Array(T.ib.length);
  for (let q = 0; q < T.ib.length; q++) NB[T.ib[q] + 1]++;
  for (let v = 0; v < NV; v++) NB[v + 1] += NB[v];
  { const at = NB.slice(0, NV); for (let q = 0; q < T.ib.length; q++) NA[at[T.ib[q]]++] = q - q % 3; }
  // (y0: the height the tangent plane says: of two triangles over each other the nearer to it counts. On steep
  // rock the triangles of a vertex are short and may not reach the place: then a ray straight down finds the
  // ground, and where even that finds none there is no piece. Without this one piece of grit in twenty hung up to
  // 0.9 m over the rock)
  const drawnAt = (k, x, z, y0) => {
    const wp = T.wp, v = k / 3; let best = NaN, bd = 1e9;
    for (let n = NB[v]; n < NB[v + 1]; n++) {
      const q = NA[n], a = T.ib[q] * 3, b = T.ib[q + 1] * 3, c = T.ib[q + 2] * 3;
      const e1x = wp[b] - wp[a], e1z = wp[b + 2] - wp[a + 2], e2x = wp[c] - wp[a], e2z = wp[c + 2] - wp[a + 2], det = e1x * e2z - e1z * e2x;
      if (abs(det) < 1e-9) continue;
      const u = ((x - wp[a]) * e2z - (z - wp[a + 2]) * e2x) / det, w = (e1x * (z - wp[a + 2]) - e1z * (x - wp[a])) / det;
      if (u < -1e-4 || w < -1e-4 || u + w > 1.0001) continue;
      const y = wp[a + 1] + u * (wp[b + 1] - wp[a + 1]) + w * (wp[c + 1] - wp[a + 1]);
      if (abs(y - y0) < bd) { bd = abs(y - y0); best = y; }
    }
    if (best === best) return best;
    const h = W.hitDrawn(x, y0 + 1, z, 0, -1, 0, 2.5);
    return h < 0 ? NaN : y0 + 1 - h;
  };
  // --- blocks and rubble of reef stone, on nearly level ground so that the whole stone sits, sunk in a little
  rseed(1);
  for (let k = 0; k < T.wp.length; k += 3) {
    const vx = T.wp[k], vy = T.wp[k + 1], vz = T.wp[k + 2], ny = T.wn[k + 1];
    if (vy > -0.5 || ny < 0.8 || seaOut(vx, vz) > 15) continue;
    const q = vx - sgReefX(vz), rk = sgRock(vx, vz), a = vx - sgShoreX(vz);
    // (ql: the same counted from the foot of the reef's slope, which stands in and out along the reef)
    const ql = q - sgLobe(vz);
    // how likely a stone is here, and how large it may be
    let p = 0.012 * sstep(-34, -9, q), big = 0.3;
    if (ql > -11 && ql < -5.5) { p = max(p, 0.55 * sstep(-11, -7.4, ql)); big = 0.5; }
    if (ql > -5.5 && q < 3) { p = max(p, rk > 0 && rk < 0.75 ? 0.3 : 0.06); big = 0.3; }
    if (q >= 3) { p = 0.3 * sstep(0.8, 0.93, ny) + 0.1; big = q > 22 ? 1.6 : 1.1; }
    if (a < 10 && rk > 0 && rk < 0.6) { p = max(p, 0.3); big = 0.4; }
    // stones lie in heaps with bare ground between them, not evenly strewn
    p = min(p * (0.25 + 2.1 * sstep(0.42, 0.62, fbm(vx * 0.33, 7.3, vz * 0.33, 2))), 0.9);
    if (rnd() > p * thin(vx, vz)) continue;
    const dx = rr(-0.37, 0.37), dz = rr(-0.37, 0.37), x = vx + dx, z = vz + dz, y = drawnAt(k, x, z, vy - (T.wn[k] * dx + T.wn[k + 2] * dz) / ny);
    if (!(y === y)) continue;
    const sc = 0.05 + big * pow(rnd(), 2.4), qt = qRand(), e = sc * 0.7;
    if (nearFly(x, y, z, 1.6 + sc) || nearPose(x, z, 1.2 + sc)) continue;
    // there has to be ground under it on all four sides: no stone hangs over an edge
    if (Dw(x + e, y - sc * 0.35, z) <= 0 || Dw(x - e, y - sc * 0.35, z) <= 0 || Dw(x, y - sc * 0.35, z + e) <= 0 || Dw(x, y - sc * 0.35, z - e) <= 0) continue;
    // it lies sunk by a fifth to two fifths of its half height, and the ground round its foot is darker (look.js)
    STONE[rnd() * 3 | 0].at[cellOf(x, z)].push(x, y - sc * rr(0.18, 0.42), z, sc, qt[0], qt[1], qt[2], qt[3], 1, rnd(), 0, 0);
    foot(x, z, sc, rk < 0.5 ? 0.55 : 0.8);
  }
  // --- grit: bits of broken reef stone, in the apron, in the channels and all over the fore reef, gathered
  // against the stones, and thin on the open mud
  rseed(2);
  for (let k = 0; k < T.wp.length; k += 3) {
    const vx = T.wp[k], vy = T.wp[k + 1], vz = T.wp[k + 2], ny = T.wn[k + 1];
    if (vy > -0.5 || ny < 0.8 || seaOut(vx, vz) > 15) continue;
    const q = vx - sgReefX(vz);
    let p = 0.02 + 0.1 * sstep(-22, -10, q);
    if (q > -12) p = 0.2 + 0.8 * sstep(-12, -8, q);
    if (q > 3) p = 0.7;
    p = min(p * (0.3 + 1.6 * sstep(0.4, 0.62, fbm(vx * 0.45 + 9, 3.1, vz * 0.45, 2))) + 0.6 * min(footAt(vx, vz), 1), 1) * thin(vx, vz);
    for (let n = 0; n < 8; n++) {
      if (rnd() > p) continue;
      const dx = rr(-0.37, 0.37), dz = rr(-0.37, 0.37), x = vx + dx, z = vz + dz, y = drawnAt(k, x, z, vy - (T.wn[k] * dx + T.wn[k + 2] * dz) / ny);
      if (!(y === y)) continue;
      const sc = 0.012 + 0.09 * pow(rnd(), 2.6), qt = qRand();
      if (Dw(x, y - 0.2, z) <= 0) continue;
      GRIT.at[cellOf(x, z)].push(x, y - sc * 0.35, z, sc, qt[0], qt[1], qt[2], qt[3], 1, rnd(), 25, 0);
    }
  }
  // --- ground map (512 x 512 over the world): red how firmly a stone stands on this patch of ground (the foot field)
  // and alpha how much of the floor is rock, both for look.js; blue the share of lagoon water at the place (the
  // second water of water.js: all of it 5 m inside the middle of the reef ridge, none 5 m outside, as ERA.tick
  // says it for the camera), which the engine reads for the haze and the light of everything it draws
  for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) {
    const x = (i + 0.5) / 512 * 384 - 192, z = (j + 0.5) / 512 * 384 - 192, o = (i + 512 * j) * 4;
    W.gm[o] = min(255, FOOT[i + 512 * j] * 255); W.gm[o + 1] = 0; W.gm[o + 2] = 255 * sstep(5, -5, x - sgReefX(z));
    W.gm[o + 3] = sgRock(x, z) * 255;
  }
  // --- the drifting specks of lime mud: 50,000 in a box of 16 m (SNOWB in water.js). Most of that box lies over
  // the surface or under the floor; what is in the 1 to 6 m of the lagoon is thick, and outside the reef four in
  // five are taken away (snowThin)
  rseed(3);
  W.snow(50000);
}
