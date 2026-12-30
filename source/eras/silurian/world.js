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
// The reef builders (step 2 of the plan). Stromatoporoids: eight growth forms (ST_D in standing_stromatoporoid.js)
// and two dead pieces
const STROM = ST_D.map((d, v) => kind({ solid: 1, cells: 8, far: d[0] >= 0.2 ? 32 : 18, lodFrom: 2, id: 'stromatoporoid', mesh: () => meshStrom(v, 0).build(), lod: () => meshStrom(v, 1).build() }));
const STROM_DEAD = [0, 1].map((v) => kind({ solid: 1, cells: 8, far: v ? 12 : 20, lodFrom: 2.6, mesh: () => meshStromDead(v, 0).build(), lod: () => meshStromDead(v, 1).build() }));
// The honeycomb coral: six forms (FV_D in standing_favosites.js) and two dead pieces
const FAVO = FV_D.map((d, v) => kind({ solid: 1, cells: 8, far: d[0] >= 0.12 ? 26 : 16, lodFrom: 1.8, id: 'favosites', mesh: () => meshFavo(v, 0).build(), lod: () => meshFavo(v, 1).build() }));
const FAVO_DEAD = [0, 1].map((v) => kind({ solid: 1, cells: 8, far: 16, lodFrom: 2.4, mesh: () => meshFavoDead(v, 0).build(), lod: () => meshFavoDead(v, 1).build() }));
// The chain coral: five forms (HL_D in standing_halysites.js) and one dead piece
const HALY = HL_D.map((d, v) => kind({ solid: 1, cells: 8, far: 14, lodFrom: 1.1, id: 'halysites', mesh: () => hlBuild(meshHaly(v, 0, 0)), lod: () => hlBuild(meshHaly(v, 1, 0)) }));
const HALY_DEAD = [kind({ solid: 1, cells: 8, far: 10, lodFrom: 1.5, mesh: () => hlBuild(meshHaly(4, 0, 1)), lod: () => hlBuild(meshHaly(4, 1, 1)) })];
// The sea lily: three heights (CR_D in standing_crinoid.js) and the stump of a dead one
const CRIN = CR_D.map((d, v) => kind({ solid: 1, cells: 8, far: 34, lodFrom: 3.4, id: 'crinoid', mesh: () => meshCrinoid(v, 0, 0).build(), lod: () => meshCrinoid(v, 1, 0).build() }));
const CRIN_DEAD = [kind({ solid: 1, cells: 8, far: 16, lodFrom: 2.4, mesh: () => meshCrinoid(1, 0, 1).build(), lod: () => meshCrinoid(1, 1, 1).build() })];
// and what is left of the dead: loose discs and pieces of stalk, a patch of 7 cm to an instance
const CRIN_LOOSE = [0, 1, 2].map((v) => kind({ solid: 1, cells: 8, far: 7, lodFrom: 0.9, mesh: () => meshCrinoidLitter(v, 0).build(), lod: () => meshCrinoidLitter(v, 1).build() }));
// What the scatter of the reef sets down. A form: its kind, the radius of the ground it takes and its height at
// scale 1, the span of its scale, its three material numbers (material, texture scale, sway), how far it leans
// with the ground (1: it lies on it), how much of its height is sunk, how near it may stand to the next (a
// share of their two radii), and how often it is picked
const REEF_FORMS = [];
// The body of the reef (step 2c): how far down the fore reef the ground is cut fine (metres from the middle of
// the ridge), and how many tries a square metre of it gets for a head and for what fills between the heads
const GROWQ = 8.5, SKIN0 = 22, SKIN1 = 45;
ST_D.forEach((d, v) => REEF_FORMS.push({ id: 'stromatoporoid', K: STROM[v], r: d[0] / 2, h: d[0] * d[1], s0: 0.62, s1: 1.14, mat: 2, ts: 8, sway: 0,
  lean: d[2] === 2 ? 1 : 0.35, sink: d[2] === 2 ? 0.08 : 0.28, lap: d[2] === 2 ? 0.36 : 0.56, w: [16, 14, 14, 4, 4, 12, 14, 14][v] }));
