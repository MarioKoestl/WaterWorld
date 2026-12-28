// ============================================================================
// cambrian: what is drawn, and where it stands (load-time only)
// ============================================================================
// The kinds of this world in drawing order (see kind() in engine/tools.js). What lies about: stones that broke off
// the wall, in three shapes (with a simpler mesh from 40 m on), pebbles and grit. What stands still: the tulip animal and
// three bushes of the sponge Vauxia (meshes in standing.js), each with a simpler mesh further away. What swims:
// Marrella, Metaspriggina, Opabinia, Anomalocaris and the jellyfish (each in its own file, swimmers_<name>.js: the
// first of them brings what all their shaders share, S_SEA of swimmers.js). The jellyfish is see-through and is
// drawn after everything else. What walks, Hallucigenia and the trilobite, is in walkers.js.
// Everything alive is made true size by TS (era.js): the tulip animal is 20 cm high, Vauxia 8 cm. They stand by the
// ten thousand in a sea of 50 m, so they are sorted into cells of 3 m (cells: 8): only those within 3 m of the camera
// get the full mesh. They cast no shadow: the shadow map has about 9 cm a texel.
// (id: the zoo entry a kind belongs to, for the counts of tools/map.mjs. The engine does not read it)
// A stone that lies in mud. y is up and the mud is at y = 0. It is a lump like the engine's meshChunk, sunk into the
// mud by a third of its height, so that its sides lean inward where they come out of the mud (a half sphere would
// stand on it like a stump). The four planes that cut it all lean inward: a face they cut looks up or to the side,
// never down. From its widest part down its sides go straight on for 0.4 of its size and close in a flat underside,
// so that no gap shows where the mud falls away from it. Where it meets the mud it flares, up to a third wider: the
// mud that lies banked against its foot (the shader gives that part the look of mud). Its aux, for the shader: how
// high a place is over the mud, in units of its size. (sd: its seed; sub, det: how fine, and whether it has the
// small lumps)
function meshBoulder(sd, sub = 2, det = sub > 2) {
  rseed(100 + sd);
  const pl = []; for (let i = 0; i < 4; i++) { const a = rnd() * TAU, e = rr(0.1, 1.1); pl.push([cos(a) * cos(e), sin(e), sin(a) * cos(e), rr(0.6, 0.92)]); }
  const hy = rr(0.6, 1), sink = 0.35 * hy;
  const lump = (x, y, z) => {
    const r = 1 + (fbm(x * 1.6 + sd, y * 1.6, z * 1.6, 2) - 0.5) * 0.7 + (det ? (fbm(x * 4 + sd, y * 4, z * 4, 2) - 0.5) * 0.25 : 0);
    let px = x * r, py = y * r * hy, pz = z * r;
    for (const p of pl) { const d = px * p[0] + py * p[1] + pz * p[2] - p[3]; if (d > 0) { px -= p[0] * d; py -= p[1] * d; pz -= p[2] * d; } }
    return [px, py - sink, pz];
  };
  const m = icosphere(sub, (x, y, z) => {
    if (y >= 0) return lump(x, y, z);
    const hl = hypot(x, z) || 1e-6, E = lump(x / hl, 0, z / hl), k = y > -0.6 ? 1 : (1 + y) / 0.4;
    return [E[0] * k, E[1] - 0.4 * min(-y / 0.6, 1), E[2] * k];
  });
  for (let i = 0; i < m.aux.length; i++) {
    const h = clamp(m.p[i * 3 + 1], 0, 1), f = 1 + 0.3 * pow(1 - min(h / 0.14, 1), 2);
    m.p[i * 3] *= f; m.p[i * 3 + 2] *= f; m.aux[i] = h;
  }
  return m;
}
const stone = (sd, sub, det) => () => meshBoulder(sd, sub, det).build();
// (the turn of a stone: about the upright, and leaning up to 0.2 rad to some side. From the four numbers of a random
// turn, so that the random stream of the stones is the one it was)
const stoneTurn = (q) => { const a = atan2(q[1], q[3]) * 2, b = atan2(q[2], q[0]), t = 0.2 * abs(q[0]), X = cos(b) * sin(t / 2), Z = sin(b) * sin(t / 2), C = cos(t / 2), s = sin(a / 2), c = cos(a / 2); return [X * c - Z * s, C * s, X * s + Z * c, C * c]; };
const STONE = [4, 15, 27].map((sd) => kind({ solid: 1, shadow: 1, cells: 1, far: 130, lodFrom: 40, mesh: stone(sd, 3), lod: stone(sd, 2, 1) }));
const GRIT = kind({ solid: 1, shadow: 1, cells: 1, far: 34, mesh: stone(9, 1) });
// (a piece of 9 cm and more is looked at as a stone: within 6 m it gets a rounder mesh, so it is sorted into fine cells)
const PEBBLE = kind({ solid: 1, shadow: 1, cells: 8, far: 60, lodFrom: 6, mesh: stone(9, 2), lod: stone(9, 1) });
const TULIP = [0, 1, 2].map((v) => kind({ id: 'siphusauctum', solid: 1, cells: 8, far: 40, lodFrom: 3, mesh: () => meshTulip(v).build(), lod: () => meshTulip(v, 1).build() }));
const VAUXIA = [1, 2, 3].map((sd) => kind({ id: 'vauxia', solid: 1, cells: 8, far: 35, lodFrom: 3, mesh: () => meshVauxia(sd).build(), lod: () => meshVauxia(sd, 1).build() }));

