// ============================================================================
// ordovician: what is drawn, and where it stands (load-time only)
// ============================================================================
// The kinds are drawn in the order they are declared (see kind() in engine/tools.js)
const stone = (sd, sub, det) => () => meshChunk(sd, sub, det).build();
const STONE = [4, 15, 27].map((sd) => kind({ solid: 1, shadow: 1, cells: 1, far: 70, lodFrom: 25, mesh: stone(sd, 3), lod: stone(sd, 2, 1) }));
const GRIT = kind({ solid: 1, shadow: 1, cells: 1, far: 25, mesh: stone(9, 1) });

// --- standing kinds (stage 2; the lamp shells, the moss animals and the horn corals rebuilt on 2026-11-28 after
// sections S2 to S4 of docs/briefs/qa/ordovician.md)
// the lamp shells: the two kinds of this region alive (0 Rafinesquina, 1 Platystrophia), and the dead valves that
// lie between them, hollow side down or up, one broken and one with a crust of moss animals on it
const BRACH = [0, 1].map((t) => kind({ solid: 1, cells: 1, far: 22, lodFrom: 2.5, mesh: () => meshBrach(t, 0, t, 0).build(), lod: () => meshBrach(t, 0, t, 1).build() }));
const BRACH_DEAD = [[0, 1], [0, 4], [0, 2], [0, 3]].map(([t, p], s) => kind({ solid: 1, cells: 1, far: 18, lodFrom: 2.5, mesh: () => meshBrach(t, p, s + 3, 0).build(), lod: () => meshBrach(t, p, s + 3, 1).build() }));
// the moss animals: four growth forms mixed on every ledge (S2), and the broken twigs under the bushes
const BRYO_BUSH = [0, 1, 2].map((s) => kind({ solid: 1, cells: 1, far: 35, lodFrom: 5, mesh: () => meshBryoBush(s).build(), lod: () => meshBryoBush(s, 1).build() }));
const BRYO_FROND = [0, 1].map((s) => kind({ solid: 1, cells: 1, far: 32, lodFrom: 5, mesh: () => meshBryoFrond(s).build(), lod: () => meshBryoFrond(s, 1).build() }));
const BRYO_MOUND = [0, 1].map((s) => kind({ solid: 1, cells: 1, far: 40, lodFrom: 6, mesh: () => meshBryoMound(s).build(), lod: () => meshBryoMound(s, 1).build() }));
const BRYO_CRUST = kind({ solid: 1, cells: 1, far: 25, lodFrom: 4, mesh: () => meshBryoCrust(0).build(), lod: () => meshBryoCrust(0, 1).build() });
const BRYO_DEBRIS = kind({ solid: 1, cells: 1, far: 14, lodFrom: 3, mesh: () => meshBryoDebris(0).build(), lod: () => meshBryoDebris(0, 1).build() });
// the horn corals: three living ones with the polyp in the opening, and three dead ones (an empty cup, one broken
// across, one with a crust of moss animals)
const HORNCORAL = [0, 1, 2].map((s) => kind({ solid: 1, cells: 1, far: 35, lodFrom: 5, mesh: () => meshHornCoral(s, 0).build(), lod: () => meshHornCoral(s, 0, 1).build() }));
const HORN_DEAD = [1, 2, 3].map((d, s) => kind({ solid: 1, cells: 1, far: 35, lodFrom: 5, mesh: () => meshHornCoral(s, d).build(), lod: () => meshHornCoral(s, d, 1).build() }));
// the sea lilies (qa/ordovician.md, section S1): two kinds in the same meadows, the slender one about two thirds,
// the feathery one a third, and a few that stand with their crown closed. [feathery, closed, height in metres].
// The arms reach about a tenth above that height, and the scale below spreads it: the slender ones end up 0.52 to
// 0.98 m high, the feathery ones 0.21 to 0.39 m (section S1: 0.5 to 1 m and 0.2 to 0.4 m)
const LILYV = [[0, 0, 0.55], [0, 0, 0.65], [0, 0, 0.76], [0, 1, 0.7], [1, 0, 0.22], [1, 0, 0.29]];
const LILY = LILYV.map(([f, c, h], s) => kind({ solid: 1, shadow: 1, cells: 1, far: 60, lodFrom: 8, mesh: () => meshSeaLily(f, c, h, s).build(), lod: () => meshSeaLily(f, c, h, s, 1).build() }));