FV_D.forEach((d, v) => REEF_FORMS.push({ id: 'favosites', K: FAVO[v], r: d[0] / 2, h: d[1], s0: 0.8, s1: 1.12, mat: 3, ts: 8, sway: 0, lean: 0.3, sink: d[2] === 0 ? 0.2 : 0.12, lap: 0.6, w: [16, 14, 4, 0.4, 3, 12][v] }));
HL_D.forEach((d, v) => REEF_FORMS.push({ id: 'halysites', K: HALY[v], r: d[0] / 2, h: d[1], s0: 0.85, s1: 1.05, mat: 4, ts: 8, sway: 0, lean: 0.85, sink: 0.1, lap: 0.75, w: 4 }));
// the dead between them (rule L10): overturned and broken pieces. One of them has its origin above the ground
// (a sink below 0 lifts it)
REEF_FORMS.push({ id: 'rubble', K: STROM_DEAD[0], r: 0.1, h: 0.09, s0: 0.7, s1: 1.2, mat: 2, ts: 8, sway: 0, lean: 0.8, sink: 0, lap: 0.8, w: 3, dead: 1 });
REEF_FORMS.push({ id: 'rubble', K: STROM_DEAD[1], r: 0.06, h: 0.03, s0: 0.6, s1: 1.5, mat: 2, ts: 8, sway: 0, lean: 1, sink: 0, lap: 0.6, w: 5, dead: 1 });
REEF_FORMS.push({ id: 'rubble', K: FAVO_DEAD[0], r: 0.07, h: 0.12, s0: 0.7, s1: 1.15, mat: 3, ts: 8, sway: 0, lean: 0.8, sink: 0, lap: 0.8, w: 3, dead: 1 });
REEF_FORMS.push({ id: 'rubble', K: FAVO_DEAD[1], r: 0.07, h: 0.08, s0: 0.7, s1: 1.2, mat: 3, ts: 8, sway: 0, lean: 0.8, sink: 0 - fvLift() / 0.08, lap: 0.8, w: 3, dead: 1 });
REEF_FORMS.push({ id: 'rubble', K: HALY_DEAD[0], r: 0.035, h: 0.05, s0: 0.8, s1: 1.1, mat: 4, ts: 8, sway: 0, lean: 0.8, sink: 0, lap: 0.8, w: 2, dead: 1 });
// The shadow of a stone on the mud. The engine's shadow map has a texel of 11 cm and is asked 35 cm over the
// ground, so nothing lower than a block throws a shadow in it; and the evening has to show in the shadows (step
// 1b of the plan). So every stone on the mud lays a dark patch of its own on the ground, as the walkers of the
// Cambrian and the Ordovician do: a disc on the plane of the ground, drawn out away from the sun as far as the
// stone is high times the slant of the light (from ERA.sun: 1.4 times), soft at its rim. (The height is that of
// a block as wide as the stone: these are angular chunks. A round stone sunk as deep would throw a shadow a
// third as long, which is not seen.) Where the ground lies in
// the shadow of the reef already, there is none; beyond 26 m it has faded.
// An instance: where the stone meets the ground (x, y, z), its size; the slope of the ground in x and in z, how
// high the stone stands over it, 0
const S_SHADE = /*wgsl*/`
@vertex fn vsShade(i: VI) -> VO {
  var o: VO;
  let sh = normalize(g.sun.xz);
  let len = i.b.z * sqrt(max(1. - g.sun.y * g.sun.y, 0.)) / g.sun.y;
  let d = sh * (i.p.x * (i.a.w * .9 + len * .5) - len * .5) + vec2f(0. - sh.y, sh.x) * (i.p.z * i.a.w * .85);
  let wp = vec3f(i.a.x + d.x, i.a.y + i.b.x * d.x + i.b.y * d.y + .012, i.a.z + d.y);
  o.cp = g.vp * vec4f(wp, 1.); o.wp = wp; o.n = vec3f(0., 1., 0.); o.op = i.p; o.sd = 0.; o.lt = 0.;
  return o;
}
@fragment fn fsShade(i: VO) -> @location(0) vec4f {
  let a = .6 * (1. - ss(.68, 1., length(i.op.xz))) * shadow1(i.wp + vec3f(0., .45, 0.)) * ss(26., 14., distance(i.wp, g.cam.xyz));
  return vec4f(fog(vec3f(0.), i.wp, zone(i.wp)) * a, a);
}
`;
function meshShade() {
  const m = new Mesh(), N = 20, c = m.v(0, 0, 0, 0), ring = [];
  for (let k = 0; k < N; k++) ring.push(m.v(cos(k / N * TAU), 0, sin(k / N * TAU), 0));
  for (let k = 0; k < N; k++) m.tri(c, ring[(k + 1) % N], ring[k]);
  return m;
}
const SHADE = kind({ glass: 1, mesh: () => meshShade().build(), wgsl: S_SHADE, vs: 'vsShade', fs: 'fsShade' });
// The small swimmers (step 3 of the plan). What the animals share (S_SEA) comes with the first of them.
// Phlebolepis: twenty shoals of 60 to 300, on the paths of SEA_WAYS (swimmers.js); a fish further than 2.5 m from
// the camera is drawn with the simpler mesh
const PHLEB = kind({ id: 'phlebolepis', mesh: () => meshPhlebolepis(0).build(), lod: () => meshPhlebolepis(1).build(), lodFrom: 2.5, wide: 1, where: (d, o) => phWhere(d, o), wgsl: S_SEA + S_PHLEB, vs: 'vsPhleb', fs: 'fsPhleb' });
// The straight-shelled cephalopods: 200, alone and in loose groups; from 10 m with the simpler mesh
const ORTHO = kind({ id: 'orthocone', mesh: () => meshOrthocone(0).build(), lod: () => meshOrthocone(1).build(), lodFrom: 10, wide: 1.7, where: (d, o) => zooOrthocone(d, o), wgsl: S_ORTHO, vs: 'vsOrtho', fs: 'fsOrtho' });
// The hunter (step 4 of the plan): seven sea scorpions, each alone on a round of its own; from 12 m with the
// simpler mesh
const ERET = kind({ id: 'erettopterus', mesh: () => meshErettopterus(0).build(), lod: () => meshErettopterus(1).build(), lodFrom: 12, wide: 1.7, where: (d, o) => zooErettopterus(d, o), wgsl: S_ERET, vs: 'vsEret', fs: 'fsEret' });
// The sea scorpion of the mud (step 5 of the plan; walkers_eurypterus.js): about 1,500 on the mud of the
// lagoon and in the water over it, each with a soft shadow under it and a puff of mud where it takes off and
// lands, and about 570 of its shed skins. From 2.2 m with the simpler mesh, to 22 m
const EURY_SHADOW = kind({ glass: 1, mesh: () => meshEuShadow().build(), wgsl: S_EURY, vs: 'vsEuShadow', fs: 'fsEuShadow' });
const EURY_HUSK_SHADE = kind({ glass: 1, mesh: () => meshEuShadow().build(), wgsl: S_EUHUSK, vs: 'vsEuHuskShadow', fs: 'fsEuShadow' });
// (walkers_eurypterus_husk.js: five kinds of skin, each with a mesh of its own)
const EURY_HUSK = EU_SKINS.map((_, v) => kind({ mesh: () => meshEuHusk(v, 0).build(), lod: () => meshEuHusk(v, 1).build(), lodFrom: 2.2, far: EUF.far, wide: 0.3, vs: 'vsEuHusk', fs: 'fsEuHusk' }));
const EURY = kind({ id: 'eurypterus', mesh: () => meshEurypterus(0).build(), lod: () => meshEurypterus(1).build(), lodFrom: 2.2, far: EUF.far, wide: 0.7, where: (d, o) => euWhere(d, o), vs: 'vsEury', fs: 'fsEury' });
const EURY_PUFF = kind({ glass: 1, mesh: () => meshEuPuff().build(), vs: 'vsEuPuff', fs: 'fsEuPuff' });
// (the armoured fish of the mud, step 6: its shadow, the fish, the heap of mud round one that is dug in (step 7: the
// mound that lies against it is solid, its skirt and the hollow it leaves are laid over the mud), and the puff of mud
// of one that digs in or frees itself, drawn by the fragment shader of the sea scorpion's puff)
const TREMA_SHADOW = kind({ glass: 1, mesh: () => meshTmShadow().build(), wgsl: S_TREMA, vs: 'vsTmShadow', fs: 'fsTmShadow' });
const TREMA = kind({ id: 'tremataspis', mesh: () => tmBuild(0), lod: () => tmBuild(1), lodFrom: 1.6, far: TMF.far, wide: 0.6, where: (d, o) => tmWhere(d, o), vs: 'vsTrema', fs: 'fsTrema' });
const TREMA_MOUND = kind({ mesh: () => meshTmHeap(0).build(), lod: () => meshTmHeap(1).build(), lodFrom: 3, far: TMF.far, wide: 0.5, vs: 'vsTmMound', fs: 'fsTmHeap' });
const TREMA_HEAP = kind({ glass: 1, mesh: () => meshTmHeap(0).build(), vs: 'vsTmHeap', fs: 'fsTmHeap' });
const TREMA_PUFF = kind({ glass: 1, mesh: () => meshEuPuff().build(), vs: 'vsTmPuff', fs: 'fsEuPuff' });

