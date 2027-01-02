// ============================================================================
// permian: what lies and grows on the reef in small: lobes of crust, and stones broken off it
// ============================================================================
// The body of the reef is a mesh of 7 cm (ground.js). What is smaller and has to stand out against the water when one is a fish
// is here: the lobes of the crusts, a hand wide at the most, sunk into the stone they grow on. And what has broken off: stones from a hand to
// a metre on the slope and at the foot of the wall. (The blocks of a metre and more are ground: PM_BLOCKS in floor.js.)
// All are drawn with the stone of the ground (materials 2 and 3 in look.js). The fourth number of a point says how open it lies.

// A lobe of crust, one unit from its middle to its rim on the mean, y up, its foot at 0, and a root down to -1, so that no side of it
// stands off the stone. form 0: a flat crust with a swollen rim in lobes; 1: a low dome with warts; 2: some knobs grown into one. far: the simple one
// for further off, whose rim goes straight down to the root
function meshLobe(form, seed, rings, secs, far = 0) {
  const m = new Mesh(), h = (k) => pmHash(seed, k, 23), K = [];
  for (let k = 0; k < 6; k++) { const a = TAU * (k + 0.7 * h(k + 20)) / 6, d = k ? 0.3 + 0.35 * h(k + 30) : 0; K.push([d * cos(a), d * sin(a), 0.27 + 0.16 * h(k + 40), 0.3 + 0.32 * h(k + 50)]); }
  const rim = (a) => 1 + 0.16 * sin(2 * a + 6 * h(1)) + 0.13 * sin(3 * a + 6 * h(2)) + 0.1 * sin(5 * a + 6 * h(3)) + (form === 0 ? 0.07 * abs(sin(4.5 * a + 6 * h(4))) : 0);
  const top = (x, z, r) => {
    const b = 0.035 * sin(7 * x + 6 * h(5)) * sin(6.3 * z + 6 * h(6)) + 0.02 * sin(15 * x + 4 * z + 1) * sin(13 * z - 5 * x);
    if (form === 0) return 0.13 + 0.1 * sstep(0.45, 0.85, r) + b * 0.8;
    if (form === 1) return 0.46 - 0.26 * r * r + b * 1.6 + 0.05 * max(0, sin(19 * x + 2 * sin(9 * z)) * sin(18 * z + 2 * sin(8 * x)));
    let y = 0; for (const [kx, kz, kr, ky] of K) y += pow(ky * exp(-0.8 * ((x - kx) * (x - kx) + (z - kz) * (z - kz)) / (kr * kr)), 3); return 0.1 + 0.85 * Math.cbrt(y) + b;
  };
  // (rings from the middle to the rim, closer towards it, then round the edge and under. A dome and the knobs run out flat; only a crust has an edge)
  const R = [m.v(0, top(0, 0, 0), 0, 1)], L = [];
  for (let i = 1; i <= rings + (far ? 1 : 3); i++) {
    const ring = []; L.push(ring);
    for (let s = 0; s < secs; s++) {
      const a = TAU * (s + 0.5 * (i & 1)) / secs, e = rim(a), t = min(i / rings, 1), r = 1 - pow(1 - t, 1.5), x = cos(a), z = sin(a);
      if (i <= rings) { const q = r * 0.93 * e, y = top(q * x, q * z, r), d = sstep(0.8, 1, r); ring.push(m.v(q * x, form ? y * sqrt(1 - 0.97 * r * r * r) : y * (1 - 0.25 * d), q * z, 1 - 0.1 * d)); }
      else { const u = far ? 3 : i - rings, q = e * (form ? [1, 1.02, 0.9] : [0.99, 0.98, 0.86])[u - 1], y = top(0.93 * e * x, 0.93 * e * z, 1) * (form ? 0.17 : 0.75); ring.push(m.v(q * x, u === 1 ? y * 0.5 : u === 2 ? -0.06 : -1, q * z, [0.8, 0.5, 0.1][u - 1])); }
    }
  }
  // (closed below as well: where the stone falls away under it nobody looks into it)
  const low = m.v(0, -1, 0, 0.1), last = L[L.length - 1]; if (!far) for (let s = 0; s < secs; s++) m.tri(low, last[s], last[(s + 1) % secs]);
  for (let s = 0; s < secs; s++) m.tri(R[0], L[0][(s + 1) % secs], L[0][s]);
  for (let i = 0; i < L.length - 1; i++) for (let s = 0; s < secs; s++) {
    const a = L[i][s], b = L[i][(s + 1) % secs], c = L[i + 1][s], d = L[i + 1][(s + 1) % secs];
    if (i & 1) { m.tri(a, b, c); m.tri(b, d, c); } else { m.tri(a, d, c); m.tri(a, b, d); }
  }
  return m.build();
}

// A stone broken off the reef: what some planes leave of a block, its edges worn round, one side still with the knobs of the
// reef. One unit from its middle to its end. K: how fine (squares along a side of the cube it is made from)
function meshStone(seed, K) {
  const m = new Mesh(), h = (k) => pmHash(seed, k, 61), P = [], E = [1, 0.5 + 0.2 * h(1), 0.62 + 0.24 * h(2)], key = new Map();
  for (let k = 0; k < 13; k++) {
    const u = k < 6 ? [0, 0, 0] : [h(k + 3) - 0.5, h(k + 23) - 0.5, h(k + 43) - 0.5].map((v) => (v < 0 ? -0.5 : 0.5) + v), t = k < 6 ? 0.3 : 0; if (k < 6) u[k >> 1] = k & 1 ? 1 : -1;
    for (let i = 0; i < 3; i++) u[i] += 2 * t * (h(k * 3 + i + 70) - 0.5); const l = hypot(...u); P.push([u[0] / l, u[1] / l, u[2] / l, (abs(u[0]) * E[0] + abs(u[1]) * E[1] + abs(u[2]) * E[2]) / l * (k < 6 ? 0.9 : 0.6 + 0.16 * h(k + 90))]);
  }
  const pt = (x, y, z) => {
    const id = round(x * 1e4) + ',' + round(y * 1e4) + ',' + round(z * 1e4); let v = key.get(id); if (v !== undefined) return v;
    const l = hypot(x, y, z); x /= l; y /= l; z /= l; let s = 0; for (const p of P) { const d = (x * p[0] + y * p[1] + z * p[2]) / p[3]; if (d > 0) s += pow(d, 13); }
    let r = pow(s, -1 / 13); const own = sstep(-0.1, 0.5, y + 0.4 * x), q = 1 - pgHeads(x * r + seed, y * r, z * r, 0.62, 47); r *= 1 - 0.14 * own * q * q - 0.1 * (fbm(x * r * 2.6 + seed * 9, y * r * 2.6, z * r * 2.6, 3) - 0.3);
    key.set(id, v = m.v(x * r, y * r, z * r, 1 - 0.45 * own * q * q)); return v;
  };
  for (let f = 0; f < 6; f++) for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) {
    const c = (s, t) => { const u = Math.tan((2 * s / K - 1) * PI / 4), w = Math.tan((2 * t / K - 1) * PI / 4); return f === 0 ? pt(1, u, w) : f === 1 ? pt(-1, w, u) : f === 2 ? pt(w, 1, u) : f === 3 ? pt(u, -1, w) : f === 4 ? pt(u, w, 1) : pt(w, u, -1); };
    m.quad(c(i, j), c(i + 1, j), c(i + 1, j + 1), c(i, j + 1));
  }
  return m.build();
}
