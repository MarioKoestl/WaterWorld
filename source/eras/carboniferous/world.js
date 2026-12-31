// ============================================================================
// carboniferous: what is drawn, and where it stands (load-time only)
// ============================================================================
// Step 1 of docs/briefs/carboniferous-plan.md made the place: the ground, the gas that comes up out of the mud
// (gas.js), the drifting specks. Step 2 the drowned forest: the fallen scale tree from the shore out into the bay
// (scaletree.js), the stumps in the shallows (stumps.js), and the leaves (leaves.js).

// how thick the litter lies at a place, 0 to 1: thick under the forest and in front of the river, washed together in the
// channels and against the fallen tree, a few leaves out in the bay
const cbLitterAt = (x, z) => {
  const s = (x - CB_TR[0]) * CB_TR[2] + (z - CB_TR[1]) * CB_TR[3], n = abs((z - CB_TR[1]) * CB_TR[2] - (x - CB_TR[0]) * CB_TR[3]);
  const lee = s > -3 && s < 26 ? sstep(2, 0.6, n) * sstep(27, 20, s) : 0;
  return min(1, 0.16 + 0.62 * sstep(-3, -20, x) + 0.34 * cbPlume(x, z) * sstep(2, -16, x) + 0.26 * cbChan(x, z) + 0.34 * lee);
};

// The litter is pressed flat where something lives or lies on it: R the rooms (rooms() in walkers_euproops.js), L the patches of
// leaves, F the pieces of fronds. A patch near one or two rooms is told where they are, one near more of them lies flat as a whole
// (vsLitter in leaves.js)
function cbPress(R, L, F) {
  // (the rooms by squares of a metre: nothing reaches further than that)
  const G = new Map(), key = (i, j) => i * 4096 + j, near = (x, z, r) => { const n = []; for (let i = floor(x) - 1; i < floor(x) + 2; i++) for (let j = floor(z) - 1; j < floor(z) + 2; j++) for (const o of G.get(key(i, j)) || []) if (hypot(o.x - x, o.z - z) < r + o.r + 0.035) n.push(o); return n; };
  for (const o of R) { const k = key(floor(o.x), floor(o.z)); if (!G.has(k)) G.set(k, []); G.get(k).push(o); }
  for (let i = 0; i < L.length; i += 8) {
    const x = L[i], z = L[i + 2], n = near(x, z, 0.46 * (0.8 + 0.55 / 15 * L[i + 6]) + 0.14); if (!n.length) continue;
    const q = n.length > 2 ? [15] : n.map((o) => min(127, max(0, round((o.x - x) / 0.0145) + 64)) * 16 + min(127, max(0, round((o.z - z) / 0.0145) + 64)) * 2048 + min(14, max(1, Math.ceil(o.r / 0.0125))));
    q.forEach((v, k) => { L[i + 5 + k] += 16 * v; });
  }
  for (const K of F) {
    const f = new Float32Array(K.mesh().vb), P = []; for (let v = 0; v < f.length; v += 4 * 7) P.push([f[v], f[v + 2]]); const d = K.data;
    for (let i = 0; i < d.length; i += 8) {
      const n = near(d[i], d[i + 2], 0.75 * d[i + 6]); if (!n.length) continue; const s = sin(d[i + 4]), c = cos(d[i + 4]), bow = 0.22 * sin(d[i + 7] * 47);
      if (P.some(([u, w]) => { const a = (u + bow * w * w) * d[i + 6], b = (w - 0.4) * d[i + 6], x = d[i] + a * c + b * s, z = d[i + 2] + b * c - a * s; return n.some((o) => hypot(o.x - x, o.z - z) < o.r); })) d[i + 5] = -1;
    }
  }
}