// ---------------------------------------------------------------- where the life is
// One small sea with life all through it (docs/briefs/cambrian-life.md, stage E; before it the life stood in four
// gardens up to 110 m apart, with bare mud between them). The sea is SEA of era.js. What stands and what walks runs
// on for 15 m beyond its edge, ever sparser, so that the view outward is not empty; beyond that there is rock and
// mud and nothing alive. The pattern is grown, not sown: each kind has its ground, and where a kind is comes from a
// noise over the sea floor, so that no two places are alike.
//   tulip animals   fields of every size where fieldAt() is above 0: on the lower mud, in clumps, dense in the middle of
//                   a field and loose at its ragged rim, with young ones and single ones a little way out; together on
//                   about a quarter of the mud; fewer on the fresh mud of the tongue, none on the blocks. A field
//                   thins out towards the mud a swarm of Marrella keeps clear and gives way there. And tufts of one
//                   to a dozen on the open mud, on its slopes too
//   algae           mats where matAt() is above 0: on the higher mud away from the wall and between the fields, and
//                   where a swarm of Marrella grazes; tufts all over the open mud, on its slopes too, and on the
//                   level tops of the ledges and the blocks; and threads that hang on the rock
//   sponges         thickets on the rock of every block and on the wall and its ledges
//   walkers         on the level mud between the fields, more of them where a field or a mat is near (walkAt())
//   swimmers        on the paths of swimmers.js, which were laid on a map of all this
// seaIn: 1 in the sea, falling to 0 over the 15 m beyond its edge
const seaIn = (x, z) => { const k = sstep(15, 0, seaOut(x, z)); return k * k * k; };
// Fields that are sure to be there: x, z, how far they reach. The first is in front of test pose 1, where the player
// starts: among the tulip animals
const FIELDS = [[37.2, -33.2, 4]];
// What a field grows from: three layers of noise, one of 14 m, one of 5 m and one of 2 m, so that there are large
// fields, small ones and single tufts, and no two alike; more on the lower mud (y: its height), less on the fresh mud
// of the tongue, nothing on a block, and less beyond the edge of the sea. Above FIELD_T a field begins; FIELD_W
// further up it is as dense as it gets. (FIELD_T is set so that the fields take about a quarter of the mud of the sea:
// tools/map.mjs shows them)
const FIELD_T = 0.52, FIELD_W = 0.12, MAT_T = 0.575;
const growN = (x, z, f, ox, oy) => fbm(x * f + ox, oy, z * f, 2);
// (SWARM: how near a place is to the mud a swarm of Marrella keeps clear, seaRoom of swimmers.js: 1 on it, 0 from
// about 0.8 m on, a quarter of a metre more or less from place to place. A field gives way there, so the swarm has
// a bay with a loose, wandering rim in it and not a ring that looks mown. swarmFade: how much of a field is left
// near that bay, from next to nothing at its rim to all of it about 5 m out, half a metre more or less: so a
// field thins towards the bay and does not stop at it like a hedge, and what stands between two bays that lie
// 3 or 4 m apart is a loose stand and never a dense strip (which from the side is a hedge again: it was one in
// front of test pose 5, twice). swarmMat: the mat of algae the swarm grazes on, in
// patches: only a short turf may stand where its animals come down to the mud (seaRoom), and without the mat that
// mud would be bare, 2 to 4 m across)
const swarmD = (() => {
  const st = 0.25, x0 = SEA[0] - SEA[2] - 18, z0 = SEA[1] - SEA[3] - 18, nx = Math.ceil((2 * SEA[2] + 36) / st) + 1, nz = Math.ceil((2 * SEA[3] + 36) / st) + 1, D = new Float32Array(nx * nz).fill(9);
  SEA_WAYS.marrella.forEach((w, k) => {
    // (measured as far out as swarmFade asks: 5 m and the 0.6 m of its noise beyond the clear radius. It was
    // measured only 2.5 m out from the path, and where that ended a field was dense at one step)
    const R = MR_SWARMS[k][1] + 0.27, n = Math.ceil((R + 5.8) / st);
    for (const p of seaLane(w, 0.2)) {
      const i0 = round((p[0] - x0) / st), j0 = round((p[1] - z0) / st);
      for (let j = max(j0 - n, 0); j <= j0 + n && j < nz; j++) for (let i = max(i0 - n, 0); i <= i0 + n && i < nx; i++) { const d = max(hypot(x0 + i * st - p[0], z0 + j * st - p[1]) - R, 0); if (d < D[i + nx * j]) D[i + nx * j] = d; }
    }
  });
  return (x, z) => { const u = (x - x0) / st, v = (z - z0) / st, i = floor(u), j = floor(v); if (i < 0 || j < 0 || i >= nx - 1 || j >= nz - 1) return 9; const a = u - i, b = v - j, o = i + nx * j; return mix(mix(D[o], D[o + 1], a), mix(D[o + nx], D[o + nx + 1], a), b); };
})();
const SWARM = (x, z) => sstep(0.8, 0.05, swarmD(x, z) + 0.5 * (fbm(x * 1.1 + 3, 7, z * 1.1, 2) - 0.5));
const swarmFade = (x, z) => {
  let f = 0.05 + 0.95 * pow(sstep(0.3, 5, swarmD(x, z) + 1.2 * (fbm(x * 0.6 + 13, 3, z * 0.6, 2) - 0.5)), 1.5);
  // (a field that is sure keeps three quarters of itself next to a swarm: the one of test pose 1 has a swarm
  // beside it, and the player starts among its animals)
  for (const s of FIELDS) f = max(f, 0.75 * sstep(1.15, 0.7, hypot(x - s[0], z - s[1]) / s[2]));
  return f;
};
const swarmMat = (x, z) => SWARM(x, z) * (0.25 + 0.75 * sstep(0.32, 0.6, fbm(x * 0.9 + 21, 4, z * 0.9, 2))) * seaIn(x, z);
const fieldV = (x, z, y) => {
  const fine = 0.09 * (fbm(x * 0.8, 5, z * 0.8, 2) - 0.5) + 0.06 * (fbm(x * 2.3, 9, z * 2.3, 2) - 0.5);
  let v = 0.38 * growN(x, z, 0.07, 3.1, 17) + 0.42 * growN(x, z, 0.2, 11, 4) + 0.2 * growN(x, z, 0.5, 29, 8) + 0.07 * sstep(-45.2, -47.4, y) + fine - 0.08 * sstep(0, 12, seaOut(x, z));
  for (const s of FIELDS) v = max(v, FIELD_T + 1.4 * FIELD_W * (1.15 - hypot(x - s[0], z - s[1]) / s[2]) + fine);
  return v - 0.1 * tongueAt(x, z) - 2.5 * blockAt(x, z) - 0.3 * SWARM(x, z);
};
// TULIPS: how many tulip animals are tried on a square metre in the middle of a field (about half of them find room);
// LONE: the share of the mud outside the fields that has a tuft of them all the same (more where a noise says so,
// fewer elsewhere). TUFTS: the same for a tuft of algae off the mats. MAT_THREADS, MAT_TUFTS:
// the threads and the tufts of a square metre of a dense algae mat. BELLS: the jellyfish of the sea. WALK_T, WALK_H:
// how many trilobites and Hallucigenias a site gets, as a share of what its ground calls for
const TULIPS = 145, LONE = 0.4, TUFTS = 0.75, MAT_THREADS = 800, MAT_TUFTS = 34, BELLS = 64, WALK_T = 1, WALK_H = 1;
// how densely a place is grown with tulip animals, 0 to 1 (y: the height of the mud there); where single ones stand
// out from the rim of a field (fieldNear); and how dark the mud is under them: the dark begins with the single ones,
// rises slowly and never gets to the full, so that from above a field does not sit on a stain with an outline
const fieldAt = (x, z, y) => sstep(FIELD_T, FIELD_T + FIELD_W, fieldV(x, z, y)) * seaIn(x, z) * swarmFade(x, z);
const fieldNear = (x, z, y) => sstep(FIELD_T - 0.1, FIELD_T, fieldV(x, z, y)) * seaIn(x, z);
const fieldDark = (x, z, y) => 0.5 * sstep(FIELD_T - 0.1, FIELD_T + 0.14, fieldV(x, z, y)) * seaIn(x, z) * swarmFade(x, z);
// How much of a place an algae mat takes, 0 to 1: in ragged patches of a few metres on the higher mud, 5 m and more
// from the foot of the wall, where no field stands, thin on the fresh mud of the tongue; about a sixth of the mud of
// the sea. And the mud a swarm of Marrella keeps clear is a mat too (swarmMat above): with those about a quarter
const matV = (x, z, y) => 0.25 * growN(x, z, 0.06, 40, 3) + 0.75 * growN(x, z, 0.4, 7, 23) + 0.08 * sstep(-47.2, -45, y) - 0.06 * tongueAt(x, z) - 0.05 * sstep(0, 12, seaOut(x, z)) - 0.3 * sstep(9, 4, wallX(z) - x);
const matOff = (x, z, y) => (1 - sstep(FIELD_T - 0.05, FIELD_T - 0.01, fieldV(x, z, y))) * seaIn(x, z);
const matAt = (x, z, y) => max(sstep(MAT_T, MAT_T + 0.16, matV(x, z, y)) * matOff(x, z, y), swarmMat(x, z));
// How dark the mud is under a mat (the ground map; look.js breaks a weak stain up with a noise of its own). It begins
// further out than the threads and never gets to the full: so a mat is mottled and fades out, and from above it does
// not show as a dark shape with an outline
const matStain = (x, z, y) => max(0.5 * sstep(MAT_T - 0.1, MAT_T + 0.2, matV(x, z, y)) * matOff(x, z, y), 0.45 * swarmMat(x, z));