function makeWorld(W) {
  const { T, Dw, cellOf, nearFly, nearPose } = W;
  // life and stone are dense in the sea and thin out over the 15 m beyond its edge
  const thin = (x, z) => 1 - sstep(0, 15, seaOut(x, z));
  // The body of the reef (reef_body.js; step 2c of the plan): the ground of the ridge, of the walls of the
  // channels and of the top of the fore reef is cut fine and grown into bosses, creases and shelves. growAt: how
  // much of that there is at a place of the ground: all of it on the rock of the reef in the sea the player
  // swims, none on the mud, on the shore, under 0.42 m of water and 6 m beyond the edge of the sea. Down to
  // GROWQ on the fore reef the ground is cut fine, from 2 m further down coarsely (a value below 0). G is the finer
  // ground, or nothing where there is no reef (a stand-in floor). The scatters below go over the engine's ground as
  // before; G.pack() at the end puts the finer one in its place. FIX: what was set down on the engine's ground where
  // the body now lies lower (a list, where in it, the height of the ground it was set on, the radius of its foot): it
  // is let down onto the body at the end
  const growAt = (x, y, z) => {
    const so = seaOut(x, z); if (so > 6 || y > -0.42) return 0;
    const rk = sgRock(x, z), q = x - sgReefX(z); if (rk <= 0.3 || q < -14) return 0;
    const k = sstep(0.3, 0.7, rk) * (1 - sstep(2, 6, so)) * sstep(-0.42, -0.7, y);
    return q < GROWQ ? k * sstep(GROWQ, GROWQ - 3, q) : q > GROWQ + 2 ? 0 - k * sstep(GROWQ + 2, GROWQ + 4.5, q) : 0;
  };
  const G = rbGrow(T, growAt), FIX = [];
  const fix = (L, y0, r) => { if (G) FIX.push(L, L.length - 12, y0, r); };
  // How much of the rock at a place the reef builders cover (y: the height of the ground there): all of the rock
  // of the ridge and of the top of the fore reef, less with the depth (below 5 m the sea lilies take over)
  const reefCover = (x, y, z) => {
    const rk = sgRock(x, z);
    return rk > 0.2 && x - sgReefX(z) > -14 ? sstep(0.2, 0.4, rk) * (0.08 + 0.92 * sstep(-12, -5, y)) * sstep(-0.4, -0.75, y) : 0;
  };
  // the foot field: a soft splat under every stone, summed here and written to the ground map's red byte below;
  // look.js darkens the ground there (mud and rock: a stone whose ground has no shade under it seems to hang in
  // the water) and on the mud tilts the light as if it were drawn up against the foot
  const FOOT = new Float32Array(512 * 512);
  const foot = (x, z, r, amt) => {
    FEET.put(x, z, r, 0);
    const u = (x / 384 + 0.5) * 512 - 0.5, v = (z / 384 + 0.5) * 512 - 0.5, R = (r + 0.8) / 0.75;
    const i0 = max(0, floor(u - R) + 1), i1 = min(511, floor(u + R)), j0 = max(0, floor(v - R) + 1), j1 = min(511, floor(v + R));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const d = hypot(i - u, j - v) / R;
      if (d < 1) FOOT[i + 512 * j] += amt * (1 - d) * (1 - d);
    }
  };
  const footAt = (x, z) => FOOT[((x / 384 + 0.5) * 512 | 0) + 512 * ((z / 384 + 0.5) * 512 | 0)];
  // the same things one by one, as discs (discs() in walkers_eurypterus.js): FOOT is a grid of 0.75 m and reaches
  // 0.8 m past every stone, which is right for the look of the mud and too coarse for an animal of 10 to 20 cm:
  // with it a field of stones was closed to them as a whole, and so was the mud before the first test pose.
  // feetFree: may something of the radius r (0.8 at most) stand at a place (it keeps 3 cm from each)
  const FEET = discs(0.5, 0.83), feetFree = (x, z, r) => FEET.free(x, z, r + 0.03, -1);
  // the points of the flight path near a place, all those within 2 m of it and a few more: kept for squares of 2 m,
  // so that a question asks those and not all 607. NOFLY: none
  const FLYS = new Map(), NOFLY = [], flyBy = (x, z) => FLYS.get(floor(x / 2) * 4096 + floor(z / 2)) || NOFLY;
  for (const p of W.flyPts) for (let e = -1; e < 2; e++) for (let n = -1; n < 2; n++) { const k = (floor(p[0] / 2) + e) * 4096 + floor(p[2] / 2) + n; if (!FLYS.has(k)) FLYS.set(k, []); FLYS.get(k).push(p); }

  // Two bare patches of mud, 3.6 m before the first test pose and 2.7 m before the second, 1.5 m in radius: no
  // stone and no head lies on them. The mud before the first is strewn with stones of 3 to 17 cm, one to every
  // 40 cm, and no sea scorpion finds room for its round between them: the gatherings that these two poses have to
  // show (silurian-plan.md, steps 6 and 7) stand here. GATH: these two, and two more places that the flight along
  // the shore looks down on. (The left half of the second pose's picture stays bare in front: the mud beside the
  // headland is too uneven for feet that have to stand on it)
  const BARE = [3.6, 2.7].map((d, k) => { const v = ERA.views[k], l = hypot(v[3] - v[0], v[5] - v[2]); return [v[0] + d * (v[3] - v[0]) / l, v[2] + d * (v[5] - v[2]) / l, 1.5]; });
  const GATH = [...BARE, [-25.4, 6.3, 1.5], [-22, -0.6, 1.5]];
  const bare = (x, z, r) => { for (const b of BARE) if (hypot(x - b[0], z - b[1]) < b[2] + r) return true; return false; };
  // the shadows of the stones that lie on mud (SHADE above): the larger ones only, 2,500 at most (the engine
  // sorts what is see-through in every frame). k: the vertex of the ground the stone was set down from, top: how
  // high it stands over the ground
  const shades = [];
  const shade = (k, x, y, z, sc, top) => {
    if (sc < 0.055 || shades.length >= 3600 * 8 || sgRock(x, z) > 0.05 || seaOut(x, z) > 2) return; // (1,940 of them)
    const ny = T.wn[k + 1];
    shades.push(x, y, z, sc, -T.wn[k] / ny, -T.wn[k + 2] / ny, top, 0);
  };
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
  // --- nothing stands up into the way of a hunter, which swims half a metre over the ground (step 4 of the plan):
  // a stone or a head is left out if one of the hunters' paths passes less than 0.22 m over its top within 0.45 m
  // (as underFly does it for the flight path). It is left out at the very end, after it has taken its numbers of
  // chance and its room, so that everything else stands where it stood before there were hunters (NIL)
  const LOW = new Map(), NIL = [], lkey = (i, j) => (i + 2048) * 4096 + j + 2048;
  for (const w of SEA_WAYS.erettopterus) for (let u = 0; u < w.n; u += 0.1) { SK[9] = u; seaAt(w.o, w.n); const key = lkey(floor(SK[0]), floor(SK[2])); let l = LOW.get(key); if (!l) LOW.set(key, l = []); l.push(SK[0], SK[1], SK[2]); }
  const seaLow = (x, top, z) => {
    for (let i = floor(x) - 1; i <= floor(x) + 1; i++) for (let j = floor(z) - 1; j <= floor(z) + 1; j++) {
      const l = LOW.get(lkey(i, j));
      if (l) for (let n = 0; n < l.length; n += 3) if (hypot(x - l[n], z - l[n + 2]) < 0.45 && l[n + 1] - top < 0.22 && l[n + 1] - top > -3) return true;
    }
    return false;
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
    const which = rnd() * 3 | 0, sink = rr(0.18, 0.42), low = seaLow(x, y + sc * 0.8, z) || bare(x, z, sc);
    (low ? NIL : STONE[which].at[cellOf(x, z)]).push(x, y - sc * sink, z, sc, qt[0], qt[1], qt[2], qt[3], 1, rnd(), 0, 0);
    if (low) continue;
    fix(STONE[which].at[cellOf(x, z)], y, sc * 0.6);
    foot(x, z, sc, rk < 0.5 ? 0.55 : 0.8);
    shade(k, x, y, z, sc, sc * (1.1 - sink));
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
      fix(GRIT.at[cellOf(x, z)], y, sc > 0.04 ? sc * 0.6 : 0);
      shade(k, x, y, z, sc, sc * 0.75);
    }
  }
  // --- the reef builders (step 2 of the plan): the ridge covered edge to edge, patches and single heads on the
  // mud of the lagoon near it, thinning out toward the shore. The reef is a bank of small builders (era-silurian.md,
  // "Build notes"): thousands of heads a hand to a foot across, standing against each other.
  // REEFSET hands out room: what stands is kept in a grid of cells 0.3 m wide, and a new head may overlap one
  // that stands by a fifth of their radii at most (they grow against each other, not through each other)
  const HASH = new Map(), HC = 0.3;
  const hkey = (i, j) => (i + 2048) * 4096 + j + 2048;
  const freeAt = (x, y, z, r, lap) => {
    const i0 = floor((x - r - 0.3) / HC), i1 = floor((x + r + 0.3) / HC), j0 = floor((z - r - 0.3) / HC), j1 = floor((z + r + 0.3) / HC);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const l = HASH.get(hkey(i, j));
      if (l) for (let n = 0; n < l.length; n += 4) { const R = (r + l[n + 3]) * lap, dx = x - l[n], dz = z - l[n + 2]; if (dx < R && dx > -R && dz < R && dz > -R && hypot(dx, y - l[n + 1], dz) < R) return false; }
    }
    return true;
  };
  const takeAt = (x, y, z, r) => { const key = hkey(floor(x / HC), floor(z / HC)); let l = HASH.get(key); if (!l) HASH.set(key, l = []); l.push(x, y, z, r); };
  // the turn of something that stands on a slope: its own axis leans from upright toward the normal of the ground
  // by `lean` (a crust lies on the rock, a dome grows up from it), then it is turned about that axis
  const standQ = (nx, ny, nz, lean, yaw) => {
    let ux = nx * lean, uy = 1 - lean + ny * lean, uz = nz * lean; const ul = hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
    // from +y to u: the axis is y cross u, and w is 1 + y.u before it is made a unit
    let ax = uz, az = -ux, aw = 1 + uy; const al = hypot(ax, az, aw) || 1; ax /= al; az /= al; aw /= al;
    const s = sin(yaw / 2), c = cos(yaw / 2);
    // (tilt) times (yaw about y)
    return [ax * c - az * s, aw * s, az * c + ax * s, aw * c, ux, uy, uz];
  };
  // the flight path keeps well over the reef, but nothing may stand up into it: a place is taken out if the path
  // passes less than 0.6 m over its top within 0.9 m
  const underFly = (x, top, z) => { for (const p of flyBy(x, z)) if (hypot(x - p[0], z - p[2]) < 0.9 && p[1] - top < 0.6 && p[1] - top > -3) return true; return false; };
  const count = {}, show = {};
  // one of every 5 m of reef is kept for the zoo: the largest of its kind there
  const seen = (f, x, y, z, sc) => {
    if (f.dead) return;
    const s = show[f.id] || (show[f.id] = new Map()), key = hkey(floor(x / 5), floor(z / 5)), o = s.get(key);
    if (!o || f.r * sc > o[3]) s.set(key, [x, y, z, f.r * sc, f.h * sc]);
  };
  // which form stands at a place. dom and dom2 say which builder rules this patch of reef (broad patches, so that
  // the reef is not salt and pepper): stromatoporoids in a little more than half of it, then honeycomb corals,
  // then chain corals. rub: where a storm left a field of broken pieces
  const reefPick = (dom, dom2, rub, onMud) => {
    const wt = (f) => f.w * (f.dead ? (rub > 0.62 ? 7 : 1) * (onMud ? 2 : 1)
      : f.id === 'stromatoporoid' ? (dom < 0.52 ? 2.2 : 0.7) * (onMud && f.lean === 1 ? 0.3 : 1)
        : f.id === 'favosites' ? (dom >= 0.52 && dom2 < 0.55 ? 3 : 0.5) : (dom >= 0.52 && dom2 >= 0.55 ? 4 : 0.8) * (onMud ? 0.5 : 1));
    let t = 0; for (const f of REEF_FORMS) t += wt(f);
    let u = rnd() * t; for (const f of REEF_FORMS) { u -= wt(f); if (u <= 0) return f; }
    return REEF_FORMS[0];
  };
  // a place on the drawn ground near a vertex of it: on level ground straight down, on a steep face along its
  // normal. Returns nothing where there is no ground to stand on
  const P3 = [0, 0, 0];
  const groundNear = (k, vx, vy, vz, nx, ny, nz) => {
    const dx = rr(-0.375, 0.375), dz = rr(-0.375, 0.375);
    if (ny >= 0.8) { const x = vx + dx, z = vz + dz, y = drawnAt(k, x, z, vy - (nx * dx + nz * dz) / ny); if (!(y === y)) return null; P3[0] = x; P3[1] = y; P3[2] = z; return P3; }
    // (the place is moved in the face: along its level line, and up and down it. A vertex of a steep face stands
    // for as much of it as one of level ground)
    const hl = hypot(nx, nz) || 1, a = dx * 1.1, b = rr(-0.41, 0.41);
    const px = vx - nz / hl * a - nx * ny / hl * b, py = vy + hl * b, pz = vz + nx / hl * a - nz * ny / hl * b;
    const h = W.hitDrawn(px + nx * 0.5, py + ny * 0.5, pz + nz * 0.5, -nx, -ny, -nz, 1.2);
    if (h < 0) return null;
    P3[0] = px + nx * (0.5 - h); P3[1] = py + ny * (0.5 - h); P3[2] = pz + nz * (0.5 - h); return P3;
  };
  rseed(4);
  for (let k = 0; k < T.wp.length; k += 3) {
    const vx = T.wp[k], vy = T.wp[k + 1], vz = T.wp[k + 2], nx = T.wn[k], ny = T.wn[k + 1], nz = T.wn[k + 2];
    if (vy > -0.5 || ny < 0.12 || seaOut(vx, vz) > 15) continue;
    // (where the body of the reef is, its skin is set on it: below)
    if (G && G.near[k / 3]) continue;
    const q = vx - sgReefX(vz), rk = sgRock(vx, vz), ql = q - sgLobe(vz);
    // how much of the ground is covered here: the rock as reefCover says; on the mud of the lagoon patches near
    // the reef, and single heads further in
    let cov = reefCover(vx, vy, vz), onMud = 0;
    if (cov <= 0 && rk <= 0.2 && q < 0 && ny > 0.9) {
      onMud = 1;
      cov = 0.75 * sstep(0.6, 0.7, fbm(vx * 0.21 + 3, 1.7, vz * 0.21, 2)) * sstep(-19, -9, ql) + 0.006 * sstep(-27, -14, ql);
    }
    cov *= thin(vx, vz);
    if (cov <= 0) continue;
    const dom = fbm(vx * 0.3 + 11, 4.2, vz * 0.3, 2), dom2 = fbm(vx * 0.3 + 31, 9.4, vz * 0.3, 2), rub = fbm(vx * 0.45 + 51, 2.4, vz * 0.45, 2);
    // one vertex stands for 0.56 square metres of plan, more on a slope. Many tries: the small forms find the
    // gaps the large ones leave, and the bank closes edge to edge
    const tries = cov * 60 / max(ny, 0.35);
    for (let n = 0; n < tries; n++) {
      if (tries - n < 1 && rnd() > tries - n) break;
      // the later tries fill what the first left: they may stand closer, and the stromatoporoids among them are
      // smaller
      const f = reefPick(dom, dom2, rub, onMud), late = !onMud && n > tries * 0.55;
      const sc = rr(f.s0, f.s1) * (late && f.id === 'stromatoporoid' ? 0.78 : 1), r = f.r * sc, g = groundNear(k, vx, vy, vz, nx, ny, nz);
      if (!g) continue;
      const x = g[0], y = g[1], z = g[2];
      if (y > -0.5 - f.h * sc) continue;
      if (!freeAt(x, y, z, r, f.dead ? 1.05 : late ? f.lap * 0.72 : f.lap) || nearPose(x, z, 0.5) || underFly(x, y + f.h * sc, z)) continue;
      // (on rock a head leans with its ground and sits half as deep again as on mud: nothing hangs by a point)
      const Q = standQ(nx, ny, nz, onMud ? f.lean : max(f.lean, 0.8), rr(0, TAU)), sink = f.sink * f.h * sc * (!onMud && f.sink > 0 && !f.dead ? 1.6 : 1);
      const low = seaLow(x, y + f.h * sc, z) || bare(x, z, r);
      (low ? NIL : f.K.at[cellOf(x, z, f.K.cells)]).push(x - Q[4] * sink, y - Q[5] * sink, z - Q[6] * sink, sc, Q[0], Q[1], Q[2], Q[3], f.mat, rnd(), f.ts, f.sway);
      takeAt(x, y, z, f.dead ? r * 1.35 : r);
      if (low) continue;
      count[f.id] = (count[f.id] || 0) + 1;
      seen(f, x, y, z, sc);
      if (ny >= 0.8) foot(x, z, r, onMud ? 0.5 : 0.25);
      if (onMud) shade(k, x, y, z, max(r, 0.056), f.h * sc * (1 - max(f.sink, 0)));
    }
  }
  // --- the skin of the body (step 2c of the plan). The heads are not things on the reef, they are its skin: each
  // stands on the fine ground itself (a place in one of its small triangles, so nothing hovers), leans the way
  // the body faces there and is sunk to between a third and half of its height, so that it reads as a bulge of
  // it; the ground round its foot is darker (G.shadeAt), and where two meet that is the crease between them.
  // Two goes over the body: first the heads (6 to 34 cm), then what fills between them, knobs down to 3 cm,
  // which may stand closer. On a steep face no high form stands, and the stromatoporoids there are crusts and
  // shelves: low domes that lean out of the face and are pushed into it, the upper half in the rock, so that
  // they lie over each other like roof tiles (an estimate; the sources name crusts). The dead lie on what is
  // nearly level. Fewer than in step 2b: what is larger than a head is the body
  if (G) {
    rseed(6);
    const rt = G.rt, gp = G.wp, gn = G.wn, NT = rt.length / 3, cover = new Float32Array(NT);
    for (let pass = 0; pass < 2; pass++) for (let t = 0; t < NT; t++) {
      const a = rt[t * 3] * 3, b = rt[t * 3 + 1] * 3, c = rt[t * 3 + 2] * 3;
      const e1x = gp[b] - gp[a], e1y = gp[b + 1] - gp[a + 1], e1z = gp[b + 2] - gp[a + 2], e2x = gp[c] - gp[a], e2y = gp[c + 1] - gp[a + 1], e2z = gp[c + 2] - gp[a + 2];
      if (!pass) {
        // (how many heads a triangle is good for: its cover times its area)
        const mx = gp[a] + (e1x + e2x) / 3, my = gp[a + 1] + (e1y + e2y) / 3, mz = gp[a + 2] + (e1z + e2z) / 3;
        cover[t] = reefCover(mx, my, mz) * thin(mx, mz) * 0.5 * hypot(e1y * e2z - e1z * e2y, e1z * e2x - e1x * e2z, e1x * e2y - e1y * e2x);
      }
      if (cover[t] <= 0 || rnd() > cover[t] * (pass ? SKIN1 : SKIN0)) continue;
      let u = rnd(), w = rnd(); if (u + w > 1) { u = 1 - u; w = 1 - w; }
      const x = gp[a] + u * e1x + w * e2x, y = gp[a + 1] + u * e1y + w * e2y, z = gp[a + 2] + u * e1z + w * e2z;
      let nx = gn[a] + u * (gn[b] - gn[a]) + w * (gn[c] - gn[a]), ny = gn[a + 1] + u * (gn[b + 1] - gn[a + 1]) + w * (gn[c + 1] - gn[a + 1]), nz = gn[a + 2] + u * (gn[b + 2] - gn[a + 2]) + w * (gn[c + 2] - gn[a + 2]);
      const nl = hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
      // (nothing grows on the underside of a shelf)
      if (ny < 0.08) continue;
      // (a steep face shows more of the body: two heads of five are left out there)
      const steep = ny < 0.55; if (steep && !pass && rnd() < 0.4) continue;
      const dom = fbm(x * 0.3 + 11, 4.2, z * 0.3, 2), dom2 = fbm(x * 0.3 + 31, 9.4, z * 0.3, 2), rub = fbm(x * 0.45 + 51, 2.4, z * 0.45, 2);
      let f = null;
      for (let n = 0; n < 8 && !f; n++) {
        f = reefPick(dom, dom2, rub, 0);
        // (the dead: in the first go only, on what is nearly level, and two of five)
        if ((f.dead && (pass || ny < 0.85 || rnd() < 0.6)) || (steep && f.h > f.r * (f.id === 'stromatoporoid' ? 0.9 : 1.5))) f = null;
        // (a crust on the body is a patch of its skin: one of three is kept, the others are domes)
        else if (f.id === 'stromatoporoid' && f.lean === 1 && !steep && rnd() < 0.66) f = null;
      }
      if (!f) continue;
      const strom = f.id === 'stromatoporoid', crust = strom && f.lean === 1, shelf = steep && strom && !crust;
      const sc = pass && !f.dead && f.id !== 'halysites' ? rr(0.3, 0.62) : rr(f.s0, f.s1), r = f.r * sc;
      if (y > -0.5 - f.h * sc) continue;
      if (!freeAt(x, y, z, r, f.dead ? 1.05 : pass ? f.lap * 0.72 : f.lap) || nearPose(x, z, 0.5) || underFly(x, y + f.h * sc, z)) continue;
      const Q = standQ(nx, ny, nz, f.dead ? f.lean : shelf ? rr(0.45, 0.7) : crust ? 1 : 0.85, rr(0, TAU));
      const sink = (f.dead ? f.sink : crust ? 0.1 : strom ? 0.45 : f.id === 'favosites' ? (steep ? 0.62 : 0.48) : 0.2) * f.h * sc, push = shelf ? 0.3 * r : 0;
      const low = seaLow(x, y + f.h * sc, z) || bare(x, z, r);
      (low ? NIL : f.K.at[cellOf(x, z, f.K.cells)]).push(x - Q[4] * sink - nx * push, y - Q[5] * sink - ny * push, z - Q[6] * sink - nz * push, sc, Q[0], Q[1], Q[2], Q[3], f.mat, rnd(), f.ts, f.sway);
      takeAt(x, y, z, f.dead ? r * 1.35 : r);
      if (low) continue;
      count[f.id] = (count[f.id] || 0) + 1;
      seen(f, x, y, z, sc);
      G.shadeAt(x, y, z, r, f.dead ? 0.35 : 0.6);
    }
  }
  // --- the sea lilies: meadows on the fore reef, on about a third of it, 3 to 6 to a square metre there, and a
  // few alone between the meadows. They stand upright whatever the slope, each turned so that its stalk leans
  // downstream and its crown opens against the current, on the rock between the builders. Among them the stumps
  // of dead ones
  rseed(5);
  const CRF = CR_D.map((d, v) => ({ id: 'crinoid', K: CRIN[v], r: 0.03, h: d[0] }));
  const CRS = { id: 'stump', K: CRIN_DEAD[0], r: 0.03, h: 0.1, dead: 1 };
  const lilies = [];
  for (let k = 0; k < T.wp.length; k += 3) {
    const vx = T.wp[k], vy = T.wp[k + 1], vz = T.wp[k + 2], nx = T.wn[k], ny = T.wn[k + 1], nz = T.wn[k + 2];
    const q = vx - sgReefX(vz);
    if (vy > -3.5 || ny < 0.45 || q < 3 || seaOut(vx, vz) > 6) continue;
    const mead = sstep(0.55, 0.61, fbm(vx * 0.16 + 71, 6.3, vz * 0.16, 2));
    // (0.62: the heads of step 2c leave them more room than those of step 2b did; the meadows stay as they were)
    const tries = (mead * 4.5 + 0.1) * 0.56 / max(ny, 0.4) * thin(vx, vz) * 1.15 * 0.62;
    for (let n = 0; n < tries; n++) {
      if (tries - n < 1 && rnd() > tries - n) break;
      const f = rnd() < 0.12 ? CRS : CRF[rnd() < 0.3 ? 0 : rnd() < 0.6 ? 1 : 2];
      const sc = rr(0.82, 1.15), g = groundNear(k, vx, vy, vz, nx, ny, nz);
      if (!g) continue;
      const x = g[0], y = g[1], z = g[2];
      if (!freeAt(x, y, z, 0.035, 1) || nearPose(x, z, 1) || underFly(x, y + f.h * sc, z)) continue;
      const Q = standQ(nx, ny, nz, 0.12, FLOWA + rr(-0.45, 0.45));
      const low = seaLow(x, y + f.h * sc, z) || bare(x, z, f.r);
      (low ? NIL : f.K.at[cellOf(x, z, f.K.cells)]).push(x, y - 0.004, z, sc, Q[0], Q[1], Q[2], Q[3], 5, rnd(), 8, f.dead ? 0 : -0.9 * rr(0.8, 1.2));
      takeAt(x, y, z, 0.035);
      if (low) continue;
      fix(f.K.at[cellOf(x, z, f.K.cells)], y, 0.03);
      lilies.push(x, y, z, f.dead || 0);
      count[f.id] = (count[f.id] || 0) + 1;
      seen(f, x, y, z, sc);
    }
  }
  // the zoo: what stands in one spot of every 5 m is an exhibit one can read about
  for (const [id, reach] of [['stromatoporoid', 4], ['favosites', 3], ['halysites', 3], ['crinoid', 4]]) {
    if (show[id]) for (const o of show[id].values()) W.place(id, o[0] - o[3], o[1] + o[4] * 0.5, o[2], o[0] + o[3], o[1] + o[4] * 0.5, o[2], reach, max(o[3], o[4] * 0.5, 0.12));
  }
  W.reefCount = count;
  // what was set down on the engine's ground where the body lies lower is let down onto it, and darkens the
  // ground round its foot as the heads do; then the body takes the place of the engine's ground
  if (G) {
    for (let i = 0; i < FIX.length; i += 4) {
      const L = FIX[i], o = FIX[i + 1], y0 = FIX[i + 2], y1 = G.yAt(L[o], L[o + 2], y0);
      if (!(y1 === y1)) continue;
      L[o + 1] += y1 - y0;
      if (FIX[i + 3] > 0) G.shadeAt(L[o], y1, L[o + 2], FIX[i + 3], 0.5);
    }
    G.pack();
  }
  // --- the loose discs of dead sea lilies (rule L10), thinner than the living: on the ground among them, one patch
  // to a sea lily and two to a stump, up to half a metre from it. Each lies in the plane of the ground as it is
  // drawn there, and nowhere on a steep place or in something that stands
  {
    rseed(9);
    const on = (x, y, z) => { const d = W.hitDrawn(x, y + 0.25, z, 0, -1, 0, 0.6); return d < 0 ? NaN : y + 0.25 - d; };
    // (up to four tries for each, because most of the ground near the reef is taken)
    for (let k = 0; k < lilies.length; k += 4) for (let j = lilies[k + 3], t = 0; j >= 0 && t < 4 + 4 * lilies[k + 3]; t++) {
      const an = rr(0, TAU), q = 0.07 + 0.45 * rnd(), yaw = rr(0, TAU), v = rnd(), sc = rr(0.85, 1.2), sd = rnd();
      const x = lilies[k] + cos(an) * q, z = lilies[k + 2] + sin(an) * q, y = on(x, lilies[k + 1], z), e = 0.025, sx = (on(x + e, y, z) - on(x - e, y, z)) / (2 * e), sz = (on(x, y, z + e) - on(x, y, z - e)) / (2 * e);
      if (!(sx * sx + sz * sz < 0.4) || !freeAt(x, y, z, 0.045, 1) || nearPose(x, z, 0.3)) continue;
      const l = hypot(sx, 1, sz), Q = standQ(-sx / l, 1 / l, -sz / l, 1, yaw);
      CRIN_LOOSE[v < 0.5 ? 0 : v < 0.8 ? 1 : 2].at[cellOf(x, z, 8)].push(x, y, z, sc, Q[0], Q[1], Q[2], Q[3], 5, sd, 8, 0);
      takeAt(x, y, z, 0.024); count.loose = (count.loose || 0) + 1; j--;
    }
  }
  SHADE.data = new Float32Array(shades);
  // --- ground map (512 x 512 over the world): red how firmly a stone stands on this patch of ground (the foot field),
  // green how much of the rock the reef builders cover, and alpha how much of the floor is rock, all for look.js;
  // blue the share of lagoon water at the place (the second water of water.js: all of it 5 m inside the middle of the
  // reef ridge, none 5 m outside, as ERA.tick says it for the camera), which the engine reads for the haze and the
  // light of everything it draws
  for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) {
    const x = (i + 0.5) / 512 * 384 - 192, z = (j + 0.5) / 512 * 384 - 192, o = (i + 512 * j) * 4, th = thin(x, z);
    W.gm[o] = min(255, FOOT[i + 512 * j] * 255); W.gm[o + 1] = th > 0 ? 255 * reefCover(x, sgFloor(x, z), z) * th : 0; W.gm[o + 2] = 255 * sstep(5, -5, x - sgReefX(z));
    W.gm[o + 3] = sgRock(x, z) * 255;
  }
  // --- Phlebolepis: twenty shoals (step 7b; before, ten). Five on the northern round in the lagoon, which leads past
  // the first two test poses, four on the southern one, six on the rounds that lead out through a channel and back in
  // through the next, and five before the front of the reef, spread along their path; a path has one pace, so its
  // shoals keep their distance. The seed of a shoal says how many fish it has (60 to 300) and how large it is
  // (phSize), and when some of them break off (phPart). A fish is 5.8 to 7.4 cm long (the specimens of Wilson and
  // Märss 2012 measure 6.2 to 7.2 cm); its length is moved by up to a third of a percent, to where it beats a whole
  // number of 64ths of a beat a second in the mean (phMove: so the shader and the zoo count the same beats). Paces
  // are estimates
  rseed(730);
  const phlebs = [], phlebZoo = [];
  for (const [wi, part, pace] of [[0, 0.14, 0.27], [0, 0.39, 0.27], [0, 0.64, 0.27], [0, 0.89, 0.27], [1, 0.045, 0.26], [1, 0.375, 0.26], [1, 0.715, 0.26], [2, 0.20, 0.28], [2, 0.70, 0.28], [3, 0.15, 0.25],
    [0, 0.01, 0.27], [1, 0.545, 0.26], [3, 0.65, 0.25], [4, 0.04, 0.28], [4, 0.23, 0.28], [4, 0.44, 0.28], [4, 0.62, 0.28], [4, 0.83, 0.28], [5, 0.10, 0.27], [5, 0.60, 0.27]]) {
    const w = SEA_WAYS.phlebolepis[wi], sd = Math.fround(rnd()), v0 = seaPace(w, pace), at = seaOnPoint(w, part);
    phSchool(sd, v0); const vm = GK[51], n = round(60 + 240 * seaH(sd, 21.3));
    PH_AT.push(phlebs.length / 8); phlebZoo.push(...at, 0, v0, 0.07, sd);
    for (let j = 0; j < n; j++) { const s = rnd(), size = rr(0.058, 0.074); phlebs.push(...at, s, v0, vm * 64 / (1.4 * round(vm * 64 / (1.4 * size))), sd); }
  }
  PHLEB.data = new Float32Array(phlebs);
  PH_PL = new Float32Array(phlebs.length / 8 * 3);
  for (let j = 0; j < PH_PL.length / 3; j++) {
    const s = PHLEB.data[j * 8 + 4], xi = 2 * seaH(s, 97.3) - 1, az = TAU * seaH(s, 173.7), q = sqrt(1 - 0.85 * xi * xi) * sqrt(seaH(s, 311.9));
    PH_PL[j * 3] = xi; PH_PL[j * 3 + 1] = q * cos(az); PH_PL[j * 3 + 2] = q * sin(az);
  }
  zooMove('phlebolepis', new Float32Array(phlebZoo), zooPhlebolepis, 4, 2);
  // --- the straight-shelled cephalopods: 200 on the seven rounds of SEA_WAYS.orthocone, one group in three a
  // single animal, the others two to five in a loose row. A round has one pace (0.20 to 0.24 m/s, estimates), so
  // its animals keep their distance and no two can meet. The size is that of the mesh, whose shell is 0.55 of it:
  // shells of 0.2 to 0.4 m on the rounds through the channels and over the lagoon, where the path is a metre and a
  // little more over the ground, and of up to 0.6 m outside the reef; most are small
  rseed(740);
  // (its seed says how often an animal jets, and no two do it at the same rate: one seed to each rank, in an
  // order of chance. orSeed and orJet in swimmers_orthocone.js)
  const orthos = [], ranks = Array.from({ length: OR_N }, (_, k) => k);
  for (let k = OR_N - 1; k > 0; k--) { const j = floor(rnd() * (k + 1)), q = ranks[k]; ranks[k] = ranks[j]; ranks[j] = q; }
  for (const [wi, n, pace, s0, s1, part] of [[0, 28, 0.20, 0.36, 0.73, 0.106], [1, 24, 0.21, 0.36, 0.73, 0.199], [2, 44, 0.24, 0.40, 1.09, 0.901], [3, 26, 0.22, 0.45, 1.09, 0],
    [4, 30, 0.20, 0.36, 0.73, 0.3], [5, 18, 0.20, 0.36, 0.73, 0.1], [6, 30, 0.21, 0.36, 0.73, 0.4]]) {
    const w = SEA_WAYS.orthocone[wi], v0 = seaPace(w, pace), G = [], L = w.n * w.h; let free = L, all = 0;
    // (the groups: sz the sizes of its animals, off how far each is behind the first. They swim one behind the
    // other, with 0.5 to 1.9 m of water, mostly little, from the arms of one to the shell tip of the next: the
    // place of an animal is its shell tip, and it is as long as its size)
    for (let k = 0; k < n;) {
      const g = min(n - k, rnd() < 0.35 ? 1 : 2 + floor(rnd() * 4)), sz = [], off = []; k += g;
      for (let j = 0; j < g; j++) { const q = rnd(), e = rnd(); sz.push(s0 + (s1 - s0) * q * q); off.push(j ? off[j - 1] + sz[j - 1] + 0.5 + 1.4 * e * e : 0); }
      G.push({ sz, off, len: off[g - 1] + sz[g - 1], gap: 0.3 + 1.4 * rnd() }); free -= off[g - 1] + sz[g - 1]; all += G[G.length - 1].gap;
    }
    // (the water between the groups is shared out unevenly: at even distances they came by like a convoy. part:
    // how far round the first group begins, so that some are before the test poses 1, 3, 4 and 5 in the first
    // minute)
    let d = part * L;
    for (const g of G) {
      d += g.len;
      g.sz.forEach((size, j) => { const m = d - g.off[j], p = floor(m / w.h); orthos.push(w.o, w.n, w.h, p % w.n, orSeed(ranks[orthos.length >> 3], floor(rnd() * 7)), v0, size, m - p * w.h); });
      d += free * g.gap / all;
    }
  }
  ORTHO.data = new Float32Array(orthos);
  zooMove('orthocone', ORTHO.data, zooOrthocone, 4);
  // --- the hunters: five, one on each round of SEA_WAYS.erettopterus. Of each: its round, how far round it is at
  // the start, its pace (m/s, estimates) and its length from the front of the carapace to the end of the tail
  // plate (0.72 to 0.90 m: the card says about 90 cm, as the brief has it). The last number of an instance is its
  // rank, which says how often it beats its paddles and how often it lunges (erBeat, erSlot): no two the same
  rseed(750);
  const erets = [];
  [[0, 0.15, 0.44, 0.86], [1, 0.55, 0.48, 0.90], [2, 0.30, 0.46, 0.78], [3, 0.80, 0.42, 0.83], [4, 0.40, 0.52, 0.72], [5, 0.20, 0.45, 0.80], [6, 0.65, 0.47, 0.75]].forEach(([wi, part, pace, size], k) => {
    const w = SEA_WAYS.erettopterus[wi];
    erets.push(...seaOnPoint(w, part), Math.fround(rnd()), seaPace(w, pace), size, k);
  });
  ERET.data = new Float32Array(erets);
  zooMove('erettopterus', ERET.data, zooErettopterus, 6);
  // --- the sea scorpions of the mud and their shed skins (makeEurypterus in walkers_eurypterus.js): on mud that
  // no stone lies on, half a metre and more from the test poses
  rseed(760);
  {
    // (the first two test poses look at a gathering each, on the bare patches before them: GATH above)
    const stand = (x, z, r) => feetFree(x, z, r) && !nearPose(x, z, r + 0.5);
    // (how high the stones stand: in squares of a metre. A flight of sea scorpions leads over them)
    const TOPS = new Map(); for (let o = 0; o < shades.length; o += 8) { const k = floor(shades[o]) * 4096 + floor(shades[o + 2]); if (!TOPS.has(k)) TOPS.set(k, []); TOPS.get(k).push(shades[o], shades[o + 2], shades[o + 3], shades[o + 6]); }
    const tall = (x, z, r) => { let h = 0; for (let e = -1; e < 2; e++) for (let n = -1; n < 2; n++) { const l = TOPS.get((floor(x) + e) * 4096 + floor(z) + n); if (l) for (let q = 0; q < l.length; q += 4) if (l[q + 3] > h && hypot(x - l[q], z - l[q + 1]) < r + l[q + 2]) h = l[q + 3]; } return h; };
    // (what else is in the water over the mud, every metre or so along its way: the shoals, the orthocones, the hunters;
    // the flight path and the test poses)
    const air = [], water = (x, y, z, w, h, n) => { if (x < 4 && sgRock(x, z) <= 0.5) air.push([x, z, y - sgFloor(x, z), w, h, n]); };
    for (const [id, w, h] of [['phlebolepis', 0.5, 0.40], ['orthocone', 0.3, 0.35], ['erettopterus', 0.3, 0.25]]) for (const p of SEA_WAYS[id]) for (let u = 0; u < p.n; u += 1.2 / p.h) { SK[9] = u; seaAt(p.o, p.n); water(SK[0], SK[1], SK[2], w, h, id === 'phlebolepis' ? 0.5 : 1); }
    for (let k = 0; k < W.flyPts.length; k += 3) water(...W.flyPts[k], 0.2, 0.3, 1);
    for (const v of W.views) water(v[0], v[1], v[2], 0.4, 0.35, 8);
    const eu = makeEurypterus({ thin, ok: (x, z, r) => !nearPose(x, z, r + 0.5), stones: FEET, tall, air, views: GATH, real: (x, z) => { const y = sgFloor(x, z) + 0.4, d = W.hitDrawn(x, y, z, 0, -1, 0, 0.8); return d < 0 ? NaN : y - d; } });
    EURY.data = eu.data; EURY_SHADOW.data = eu.data; EURY_PUFF.data = eu.data.slice(0, eu.flyers * 8); EURY_HUSK_SHADE.data = new Float32Array(eu.husks.flat());
    EURY_HUSK.forEach((K, v) => { K.data = new Float32Array(eu.husks.filter((h) => h[5] % 8 === v).flat()); });
    zooMove('eurypterus', EURY.data, zooEurypterus, 3, 1, euPlace);
    // --- the armoured fish among them (swimmers_tremataspis.js says where)
    const tm = makeTremataspis(eu, stand, feetFree, thin, GATH);
    TREMA.data = tm.data; TREMA_SHADOW.data = tm.data; TREMA_MOUND.data = tm.diggers; TREMA_HEAP.data = tm.diggers; TREMA_PUFF.data = tm.diggers;
    let stray2 = 0; for (let k = 3; k < tm.data.length; k += 8) stray2 = max(stray2, tm.data[k]);
    zooMove('tremataspis', TREMA.data, zooTremataspis, 2, 1, stray2);
  }
  // --- the drifting specks of lime mud: 50,000 in a box of 16 m (SNOWB in water.js). Most of that box lies over
  // the surface or under the floor; what is in the 1 to 6 m of the lagoon is thick, and outside the reef four in
  // five are taken away (snowThin)
  rseed(3);
  W.snow(50000);
}
