// ============================================================================
// devonian: what is drawn, and where it stands (load-time only)
// ============================================================================
// Kinds in drawing order. The driftwood, then the swimmers (schools, swarms, sharks, giants).
const WOOD = kind({ mesh: () => meshDriftwood().build(), wgsl: S_WOOD, vs: 'vsDrift', fs: 'fsDrift' });
const KENTUCKIA = kind({ mesh: () => meshKentuckia().build(), wgsl: S_SEA + S_KENTUCKIA, vs: 'vsKentuckia', fs: 'fsKentuckia' });
const CONCAVICARIS = kind({ mesh: () => meshConcavicaris().build(), wgsl: S_CONCAVICARIS, vs: 'vsConcavicaris', fs: 'fsConcavicaris' });
const GONIATITE = kind({ mesh: () => meshGoniatite().build(), wgsl: S_GONIATITE, vs: 'vsGoniatite', fs: 'fsGoniatite' });
const CLADOSELACHE = kind({ mesh: () => meshCladoselache().build(), wgsl: S_CLADOSELACHE, vs: 'vsCladoselache', fs: 'fsCladoselache' });
const STETHACANTHUS = kind({ mesh: () => meshStethacanthus().build(), wgsl: S_STETHACANTHUS, vs: 'vsStethacanthus', fs: 'fsStethacanthus' });
const CTENACANTHUS = kind({ mesh: () => meshCtenacanthus().build(), wgsl: S_CTENACANTHUS, vs: 'vsCtenacanthus', fs: 'fsCtenacanthus' });
// (beyond 15 m its simpler mesh. It roams the sea on a path of its own and its first floats say nothing of where it
// is, so it says that itself; the dead one lies where its first three floats say)
const DUNKLEOSTEUS = kind({ mesh: () => meshDunkleosteus().build(), lod: () => meshDunkleosteus(1).build(), lodFrom: 15,
  where: (a, i) => { if (abs(a[i + 5]) < 0.001) { ZP[0] = a[i]; ZP[1] = a[i + 1]; ZP[2] = a[i + 2]; } else zooDunkleosteus(a, i, 0); },
  wgsl: S_DUNKLEOSTEUS, vs: 'vsDunkleosteus', fs: 'fsDunkleosteus' });
// (the same: a simpler mesh beyond 15 m, and it says itself where it is on its path)
const TITANICHTHYS = kind({ mesh: () => meshTitanichthys().build(), lod: () => meshTitanichthys(1).build(), lodFrom: 15,
  where: (a, i) => { if (abs(a[i + 5]) < 0.001) { ZP[0] = a[i]; ZP[1] = a[i + 1]; ZP[2] = a[i + 2]; } else zooTitanichthys(a, i, 0); },
  wgsl: S_TITANICHTHYS, vs: 'vsTitanichthys', fs: 'fsTitanichthys' });