function makeWorld(W) {
  // the ground made from the formula, in the place of the engine's (ground.js)
  cbGround(W.T);
  // --- the strings of gas bubbles (gas.js): most of them in the shallows and in the channels, where the mud is
  // richest in rotting leaves, none in the face of a test pose
  rseed(3);
  const gas = [];
  for (let i = 0, k = 0; i < 400 && k < 56; i++) {
    const x = rr(-24.5, 20), z = rr(-28, 28);
    if (seaOut(x, z) > -1 || rnd() > 0.25 + 0.75 * max(cbChan(x, z), sstep(2, -14, x)) || W.nearPose(x, z, 1.6)) continue;
    k++;
    const y = cbFloor(x, z), n = 6 + rnd() * rnd() * 15 | 0, s = rnd();
    // (they come in a burst, with a rest before the next: their turns lie within two fifths of the round)
    for (let j = 0; j < n; j++) gas.push(x + rr(-0.03, 0.03), y, z + rr(-0.03, 0.03), rr(0.005, 0.011) * (rnd() < 0.2 ? 1.8 : 1), s + 0.4 * rnd(), rr(0.2, 0.23), -y + rr(0.1, 1.5), rr(0.015, 0.04));
  }
  GAS.data = new Float32Array(gas);
  // --- the fallen tree: it lies where its mesh is
  TREE.data = new Float32Array([0, 0, 0, 0, 0, 0, 1, 0]);
  // --- the stumps: about sixty in the shallows, no two of them with their trunks nearer than 2.7 m, clear of the tree,
  // of the beds of the channels, of the flight and of the test poses (their roots may reach under those)
  rseed(21);
  const st = [], stA = CB_ST.map(() => []);
  const onTree = (x, z) => { const s = (x - CB_TR[0]) * CB_TR[2] + (z - CB_TR[1]) * CB_TR[3], n = (z - CB_TR[1]) * CB_TR[2] - (x - CB_TR[0]) * CB_TR[3]; return s > -3.4 && s < 21 ? abs(n) : 9; };
  for (let i = 0; i < 6000 && st.length < 62; i++) {
    const x = rr(-27, -7), z = rr(-31, 31), v = rnd() * 4 | 0, k = rr(0.8, 1.3), sd = 1 + rnd() * 90, yaw = rnd() * TAU, y = cbFloor(x, z), R = CB_ST[v].R * k, top = y + CB_ST[v].H0 * k;
    // (fewer the further out)
    if (rnd() > sstep(-5, -17, x) || y > -0.75 || top > -0.18 || seaOut(x, z) > 1.5 || onTree(x, z) < 2.1 || cbChan(x, z) > 0.45) continue;
    if (st.some((q) => hypot(q[0] - x, q[2] - z) < 2.7)) continue;
    if (W.views.some((p) => hypot(p[0] - x, p[2] - z) < 1.5 + R) || W.flyPts.some((p) => hypot(p[0] - x, p[2] - z) < 0.75 + R && p[1] < top + 0.7)) continue;
    // (some of them still stand: CB_POLES in stumps.js)
    const tall = CB_POLES.some((q) => hypot(q[0] - x, q[1] - z) < 0.01) ? 4 : 0;
    st.push([x, y, z, v, k, R, tall ? -0.05 : min(y + CB_ST[v].H * k, -0.05)]); stA[v + tall].push(x, y, z, 0, yaw, 0, k, sd);
  }
  STUMPS.forEach((K, v) => { K.data = new Float32Array(stA[v]); });
  // --- branches that have come off the crown, and off the trees of the shore: lying in the mud
  rseed(22);
  const bA = [[], []], bough = [];
  for (let i = 0; i < 2000 && bough.length < 16; i++) {
    const x = i < 400 ? rr(-6, 12) : rr(-26, 6), z = i < 400 ? rr(-14, 0) : rr(-30, 30), y = cbFloor(x, z), yaw = rnd() * TAU, k = rr(0.75, 1.25);
    if (y > -1 || seaOut(x, z) > 0 || onTree(x, z) < 2.6 || cbChan(x, z) > 0.6 || (bough.length > 5 && i < 400)) continue;
    if (bough.some((q) => hypot(q[0] - x, q[2] - z) < 3.5) || st.some((q) => hypot(q[0] - x, q[2] - z) < 2.4) || W.nearPose(x, z, 1.8)) continue;
    // (tilted as the ground is, from its broken end to its tips)
    const e = 1.2, sl = (cbFloor(x + sin(yaw) * e, z + cos(yaw) * e) - cbFloor(x - sin(yaw) * e, z - cos(yaw) * e)) / (2 * e);
    bough.push([x, y, z]); bA[bough.length & 1].push(x, y + 0.01, z, 0, yaw, sl, k, rnd() * 0.9);
  }
  BOUGH1.data = new Float32Array(bA[0]); BOUGH2.data = new Float32Array(bA[1]);
  // --- the litter: patches of leaves, as many as cbLitterAt says; the pieces of fronds; the leaves that sink
  rseed(23);
  const li = [];
  for (let i = 0; i < 26000; i++) {
    const x = rr(-28, 32), z = rr(-36, 36), a = rnd(), b = rnd(), d = cbLitterAt(x, z) * (0.35 + 1.3 * sstep(0.35, 0.65, fbm(x * 0.55, 0.5, z * 0.55, 2)));
    if (a > d * 0.95 || cbFloor(x, z) > -0.1) continue;
    li.push(x, cbFloor(x, z), z, 0, b * TAU, floor(4.5 + 10.5 * min(1, d * (0.6 + 0.6 * rnd()))), rnd() * 15.99 | 0, rnd() * 97);
  }
  LITTER.data = new Float32Array(li);
  rseed(24);
  const fr = [[], []];
  for (let i = 0; i < 5200; i++) {
    const x = rr(-28, 30), z = rr(-35, 35), d = cbLitterAt(x, z), v = rnd() < 0.55 ? 0 : 1, L = rr(0.28, 0.62) * (rnd() < 0.12 ? 1.6 : 1), yaw = rnd() * TAU, up = rnd() * rnd() * 0.25, sd = rnd();
    if (rnd() > d * d * 0.42 + 0.02 || cbFloor(x, z) > -0.15) continue;
    fr[v].push(x, cbFloor(x, z), z, 0, yaw, up, L, sd);
  }
  FROND1.data = new Float32Array(fr[0]); FROND2.data = new Float32Array(fr[1]);
  // --- the leaves that have caught on the wood: on what looks up of the tree, of the stumps and of the branches. Points
  // of their skin, put where the shader puts them (vsTree in wood.js)
  rseed(26);
  const ca = [];
  const caught = (K, d, want, from = 0, to = 231) => {
    const { vb, nv } = K.mesh(), f = new Float32Array(vb), s8 = new Int8Array(vb), [X, Y, Z, , yaw, sl, k, sd] = d, cy = cos(yaw), sy = sin(yaw);
    for (let i = 0, got = 0; i < want * 60 && got < want; i++) {
      const v = rnd() * nv | 0, id = s8[v * 16 + 15] + 127, l = hypot(s8[v * 16 + 12], s8[v * 16 + 13], s8[v * 16 + 14]) || 1; let nx = s8[v * 16 + 12] / l, ny = s8[v * 16 + 13] / l, nz = s8[v * 16 + 14] / l;
      if (id < from || id > to || ny < 0.76 + 0.18 * rnd()) continue;
      let px = f[v * 4] * k, py = f[v * 4 + 1] * k, pz = f[v * 4 + 2] * k; nz -= ny * sl; py += pz * sl;
      let x = X + px * cy + pz * sy, y = Y + py, z = Z + pz * cy - px * sy;
      if (sd >= 1) {
        const r = hypot(px, pz), a = atan2(pz, px), q = sd * 7, t = clamp((r - 0.8) / 1.4, 0, 1), g = t * t * (3 - 2 * t) * k;
        x += sin(r * 3.1 + q + a * 3) * 0.07 * g; y += (0.035 * sin(r * 5.3 + q * 1.7 + a * 5) + 0.012 * sin(r * 13 + q)) * g; z += cos(r * 2.7 + q * 1.3) * 0.07 * g;
        const h = clamp((r - 0.35) / 0.85, 0, 1); y += (cbFloor(x, z) - Y) * h * h * (3 - 2 * h);
      }
      if (y < cbFloor(x, z) + 0.02) continue;
      ca.push(x, y, z, 0, rnd() * TAU, nx * cy + nz * sy, nz * cy - nx * sy, 1 + rnd() * 90); got++;
    }
  };
  caught(TREE, TREE.data, 800, 0, 0); caught(TREE, TREE.data, 260, 1);
  STUMPS.forEach((K) => { for (let i = 0; i < K.data.length; i += 8) caught(K, K.data.subarray(i, i + 8), 34); });
  for (const K of [BOUGH1, BOUGH2]) for (let i = 0; i < K.data.length; i += 8) caught(K, K.data.subarray(i, i + 8), 7);
  CAUGHT.data = new Float32Array(ca);
  // --- the leaves that hang from the rafts of the surface (cbRaftJ says where those are, in the skin of the water)
  rseed(27);
  const fl = [];
  for (let i = 0; i < 90000 && fl.length < 8 * 6000; i++) {
    const x = rr(-30, 32), z = rr(-34, 34), k = rnd();
    if (k > cbRaftJ(x, z) || cbFloor(x, z) > -0.35) continue;
    const li = 1.1 * pow(rnd(), 2.2); fl.push(x, -0.004 - 0.045 * sin(li) - 0.03 * rnd() * rnd(), z, 0, rnd() * TAU, li, 0, 1 + rnd() * 90);
  }
  FLOAT.data = new Float32Array(fl);
  // --- the anemones (standing_essexella.js): in beds on the open mud, none nearer to the next than the two are wide with
  // their tentacles, clear of all wood, of the beds of the channels and of the river's water
  rseed(31);
  // (wood: how far the next piece of it is from a place, up metres over the mud)
  const wood = (x, z, up = 0.05) => {
    let m = 9; const q = [x, cbFloor(x, z) + up, z];
    if (onTree(x, z) < 9) for (let i = 0; i < CB_TREE; i++) m = min(m, cbFar(CBP[i], q)); else for (let i = 0; i < CB_TREE; i++) if (hypot(CBP[i].a[0] - x, CBP[i].a[2] - z) < 9) m = min(m, cbFar(CBP[i], q));
    const inst = (K, P) => { for (let o = 0; o < K.data.length; o += 8) { const [X, Y, Z, , yaw, sl, k, sd] = K.data.subarray(o, o + 8), dx = x - X, dz = z - Z, l = hypot(dx, dz); if (l > 6) continue; const cy = cos(yaw), sy = sin(yaw), G = sd >= 1 ? mix(Y, q[1] - up, sstep(0.35 * k, 1.2 * k, l)) : Y, p = [(dx * cy - dz * sy) / k, 0, (dx * sy + dz * cy) / k]; p[1] = (q[1] - G) / k - p[2] * sl; for (const g of P) m = min(m, cbFar(g, p) * k); } };
    STUMPS.forEach((K, v) => inst(K, CB_ST[v].P)); CB_BOUGH.forEach(([a, b], v) => inst([BOUGH1, BOUGH2][v], CBP.slice(a, b)));
    return m;
  };
  const es = [], esG = new Map(), esKey = (x, z) => floor(x * 5) * 4096 + floor(z * 5);
  for (const [X, Z, R, bank] of ES_BEDS) for (let i = 0, n = round(R * R * 240); i < n; i++) {
    const a = rnd() * TAU, l = R * 1.15 * sqrt(rnd()), x = X + l * cos(a), z = Z + l * sin(a), H = mix(0.045, 0.098, pow(rnd(), 0.8)), w = 0.42 * H, sd = rnd(), u = rnd(), k = esBedAt(x, z);
    if (u > k * k * (0.3 + 1.1 * sstep(0.38, 0.58, fbm(x * 1.7, 3.5, z * 1.7, 2))) || cbChan(x, z) > (bank ? 1 : 0.3) || cbPlume(x, z) > 0.4 || seaOut(x, z) > 1) continue;
    let ok = 1; for (let e = -1; e < 2 && ok; e++) for (let f = -1; f < 2 && ok; f++) for (const q of esG.get(esKey(x + e * 0.2, z + f * 0.2)) || []) if (hypot(q[0] - x, q[1] - z) < q[2] + w + 0.012) ok = 0;
    if (!ok || wood(x, z) < w + 0.03) continue;
    const g = esKey(x, z); if (!esG.has(g)) esG.set(g, []); esG.get(g).push([x, z, w]);
    es.push(x, cbFloor(x, z), z, 0, sd, H, -1e4, -1e4);
  }
  ESSEX.data = ESFOOT.data = new Float32Array(es);
  // (hardly a leaf lies among them)
  { const d = LITTER.data, o = []; for (let i = 0; i < d.length; i += 8) if (esBedAt(d[i], d[i + 2]) < 0.15 + 0.7 * d[i + 7] / 97) o.push(...d.subarray(i, i + 8)); LITTER.data = new Float32Array(o); }
  rseed(25);
  const sk = [];
  for (let i = 0; i < 4000 && sk.length < 8 * 900; i++) {
    const x = rr(-28, 34), z = rr(-36, 36), y = cbFloor(x, z), vs = rr(0.022, 0.045);
    if (y > -0.7 || rnd() > 0.3 + 0.7 * sstep(10, -20, x)) continue;
    sk.push(x, 0, z, 0, (-y + 0.7) / vs + rr(40, 110), rnd(), vs, rnd() * 97);
  }
  SINK.data = new Float32Array(sk);
  // --- the swarms of Belotelson (swimmers_belotelson.js): 25 of them, 60 to 200 animals each, spread evenly over their ways
  rseed(32);
  const be = [], beZoo = [], tu = [], tuLoner = [];
  SEA_WAYS.belotelson.forEach((w, i) => {
    const n = BE_SWARMS[i], dr = rnd() < 0.5 ? -1 : 1;
    for (let j = 0; j < n; j++) {
      // (a pace of a whole number of 4096ths of a point a second: the same for all swarms of a way, so they keep apart)
      const v = dr * Math.fround(round((0.055 + 0.008 * (i % 3)) / w.h * 4096) / 4096 * w.h), at = round((j + 0.25 * rnd()) / n * w.n) % w.n, gs = rnd(), N = round(60 + 140 * rnd() * (w.n < 24 ? 0.8 : 1));
      beZoo.push(w.o + 1024 * at, w.n, w.h, 0, 0, v, 0.07, gs); tuLoner.push([i, w, at, v, j]);
      // (the square of mud of each, see beSpot: handed out from one end of the swarm to the other)
      const S = Array.from({ length: N }, () => rnd()).sort((a, b) => beAlong(a) - beAlong(b));
      S.forEach((s, k) => be.push(w.o + 1024 * at, w.n, w.h, 3, s, v, mix(0.050, 0.085, pow(rnd(), 1.2)), k % 144 + gs));
    }
  });
  BELO.data = BESHADE.data = new Float32Array(be);
  // --- the young sharks (swimmers_bandringa.js): 22 groups of 5 to 20, spread over their ways as far from each other as these allow
  rseed(33);
  const bd = [], bdZoo = [];
  SEA_WAYS.bandringa.forEach((w, i) => {
    const n = BD_GROUPS[i].length, dr = rnd() < 0.5 ? -1 : 1, v = dr * Math.fround(round((0.092 + 0.010 * (i % 3)) / w.h * 4096) / 4096 * w.h);
    BD_GROUPS[i].forEach((N, j) => {
      const at = round((j + 0.2 * rnd()) / n * w.n) % w.n, gs = floor(rnd() * 4096) / 4096; bdZoo.push(w.o + 4096 * at, w.n, w.h, 0, 0, v, 0.125, gs);
      for (let k = 0; k < N; k++) bd.push(w.o + 4096 * at, w.n, w.h, 1.9, rnd(), v, mix(0.10, 0.15, rnd()), 32 * N + k + gs);
    });
  });
  BANDR.data = BDSHADE.data = new Float32Array(bd);
  // --- the young coelacanths (swimmers_rhabdoderma.js): 34 groups of 9 to 14 under the roots
  rseed(34);
  const rh = [], rhZoo = [];
  SEA_WAYS.rhabdoderma.forEach((w, i) => {
    const n = RH_GROUPS[i].length, dr = rnd() < 0.5 ? -1 : 1, v = dr * Math.fround(round((0.022 + 0.003 * (i % 3)) / w.h * 4096) / 4096 * w.h);
    RH_GROUPS[i].forEach((N, j) => {
      const at = round((j + 0.2 * rnd()) / n * w.n) % w.n, gs = floor(rnd() * 4096) / 4096; rhZoo.push(w.o + 4096 * at, w.n, w.h, 0, 0, v, 0.065, gs);
      for (let k = 0; k < N; k++) rh.push(w.o + 4096 * at, w.n, w.h, 0.9, rnd(), v, mix(0.045, 0.08, pow(rnd(), 1.2)), 32 * N + k + gs);
    });
  });
  RHAB.data = new Float32Array(rh);
  // --- the sea scorpions (swimmers_adelophthalmus.js): 60 of them, each alone, spread evenly over ten ways through the whole bay
  rseed(35);
  const ad = [];
  SEA_WAYS.adelophthalmus.forEach((w, i) => {
    const [n, lo, hi] = AD_LAYERS[i], dr = rnd() < 0.5 ? -1 : 1, v = dr * Math.fround(round((0.115 + 0.010 * (i % 4)) / w.h * 4096) / 4096 * w.h);
    for (let j = 0; j < n; j++) ad.push(w.o + 4096 * (round((j + 0.3 * rnd()) / n * w.n) % w.n), w.n, w.h, 0, rnd(), v, mix(0.095, 0.155, rnd()) * (rnd() < 0.1 ? 1.4 : 1), round(mix(lo, hi, rnd()) * 256) / 256);
  });
  ADELO.data = ADSHADE.data = new Float32Array(ad);
  // --- the Tully monsters (swimmers_tullimonstrum.js): 120 of them. One large one in each gap between two swarms of Belotelson, but none
  // in the river's water; the others on ways of their own, the small ones in loose groups
  rseed(38);
  // one of the length z that begins at the point at of its way, in the lane given (see tuSeed)
  const tuPut = (w, at, v, z, lane, e) => { for (;;) { const s = tuSeed(lane, e), p = round((((at % w.n) + w.n) % w.n) * 64) / 64 % w.n, a = [w.o + 4096 * floor(p), w.n + p - floor(p), w.h, 0, s, v, z, 4 * round(4096 / ((9 + 55 * z) * rr(0.87, 1.15))) + round(clamp(z * rr(0.45, 0.8), 0.04, 0.10) * 256) / 256]; if (tuSure(a)) { tu.push(...a); return; } } };
  tuLoner.forEach(([i, w, at, v, j], q) => {
    if (!TU_BE.includes(i)) return;
    const n = BE_SWARMS[i], to = tuLoner[q + (j < n - 1 ? 1 : 1 - n)][2], gap = (((to - at) % w.n) + w.n) % w.n || w.n; tuPut(w, at + gap / 2, v, mix(0.16, 0.35, pow(rnd(), 1.4)), 0, 0.008);
  });
  SEA_WAYS.tullimonstrum.forEach((w, i) => {
    const L = TU_LOAD[i], v = (rnd() < 0.5 ? -1 : 1) * Math.fround(round((0.080 + 0.012 * (i % 4)) / w.h * 4096) / 4096 * w.h);
    L.forEach((N, j) => {
      const at = (j + 0.1 * rnd()) / L.length * w.n;
      // (those before the test poses are among the largest: a diver sees them from there)
      if (N === 1) { tuPut(w, at, v, i < 4 ? mix(0.25, 0.35, rnd()) : mix(0.17, 0.33, pow(rnd(), 1.4)), rr(-0.45, 0.45)); return; }
      // (a loose group: each a little further on than the last and in a lane of its own)
      TU_GR.push([tu.length, N]);
      for (let k = 0; k < N; k++) tuPut(w, at + (k - (N - 1) / 2) * 0.13 / w.h, v, mix(0.08, 0.15, rnd()), ((k * 0.382 + 0.2) % 1) * 1.6 - 0.8);
    });
  });
  TULLY.data = TUSHADE.data = new Float32Array(tu);
  // --- the horseshoe crabs (walkers_euproops.js) and their shed shields (walkers_euproops_shed.js): on the mud and the litter of the shore
  // side and of the river mouth, each with ground of its own
  rseed(36);
  const epW = { wood, ok: (x, z) => seaOut(x, z) < 3, near: W.nearPose }, ep = makeEuproops(epW);
  EUPRO.data = EPSHADE.data = ep.data;
  rseed(37);
  EPSHED.data = EPSHEDS.data = makeEpShed(ep, epW);
  // (and no leaf cuts through one of them: where they walk and lie the litter is pressed flat)
  cbPress(ep.rooms.all, LITTER.data, [FROND1, FROND2]);
  // --- ground map (512 x 512 over the world): blue the share of the river's water at a place (the second water of
  // water.js), which the engine reads for the haze and the light of everything it draws, alpha how much of the
  // place is channel, green how thick the litter lies, red how much something that stands or lies there keeps the light
  // from the mud: all for look.js
  for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) {
    const x = (i + 0.5) / 512 * 384 - 192, z = (j + 0.5) / 512 * 384 - 192, o = (i + 512 * j) * 4;
    W.gm[o + 2] = 255 * cbPlume(x, z);
    if (seaOut(x, z) > 30) continue;
    W.gm[o + 3] = 255 * cbChan(x, z); W.gm[o + 1] = 255 * cbLitterAt(x, z) * (1 - 0.85 * esBedAt(x, z));
    let k = 0.8 * sstep(1, 0.35, onTree(x, z)) * (x > -21 && x < -2 ? 1 : 0);
    for (const q of st) { const d = hypot(q[0] - x, q[2] - z); if (d < 2) k = max(k, 0.8 * sstep(1.5, 0.3, d)); }
    W.gm[o] = 255 * k;
  }
  // --- the shade of the forest: the light from the sky is less the nearer the shore, where the crowns stand over the
  // water (W.shade: how much of it a cell of 1.5 m swallows; one layer of it over the water shades all that is under
  // it)
  for (let j = 0; j < NZ / 2; j++) for (let i = 0; i < NX / 2; i++) {
    const x = OX + (i + 0.5) * VS * 2, z = OZ + (j + 0.5) * VS * 2;
    W.shade[i + NX / 2 * (38 + NY / 2 * j)] = 0.5 * sstep(-4, -26, x + 2 * sin(z * 0.23) + 1.5 * sin(z * 0.57 + 1));
  }
  // --- the zoo (zoo.js): the tree by its trunk, a stump by its trunk and the ring of its roots, the leaves by the ground
  const T0 = CBP[0]; for (let i = 0; i < 4; i++) W.place('scaletree', ...T0.at(i / 4), ...T0.at((i + 1) / 4), 9, 0.5);
  for (const [x, y, z, v, k, R, top] of st) W.place('scaletree', x, y + 0.2, z, x, top, z, 6, R + 0.25);
  // (only where the litter lies thick: out in the bay, where a leaf lies here and there, nothing is named)
  for (let i = -2; i <= 0; i++) for (let j = -3; j <= 3; j++) { const x = i * 8 - 6, z = j * 9; if (cbLitterAt(x, z) > 0.3) W.backdrop('leaves', x - 4, cbFloor(x - 4, z), z, x + 4, cbFloor(x + 4, z), z, 4, 3); }
  // --- the drifting specks: a third of the numbers are taken away again out in the bay (snowThin)
  // (a bed of anemones by its ground: strips a metre long and 0.9 m apart, where they stand)
  for (const [X, Z, R, bank] of ES_BEDS) for (let a = -R; a < R; a++) for (let b = -R; b <= R; b += 0.9) {
    const x = X + a + 0.5, z = Z + b; if (esBedAt(x, z) > 0.45 && (bank || cbChan(x, z) < 0.3)) W.place('essexella', x - 0.5, cbFloor(x - 0.5, z) + 0.03, z, x + 0.5, cbFloor(x + 0.5, z) + 0.03, z, 3.5, 0.4);
  }
  zooMove('belotelson', new Float32Array(beZoo), zooBelotelson, 4);
  zooMove('bandringa', new Float32Array(bdZoo), zooBandringa, 4);
  zooMove('rhabdoderma', new Float32Array(rhZoo), zooRhabdoderma, 3);
  zooMove('adelophthalmus', ADELO.data, zooAdelo, 3, 1, adWhere);
  zooMove('tullimonstrum', TULLY.data, zooTully, 4, 1, tuWhere);
  zooMove('euproops', EUPRO.data, zooEuproops, 2, 1, epWhere);
  rseed(14);
  W.snow(80000);
}