// --- swimmer kinds (stage 3). Every swimmer has a simpler far mesh and is not drawn beyond 70 m (stage
// G3: the haze ends the view at about 40 m)
const GRAPTOLITE = kind({ mesh: () => meshGraptolite(0).build(), lod: () => meshGraptolite(0, 1).build(), lodFrom: 18, far: 70, wgsl: S_SEA + S_GRAPTOLITE, vs: 'vsGraptolite', fs: 'fsGraptolite' });
const ORTHOCONES = kind({ mesh: () => meshOrthocone().build(), lod: () => meshOrthocone(1).build(), lodFrom: 25, far: 70, wgsl: S_ORTHOCONES, vs: 'vsOrthocone', fs: 'fsOrthocone' });
const ASTRASPIS = kind({ mesh: () => meshAstraspis().build(), lod: () => meshAstraspis(1).build(), lodFrom: 20, far: 70, wgsl: S_ASTRASPIS, vs: 'vsAstraspis', fs: 'fsAstraspis' });
const ENDOCERAS = kind({ mesh: () => meshEndoceras().build(), lod: () => meshEndoceras(1).build(), lodFrom: 25, far: 70, wgsl: S_ENDOCERAS, vs: 'vsEndoceras', fs: 'fsEndoceras' });

// --- walker kinds (stage 4, walkers_isotelus.js): the trilobite, its soft shadow patch (see-through, so it is
// drawn after everything solid) and the mud heaped round the ones that lie dug in (a piece of the ground)
const ISOTELUS = kind({ mesh: () => meshIso().build(), lod: () => meshIso(1).build(), lodFrom: 18, far: 70, wgsl: S_WALK + S_ISO, vs: 'vsIso', fs: 'fsIso' });
const ISO_SHADOW = kind({ glass: 1, mesh: () => meshIsoShadow().build(), wgsl: S_ISO_SHADOW, vs: 'vsIsoShadow', fs: 'fsIsoShadow' });
const ISO_HEAP = kind({ solid: 1, mesh: meshIsoHeap });

// --- sea scorpion (stage 4, walkers_megalograptus.js): the walker and its soft shadow
const MEGALOGRAPTUS = kind({ mesh: () => meshMega().build(), lod: () => meshMega(1).build(), lodFrom: 18, far: 70, wgsl: S_MEGA, vs: 'vsMega', fs: 'fsMega' });
const MEGA_SHADOW = kind({ glass: 1, mesh: () => meshMegaShadow().build(), wgsl: S_MEGA_SHADOW, vs: 'vsMegaShadow', fs: 'fsMegaShadow' });