function makeWorld(W) {
  const { backdrop, gyExact } = W;
  // dead animals on the floor (devonian-remains.md): pushed after the living ones and never into the zoo lists. Each
  // call has its own random numbers, so nothing else in the world moves. lift: half the body width (in body lengths)
  // times 0.6, so that the body is sunk into the mud by a fifth of its width
  const deadOnFloor = (arr, n, s0, s1, lift, seed, sd = -1) => {
    rseed(seed);
    for (let k = 0; k < n; k++) {
      const a = rr(0, TAU), r0 = rr(5, 65), x = cos(a) * r0, z = sin(a) * r0, size = rr(s0, s1);
      arr.push(x, gyExact(x, z) + lift * size, z, rr(0, TAU), sd < 0 ? rnd() : sd, 0.0001, size, rnd());
    }
  };
  // --- driftwood: 15 floating near the surface, 25 sunk on the floor
  // instance: a.xyz centre/position, a.w radius/yaw, b.x phase/tilt, b.y speed (0=sunk), b.z size, b.w seed
  rseed(310);
  const wood = [];
  // floating logs: drift in slow circles in the upper water
  for (let i = 0; i < 15; i++) {
    const a = rr(0, TAU), r0 = rr(10, 60);
    const cx = cos(a) * r0, cz = sin(a) * r0;
    const cy = rr(-3, -8);
    const R = rr(12, 28), ph = rnd() * TAU;
    const spd = rr(0.008, 0.020) * (rnd() < 0.5 ? 1 : -1);
    const sz = rr(0.65, 1.15);
    wood.push(cx, cy, cz, R, ph, spd, sz, rnd());
  }
  // sunk logs: half-buried in the mud, scattered across the floor
  for (let i = 0; i < 25; i++) {
    const a = rr(0, TAU), r0 = rr(5, 70);
    const x = cos(a) * r0, z = sin(a) * r0;
    const yaw = rnd() * TAU, tilt = rr(-0.06, 0.06);
    const sz = rr(0.6, 1.15);
    wood.push(x, gyExact(x, z), z, yaw, tilt, 0, sz, rnd());
  }
  WOOD.data = new Float32Array(wood);

  // --- Kentuckia: six schools of small ray-finned fish in the upper water
  rseed(320);
  const kentuckias = [], kentuckiaZoo = [];
  const kSchools = [
    [8, -8, 8, 14], [-8, -10, -3, 16], [22, -6, 12, 12],
    [-3, -13, 18, 15], [15, -7, -12, 13], [32, -11, 2, 14],
  ];
  for (const [cx, cy, cz, R] of kSchools) {
    const spd = rr(0.03, 0.045) * (rnd() < 0.5 ? 1 : -1);
    const sd = rnd();
    kentuckiaZoo.push(cx, cy, cz, R, 0, spd, 0.10, sd);
    for (let j = 0; j < 150; j++) kentuckias.push(cx, cy, cz, R, rnd(), spd, rr(0.08, 0.12), sd);
  }
  deadOnFloor(kentuckias, 30, 0.08, 0.12, 0.033, 521);
  KENTUCKIA.data = new Float32Array(kentuckias);

  // --- Concavicaris: eight swarms of small arthropods throughout the water
  rseed(330);
  const concavicaris = [], concavicarisZoo = [];
  const cSwarms = [
    [5, -7, 5, 10], [-5, -9, -5, 12], [18, -5, 8, 9],
    [-10, -12, 15, 11], [12, -8, -8, 10], [28, -10, 5, 13],
    [-2, -6, 22, 10], [20, -11, -5, 11],
  ];
  for (const [cx, cy, cz, R] of cSwarms) {
    const spd = rr(0.04, 0.06) * (rnd() < 0.5 ? 1 : -1);
    const sd = rnd();
    concavicarisZoo.push(cx, cy, cz, R, 0, spd, 0.06, sd);
    for (let j = 0; j < 300; j++) concavicaris.push(cx, cy, cz, R, rnd(), spd, rr(0.04, 0.07), sd);
  }
  deadOnFloor(concavicaris, 40, 0.04, 0.07, 0.075, 522);
  CONCAVICARIS.data = new Float32Array(concavicaris);

  // --- Goniatite: four groups of early ammonoids in the upper water
  rseed(340);
  const goniatites = [], goniatiteZoo = [];
  const gGroups = [
    [6, -6, 10, 8], [-6, -8, -2, 9], [16, -5, 5, 7], [-4, -10, 16, 8],
  ];
  for (const [cx, cy, cz, R] of gGroups) {
    const spd = rr(0.015, 0.025) * (rnd() < 0.5 ? 1 : -1);
    const sd = rnd();
    goniatiteZoo.push(cx, cy, cz, R, 0, spd, rr(0.04, 0.08), sd);
    for (let j = 0; j < 40; j++) goniatites.push(cx, cy, cz, R, rnd(), spd, rr(0.03, 0.08), sd);
  }
  deadOnFloor(goniatites, 25, 0.03, 0.08, 0.046, 523);
  GONIATITE.data = new Float32Array(goniatites);

  // --- Cladoselache: three groups of about 6 early sharks in the mid-water
  rseed(351);
  const cladoselaches = [], cladoselacheZoo = [];
  const clGroups = [
    [10, -10, 6, 20], [-12, -12, -6, 22], [24, -8, 10, 18],
  ];
  for (const [cx, cy, cz, R] of clGroups) {
    const spd = rr(0.7, 1.1) * (rnd() < 0.5 ? 1 : -1);          // cruising speed of the group in m/s
    const sd = rnd();
    cladoselacheZoo.push(cx, cy, cz, R, 0, spd, 1.8, sd);
    for (let j = 0; j < 6; j++) cladoselaches.push(cx, cy, cz, R, rnd(), spd, rr(1.4, 1.8), sd);
  }
  deadOnFloor(cladoselaches, 2, 1.4, 1.8, 0.042, 524);
  CLADOSELACHE.data = new Float32Array(cladoselaches);

  // --- Stethacanthus: eight anvil sharks, each on its own path
  rseed(360);
  const stethacanthusArr = [], stethacanthusZoo = [];
  for (let i = 0; i < 8; i++) {
    const a = rr(0, TAU), r0 = rr(8, 35);
    const cx = cos(a) * r0, cz = sin(a) * r0;
    const cy = rr(-10, -16), R = rr(12, 20);
    const spd = rr(0.25, 0.45) * (rnd() < 0.5 ? 1 : -1);        // cruising speed in m/s, the sign is the direction
    const sd = rnd();
    stethacanthusArr.push(cx, cy, cz, R, sd, spd, rr(0.8, 1.1), sd);
    stethacanthusZoo.push(cx, cy, cz, R, sd, spd, 1.0, sd);
  }
  deadOnFloor(stethacanthusArr, 1, 0.8, 1.1, 0.042, 525, 0.074);
  STETHACANTHUS.data = new Float32Array(stethacanthusArr);

  // --- Ctenacanthus: six spine sharks, each on its own path
  rseed(370);
  const ctenacanthusArr = [], ctenacanthusZoo = [];
  for (let i = 0; i < 6; i++) {
    const a = rr(0, TAU), r0 = rr(8, 35);
    const cx = cos(a) * r0, cz = sin(a) * r0;
    const cy = rr(-8, -14), R = rr(15, 22);
    const spd = rr(0.5, 0.8) * (rnd() < 0.5 ? 1 : -1);          // cruising speed in m/s, the sign is the direction
    const sd = rnd();
    ctenacanthusArr.push(cx, cy, cz, R, sd, spd, rr(1.4, 1.8), sd);
    ctenacanthusZoo.push(cx, cy, cz, R, sd, spd, 1.8, sd);
  }
  deadOnFloor(ctenacanthusArr, 1, 1.4, 1.8, 0.041, 526);
  CTENACANTHUS.data = new Float32Array(ctenacanthusArr);

  // --- Dunkleosteus: three armoured giants, each roaming most of the sea on a long path of its own (qa/devonian.md,
  // D-5 and D7; the paths, with the three sizes, are DUNK_WAYS in its file). Each its own pace, within 0.8 to 1.3 m/s
  // with its swells: the smaller, the quicker (a choice). One tail beat per half body length, so the large one beats
  // once in 2 s. Instance: where its path begins in the table, how many points it has, the metres from one to the
  // next, the metres along it at time 0, then seed, speed (above 0: the way round is the path's), length, seed2
  rseed(380);
  const dunkleArr = [], dunkleSpeed = [1, 1.04, 1.08], dunklePass = [50, 215, 370];
  for (let i = 0; i < 3; i++) {
    for (let q = 0; q < 6; q++) rnd();     // (what its first path drew: so its seeds stay, and with them its marks and its tone)
    const w = DUNK_WAYS[i], sd = Math.fround(rnd()), sd2 = rnd(), len = w.n * Math.fround(w.h);
    // it starts where it comes past the first test pose after dunklePass seconds, for the first time
    const off = w.pass - dunkZooDist(sd, dunkleSpeed[i], dunklePass[i]);
    dunkleArr.push(w.o, w.n, w.h, off - len * floor(off / len), sd, dunkleSpeed[i], w.size, sd2);
  }
  const dunkleZoo = new Float32Array(dunkleArr);
  deadOnFloor(dunkleArr, 1, 4.1, 4.1, 0.070, 527);
  DUNKLEOSTEUS.data = new Float32Array(dunkleArr);

  // --- Titanichthys: two filter-feeding giants, 4.1 and 3.6 m, each roaming most of the sea on a long path of its own
  // (qa/devonian.md, T5 and T6; the paths, with the two sizes, are TITAN_WAYS in its file). Each its own pace, within
  // 0.7 to 0.9 m/s with its swells; in a feeding run faster by 0.2 to 0.4 m/s. One tail beat per half body length, so
  // the large one beats once in about 2.6 s. Instance: as the Dunkleosteus
  rseed(390);
  const titanArr = [], titanSpeed = [0.78, 0.81], titanPass = [110, 290];
  for (let i = 0; i < 2; i++) {
    for (let q = 0; q < 6; q++) rnd();     // (what its first path drew: so its seeds stay)
    const w = TITAN_WAYS[i], sd = Math.fround(rnd()), sd2 = rnd(), len = w.n * Math.fround(w.h);
    // it starts where it comes past the first test pose after titanPass seconds, for the first time
    const off = w.pass - titanZooDist(sd, titanSpeed[i], titanPass[i]);
    titanArr.push(w.o, w.n, w.h, off - len * floor(off / len), sd, titanSpeed[i], w.size, sd2);
  }
  const titanZoo = new Float32Array(titanArr);
  deadOnFloor(titanArr, 1, 4.1, 4.1, 0.085, 528);
  TITANICHTHYS.data = new Float32Array(titanArr);

  // --- drifting particles: many, the water is thick with dead plankton. 23,000 of them in a box of 24 m round the
  // diver (SNOWB in air.js) where 14,000 were in one of 44 m: ten times as thick in the twelve metres one sees
  // them in (qa/devonian.md, section W). Their own random numbers, so that nothing else depends on how many
  rseed(395);
  W.snow(23000);

  // --- zoo: the driftwood, the fish and the floor
  zooMove('driftwood', WOOD.data, zooDrift, 8);
  zooMove('kentuckia', new Float32Array(kentuckiaZoo), zooKentuckia, 6, 2);
  zooMove('concavicaris', new Float32Array(concavicarisZoo), zooConcavicaris, 6, 2);
  zooMove('goniatite', new Float32Array(goniatiteZoo), zooGoniatite, 6, 2);
  zooMove('cladoselache', new Float32Array(cladoselacheZoo), zooCladoselache, 8, 2);
  zooMove('stethacanthus', new Float32Array(stethacanthusZoo), zooStethacanthus, 6, 2);
  zooMove('ctenacanthus', new Float32Array(ctenacanthusZoo), zooCtenacanthus, 8, 2);
  zooMove('dunkleosteus', dunkleZoo, zooDunkleosteus, 12, 2);
  zooMove('titanichthys', titanZoo, zooTitanichthys, 12, 2);
  backdrop('floor', -60, -45, -60, 60, -45, 60, 8, 80);
}
