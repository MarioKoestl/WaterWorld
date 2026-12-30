// ============================================================================
// silurian: the body of the reef, in the ground itself (step 2c of docs/briefs/silurian-plan.md)
// ============================================================================
// A reef is one grown body, not a wall with stones on it. The density field of the engine has a grid of 0.75 m: it
// carries the reef down to forms of a metre and a half (floor.js: lumps, shelves, hollows, pockets) and nothing
// finer. What is finer is made here, in the drawn ground: where the ground is reef, every triangle of the terrain
// is cut into RB_N * RB_N small ones (edges of about 9 cm; on the fore reef, where the player is seldom within
// a metre of the ground, into RB_M * RB_M of 19 cm, which carry the large bosses alone) and these are moved INTO
// the rock, never out of it:
//   bosses    many heads grown into one, 0.6 to 1.2 m and 0.3 to 0.6 m across, as caps of balls set in space that
//             the ground cuts through; between two of them a crease, up to 0.4 m deep
//   shelves   on steep faces: tiers a third to half a metre high that overlap like roof tiles, each boss with its
//             own (an estimate; the sources name crusts)
// The top of a boss is where the density field has its surface, so the player, who is kept away from that
// surface, can never get into the drawn ground, and nothing of the mud moves (the amplitude is 0 where there is
// no rock: `node tools/floor.mjs silurian` measures the mud as before).
// The engine sends the ground to the graphics card after makeWorld, so makeWorld may hand it a finer one
// (rbGrow makes it, G.pack puts it in place of the engine's). The fourth number of a vertex of the ground is 1 in
// the engine's mesh; here it says how open the place is (a crease and the foot of a head are low): look.js
// darkens the ground with it.
// Nothing here draws rnd(): the scatters of makeWorld keep their sequences.
const RB_N = 8, RB_M = 4;
const rbHash = (i, j, k, s) => { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(k, 1274126177) + Math.imul(s, 974711)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
// Bosses of about S metres: how far inside the nearest of them a place is (1 at its middle, 0 at its rim, below
// 0 outside all of them), with a soft crease where two meet. RB_ID: a number of the boss that rules the place
let RB_ID = 0;
function rbBoss(x, y, z, S, sd) {
  const fx = x / S, fy = y / S, fz = z / S, ix = floor(fx), iy = floor(fy), iz = floor(fz);
  let B = -9, best = -9;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
    const i = ix + a, j = iy + b, k = iz + c, h4 = rbHash(i, j, k, sd + 3);
    const dx = fx - (i + 0.15 + 0.7 * rbHash(i, j, k, sd)), dy = fy - (j + 0.15 + 0.7 * rbHash(i, j, k, sd + 1)), dz = fz - (k + 0.15 + 0.7 * rbHash(i, j, k, sd + 2)), r = 0.55 + 0.3 * h4;
    const v = max(1 - (dx * dx + dy * dy + dz * dz) / (r * r), -2);
    if (v > best) { best = v; RB_ID = h4; }
    if (B < -8) B = v; else { const h = max(0.25 - abs(B - v), 0) / 0.25; B = max(B, v) + h * h * 0.0625; }
  }
  return B;
}
// How far the ground of the reef lies under the surface of the density field at a place, in metres (0 or less),
// and RB_CAV, how deep in a crease that is (0 open, 1 the bottom). steep: 1 on a wall, 0 on level ground. fine:
// 1 where the ground is cut fine enough for the small bosses and the tiers, 0 where it is not
let RB_CAV = 0;
function rbField(x, y, z, steep0, fine) {
  const steep = steep0 * fine;
  // (the large bosses run into each other as mounds with a crease between, not as balls with upright sides:
  // a ball each made the reef a heap of boulders. The small ones on them are rounder)
  const c1 = pow(1 - clamp(rbBoss(x, y, z, 0.95, 11), 0, 1), 1.25), id = RB_ID;
  const c2 = fine ? 1 - sqrt(clamp(rbBoss(x, y, z, 0.43, 31), 0, 1)) : 0;
  // the tiers of a steep face: going up, a tier runs back into the rock, and the next one stands out over it
  const P = 0.34 + 0.2 * id, t = (y + 0.1 * sin(x * 2.3 + z * 1.7 + id * 40)) / P + id * 7, f = t - floor(t);
  const lip = f < 0.14 ? (1 - f / 0.14) * (1 - f / 0.14) : 0;
  RB_CAV = clamp(0.85 * c1 * c1 + 0.45 * c2 * c2 + steep * 0.55 * f * f - steep * 0.15 * lip, 0, 1);
  return -0.32 * c1 - 0.11 * c2 - steep * 0.14 * f;
}
// The finer ground. ampAt(x, y, z): how much of the body there is at a place of the ground (0: none, the ground
// stays as the engine made it; below 0: that much of it, cut coarsely). Between the fine and the coarse there
// has to be a strip of at least two metres with none: two quads cut differently meet only along an edge that
// does not move, or the ground would tear there. Returns nothing if no place has any
function rbGrow(T, ampAt) {
  const wp0 = T.wp, wn0 = T.wn, ib0 = T.ib, NV0 = wp0.length / 3, nq = ib0.length / 6;
  const amp = new Float32Array(NV0), lev = new Uint8Array(NV0);
  for (let v = 0; v < NV0; v++) { const a = ampAt(wp0[v * 3], wp0[v * 3 + 1], wp0[v * 3 + 2]); amp[v] = abs(a); lev[v] = a > 0 ? 1 : a < 0 ? 2 : 0; }
  // a quad of the terrain is cut up if the body reaches one of its corners. near: the vertices of such quads
  const ref = new Uint8Array(nq), near = new Uint8Array(NV0); let nr = 0, cut = 0;
  for (let q = 0; q < nq; q++) {
    let m = 0; for (let j = 0; j < 6; j++) { const l = lev[ib0[q * 6 + j]]; if (l === 1) m = 2; else if (l === 2 && !m) m = 1; }
    if (m > 0) { ref[q] = m === 2 ? RB_N : RB_M; nr++; cut += ref[q] * ref[q]; for (let j = 0; j < 6; j++) near[ib0[q * 6 + j]] = 1; }
  }
  if (!nr) return null;
  const maxV = NV0 + nr * (RB_N + 1) * (RB_N + 2), wp = new Float32Array(maxV * 3), wn = new Float32Array(maxV * 3), ao = new Float32Array(maxV).fill(1), wt = new Float32Array(maxV);
  wp.set(wp0); wn.set(wn0);
  const ib = new Uint32Array((nq - nr) * 6 + cut * 6), rt = new Uint32Array(cut * 6), acc = new Float32Array(maxV * 3);
  let nv = NV0, ni = 0, nt = 0, N = RB_N;
  const edge = new Map(), g = new Uint32Array((RB_N + 1) * (RB_N + 1)), done = new Uint8Array(NV0);
  // a vertex of the body: where it lay on the flat triangle, the normal there, how much of the body there is.
  // The flat triangles are rounded first (each corner pulls the place onto its own tangent plane), then the place
  // is moved in along the normal
  const set = (id, x, y, z, nx, ny, nz, w, A, B, C, wa, wb, wc, fine) => {
    const l = hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    if (w > 0) {
      const k = 0.6 * min(1, w * 4);
      let px = 0, py = 0, pz = 0;
      for (const [V, b] of [[A, wa], [B, wb], [C, wc]]) {
        if (!b) continue;
        const d = (x - wp0[V * 3]) * wn0[V * 3] + (y - wp0[V * 3 + 1]) * wn0[V * 3 + 1] + (z - wp0[V * 3 + 2]) * wn0[V * 3 + 2];
        px -= b * d * wn0[V * 3]; py -= b * d * wn0[V * 3 + 1]; pz -= b * d * wn0[V * 3 + 2];
      }
      x += k * px; y += k * py; z += k * pz;
      const h = w * rbField(x, y, z, sstep(0.72, 0.42, ny), fine);
      x += nx * h; y += ny * h; z += nz * h;
      ao[id] = 1 - min(1, w * 4) * 0.8 * pow(RB_CAV, 1.3);
    }
    wp[id * 3] = x; wp[id * 3 + 1] = y; wp[id * 3 + 2] = z; wn[id * 3] = nx; wn[id * 3 + 1] = ny; wn[id * 3 + 2] = nz; wt[id] = w;
  };
  const corner = (A) => {
    if (!done[A]) { done[A] = 1; set(A, wp0[A * 3], wp0[A * 3 + 1], wp0[A * 3 + 2], wn0[A * 3], wn0[A * 3 + 1], wn0[A * 3 + 2], amp[A], A, A, A, 1, 0, 0, lev[A] === 1 ? 1 : 0); }
    return A;
  };
  const mixed = (id, A, B, C, wa, wb, wc) => {
    const a = A * 3, b = B * 3, c = C * 3;
    set(id, wa * wp0[a] + wb * wp0[b] + wc * wp0[c], wa * wp0[a + 1] + wb * wp0[b + 1] + wc * wp0[c + 1], wa * wp0[a + 2] + wb * wp0[b + 2] + wc * wp0[c + 2],
      wa * wn0[a] + wb * wn0[b] + wc * wn0[c], wa * wn0[a + 1] + wb * wn0[b + 1] + wc * wn0[c + 1], wa * wn0[a + 2] + wb * wn0[b + 2] + wc * wn0[c + 2],
      wa * amp[A] + wb * amp[B] + wc * amp[C], A, B, C, wa, wb, wc, N === RB_N ? 1 : 0);
    return id;
  };
  // (a place on an edge is made once, whichever triangle asks first: s steps from P toward Q)
  const onEdge = (P, Q, s) => {
    const lo = min(P, Q), hi = max(P, Q), t = P === lo ? s : N - s, key = ((lo * NV0 + hi) * (RB_N + 1) + t) * 2 + (N === RB_N ? 0 : 1);
    let id = edge.get(key);
    if (id === undefined) { id = nv++; edge.set(key, id); mixed(id, lo, hi, hi, 1 - t / N, t / N, 0); }
    return id;
  };
  for (let q = 0; q < nq; q++) {
    if (!ref[q]) { for (let j = 0; j < 6; j++) ib[ni++] = ib0[q * 6 + j]; continue; }
    N = ref[q];
    for (let h = 0; h < 2; h++) {
      const A = ib0[q * 6 + h * 3], B = ib0[q * 6 + h * 3 + 1], C = ib0[q * 6 + h * 3 + 2];
      for (let b = 0; b <= N; b++) for (let a = 0; a + b <= N; a++) {
        const c = N - a - b;
        g[a + (RB_N + 1) * b] = c === N ? corner(A) : a === N ? corner(B) : b === N ? corner(C) : b === 0 ? onEdge(A, B, a) : a === 0 ? onEdge(A, C, b) : c === 0 ? onEdge(B, C, b)
          : mixed(nv++, A, B, C, c / N, a / N, b / N);
      }
      // (which way round the triangles of this terrain go: the sum of the small normals has to point out)
      const ex = wp0[B * 3] - wp0[A * 3], ey = wp0[B * 3 + 1] - wp0[A * 3 + 1], ez = wp0[B * 3 + 2] - wp0[A * 3 + 2], fx = wp0[C * 3] - wp0[A * 3], fy = wp0[C * 3 + 1] - wp0[A * 3 + 1], fz = wp0[C * 3 + 2] - wp0[A * 3 + 2];
      const sg = (ey * fz - ez * fy) * (wn0[A * 3] + wn0[B * 3] + wn0[C * 3]) + (ez * fx - ex * fz) * (wn0[A * 3 + 1] + wn0[B * 3 + 1] + wn0[C * 3 + 1]) + (ex * fy - ey * fx) * (wn0[A * 3 + 2] + wn0[B * 3 + 2] + wn0[C * 3 + 2]) < 0 ? -1 : 1;
      const emit = (i0, i1, i2) => {
        ib[ni++] = i0; ib[ni++] = i1; ib[ni++] = i2; rt[nt++] = i0; rt[nt++] = i1; rt[nt++] = i2;
        const a = i0 * 3, b = i1 * 3, c = i2 * 3, ux = wp[b] - wp[a], uy = wp[b + 1] - wp[a + 1], uz = wp[b + 2] - wp[a + 2], vx = wp[c] - wp[a], vy = wp[c + 1] - wp[a + 1], vz = wp[c + 2] - wp[a + 2];
        const cx = sg * (uy * vz - uz * vy), cy = sg * (uz * vx - ux * vz), cz = sg * (ux * vy - uy * vx);
        for (const o of [a, b, c]) { acc[o] += cx; acc[o + 1] += cy; acc[o + 2] += cz; }
      };
      for (let b = 0; b < N; b++) for (let a = 0; a + b < N; a++) {
        const i0 = g[a + (RB_N + 1) * b], i1 = g[a + 1 + (RB_N + 1) * b], i2 = g[a + (RB_N + 1) * (b + 1)];
        emit(i0, i1, i2);
        if (a + b < N - 1) emit(i1, g[a + 1 + (RB_N + 1) * (b + 1)], i2);
      }
    }
  }
  // the normals of the body: those of its small triangles, where there is any of it
  for (let v = 0; v < nv; v++) {
    if (!(wt[v] > 0)) continue;
    const o = v * 3, l = hypot(acc[o], acc[o + 1], acc[o + 2]); if (!l) continue;
    const k = min(1, wt[v] * 5); let nx = mix(wn[o], acc[o] / l, k), ny = mix(wn[o + 1], acc[o + 1] / l, k), nz = mix(wn[o + 2], acc[o + 2] / l, k);
    const m = hypot(nx, ny, nz) || 1; wn[o] = nx / m; wn[o + 1] = ny / m; wn[o + 2] = nz / m;
  }
  const G = { wp: wp.slice(0, nv * 3), wn: wn.slice(0, nv * 3), ao: ao.slice(0, nv), wt: wt.slice(0, nv), nv, ib, rt, near, NV0 };
  // --- the small triangles sorted into bins of 0.25 m of the plan, for the height of the body at a place
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (let t = 0; t < rt.length; t++) { const o = rt[t] * 3; x0 = min(x0, G.wp[o]); x1 = max(x1, G.wp[o]); z0 = min(z0, G.wp[o + 2]); z1 = max(z1, G.wp[o + 2]); }
  const BIN = 0.25, bx = Math.ceil((x1 - x0) / BIN) + 1, bz = Math.ceil((z1 - z0) / BIN) + 1, cnt = new Uint32Array(bx * bz + 1);
  const span = (t, fn) => {
    const a = rt[t] * 3, b = rt[t + 1] * 3, c = rt[t + 2] * 3, p = G.wp;
    const i0 = floor((min(p[a], p[b], p[c]) - x0) / BIN), i1 = floor((max(p[a], p[b], p[c]) - x0) / BIN), j0 = floor((min(p[a + 2], p[b + 2], p[c + 2]) - z0) / BIN), j1 = floor((max(p[a + 2], p[b + 2], p[c + 2]) - z0) / BIN);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(i + bx * j);
  };
  for (let t = 0; t < rt.length; t += 3) span(t, (k) => { cnt[k + 1]++; });
  for (let k = 0; k < bx * bz; k++) cnt[k + 1] += cnt[k];
  const list = new Uint32Array(cnt[bx * bz]), at = cnt.slice();
  for (let t = 0; t < rt.length; t += 3) span(t, (k) => { list[at[k]++] = t; });
  // The height of the body at a place of the plan: of the small triangles over and under it the one nearest to
  // y0. NaN where the body is not
  G.yAt = (x, z, y0) => {
    const i = floor((x - x0) / BIN), j = floor((z - z0) / BIN); if (i < 0 || j < 0 || i >= bx || j >= bz) return NaN;
    const p = G.wp, k = i + bx * j; let best = NaN, bd = 1e9;
    for (let n = cnt[k]; n < cnt[k + 1]; n++) {
      const t = list[n], a = rt[t] * 3, b = rt[t + 1] * 3, c = rt[t + 2] * 3;
      const e1x = p[b] - p[a], e1z = p[b + 2] - p[a + 2], e2x = p[c] - p[a], e2z = p[c + 2] - p[a + 2], det = e1x * e2z - e1z * e2x;
      if (abs(det) < 1e-12) continue;
      const u = ((x - p[a]) * e2z - (z - p[a + 2]) * e2x) / det, w = (e1x * (z - p[a + 2]) - e1z * (x - p[a])) / det;
      if (u < -1e-4 || w < -1e-4 || u + w > 1.0001) continue;
      const y = p[a + 1] + u * (p[b + 1] - p[a + 1]) + w * (p[c + 1] - p[a + 1]);
      if (abs(y - y0) < bd) { bd = abs(y - y0); best = y; }
    }
    return best;
  };
  // --- the vertices of the body in bins of 0.3 m of the plan, for the shade round a foot
  const VB = 0.3, vx = Math.ceil((x1 - x0) / VB) + 1, vz = Math.ceil((z1 - z0) / VB) + 1, vc = new Uint32Array(vx * vz + 1), vk = new Int32Array(nv).fill(-1);
  for (let v = 0; v < nv; v++) if (G.wt[v] > 0 || v >= NV0) { vk[v] = clamp(floor((G.wp[v * 3] - x0) / VB), 0, vx - 1) + vx * clamp(floor((G.wp[v * 3 + 2] - z0) / VB), 0, vz - 1); vc[vk[v] + 1]++; }
  for (let k = 0; k < vx * vz; k++) vc[k + 1] += vc[k];
  const vl = new Uint32Array(vc[vx * vz]), va = vc.slice();
  for (let v = 0; v < nv; v++) if (vk[v] >= 0) vl[va[vk[v]]++] = v;
  // Something stands at x, y, z with a foot of radius r: the ground round it is darker, most at its rim, out to
  // twice its radius (amt: how dark at most). What stands on the body throws no shadow the shadow map could show
  // (a texel of 11 cm, asked 35 cm over the ground): without this a head seems to hang in the water
  G.shadeAt = (x, y, z, r, amt) => {
    const R = r * 2 + 0.06, i0 = max(0, floor((x - R - x0) / VB)), i1 = min(vx - 1, floor((x + R - x0) / VB)), j0 = max(0, floor((z - R - z0) / VB)), j1 = min(vz - 1, floor((z + R - z0) / VB));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (let n = vc[i + vx * j]; n < vc[i + vx * j + 1]; n++) {
      const v = vl[n], dx = G.wp[v * 3] - x, dy = G.wp[v * 3 + 1] - y, dz = G.wp[v * 3 + 2] - z;
      if (dx < R && dx > -R && dy < R && dy > -R && dz < R && dz > -R) { const d = hypot(dx, dy, dz); if (d < R) G.ao[v] *= 1 - amt * sstep(R, r * 0.8, d); }
    }
  };
  // --- in place of the engine's ground: the vertices as the graphics card gets them (16 bytes: the place, the
  // normal and how open), and the triangles in pairs sorted into the culling cells, as buildTerrain does it
  G.pack = () => {
    const vb = new ArrayBuffer(nv * 16), vf = new Float32Array(vb), v8 = new Int8Array(vb);
    for (let k = 0; k < nv; k++) {
      vf[k * 4] = G.wp[k * 3]; vf[k * 4 + 1] = G.wp[k * 3 + 1]; vf[k * 4 + 2] = G.wp[k * 3 + 2];
      v8[k * 16 + 12] = round(G.wn[k * 3] * 127); v8[k * 16 + 13] = round(G.wn[k * 3 + 1] * 127); v8[k * 16 + 14] = round(G.wn[k * 3 + 2] * 127); v8[k * 16 + 15] = round(clamp(G.ao[k], 0, 1) * 127);
    }
    const np = ib.length / 6, key = new Uint8Array(np), start = new Uint32Array(CELLS * CELLS + 1);
    const lo = new Float32Array(CELLS * CELLS).fill(1e9), hi = new Float32Array(CELLS * CELLS).fill(-1e9);
    for (let q = 0; q < np; q++) {
      const a = ib[q * 6] * 3, c = clamp(floor((G.wp[a] - OX) / CELLW), 0, CELLS - 1) + CELLS * clamp(floor((G.wp[a + 2] - OZ) / CELLW), 0, CELLS - 1);
      key[q] = c; start[c + 1]++;
      for (let j = 0; j < 6; j++) { const y = G.wp[ib[q * 6 + j] * 3 + 1]; if (y < lo[c]) lo[c] = y; if (y > hi[c]) hi[c] = y; }
    }
    for (let c = 0; c < CELLS * CELLS; c++) start[c + 1] += start[c];
    const out = new Uint32Array(ib.length), fill = start.slice();
    for (let q = 0; q < np; q++) { const o = fill[key[q]]++ * 6; for (let j = 0; j < 6; j++) out[o + j] = ib[q * 6 + j]; }
    T.vb = vb; T.ib = out; T.nv = nv; T.wp = G.wp; T.wn = G.wn; T.start = start; T.lo = lo; T.hi = hi;
  };
  return G;
}