// (Marrella, 2 cm long and many hundred of them, has a simple mesh from 1.2 m on, and beyond 9 m, where it is a
// pixel or two, it is not drawn: the distance is that of its swarm, mrWhere)
const MARRELLA = kind({ id: 'marrella', mesh: () => meshMarrella().build(), lod: () => meshMarrella(1).build(), lodFrom: 1.2, far: 9, where: (d, o) => mrWhere(d, o), wgsl: S_SEA + S_MARRELLA, vs: 'vsMarrella', fs: 'fsMarrella' });
const METASPRIGGINA = kind({ id: 'metaspriggina', mesh: () => meshMetaspriggina().build(), wgsl: S_METASPRIGGINA, vs: 'vsMetaspriggina', fs: 'fsMetaspriggina' });
const OPABINIA = kind({ id: 'opabinia', mesh: () => meshOpabinia().build(), wgsl: S_OPABINIA, vs: 'vsOpabinia', fs: 'fsOpabinia' });
const ANOMALOCARIS = kind({ id: 'anomalocaris', mesh: () => meshAnomalocaris().build(), wgsl: S_ANOMALOCARIS, vs: 'vsAnomalocaris', fs: 'fsAnomalocaris' });
const MEDUSA = kind({ id: 'burgessomedusa', glass: 1, mesh: () => meshMedusa().build(), wgsl: S_MEDUSA, vs: 'vsMedusa', fs: 'fsMedusa' });
// The paths of the swimmers lie in open water: `node tools/ways.mjs cambrian` checks every one of them against the
// rock, so run it after a change here or in swimmers.js