// ---------------------------------------------------------------- scattering
function makeWorld(W) {
  const { T, Dw, cellOf, pickV, nearFly, nearPose, gy, gyExact, place, backdrop } = W;
  // the smaller sea (stage G1): standing life is dense to 85 m and thins out to 105 m, so the view outward from
  // the edge (75 m) is not empty; beyond that the floor sinks away
  const thin = (x, z) => 1 - sstep(85, 105, hypot(x, z));
  // the crinoid meadows (stage G2): patches from one broad noise, about a quarter of the floor
  const meadowAt = (x, z) => sstep(0.47, 0.52, fbm(x * 0.021, z * 0.021, 61, 3));
  // the foot field (stage H4): a soft splat under every stone and everything that stands, summed here and
  // written to the ground map's red byte below; look.js darkens the mud there and tilts the light as if the
  // mud were drawn up against the foot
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
  // --- stones: eroded limestone, more where the floor is steeper (near ledges). Only on nearly level ground so the
  // whole stone sits on the mud, sunk in a little
  rseed(1);
  for (let i = 0; i < 50000; i++) {
    const k = pickV(), x = T.wp[k], y = T.wp[k + 1], z = T.wp[k + 2];
    if (T.wn[k + 1] < 0.85 || hypot(x, z) > 130) continue;
    const steep = 1 - T.wn[k + 1];
    if (rnd() > 0.03 + 0.25 * steep || nearFly(x, y, z, 2.5) || nearPose(x, z, 1.5)) continue;
    const sc = 0.08 + 0.5 * pow(rnd(), 3), q = qRand(), e = sc * 0.6;
    if (Dw(x + e, y - sc * 0.3, z) <= 0 || Dw(x - e, y - sc * 0.3, z) <= 0) continue;
    STONE[rnd() * 3 | 0].at[cellOf(x, z)].push(x, y - sc * 0.08, z, sc, q[0], q[1], q[2], q[3], 1, rnd(), 0, 0);
    foot(x, z, sc, 0.55);
  }
  // --- grit: fine shell debris and small stones, strewn everywhere on the mud (stage G: the floor of this sea
  // is a plain of shell hash, so no stretch of mud in reach of the eye is empty). Four times as much since
  // stage H4, gathered in the troughs of the floor and against the stones (the foot field holds only stones here)
  rseed(2);
  const trough = (x, z) => sstep(0.6, 0.35, fbm(x * 0.048, z * 0.048, 7, 2));
  for (let i = 0; i < 1200000; i++) {
    const k = pickV(), x = T.wp[k] + rr(-0.3, 0.3), z = T.wp[k + 2] + rr(-0.3, 0.3), y = T.wp[k + 1];
    if (T.wn[k + 1] < 0.85 || hypot(x, z) > 130) continue;
    if (rnd() > 0.25 * (0.45 + 1.1 * trough(x, z) + 1.4 * min(footAt(x, z), 1))) continue;
    const sc = 0.015 + 0.07 * pow(rnd(), 2), q = qRand();
    if (Dw(x, y - 0.2, z) <= 0) continue;
    GRIT.at[cellOf(x, z)].push(x, y - sc * 0.3, z, sc, q[0], q[1], q[2], q[3], 1, rnd(), 25, 0);
  }
  // --- brachiopod pavements on flat mud, edge to edge in patches, and a loose carpet of single shells and dead
  // halves over all the mud besides (stage G2: more wherever the mud is bare), so no stretch of mud in reach of
  // the eye is empty
  // Since 2026-11-28 these three go over the terrain's own vertices and set down as many as the patch calls for,
  // each one scattered over the third of a metre round its vertex. Before that every one of them picked a random
  // vertex and took its place exactly, so nothing could ever stand closer together than the grid of the density
  // field, 0.75 m: a pavement of shells was one shell every three quarters of a metre.
  // The ground under a scattered one is its vertex's own tangent plane, which on this smooth mud is the drawn
  // ground to well under a millimetre; gyExact is exact as well but far too slow for a few hundred thousand.
  const onPlane = (k, dx, dz) => T.wp[k + 1] - (dx * T.wn[k] + dz * T.wn[k + 2]) / max(T.wn[k + 1], 0.5);
  const howMany = (n) => (n | 0) + (rnd() < n % 1 ? 1 : 0);
  const NV3 = T.wp.length;
  rseed(10);
  for (let k = 0; k < NV3; k += 3) {
    const x0 = T.wp[k], z0 = T.wp[k + 2];
    if (T.wn[k + 1] < 0.88 || hypot(x0, z0) > 105) continue;
    const led = ledgeAt(x0, z0);
    if (led > 0.4) continue;
    // the pavements: patches of about ten metres where the shells lie close to each other, and a loose carpet of
    // single shells and dead halves over all the mud besides (stage G2: more wherever the mud is bare).
    // These two numbers are what the page can carry: at five times them (a quarter of a million shells) it would
    // not load at all (Mario, 2026-11-28). Every instance is a plain JavaScript array of twelve numbers until
    // finish() packs it, and that is what fills the heap, not the drawing.
    if (nearPose(x0, z0, 1.2) || nearFly(x0, T.wp[k + 1], z0, 1.9)) continue;
    const pav = sstep(0.5, 0.63, fbm(x0 * 0.06, z0 * 0.06, 51, 2));
    const n = howMany((0.22 + 3.6 * pav) * (1 - led * 2) * thin(x0, z0));
    for (let j = 0; j < n; j++) {
      const dx = rr(-0.375, 0.375), dz = rr(-0.375, 0.375);
      const x = x0 + dx, z = z0 + dz, y = onPlane(k, dx, dz);
      const dead = rnd() < 0.3;
      // sizes from half to full (S4). Every mesh rests on y = 0, and a shell lying on the mud is never level: a
      // few degrees of tilt about its beak dig one end of it in, the dead ones more than the living
      const sc = rr(0.5, 1), ta = rnd() * TAU;
      const u = rnd();
      const plat = !dead && rnd() > 0.5;
      // the tilt turns the shell about its beak, so the far end of it rises and dips by the whole length of the
      // shell: on a flat kind 4 mm tall, a tenth of a radian puts that end under the mud and the ground cuts
      // through the shell. The plump kind is 1.5 cm tall and can take three times as much
      const q = qMul(qAxis(0, 1, 0, rnd() * TAU), qAxis(cos(ta), 0, sin(ta), rr(0, plat ? 0.2 : 0.06)));
      const kd = dead ? BRACH_DEAD[u < 0.36 ? 0 : u < 0.72 ? 1 : u < 0.88 ? 2 : 3] : BRACH[plat ? 1 : 0];
      // how deep it has settled: a fifth of its own height. One fixed depth of 3.5 mm buried a Rafinesquina,
      // which is 3 mm tall, out of sight altogether
      // a dead valve lying hollow side up has its floor a millimetre over the ground, so it may sink only
      // half as deep: deeper and the mud comes through the hollow
      const sink = (plat ? 0.003 : dead ? 0.0005 : 0.0011) * sc;
      kd.at[cellOf(x, z)].push(x, y - sink, z, sc, q[0], q[1], q[2], q[3], 2, rnd(), 120, 0);
    }
  }
  place('brachiopod', 3, gy(3, 3), 3, 8, gy(8, 8), 8, 2, 0.3);
  place('brachiopod', 8, gy(8, 58), 58, 14, gy(14, 62), 62, 2, 0.3);
  // --- bryozoan thickets: every limestone ledge covered edge to edge, four times as many (stage G2), and since
  // 2026-11-28 (S2) the four growth forms mixed on every one of them. The bushes and the fronds stand up out of
  // the rock, the mounds and the crusts lie on it and are laid over with its slope; a frond spreads its fan across
  // the current (how a colony that filters the water stands: our conclusion, no source), the rest turn any way
  rseed(20);
  for (let kk = 0; kk < NV3; kk += 3) {
    const x0 = T.wp[kk], z0 = T.wp[kk + 2];
    if (T.wn[kk + 1] < 0.86 || hypot(x0, z0) > 105) continue;
    const led = ledgeAt(x0, z0);
    if (led < 0.25) continue;
    if (nearPose(x0, z0, 1) || nearFly(x0, T.wp[kk + 1], z0, 1.6)) continue;
    const nB = howMany(0.95 * led * thin(x0, z0));
    for (let j = 0; j < nB; j++) {
    const k = kk;
    const ddx = rr(-0.375, 0.375), ddz = rr(-0.375, 0.375);
    const x = x0 + ddx, z = z0 + ddz, y = onPlane(k, ddx, ddz);
    const sc = rr(0.8, 1.3), u = rnd();
    const lay = qFromY(T.wn[k], T.wn[k + 1], T.wn[k + 2]);
    let kd, q;
    if (u < 0.45) { kd = BRYO_BUSH[rnd() * 3 | 0]; q = qAxis(0, 1, 0, rnd() * TAU); }
    else if (u < 0.67) { kd = BRYO_FROND[rnd() * 2 | 0]; q = qAxis(0, 1, 0, FLOWA + PI / 2 + rr(-0.5, 0.5)); }
    else if (u < 0.76) { kd = BRYO_MOUND[rnd() * 2 | 0]; q = qMul(lay, qAxis(0, 1, 0, rnd() * TAU)); }
    else { kd = BRYO_CRUST; q = qMul(lay, qAxis(0, 1, 0, rnd() * TAU)); }
    kd.at[cellOf(x, z)].push(x, y, z, sc, q[0], q[1], q[2], q[3], 3, rnd(), u < 0.67 && u >= 0.45 ? 230 : 80, 0);
    foot(x, z, 0.45 * sc, u < 0.67 ? 0.4 : 0.25);
    // the broken twigs that lie under a bush (S2)
    if (u < 0.45 && rnd() < 0.55) for (let j = 1 + (rnd() < 0.4 ? 1 : 0); j > 0; j--) {
      const an = rnd() * TAU, rd = rr(0.02, 0.09);
      const dx = x + cos(an) * rd, dz = z + sin(an) * rd;
      const dq = qMul(qFromY(T.wn[k], T.wn[k + 1], T.wn[k + 2]), qAxis(0, 1, 0, rnd() * TAU));
      BRYO_DEBRIS.at[cellOf(dx, dz)].push(dx, y, dz, rr(0.8, 1.3), dq[0], dq[1], dq[2], dq[3], 3, rnd(), 80, 0);
    }
    }
  }
  place('bryozoan', -18, gy(-18, -48), -48, -15, gy(-15, -52), -52, 2, 0.3);
  // --- horn corals: about 3,000, in loose fields on the mud, thickest toward the ledge edges (stage G2)
  rseed(30);
  for (let k = 0; k < NV3; k += 3) {
    const x0 = T.wp[k], z0 = T.wp[k + 2];
    if (T.wn[k + 1] < 0.9 || hypot(x0, z0) > 105) continue;
    const led = ledgeAt(x0, z0);
    if (led > 0.5) continue;
    const fld = sstep(0.5, 0.6, fbm(x0 * 0.05, z0 * 0.05, 57, 2));
    if (nearPose(x0, z0, 0.9) || nearFly(x0, T.wp[k + 1], z0, 1.4)) continue;
    const nH = howMany((0.09 + 0.18 * fld) * (0.5 + led) * thin(x0, z0));
    for (let j = 0; j < nH; j++) {
    const dx = rr(-0.375, 0.375), dz = rr(-0.375, 0.375);
    const x = x0 + dx, z = z0 + dz, y = onPlane(k, dx, dz);
    // it lies on its side with its tip sunk and its opening tilted up (S3): the mesh carries all of that, so only
    // the way it looks is free, with a little roll about its own axis. Two in five are dead: an empty cup, one
    // broken across, one with a crust of moss animals. The living ones sway their tentacles (standSway in look.js)
    const sc = rr(0.85, 1.15), u = rnd();
    const q = qMul(qAxis(0, 1, 0, rnd() * TAU), qAxis(0, 0, 1, rr(-0.3, 0.3)));
    const kd = u < 0.6 ? HORNCORAL[rnd() * 3 | 0] : HORN_DEAD[u < 0.8 ? 0 : u < 0.92 ? 1 : 2];
    kd.at[cellOf(x, z)].push(x, y, z, sc, q[0], q[1], q[2], q[3], 4, rnd(), 60, u < 0.6 ? -0.5 : 0);
    foot(x, z, 0.3 * sc, 0.35);
    }
  }
  place('horncoral', 38, gy(38, -18), -18, 42, gy(42, -22), -22, 2, 0.3);
  // --- the sea lily meadows: 3 to 6 a square metre on about a quarter of the floor (stage G2). More picks land on
  // a meadow vertex than there are vertices in it: the jitter spreads them over the mud between the grid columns
  // (only on nearly level ground, and the foot is set on the ground as it is drawn, sunk 2 mm, so that the stone
  // under it is half buried and no holdfast hangs in the water)
  rseed(40);
  for (let i = 0; i < 3000000; i++) {
    const k = pickV(), x0 = T.wp[k], y0 = T.wp[k + 1], z0 = T.wp[k + 2];
    if (T.wn[k + 1] < 0.92 || hypot(x0, z0) > 105 || rnd() > 0.38) continue;
    if (ledgeAt(x0, z0) > 0.6) continue;
    if (rnd() > meadowAt(x0, z0) * thin(x0, z0)) continue;
    const x = x0 + rr(-0.28, 0.28), z = z0 + rr(-0.28, 0.28);
    if (nearPose(x, z, 0.6) || nearFly(x, y0, z, 1.5)) continue;
    // which of the six: 60 % slender and open, 5 % slender with the crown closed, 35 % feathery
    const u = rnd(), v = u < 0.2 ? 0 : u < 0.4 ? 1 : u < 0.6 ? 2 : u < 0.65 ? 3 : u < 0.83 ? 4 : 5;
    // every one leans downstream: its turn starts from the current (FLOWA, air.js), with its own deviation
    const sc = rr(0.9, 1.12), q = qAxis(0, 1, 0, FLOWA + rr(-0.38, 0.38));
    LILY[v].at[cellOf(x, z)].push(x, gyExact(x, z) - 0.0025, z, sc, q[0], q[1], q[2], q[3], LILYV[v][0] ? 6 : 5, rnd(), 90, -0.5);
    foot(x, z, 0.35, 0.4);
  }
  place('crinoid', 2, gy(2, 11), 11, 6, gy(6, 14), 14, 5, 0.5);
  // --- ground map (512 x 512 over the world): alpha says how much of the floor is limestone, red how firmly
  // something stands on this patch of mud (the foot field, stage H4), both for look.js, and green how high the
  // floor lies (-40 m to 0 m, so 16 cm to a step), which the drifting specks read to see how near the mud they
  // are: the water drags there and they surge less (snowDrift in air.js, stage K3)
  for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) {
    const x = (i + 0.5) / 512 * 384 - 192, z = (j + 0.5) / 512 * 384 - 192, o = (i + 512 * j) * 4;
    W.gm[o] = min(255, FOOT[i + 512 * j] * 255); W.gm[o + 1] = max(0, min(255, (floorH(x, z) + 40) * 6.375)); W.gm[o + 2] = 0;
    W.gm[o + 3] = ledgeAt(x, z) * 255;
  }
  // --- drifting particles, and shell grit on the floor. Stage L2: 40,000 of them in a box of 24 m instead of
  // 25,000 in one of 44 (SNOWB in air.js), which is ten times as thick in the twelve metres one sees them in
  rseed(3);
  W.snow(40000);
  // --- graptolite swarms: high and in the middle of the water, loose clouds drifting round their centres.
  // 80 swarms of 80 to 220, centres within 80 m (ordovician-life.md, stage G2). Each animal has its own ring
  // (a.w), its own height and its own pace, so a swarm is a cloud, not a ring
  rseed(100);
  const graptolites = [], graptoliteZoo = [];
  for (let i = 0; i < 80; i++) {
    const an = rnd() * TAU, rad = 4 + 74 * sqrt(rnd());
    const sx = cos(an) * rad, sz = sin(an) * rad;
    const sy = max(-4.5 - rr(0, 7.5), floorH(sx, sz) + 3.5);
    const sR = rr(2.5, 5);
    const spd = rr(0.08, 0.15) * (rnd() > 0.5 ? 1 : -1);
    const sSeed = rnd();
    graptoliteZoo.push(sx, sy, sz, sR, 0, spd, 0.06, sSeed);
    const n = 80 + (rnd() * 141 | 0);
    for (let j = 0; j < n; j++) graptolites.push(sx, sy + rr(-1, 1), sz, sR * rr(0.6, 1.4), rnd(), spd * rr(0.85, 1.15), rr(0.02, 0.1), sSeed);
  }
  // and two swarms over the start (test pose 1), so the first view is already teeming (the stage G check asks
  // for 120 swimmers within 20 m of every pose; the random centres above cannot promise that at the middle)
  for (const [sx, sz] of [[2, 6], [12, -2]]) {
    const sy = max(-4.5 - rr(0, 7.5), floorH(sx, sz) + 3.5);
    const sR = rr(2.5, 5);
    const spd = rr(0.08, 0.15) * (rnd() > 0.5 ? 1 : -1);
    const sSeed = rnd();
    graptoliteZoo.push(sx, sy, sz, sR, 0, spd, 0.06, sSeed);
    const n = 80 + (rnd() * 141 | 0);
    for (let j = 0; j < n; j++) graptolites.push(sx, sy + rr(-1, 1), sz, sR * rr(0.6, 1.4), rnd(), spd * rr(0.85, 1.15), rr(0.02, 0.1), sSeed);
  }
  GRAPTOLITE.data = new Float32Array(graptolites);
  // --- orthocone groups: small straight-shelled cephalopods in the middle and lower water, in short jerks.
  // 45 groups of 20 to 80 plus about 150 alone or in pairs, centres within 80 m (ordovician-life.md, stage G2).
  // A group is a cloud over its whole space: 2 to 5 m to the side (its own ring radius per animal), 1 to 2 m up
  // and down (its own height), its own pace up to 20 % off the group's; the jet rhythm is the animal's own already
  // (vsOrthocone, from its seed). Groups differ in size, in the width of their round and in height over the floor
  rseed(110);
  const orthocones = [];
  const orOne = (cx, cy, cz, R, sd, spd, side, th) => {
    orthocones.push(cx, cy + rr(-th / 2, th / 2), cz, R + rr(-side / 2, side / 2), rnd(), spd * rr(0.8, 1.2), rr(0.15, 0.4), sd);
  };
  // the highest floor under the whole band a group swims over: each animal's own ring is up to s metres inside
  // or outside R (the side spread and its wander), so the band is sampled at five radii and 24 angles, or a
  // ledge between the sampled points leaves an animal under the drawn ground (ways.mjs found exactly that)
  const orFloor = (cx, cz, R, s) => {
    let fh = floorH(cx, cz);
    for (let q = -2; q <= 2; q++) {
      const r = max(R + q * s / 2, 0.4);
      // the rings are ellipses, half as deep as wide (orP in swimmers_orthocones.js)
      for (let k = 0; k < 24; k++) fh = max(fh, floorH(cx + cos(k / 24 * TAU) * r, cz + sin(k / 24 * TAU) * r * 0.5));
    }
    // the drawn limestone is rough beyond the formula (floor.js): a margin over the highest sampled point
    return fh + 0.4;
  };
  for (let i = 0; i < 45; i++) {
    const an = rnd() * TAU, rad = 6 + 72 * sqrt(rnd());
    const cx = cos(an) * rad, cz = sin(an) * rad;
    const R = rr(3.5, 8), side = rr(2, 5), th = rr(1, 2);
    // groups at every height from 1.5 to 12 m over the mud (stage I2); th/2 and the 0.6 m bob of orP, so the
    // lowest animal keeps it
    const cy = orFloor(cx, cz, R, 2.9) + th / 2 + 0.6 + rr(1.1, 11.4);
    const spd = rr(0.015, 0.025) * (rnd() < 0.5 ? 1 : -1);
    const sd = rnd();
    const n = 20 + (rnd() * 61 | 0);
    for (let j = 0; j < n; j++) orOne(cx, cy, cz, R, sd, spd, side, th);
  }
  for (let i = 0; i < 100; i++) {
    const an = rnd() * TAU, rad = 4 + 76 * sqrt(rnd());
    const cx = cos(an) * rad, cz = sin(an) * rad;
    const R = rr(1.5, 4);
    const cy = orFloor(cx, cz, R, 1.1) + 0.4 + 0.6 + rr(1.1, 11.4);
    const spd = rr(0.015, 0.025) * (rnd() < 0.5 ? 1 : -1);
    const sd = rnd(), n = rnd() < 0.5 ? 1 : 2;
    for (let j = 0; j < n; j++) orOne(cx, cy, cz, R, sd, spd, 1.2, 0.8);
  }
  // and two groups round the start, as with the graptolite swarms above
  for (const [cx, cz] of [[14, 8], [-4, 2]]) {
    const R = rr(3.5, 6), side = rr(2, 5), th = rr(1, 2);
    const cy = orFloor(cx, cz, R, 2.9) + th / 2 + 0.6 + rr(1.1, 7.4);
    const spd = rr(0.015, 0.025) * (rnd() < 0.5 ? 1 : -1);
    const sd = rnd();
    const n = 40 + (rnd() * 41 | 0);
    for (let j = 0; j < n; j++) orOne(cx, cy, cz, R, sd, spd, side, th);
  }
  ORTHOCONES.data = new Float32Array(orthocones);
  // --- Astraspis schools: just over the floor, in open areas of the shelf.
  // 90 schools of 15 to 45, centres within 80 m (ordovician-life.md, stage G2), each a cloud over the mud like
  // the orthocone groups
  rseed(120);
  const astraspis = [];
  for (let i = 0; i < 90; i++) {
    const an = rnd() * TAU, rad = 6 + 72 * sqrt(rnd());
    const cx = cos(an) * rad, cz = sin(an) * rad;
    const R = rr(3.5, 7), side = rr(2, 4);
    const hgt = rr(0.35, 0.7);
    const spd = rr(0.03, 0.06) * (rnd() < 0.5 ? 1 : -1);
    const sd = rnd();
    const n = 15 + (rnd() * 31 | 0);
    for (let j = 0; j < n; j++) astraspis.push(cx, hgt + rr(0, 1), cz, R + rr(-side / 2, side / 2), rnd(), spd * rr(0.8, 1.2), rr(0.16, 0.22), sd);
  }
  // and three schools round the start, so the first view teems with them
  for (const [cx, cz] of [[9, 12], [3, 4], [16, 0]]) {
    const R = rr(4, 6), side = rr(2, 4), hgt = rr(0.35, 0.7);
    const spd = rr(0.03, 0.06) * (rnd() < 0.5 ? 1 : -1), sd = rnd();
    const n = 25 + (rnd() * 21 | 0);
    for (let j = 0; j < n; j++) astraspis.push(cx, hgt + rr(0, 1), cz, R + rr(-side / 2, side / 2), rnd(), spd * rr(0.8, 1.2), rr(0.16, 0.22), sd);
  }
  ASTRASPIS.data = new Float32Array(astraspis);
  // --- Endoceras: giants of every size at every height (stage I1). 100, each alone on its own round: about 12
  // of 4.8 to 5.7 m, 35 of 3 to 4.5 m and 53 younger ones of 1.8 to 3 m, anywhere from 1 to 12 m over the mud,
  // the largest mostly in the lower half; no two within 12 m of each other in the same 2 m of height. The
  // smaller, the quicker. Some rounds are tilted, so an animal also climbs and sinks on its way (the tilt is the
  // shader's, from the seed: swimmers_endoceras.js).
  rseed(130);
  const endoceras = [];
  // the shader follows the mud formula at the animal's anchor, but the shell reaches past it: where a round
  // crosses a limestone ledge, the shell's end pokes into the step (ways.mjs, a dip of over half a metre). So
  // the round keeps its whole sweep (half the animal to each side) off any place where the drawn ground stands
  // more than 0.3 m over the formula, or the animal swims high enough to clear the step
  const clearRound = (cx, cz, R, mL) => {
    for (let s = 0; s < 80; s++) {
      const a = s / 80 * TAU, ca = cos(a), sa = sin(a);
      for (const dr of [0 - mL, 0, mL]) {
        const x = cx + ca * (R + dr), z = cz + sa * (R + dr);
        if (gy(x, z) - floorH(x, z) > 0.3) return false;
      }
    }
    return true;
  };
  const eSizes = [];
  for (let i = 0; i < 12; i++) eSizes.push(rr(4.8, 5.7));
  for (let i = 0; i < 35; i++) eSizes.push(rr(3, 4.5));
  for (let i = 0; i < 53; i++) eSizes.push(rr(1.8, 3));
  for (let i = eSizes.length - 1; i > 0; i--) { const j = floor(rnd() * (i + 1)), q = eSizes[i]; eSizes[i] = eSizes[j]; eSizes[j] = q; }
  const placedE = [];
  for (const eL of eSizes) {
    let cx = 0, cz = 0, R = 15, hy = 3, ok = false;
    for (let t = 0; t < 40 && !ok; t++) {
      const an = rnd() * TAU, rad = 4 + 76 * sqrt(rnd());
      cx = cos(an) * rad; cz = sin(an) * rad; R = rr(10, 30);
      hy = 1 + 11 * pow(rnd(), mix(0.9, 1.9, sstep(1.8, 5.7, eL)));
      ok = clearRound(cx, cz, R, eL * 0.5) && !placedE.some((p) => hypot(cx - p[0], cz - p[1]) < 12 && abs(hy - p[2]) < 2);
    }
    for (let t = 0; t < 8 && !ok; t++) { R *= 0.82; ok = R > 6 && clearRound(cx, cz, R, eL * 0.5); }
    if (!ok) hy = max(hy, 3.2);
    placedE.push([cx, cz, hy]);
    // the pace follows the size: a 2 m animal about twice the pace of a 5.7 m one (the jet rhythm follows in
    // the shader from the same rule)
    const v = rr(0.25, 0.4) * pow(5.7 / eL, 0.66);
    endoceras.push(cx, hy, cz, R, rnd(), (v / R) * (rnd() < 0.5 ? 1 : -1), eL, rnd());
  }
  // near every test pose the heights must spread over 6 m and the sizes over 2.5 m (the check of stage I).
  // Where chance gave less: raise the highest animal there (raising is always safe over a ledge), or trade the
  // sizes of two animals, with the pace traded along and the round checked for the larger reach
  for (const pv of ERA.views) {
    const ids = [];
    for (let j = 0; j < endoceras.length; j += 8) if (hypot(endoceras[j] - pv[0], endoceras[j + 2] - pv[2]) <= 30) ids.push(j);
    if (ids.length < 2) continue;
    let lo = ids[0], hi = ids[0], sLo = ids[0], sHi = ids[0];
    for (const j of ids) {
      if (endoceras[j + 1] < endoceras[lo + 1]) lo = j;
      if (endoceras[j + 1] > endoceras[hi + 1]) hi = j;
      if (endoceras[j + 6] < endoceras[sLo + 6]) sLo = j;
      if (endoceras[j + 6] > endoceras[sHi + 6]) sHi = j;
    }
    if (endoceras[hi + 1] - endoceras[lo + 1] < 6.5) {
      const want = min(12, endoceras[lo + 1] + 6.8);
      for (const cand of [want, want - 0.7, min(12, want + 0.7), want - 1.4]) {
        let free = true;
        for (let j = 0; j < endoceras.length; j += 8) if (j !== hi && hypot(endoceras[j] - endoceras[hi], endoceras[j + 2] - endoceras[hi + 2]) < 12 && abs(cand - endoceras[j + 1]) < 2) { free = false; break; }
        if (free || cand === want - 1.4) { endoceras[hi + 1] = max(endoceras[hi + 1], cand); break; }
      }
    }
    if (endoceras[sHi + 6] - endoceras[sLo + 6] < 2.6) {
      // a small donor into the circle is always safe; a large one only where the circle's round has the reach
      const swap = (ja, jb) => {
        const L1 = endoceras[ja + 6], v1 = abs(endoceras[ja + 5]) * endoceras[ja + 3], v2 = abs(endoceras[jb + 5]) * endoceras[jb + 3];
        endoceras[ja + 6] = endoceras[jb + 6]; endoceras[jb + 6] = L1;
        endoceras[ja + 5] = (v2 / endoceras[ja + 3]) * (endoceras[ja + 5] < 0 ? -1 : 1);
        endoceras[jb + 5] = (v1 / endoceras[jb + 3]) * (endoceras[jb + 5] < 0 ? -1 : 1);
      };
      let done = false;
      for (const j2 of ids) {
        if (done) break;
        for (let j = 0; j < endoceras.length && !done; j += 8) {
          if (ids.includes(j) || endoceras[j + 6] < endoceras[sLo + 6] + 2.7) continue;
          if (!clearRound(endoceras[j2], endoceras[j2 + 2], endoceras[j2 + 3], endoceras[j + 6] * 0.5)) continue;
          swap(j2, j); done = true;
        }
      }
    }
  }
  ENDOCERAS.data = new Float32Array(endoceras);
  // --- ground grid for the zoo of floor-following animals (Astraspis, Endoceras).
  // gy is fast (nearest column of the density grid, 0.75 m); gyExact is too slow for 333 k calls
  for (let j = 0; j < GRN; j++) for (let i = 0; i < GRN; i++) {
    const x = i * 0.5 - GRH, z = j * 0.5 - GRH;
    GRD[i + GRN * j] = gy(x, z);
  }
  // --- the trilobites: about 600 in loose crowds on the mud between the meadows, many half dug in
  // (walkers_isotelus.js; it measures the drawn ground, so it runs after everything that stands is placed)
  makeIsotelus(W);
  // --- the sea scorpions: about 20 alone, far apart, near the trilobite crowds
  makeMegalograptus(W);
  // --- zoo: swimmers
  zooMove('graptolite', new Float32Array(graptoliteZoo), zooGraptolite, 5);
  zooMove('orthocones', ORTHOCONES.data, zooOrthocone, 5); // per individual: the list is the kind's own (qa 5b)
  zooMove('astraspis', ASTRASPIS.data, zooAstraspis, 5); // per individual: the list is the kind's own (qa 5b)
  zooMove('endoceras', ENDOCERAS.data, zooEndoceras, 15);
  // --- the shelf as a backdrop: named where nothing else is looked at
  for (let z = -100; z <= 100; z += 12) {
    const x = 0, y = floorH(x, z) + 1;
    backdrop('shelf', x - 10, y, z, x + 10, y, z, 15, 6);
  }
}
