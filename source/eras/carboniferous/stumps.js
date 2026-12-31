// ============================================================================
// carboniferous: the stumps of the drowned forest: their meshes
// ============================================================================
// What is left of the scale trees that stood here when the sea came: a short piece of trunk on four spreading roots.
// The notes with the sources are in docs/research/carboniferous/scaletree.md. What this file takes from them:
//   - the Fossil Grove in Glasgow: trunks 0.3 to 0.9 m thick, the thickest 1.2 m, 0.6 to 0.9 m high, round, and roots
//     that reach more than 3 m from them; a wrinkled bark without diamonds
//   - Stigmaria: four main axes that leave the trunk level and fork, again and again into two; round scars in spirals,
//     small roots up to 40 cm long and 0.5 to 1 cm thick that grow from them
//   - they are hollow: the wood is thin and the inside rots first
// Estimates: how high each one still stands, its torn rim, and how far the tide has washed the mud out from under its
// roots (two of the four forms stand on them as on legs, with room to swim under; in the other two they come out of
// the mud and go back into it).
// Built from pieces as the tree is (scaletree.js). Here the ground is at y = 0 of the mesh.
//
// CB_ST: the four forms. H: how high the trunk stands, R: its radius at the foot, up: how high over the mud the roots
// leave it, jag: how uneven its rim is. H0: the height by which world.js finds its place for it (before step 7 they were that
// high; the trunk rises further out of its roots since, or it is a cone with a rim set on it. The places stay as they are)
const CB_ST = [{ H: 1.30, H0: 0.95, R: 0.33, up: 0.36, jag: 1.5, sd: 1.3 }, { H: 0.98, H0: 0.74, R: 0.45, up: 0.14, jag: 1.1, sd: 4.1 }, { H: 1.9, H0: 1.5, R: 0.27, up: 0.32, jag: 2.2, sd: 7.7 }, { H: 0.56, H0: 0.56, R: 0.40, up: 0.06, jag: 1.2, sd: 9.2 }];
for (const V of CB_ST) {
  const { H, R, up, sd } = V, h = (k) => cbH(sd * 13.1 + k), add = (...a) => { CBP.push(cbPiece(...a)); return CBP.length - 1; };
  V.from = CBP.length;
  const l1 = (h(1) - 0.5) * 0.22 * H, l2 = (h(2) - 0.5) * 0.22 * H;
  const trunk = add([0, up * 0.9 + 0.02, 0], [l1 * 0.3, (up + H) * 0.5, l2 * 0.3], [l1, H, l2], R * 1.02, R * 0.84, { s0: 0, trunk: 1, end: 'broken', head: 1 }), main = [];
  for (let k = 0; k < 4; k++) {
    // a main root: it leaves the trunk as a buttress, in a low sweep, level at first, then down
    const w = k * PI / 2 + 0.45 * (h(10 + k) - 0.5), d = [cos(w), 0, sin(w)], L = R * (2.2 + 0.7 * h(20 + k)), r = R * (0.62 + 0.10 * h(30 + k)), y1 = up * (0.55 + 0.35 * h(40 + k));
    const p2 = [d[0] * L, y1, d[2] * L], i = add([d[0] * R * 0.18, up + R * 1.15, d[2] * R * 0.18], [d[0] * L * 0.42, up + R * 0.24, d[2] * L * 0.42], p2, r * 0.95, r * 0.70, { root: 1 }), kids = [];
    main.push(i);
    for (const q of [-1, 1]) {
      const a1 = w + q * (0.24 + 0.16 * h(50 + 2 * k + q)), L1 = 0.95 + 0.7 * h(60 + 2 * k + q), d1 = [cos(a1), 0, sin(a1)], r1 = r * 0.56, dn = h(70 + 2 * k + q);
      // (from the fork down to the mud and half into it; some come up again a little further out)
      const p3 = [p2[0] + d1[0] * L1, r1 * (0.5 - 0.7 * dn), p2[2] + d1[2] * L1], c1 = [p2[0] + d1[0] * L1 * 0.5, y1 * 0.40 + r1 * 0.4, p2[2] + d1[2] * L1 * 0.5], j = add(p2, c1, p3, r1, r1 * 0.76, { root: 1, s0: L }), fin = [];
      kids.push(j);
      for (const q2 of [-1, 1]) {
        const a2 = a1 + q2 * (0.20 + 0.22 * h(90 + 4 * k + 2 * q + q2)), L2 = 0.9 + 0.8 * h(110 + 4 * k + 2 * q + q2), d2 = [cos(a2), 0, sin(a2)], r2 = r1 * 0.58, bow = 0.25 * (h(130 + 4 * k + 2 * q + q2) - 0.5);
        fin.push(add(p3, [p3[0] + (d2[0] - d2[2] * bow) * L2 * 0.5, r2 * (-0.2 + 1.0 * h(150 + 4 * k + 2 * q + q2)), p3[2] + (d2[2] + d2[0] * bow) * L2 * 0.5], [p3[0] + d2[0] * L2, -0.10, p3[2] + d2[2] * L2], r2, r2 * 0.14, { root: 1, s0: L + L1, end: 'tip' }));
      }
      CBP[fin[0]].kin = [j, fin[1]]; CBP[fin[1]].kin = [j, fin[0]]; CBP[j].kin.push(...fin, i);
    }
    CBP[kids[0]].kin.push(kids[1]); CBP[kids[1]].kin.push(kids[0]); CBP[i].kin.push(...kids, trunk);
  }
  for (const i of main) { CBP[i].kin.push(...main.filter((j) => j !== i)); CBP[trunk].kin.push(i); }
  V.to = CBP.length; V.reach = max(...CBP.slice(V.from, V.to).map((p) => hypot(p.c[0], p.c[2]))) + 0.05; V.P = CBP.slice(V.from, V.to); V.foot = V.from;
}
// The trees that still stand (step 7): the same four on the same roots, but with their trunk whole. It goes up through the surface; what
// is over the water is laid flat onto it (vsTree in wood.js), because from below nobody sees it there. An estimate: that so
// many still stood. Trunks buried upright in the shale over the coal are known from Illinois (docs/research/carboniferous/forest.md).
// foot: the number of its trunk in CBP, lean: how far that leans, metres to a metre up
for (const V of CB_ST.slice()) {
  const t = CBP[V.from], a = (cbH(V.sd * 3.1) - 0.5) * 0.13, b = (cbH(V.sd * 5.7) - 0.5) * 0.13, H = 5.2, y0 = t.a[1];
  CB_ST.push({ ...V, H, tall: 1, foot: CBP.length, lean: [a, b] });
  CBP.push(cbPiece(t.a, [a * H * 0.5, y0 + (H - y0) * 0.5, b * H * 0.5], [a * H, H, b * H], V.R * 1.02, V.R * 0.70, { s0: 0, trunk: 1, head: 1, kin: t.kin.slice() }));
  const W = CB_ST[CB_ST.length - 1]; W.P = [CBP[W.foot], ...V.P.slice(1)];
}
// Which of the stumps of world.js still stand: x, z, form, size, how far it is turned (as makeWorld lays them, to the millimetre:
// who changes the seed of the stumps makes this list again). The mirror of the surface knows them from here too (cbMirror in water.js)
const CB_POLES = [
  [-23.224, -.556, 0, 1.121, 1.613], [-21.973, 11.811, 0, 1.157, 3.891], [-15.501, -1.134, 0, 1.284, .982], [-11.905, -.804, 1, .949, .387],
  [-20.238, -8.621, 0, 1.193, .886], [-7.773, -8.362, 2, .945, 5.457], [-8.718, -1.719, 0, 1.027, 2.081], [-19.073, 9.283, 1, 1.089, 4.478],
  [-18.565, 12.222, 1, .868, 2.818], [-20.928, -20.285, 1, 1.021, 5.175], [-22.292, -17.438, 1, 1.028, 4.146], [-23.233, -12.022, 1, 1.067, 5.518],
  [-20.925, -24.51, 3, 1.161, .332], [-13.109, -25.5, 2, 1.058, 1.609], [-9.574, -21.642, 2, 1.089, 3.318], [-22.215, 24.927, 0, .832, 4.755],
  [-17.637, 25.057, 2, .852, .843], [-16.107, 27.583, 3, 1.178, 5.264], [-16.439, -28.85, 0, 1.189, 4.593], [-19.533, -27.01, 1, 1.121, .358],
  [-23.533, -8.339, 3, .904, 3.631], [-12.864, -9.046, 1, .984, 2.49], [-12.09, 29.662, 1, .86, 5.711], [-9.392, 22.572, 1, .976, 2.606],
  [-17.658, -24.924, 0, 1.093, 4.016], [-17.587, -20.089, 0, 1.246, 5.585], [-16.029, 7.619, 1, 1.033, 6.019], [-11.256, 13.786, 0, 1.131, 5.987], [-22.386, -27.194, 1, .871, 2.228],
];
// of each where it goes through the surface (x, z), how thick it is there, and how far it leans to x and z on a metre up
const CB_PL = CB_POLES.map(([x, z, v, k, yaw]) => { const V = CB_ST[v + 4], [a, b] = V.lean, c = cos(yaw), s = sin(yaw), y = -cbFloor(x, z), l = [a * c + b * s, b * c - a * s]; return [x + l[0] * y, z + l[1] * y, V.R * k * (1.02 - 0.32 * y / (V.H * k)), l[0], l[1]]; });
// far: with half the points, for what is some metres away
function meshStump(v, far) {
  const V = CB_ST[v], P = V.P.map((p) => ({ ...p, kin: p.kin.map((k) => k - V.from) })), m = new Mesh(), sc = far ? 0.45 : 1;
  // the forms of middle size: ribs that run up the trunk from the roots, swellings and dents, wrinkles round the roots
  const lump = (p, s, w) => {
    const nz = cbN2(1.9 * sin(w) + 2.1 * cos(w) + V.sd, s * 2.1) - 0.5, n2 = cbN2(4.3 * sin(w) + 3.7 * cos(w) + V.sd + 9, s * 5.3) - 0.5;
    // (deep folds between the ribs, and splits that run up from them)
    const rb = 0.5 + 0.5 * cos(5 * w + 3 * cbN1(s * 1.1 + V.sd)), sp = 0.5 + 0.5 * cos(13 * w + 5 * cbN2(1.3 * sin(w) + 1.7 * cos(w) + V.sd, s * 1.7));
    return 0.20 * (Math.sqrt(rb) - 0.7) * sstep(H1 * 1.3, 0, s) - 0.075 * pow(sp, 5) + 0.12 * nz + 0.08 * n2;
  }, H1 = min(V.H, 1.3) * 1.3;
  cbSkin(m, P, { sides: (r) => max(5, round((r > 0.2 ? 68 : r > 0.12 ? 26 : r > 0.06 ? 16 : 9) * sc)), step: (r) => (r > 0.2 ? (V.tall ? 0.04 : 0.055) : max(0.05, r * 0.6)) / sc, lump, aux: (i) => cbAux(i ? V.from + i : V.foot), inside: cbAux(254), brk: { jag: V.jag, deep: 1.9, thick: 0.22, n: 9 } });
  if (far) return m.build(m.nrm);
  return cbTwigs(m, P, V.sd).build(m.nrm);
}
// the small roots on the main roots of P: from their sides and undersides, thin and limp, 8 to 40 cm long (cbLimpAt in
// wood.js colours them and lets them swing). They leave the root across it, sink under their own weight and wind; no two
// are as thick, as stiff or as long, and each runs out into a thin tip. floor: the ground is at y = 0, they lie down on it
const CB_LIMP = 12;
function cbTwigs(m, P, sd, floor = true) {
  let k = 0;
  P.forEach((p, i) => {
    if (!p.root || p.r0 < 0.03) return;
    for (let n = Math.ceil(p.L * 7); n--;) {
      const a = cbH(sd + 3.3 * ++k), b = cbH(sd + 5.1 * k), c = cbH(sd + 7.9 * k), u = 0.1 + 0.88 * a, C = p.at(u), T = p.dir(u), S0 = cbN(cbX(T, [0, 1, 0])), r = p.r0 + (p.r1 - p.r0) * u;
      const w = (b < 0.5 ? -1 : 1) * (0.2 + 1.5 * c), D = cbN(cbV(cbV([0, 0, 0], S0, cos(w) * (b < 0.5 ? -1 : 1)), [0, 1, 0], -abs(sin(w)) * 0.9)), L = 0.08 + 0.32 * cbH(sd + 9.7 * k) * cbH(k * 1.3);
      const h1 = cbH(sd + 11.3 * k), h2 = cbH(sd + 13.7 * k), h3 = cbH(sd + 17.9 * k), st = L / CB_LIMP, q = [cbV(C, D, r * 0.75)], o = cbN(cbV(D, T, 0.7 * (a - 0.4)));
      for (let j = 1; j <= CB_LIMP; j++) {
        // (which way it goes on: less and less the way it set out, more and more down, and a little to all sides)
        const g = (j - 0.5) / CB_LIMP, dn = min(1, (0.7 + 1.5 * h1) * g), wi = 0.30 + 0.75 * h2, u1 = k + g * (4 + 5 * h3), d = [0, 1, 2].map((e) => o[e] * (1 - 0.86 * dn));
        d[0] += wi * g * sin(u1) + 0.13 * sin(u1 * 1.6 + 1); d[2] += wi * g * cos(u1 * 0.9 + 2 * h1) + 0.13 * cos(u1 * 1.9); d[1] -= 1.1 * dn; if (h3 > 0.72) d[1] += 1.1 * sstep(0.45, 1, g) * h2;
        const e = cbV(q[j - 1], cbN(d), st); if (floor) e[1] = max(e[1], 0.004 + 0.004 * h2); q.push(e);
      }
      // (thick at its foot, where it breaks out of the bark, then even, then thinner and thinner to the tip; a few are torn off)
      const R = 0.0026 + 0.0021 * b, cut = h2 > 0.8 ? 0.55 : 1;
      m.tube(q, (j) => { const g = j / CB_LIMP; return R * (1 + 0.7 * sstep(0.12, 0, g) + 0.13 * sin(j * 2.3 + k)) * mix(1, 0.16, sstep(0.25, 1, g * cut)); }, 5, true, (j) => cbAux(232 + j));
    }
  });
  return m;
}