// ---------------------------------------------------------------- scattering
// W: the tools of the engine (makeTools in engine/tools.js). Each system below starts its own random stream with
// rseed(n): an extra rnd() inside one changes everything after it in that system, and nothing in the others.
// An instance of a solid kind is x y z, size, its turn, material, seed, texture scale, and how it moves (see tools.js)
function makeWorld(W) {
  const { T, Dw, cellOf, pickV, nearFly, nearPose, gy, gyExact, hitDrawn, grad, snap, tangent, leaf, big, small, place, backdrop, piece } = W;
  // so many of something on a patch that calls for n of them: the whole part of n, and one more as often as its rest says
  const howMany = (n) => (n | 0) + (rnd() < n % 1 ? 1 : 0);
  // The ground under a round of radius r about x, z, near the height y: [the lowest of its middle and n points on its
  // rim, the height at its middle]. Null where the middle is not near y (an overhang over it) or a point finds no
  // ground. On rock (a block, a ledge) it is asked of the drawn triangles, which the density field is centimetres
  // off there; on the mud of the density field
  const groundUnder = (x, y, z, r, n, rock) => {
    const at = (px, pz) => { if (!rock) return gyExact(px, pz); const d = hitDrawn(px, y + 1.2, pz, 0, -1, 0, 2.4); return d < 0 ? NaN : y + 1.2 - d; };
    const g0 = at(x, z); if (!(abs(g0 - y) <= 0.3)) return null;
    let low = g0; for (let a = 0; a < n; a++) { const g = at(x + cos(a * TAU / n) * r, z + sin(a * TAU / n) * r); if (!(g === g)) return null; low = min(low, g); }
    return [low, g0];
  };
  // --- stones at the foot of the wall and on the tongues of mud: the closer to the wall, the more and the larger.
  // Only where the ground is nearly level and carries the whole stone, and sunk into the mud a little
  rseed(1);
  for (let i = 0; i < 90000; i++) {
    const k = pickV(), x = T.wp[k], y = T.wp[k + 1], z = T.wp[k + 2], out = wallX(z) - x;
    if (out > 60 || y > -26 || T.wn[k + 1] < 0.9 || hypot(x, z) > 160) continue;
    const near = sstep(26, 3, out);
    if (rnd() > 0.02 + 0.5 * near + 0.1 * tongueAt(x, z) || nearFly(x, y, z, 2.5)) continue;
    const sc = 0.22 + (0.5 + 1.3 * near) * pow(rnd(), 3), q = qRand(), e = sc * 0.7;
    if (Dw(x + e, y - sc * 0.45, z) <= 0 || Dw(x - e, y - sc * 0.45, z) <= 0 || Dw(x, y - sc * 0.45, z + e) <= 0 || Dw(x, y - sc * 0.45, z - e) <= 0) continue;
    // (none in the way of a swimmer, seaRoom of swimmers.js: left out after its random numbers were drawn, so that
    // every other stone lies where it lay)
    const which = rnd() * 3 | 0, sd = rnd();
    if (min(seaRoom(x, z), seaRoom(x + e, z), seaRoom(x - e, z), seaRoom(x, z + e), seaRoom(x, z - e)) < sc * 0.9) continue;
    // (The mud line of its mesh, meshBoulder, lies at the lowest ground under it: of the heights round it at nine
    // tenths of its size. So no side of it stands off the mud; on a slope its uphill side is in the mud. Where the
    // ground falls by nearly half its size it would hang: no stone there, and none under an overhang, where the
    // ground from above is not its ground)
    // (on rock it has to lie nearly level: there is no mud there to take up the rest)
    const rock = blockAt(x, z) > 0.02 || y > -40, G = groundUnder(x, y, z, sc * 0.9, 8, rock);
    if (!G || G[1] - G[0] > (rock ? 0.25 : 0.45) * sc) continue;
    const qs = stoneTurn(q);
    STONE[which].at[cellOf(x, z)].push(x, G[0] - 0.04 * sc, z, sc, qs[0], qs[1], qs[2], qs[3], 1, sd, 0, 0);
  }
  rseed(2);
  for (let i = 0; i < 260000; i++) {
    const k = pickV(), dx = rr(-0.4, 0.4), dz = rr(-0.4, 0.4), x = T.wp[k] + dx, z = T.wp[k + 2] + dz, y = T.wp[k + 1], out = wallX(z) - x;
    if (out > 40 || y > -26 || T.wn[k + 1] < 0.9 || hypot(x, z) > 160 || rnd() > 0.05 + 0.95 * sstep(30, 2, out)) continue;
    const sc = 0.04 + 0.22 * pow(rnd(), 2), q = qRand();
    if (Dw(x, y - 0.3, z) <= 0) continue;
    const sd = rnd(); if (seaRoom(x, z) < sc * 0.7) continue;
    // (its height is that of the mud where it lies, not that of the corner of the terrain it was thrown from: on a
    // slope that is up to 20 cm apart, and a piece of 10 cm would hang in the water. Its mud line lies where the mud
    // is lowest under it: the steeper the place, the deeper)
    // (a pebble, 9 cm and more, lies as a stone does: at the lowest ground under it, and not where that falls away)
    const tilt = sqrt(1 - T.wn[k + 1] * T.wn[k + 1]) / T.wn[k + 1], yp = y - (dx * T.wn[k] + dz * T.wn[k + 2]) / T.wn[k + 1], qs = stoneTurn(q);
    if (sc < 0.09) { GRIT.at[cellOf(x, z)].push(x, yp - sc * (0.05 + 0.8 * tilt), z, sc, qs[0], qs[1], qs[2], qs[3], 1, sd, 34, 0); continue; }
    const rock = blockAt(x, z) > 0.02 || y > -40, G = groundUnder(x, yp, z, sc * 0.9, 4, rock);
    if (!G || G[1] - G[0] > (rock ? 0.25 : 0.45) * sc) continue;
    PEBBLE.at[cellOf(x, z, 8)].push(x, G[0] - 0.04 * sc, z, sc, qs[0], qs[1], qs[2], qs[3], 1, sd, 34, 0);
  }
  // (the stones of the sea and of the 16 m round it, in squares of 2 m: nothing is planted inside one)
  const stoneAt = new Map(), sq = (x, z) => floor(x / 2) * 4096 + floor(z / 2);
  for (const S of STONE) for (const L of S.at) for (let i = 0; i < L.length; i += 12) if (seaOut(L[i], L[i + 2]) < 16) { const c = sq(L[i], L[i + 2]); if (!stoneAt.has(c)) stoneAt.set(c, []); stoneAt.get(c).push(L[i], L[i + 2], L[i + 3]); }
  const inStone = (x, z, room) => { for (let a = -2; a <= 2; a += 2) for (let b = -2; b <= 2; b += 2) { const L = stoneAt.get(sq(x + a, z + b)); if (L) for (let i = 0; i < L.length; i += 3) if (hypot(x - L[i], z - L[i + 1]) < L[i + 2] * 1.3 + room) return true; } return false; };
  // --- ground map (512 x 512 over the world): red is the mud of the tongues, green what lies under a fallen block.
  // Alpha is 0 off the basin, at least one half where the ground is the mud of the basin (plain, apron and tongues:
  // the lowest floor there lies deep), which is mud however steep it is, and above one half the algae mat there.
  // Blue is how dense a field of tulip animals stands: the mud is dark under it (look.js. For the engine blue is the
  // share of an era's second water: this world has only one, and its AIR makes both the same)
  for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) {
    const x = (i + 0.5) / 512 * 384 - 192, z = (j + 0.5) / 512 * 384 - 192, o = (i + 512 * j) * 4, f = W.floorsAt(x, z), y = f.length ? f[f.length - 2] : 0;
    W.gm[o] = tongueAt(x, z) * 255; W.gm[o + 1] = blockAt(x, z) * 255; const near = y < -37.5 && seaOut(x, z) < 16;
    W.gm[o + 2] = near ? fieldDark(x, z, y) * 255 : 0; W.gm[o + 3] = y < -37.5 ? 128 + (near ? 127 * matStain(x, z, y) : 0) : 0;
  }
  // --- drifting particles: mud and marine snow, many of them, so that a shaft of light is full of them. They are
  // kept in a box of 24 m round the camera (SNOWB in air.js), where they drift with the current and its gusts
  rseed(3);
  W.snow(60000);

  // The vertices of the terrain in the sea and in the 16 m round it, k of each. What stands is set down round them:
  // each has the square of 0.75 m about it to itself (the grid of the density field), so together they cover the
  // floor once
  const NEARV = []; for (let k = 0; k < T.wp.length; k += 3) if (seaOut(T.wp[k], T.wp[k + 2]) < 16) NEARV.push(k);
  // --- sponges: thickets on the rock of the fallen blocks, of the wall and of its ledges, where it is not level (mud
  // lies on what is level): on every block, and on the wall in patches, thickest near its foot and on the rims of its ledges. A thicket is a few
  // bushes within a quarter of a metre. A bush grows out of the rock and leans upwards, about halfway: so its foot
  // sits on the rock nearly all round, and on a steep face it does not stick out sideways. Each bush is an exhibit: a
  // line from its foot up its own axis. Its last number is below 0: the current reaches it, and the ends of its
  // tubes give a little (standSway3 in look.js)
  // (the ledge of test pose 3 is sure to have them: within 6 m of its camera, not nearer than 1.3 m)
  // (top: the level top of a ledge, above the basin. Mud lies there, and thickets stand on it in patches, fewer than
  // on the rock)
  rseed(5);
  const ledge = [W.views[2][0], gy(W.views[2][0], W.views[2][2]) + W.views[2][1], W.views[2][2]];
  for (const k of NEARV) {
    const x = T.wp[k], y = T.wp[k + 1], z = T.wp[k + 2], ny = T.wn[k + 1];
    const top = ny > 0.84;
    if (y > -17 || ny < -0.15 || (top && (y < -40 || blockAt(x, z) > 0.3))) continue;
    // (not on the mud of the basin: down there everything that is not a block and not nearly upright is mud, however
    // steep it lies, the flanks of the tongue too. look.js draws it so)
    if (y < -37 && ny > 0.3 && blockAt(x, z) < 0.3) continue;
    const onBlock = blockAt(x, z) > 0.3 && y < -40, patch = fbm(x * 0.08, y * 0.08, z * 0.08, 2), dl = hypot(x - ledge[0], y - ledge[1], z - ledge[2]);
    const grows = top ? 0.4 * sstep(0.42, 0.6, fbm(x * 0.3 + 9, y * 0.3, z * 0.3, 2)) : onBlock ? 0.34 : sstep(0.25, 0.4, patch) * mix(0.3, 0.42, sstep(-34, -42, y)) * (ny > 0.45 ? 2.2 : 1);
    if (rnd() > max(seaIn(x, z) * grows, dl > 1.3 ? 0.75 * sstep(6, 3, dl) * (top ? 0.35 : 1) : 0) || nearFly(x, y, z, 2)) continue;
    const n0 = [T.wn[k], ny, T.wn[k + 2]], [t1, t2] = tangent(n0), cnt = 3 + rnd() * 7 | 0, sd = rnd();
    for (let j = 0; j < cnt; j++) {
      const a = rr(-1, 1) * (0.06 + cnt * 0.02), b = rr(-1, 1) * (0.06 + cnt * 0.02);
      const s = snap(x + t1[0] * a + t2[0] * b, y + t1[1] * a + t2[1] * b, z + t1[2] * a + t2[2] * b, n0);
      if (!s) continue;
      // onto the rock as it is drawn: on rough rock the surface that snap finds in the density field can be centimetres
      // off it, and a bush of 8 cm would stand half inside it
      const hd = hitDrawn(s[0] + s[3] * 0.4, s[1] + s[4] * 0.4, s[2] + s[5] * 0.4, -s[3], -s[4], -s[5], 0.9); if (hd < 0) continue;
      s[0] += s[3] * (0.4 - hd); s[1] += s[4] * (0.4 - hd); s[2] += s[5] * (0.4 - hd);
      let ux = s[3], uy = s[4] + 0.7, uz = s[5]; const l = hypot(ux, uy, uz); ux /= l; uy /= l; uz /= l;
      const q = qMul(qFromY(ux, uy, uz), qAxis(0, 1, 0, rnd() * TAU)), sc = rr(0.92, 1.08) * TS, p = [s[0] - ux * 0.06 * TS, s[1] - uy * 0.06 * TS, s[2] - uz * 0.06 * TS];
      VAUXIA[rnd() * 3 | 0].at[cellOf(p[0], p[2], 8)].push(p[0], p[1], p[2], sc, q[0], q[1], q[2], q[3], 3, fract(sd + rr(-0.04, 0.04)), 2 / TS, -1);
      piece('vauxia', p, q, [0, 0, 0], [0, 1.6 * sc, 0], 1.5, 0.55 * sc);
    }
  }
  // --- tulip animals: the fields (fieldAt above). As many candidates to a square metre as stand in the middle of a
  // field; each stays as often as the field is dense where it is, far more often in a knot and seldom between two
  // (a noise of a foot or two), in groups a metre or two across with thin places between them, and now and
  // then a little way out from the rim. Most are full grown; a young one is half to four fifths as high, one in
  // five in the middle of a field and half of them at its rim and in the tufts on the open mud. None closer than 4.5 cm to another, none inside a stone, none in the way of a swimmer
  // (seaRoom of swimmers.js) and none under the camera of a test pose.
  // (sw, the last number of its instance: below 0, so the current bends it, and how soft it is, from -2 for the
  // stiffest to -4: standSway3 in look.js)
  rseed(11);
  {
    const occ = new Set(), ok = (x, z) => floor(x / 0.045) * 100003 + floor(z / 0.045);
    for (const k of NEARV) {
      const x0 = T.wp[k], y0 = T.wp[k + 1], z0 = T.wp[k + 2];
      if (T.wn[k + 1] < 0.75 || y0 > -40) continue;
      // (outside the fields: a tuft on one square in three, more of them where a noise of a few metres says so, on the
      // fresh mud of the tongue as well. Most are one to three within a hand's width, one in three is a clump of
      // five to thirteen within a foot or two)
      const inField = T.wn[k + 1] >= 0.85 && max(fieldNear(x0, z0, y0), fieldNear(x0 - 0.38, z0 - 0.38, y0), fieldNear(x0 + 0.38, z0 - 0.38, y0), fieldNear(x0 - 0.38, z0 + 0.38, y0), fieldNear(x0 + 0.38, z0 + 0.38, y0)) > 0;
      const more = sstep(0.38, 0.66, fbm(x0 * 0.3 + 50, 3, z0 * 0.3, 2));
      const lone = !inField && rnd() < LONE * (0.6 + 1.6 * more) * seaIn(x0, z0) && blockAt(x0, z0) < 0.04, lx = rr(-0.3, 0.3), lz = rr(-0.3, 0.3);
      if (!inField && !lone) continue;
      const clump = rnd() < 0.34, wide = clump ? rr(0.12, 0.3) : rr(0.03, 0.1);
      for (let j = inField ? howMany(TULIPS * 0.5625) : clump ? 5 + (rnd() * 9 | 0) : 1 + (rnd() * 3 | 0); j > 0; j--) {
        const x = x0 + (inField ? rr(-0.375, 0.375) : lx + rr(-wide, wide)), z = z0 + (inField ? rr(-0.375, 0.375) : lz + rr(-wide, wide));
        let often = 1, young = 0.5;
        if (inField) {
          // (towards the ground of a swarm a field thins out: swarmFade)
          const v = fieldV(x, z, y0), si = seaIn(x, z), fade = swarmFade(x, z), dense = sstep(FIELD_T, FIELD_T + FIELD_W, v) * si * fade;
          // (a field is made of groups a metre or two across, with thin places between them: a noise of that size.
          // Without it a narrow field seen from the side was one even row, like a hedge)
          const group = 0.1 + 0.9 * sstep(0.38, 0.56, fbm(x * 0.75 + 31, 6, z * 0.75, 2));
          // (and a group is made of knots a foot or two across with gaps between them: where a field is loose, the
          // knots are what is left of it, so its animals stand in clumps and not each at the same distance)
          const knot = 0.15 + 1.7 * sstep(0.36, 0.64, fbm(x * 2.6, 2, z * 2.6, 2));
          // (the single ones round a field stand in knots too and thin towards a swarm's ground as the field does:
          // strewn evenly, ten to a square metre, they alone made a row of a field that had thinned out)
          // (with the square of how dense the field is: its middle is full, and where it is thin, at its rim and
          // near a swarm's ground, only a knot here and there is left. With less than the square a thin stand 10 m
          // away, seen from a diver's height, was still one closed row)
          often = max(dense * dense * knot * group, 0.07 * sstep(FIELD_T - 0.1, FIELD_T, v) * si * knot * (0.25 + 0.75 * fade)); young = mix(0.55, 0.22, dense * group);
        }
        const keepIt = rnd() < often, sc = (rnd() < young ? rr(0.5, 0.82) : rr(0.84, 1.1)) * TS, q = qMul(qAxis(rr(-1, 1), 0, rr(-1, 1), rr(0, 0.1)), qAxis(0, 1, 0, rnd() * TAU)), sd = rnd(), sw = -rr(0.1, 0.2) / TS;
        if (!keepIt || nearPose(x, z, 0.6) || seaRoom(x, z) < 0.2 * min(sc / TS, 1) || inStone(x, z, 0.02) || blockAt(x, z) > 0.04) continue;
        let free = true; for (let a = -1; a <= 1 && free; a++) for (let b = -1; b <= 1 && free; b++) if (occ.has(ok(x + a * 0.045, z + b * 0.045))) free = false;
        if (!free) continue;
        const y = gyExact(x, z); if (grad(x, y, z)[1] < (inField ? 0.85 : 0.75)) continue;
        occ.add(ok(x, z));
        TULIP[sd * 3 | 0].at[cellOf(x, z, 8)].push(x, y - 0.04 * TS, z, sc, q[0], q[1], q[2], q[3], 2, sd, 2 / TS, sw);
        piece('siphusauctum', [x, y, z], q, [0, 0, 0], [0, 4 * sc, 0], 2, 0.4 * TS);
      }
    }
  }
  // --- algae: the mats (matAt above). A mat is a dark stain in the mud (the ground map above) with threads on it:
  // short and hair-fine, close together, lying on the mud and all trailing the way the current goes, their tips a
  // little lifted; and tufts of longer ones that stand up from it, trailing the same way. The second seed of a long
  // thread says whether it is red-brown (look.js). An exhibit every 2.5 m, where a mat is dense. The threads are true
  // length; their width is about three times true, or they would be finer than a pixel. The way the current goes is
  // the one current of air.js (FLOWY), from place to place a little to one side of it or the other; what it does to a
  // thread from moment to moment is leafSway in look.js
  // Off the mats there are tufts all over: on every second square of the open mud (TUFTS; more where a noise of a
  // few metres says so, fewer elsewhere), on its slopes too, and on the mud that lies on the level tops of the
  // ledges and the blocks. A tuft has six to thirty threads; under a swimmer it is as low as the room there
  rseed(6);
  const seen = new Set(), flow = (x, z) => FLOWY + 0.3 * sin(x * 0.021 + z * 0.013);
  for (const k of NEARV) {
    const x0 = T.wp[k], y0 = T.wp[k + 1], z0 = T.wp[k + 2], ny = T.wn[k + 1], up = y0 > -40;
    // (up: a ledge of the wall or the top of a block, where only what is level carries mud)
    if (ny < (up ? 0.9 : 0.72) || y0 > -16) continue;
    const m0 = up || ny < 0.86 ? 0 : matAt(x0, z0, y0), cur = flow(x0, z0), onMud = (dx, dz) => y0 - (dx * T.wn[k] + dz * T.wn[k + 2]) / ny;
    // (a tuft, with a few short threads round its foot: on a mat as well as off it)
    const more = sstep(0.35, 0.65, fbm(x0 * 0.45 + 7, up ? y0 * 0.3 : 1, z0 * 0.45, 2));
    // (where a swarm of Marrella grazes there are four or five of them on a square, as low as the room there: a turf)
    for (let j = up ? (rnd() < TUFTS * (0.55 + 0.95 * more) * seaIn(x0, z0) * (blockAt(x0, z0) > 0.3 ? 0.6 : 1) ? 1 : 0) : howMany((TUFTS * (0.55 + 0.95 * more) + 4 * SWARM(x0, z0)) * seaIn(x0, z0) * (blockAt(x0, z0) > 0.3 ? 0.6 : 1)); j > 0; j--) {
      const dx = rr(-0.35, 0.35), dz = rr(-0.35, 0.35), x = x0 + dx, z = z0 + dz, y = onMud(dx, dz), red = rnd() < 0.3, size = 0.6 + 1.1 * pow(rnd(), 2), room = seaRoom(x, z);
      if (!nearPose(x, z, 0.5) && room >= 0.03) {
        const high = min(size, room / 0.08), wide = 0.008 + 0.012 * size;
        for (let q = 6 + (16 * (size - 0.6) + rr(0, 6) | 0); q > 0; q--) leaf(big, x + rr(-wide, wide), y - 0.001, z + rr(-wide, wide), rr(0.03, 0.07) * high, cur + rr(-0.3, 0.3), rr(0.35, 0.95), rr(0.0012, 0.0021), 0, 1, rnd(), red ? rr(0.75, 1) : rr(0, 0.7), rr(0.1, 0.25));
        for (let q = 0; q < 14; q++) leaf(small, x + rr(-0.05, 0.05), y - 0.0005, z + rr(-0.05, 0.05), rr(0.008, 0.02), cur + rr(-0.45, 0.45), rr(1.2, 1.5), rr(0.0008, 0.0012), 0, 0, rnd(), rnd(), rr(0.12, 0.26));
      }
    }
    // (the short threads of a mat lie flat, none higher than 9 mm: so a mat may lie where a swarm of Marrella comes
    // down to the mud, and its tufts stand only where seaRoom leaves them room)
    if (m0 <= 0.02) continue;
    for (let j = howMany(MAT_THREADS * 0.5625 * sstep(0.02, 0.6, m0)); j > 0; j--) {
      const dx = rr(-0.375, 0.375), dz = rr(-0.375, 0.375);
      leaf(small, x0 + dx, onMud(dx, dz) - 0.0005, z0 + dz, rr(0.008, 0.025), cur + rr(-0.45, 0.45), rr(1.2, 1.5), rr(0.0008, 0.0012), 0, 0, rnd(), rnd(), rr(0.12, 0.26));
    }
    for (let j = howMany(MAT_TUFTS * 0.5625 * sstep(0.02, 0.6, m0)); j > 0; j--) {
      const dx = rr(-0.375, 0.375), dz = rr(-0.375, 0.375), x = x0 + dx, z = z0 + dz, y = onMud(dx, dz), red = rnd() < 0.3;
      if (nearPose(x, z, 0.5) || seaRoom(x, z) < 0.08) continue;
      for (let q = 0; q < 12; q++) leaf(big, x + rr(-0.01, 0.01), y - 0.001, z + rr(-0.01, 0.01), rr(0.035, 0.08), cur + rr(-0.3, 0.3), rr(0.35, 0.95), rr(0.0012, 0.0021), 0, 1, rnd(), red ? rr(0.75, 1) : rr(0, 0.7), rr(0.1, 0.25));
    }
    const c = floor(x0 / 2.5) * 4096 + floor(z0 / 2.5);
    if (m0 > 0.6 && !seen.has(c)) { seen.add(c); place('algae', x0, y0 + 0.02, z0, x0, y0 + 0.02, z0, 1, 1.2); }
  }
  // --- algae on the rock: short limp threads that hang down the wall and the blocks, where the rock is neither level
  // nor an underside
  rseed(7);
  for (const k of NEARV) {
    const x = T.wp[k], y = T.wp[k + 1], z = T.wp[k + 2], ny = T.wn[k + 1];
    if (y > -16 || ny < 0.1 || ny > 0.8 || fbm(x * 0.11 + 5, y * 0.11, z * 0.11, 2) < 0.5 || rnd() > 0.7 * seaIn(x, z) || nearFly(x, y, z, 1.5) || nearPose(x, z, 3.5)) continue;
    const yaw = atan2(T.wn[k + 2], T.wn[k]), red = rnd() < 0.4;
    for (let j = 10 + rnd() * 10 | 0; j > 0; j--) leaf(big, x + rr(-0.3, 0.3) * TS, y + rr(-0.3, 0.3) * TS, z + rr(-0.3, 0.3) * TS, rr(0.4, 1.3) * TS, yaw + rr(-0.9, 0.9), PI - rr(0.3, 1), rr(0.008, 0.014) * TS * 3, 0.3, 1, rnd(), red ? rr(0.75, 1) : rr(0, 0.7), rr(0.3, 0.42));
    if (rnd() < 0.35) place('algae', x, y, z, x, y - 0.4 * TS, z, 1, 0.3);
  }
  // --- the wall itself is an exhibit: four lines along it, from above its foot to near the top of the swimming space,
  // each one metre inside the rock (the lower two behind whatever stands out furthest at their height, not behind
  // the hollow under a ledge). A backdrop: it is named only where nothing else is looked at
  const face = (y, z) => { let x = wallX(z) - 24; while (x < wallX(z) + 6 && Dw(x, y, z) <= 0) x += 0.5; return x; };
  for (const hs of [[-37, -34, -31], [-30, -27], [-22], [-15]]) for (let z = -132, px, pz; z <= 132; z += 8) {
    const x = min(...hs.map((h) => face(h, z))) + 1, y = hs[0] + 1;
    if (z > -132) backdrop('wall', px, y, pz, x, y, z, 15, 5.5);
    px = x; pz = z;
  }

  // --- the swimmers. Nothing that swims is scattered over the ground: the vertex shaders move the animals from the
  // scene time (swimmers_<name>.js), along the paths of swimmers.js. An instance is eight floats, which mean what the
  // shader of its kind says. For the zoo a swarm and a shoal have one row each, in the layout of their animals
  // (the height of the mud on a grid, for the zoo places of those that keep close to it: zooGround in swimmers.js)
  for (let j = 0; j < GRNZ; j++) for (let i = 0; i < GRNX; i++) GRD[i + GRNX * j] = gyExact(GRX0 + i * GRS, GRZ0 + j * GRS);
  const marrellas = [], swarms = [], fishes = [], shoals = [], medusas = [], opabinias = [], hunters = [];
  // (a swarm of Marrella drifts round its ring of SEA_WAYS.marrella. MR_SWARMS of swimmers.js: how many animals, how
  // far they spread from its middle, where on the ring it is at the start, its seed. Its instances: see mrMove in
  // swimmers_marrella.js. MR_AT: where in the list each swarm begins, and where the last one ends)
  rseed(12);
  MR_AT.length = 0;
  SEA_WAYS.marrella.forEach((mw, k) => {
    const [cnt, R, at, sd] = MR_SWARMS[k];
    MR_AT.push(marrellas.length / 8);
    swarms.push(mw.o, mw.n, 1 / mw.T, at, 0, sd, 0.025, R);
    for (let i = cnt; i > 0; i--) marrellas.push(mw.o, mw.n, 1 / mw.T, at, rnd(), sd, rr(0.017, 0.025), R);
  });
  MR_AT.push(marrellas.length / 8);
  // (a shoal of Metaspriggina swims a route of SEA_WAYS.metaspriggina; a route may have more than one, far apart on
  // it. MS_SHOALS of swimmers.js: which route, where on it the shoal is at the start, its seed, how many fish. Its
  // instances: see msMove in swimmers_metaspriggina.js. The tail of each fish beats a whole number of times in a
  // round, so the beat does not jump where a round ends: one for every MS_ST body lengths, as near as that comes, and
  // no two fish of a shoal the same number, so no two keep in step. MS_AT: as MR_AT)
  rseed(13);
  MS_AT.length = 0;
  for (const [fk, fat, fsd, cnt] of MS_SHOALS) {
    const fw = SEA_WAYS.metaspriggina[fk], beats = [];
    MS_AT.push(fishes.length / 8);
    shoals.push(fw.o, fw.n, 1 / fw.T, fat, 0, 0, 0.06, fsd);
    for (let i = 0; i < cnt; i++) {
      const sd = rnd(), sz = rr(0.055, 0.0625); let nb = round(fw.len / (MS_ST * sz));
      while (beats.includes(nb)) nb++;
      beats.push(nb); fishes.push(fw.o, fw.n, 1 / fw.T, fat, sd, nb, sz, fsd);
    }
  }
  MS_AT.push(fishes.length / 8);
  // (the jellyfish: at every height from half a metre to 8 m over the mud, more of them low than high, alone and in
  // loose groups of up to five. A third of the groups keep to the wall: in front of its face and over its lowest
  // ledges, none higher than 34.5 m deep, so that the rock is not without life where the mud is far below. Each
  // keeps half a metre of water to all sides, 1.5 m from the flight path and from the camera of every test pose,
  // and 0.35 m from the next bell. Its instance: see mdMove in swimmers_medusa.js)
  rseed(15);
  {
    const eyes = W.views.map((p) => [p[0], gy(p[0], p[2]) + p[1], p[2]]), fly = W.flyPts.slice(0, W.flyPts.length - W.views.length);
    const wet = (x, y, z) => Dw(x, y, z) < 0 && Dw(x + 0.5, y, z) < 0 && Dw(x - 0.5, y, z) < 0 && Dw(x, y, z + 0.5) < 0 && Dw(x, y, z - 0.5) < 0 && Dw(x, y + 0.5, z) < 0 && Dw(x, y - 0.45, z) < 0;
    // (beatOf: the rhythm of a bell with this seed, as mdMove of swimmers_medusa.js makes it: the pulses of a bout,
    // and the 4096ths of a cycle of bout and rest it makes in a second. Two bells with the same pulses and cycles
    // within two of each other, that also begin within a quarter of a cycle of each other, would pulse in step for
    // minutes: alike says so, and such a bell gets another seed)
    const beatOf = (sd) => { const n = 3 + floor(seaH(sd, 5.9) * 4), A = n < 3.5 ? 159 : n < 4.5 ? 119 : n < 5.5 ? 95 : 80; return [n, A + floor(Math.fround(Math.fround(seaH(sd, 13.3) * Math.fround(0.32)) * A))]; }, beats = [];
    const alike = (sd, ph) => { const [n, c] = beatOf(sd); return beats.some((b) => b[0] === n && abs(b[1] - c) <= 2 && abs(fract(b[2] - ph + 0.5) - 0.5) < 0.25); };
    // (sure: the group the player sees first, in front of test pose 1 where it has been since stage B: x, metres over
    // the mud, z, how many)
    const sure = [[36.8, 1.25, -32.8, 4]];
    for (let g = 0, tries = 0; medusas.length < BELLS * 8 && tries < 4000; tries++) {
      const s = sure[g], atWall = !s && rnd() < 0.34, gz = s ? s[2] : SEA[1] + rr(-1, 1) * SEA[3], gx = s ? s[0] : atWall ? wallX(gz) + rr(-5, 4) : SEA[0] + rr(-1, 1) * SEA[2], gh = s ? s[1] : 0.55 + 7.4 * pow(rnd(), 1.7), n = s ? s[3] : rnd() < 0.4 ? 1 : 2 + (rnd() * 4 | 0), jr = s ? 0.65 : 0.35 + 0.22 * n;
      if (!s && (seaOut(gx, gz) > -1.5 || !wet(gx, gy(gx, gz) + gh, gz))) continue;
      for (let i = 0, t2 = 0; i < n && t2 < 40; t2++) {
        const px = gx + rr(-jr, jr), pz = gz + rr(-jr, jr), py = gyExact(px, pz) + max(0.5, gh + rr(-0.35, 0.35));
        let free = wet(px, py, pz) && py < -34.5;
        for (let k = 0; k < medusas.length && free; k += 8) if (hypot(px - medusas[k], py - medusas[k + 1], pz - medusas[k + 2]) < 0.35) free = false;
        for (const e of eyes) if (hypot(px - e[0], py - e[1], pz - e[2]) < 1.5) free = false;
        for (let k = 0; k < fly.length && free; k += 2) if (hypot(px - fly[k][0], py - fly[k][1], pz - fly[k][2]) < 1.5) free = false;
        if (free) {
          const ring = rr(0.015, 0.035), ph = Math.fround(rnd() * TAU); let sd = Math.fround(rnd());
          for (let t3 = 0; t3 < 80 && alike(sd, ph / TAU); t3++) sd = Math.fround(rnd());
          beats.push([...beatOf(sd), ph / TAU]); medusas.push(px, py, pz, ring, ph, rr(1.9, 2.5), rr(0.18, 0.2), sd); i++;
        }
      }
      g++;
    }
  }
  // (an Opabinia has a ring of SEA_WAYS.opabinia to itself, an Anomalocaris a route of SEA_WAYS.anomalocaris: where
  // on it the animal is at the start, its seed and, for the hunter, how high over the mud it cruises come from
  // OP_SWIM and AN_SWIM of swimmers.js. Their instances: see opMove and anMove in their files. The beats of the flaps
  // in a round are a whole number, so the beat does not jump where a round ends: one for every OP_ST, AN_ST body
  // lengths, as near as that comes)
  SEA_WAYS.opabinia.forEach((w, k) => { const [at, sd] = OP_SWIM[k], sz = 0.064 + 0.006 * fract(sd * 5); opabinias.push(w.o, w.n, OP_VL / w.T, at, sd, round(w.len / (OP_ST * sz)), sz, 0.025 + 0.008 * sd); });
  SEA_WAYS.anomalocaris.forEach((w, k) => { const [hh, at, sd] = AN_SWIM[k]; hunters.push(w.o, w.n, 1 / w.T, at, sd, round(w.len / (AN_ST * 0.38)), 0.38, hh); });
  MARRELLA.data = new Float32Array(marrellas); METASPRIGGINA.data = new Float32Array(fishes); MEDUSA.data = new Float32Array(medusas);
  OPABINIA.data = new Float32Array(opabinias); ANOMALOCARIS.data = new Float32Array(hunters);
  // zoo: where each of them is (engine/zoo.js): id of the ZOO entry, the instances, where one of them is, reach
  zooMove('marrella', new Float32Array(swarms), zooMarrella, 2); zooMove('metaspriggina', new Float32Array(shoals), zooMetaspriggina, 1.5, 2);
  zooMove('burgessomedusa', MEDUSA.data, zooMedusa, 2, 1, 0.8); zooMove('opabinia', OPABINIA.data, zooOpabinia, 1.5); zooMove('anomalocaris', ANOMALOCARIS.data, zooAnomalocaris, 3);

  // --- the walkers (walkers.js): on all level mud between the fields, more where a field or a mat is near, and thinning
  // out beyond the edge of the sea. A site is a round patch of mud with so many of a kind on it; makeWalkers gives
  // each walker its place and its round there, clear of everything that stands. The trilobites are spread over the
  // open mud; Hallucigenia keeps to the feet of the blocks and of the wall, where the sponges are, and to the rims of
  // the fields. On the fresh mud of the tongue there are a quarter fewer
  rseed(19);
  const sites = [], siteAt = [], flyLow = W.flyPts.slice(0, W.flyPts.length - W.views.length);
  // (no site in the way of a swimmer that keeps to the mud, and none nearer than 1.4 m to the flight path)
  const inWay = (x, y, z, r) => { for (let a = 0; a < 8; a++) if (seaRoom(x + r * cos(a * 0.785), z + r * sin(a * 0.785)) < 0.05) return true; if (seaRoom(x, z) < 0.05) return true; for (const p of flyLow) if (hypot(x - p[0], y - p[1], z - p[2]) < 1.4 + r) return true; return false; };
  const apart = (x, z, d) => { for (const s of siteAt) if (hypot(x - s[0], z - s[1]) < d + s[2]) return false; return true; };
  for (let i = 0; i < 26000; i++) {
    const k = NEARV[rnd() * NEARV.length | 0], x = T.wp[k] + rr(-0.37, 0.37), z = T.wp[k + 2] + rr(-0.37, 0.37), y = T.wp[k + 1], u = rnd(), v = rnd(), w = rnd();
    // (not under an overhang of the wall: the walkers find their ground from above)
    if (T.wn[k + 1] < 0.93 || y > -40 || blockAt(x, z) > 0.5 || abs(gyExact(x, z) - y) > 0.3) continue;
    const here = fieldAt(x, z, y), rich = max(fieldAt(x + 1.3, z, y), fieldAt(x - 1.3, z, y), fieldAt(x, z + 1.3, y), fieldAt(x, z - 1.3, y), matAt(x, z, y), matAt(x + 1, z + 1, y), matAt(x - 1, z - 1, y));
    if (here > 0.25) continue;
    const rockNear = blockAt(x, z) > 0.02 || blockAt(x + 1.5, z) > 0.3 || blockAt(x - 1.5, z) > 0.3 || blockAt(x, z + 1.5) > 0.3 || blockAt(x, z - 1.5) > 0.3 || wallX(z) - x < 9;
    const hallu = u < (rockNear ? 0.5 : 0.1 + 0.25 * sstep(0.1, 0.6, rich)), r = hallu ? 0.3 + 0.25 * v : 0.5 + 0.5 * v;
    if (!apart(x, z, r + (hallu ? 0.5 : 0.25)) || inWay(x, y, z, r + 0.12)) continue;
    const n = howMany((hallu ? 3 + 6 * w : 1.8 + 2.8 * w + 4.5 * sstep(0.05, 0.6, rich) * (0.5 + w)) * seaIn(x, z) * (1 - 0.25 * tongueAt(x, z)) * (hallu ? WALK_H : WALK_T));
    if (!n) continue;
    siteAt.push([x, z, r]); sites.push(hallu ? { hallu: [x, z, r, n] } : { trilo: [x, z, r, n] });
  }
  makeWalkers(W, sites);
}
