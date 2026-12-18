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

  // --- The groups of the upper sea (qa/devonian.md, section K), and further down the sharks (section S): each kind has
  // three long paths that wander through the sea (SEA_WAYS in swimmers.js). Instance: where its path begins in the
  // table, how many points it has, the metres from one to the next, the metres along it at time 0, then seed, pace
  // (above 0: the way round is the path's), length, and what the kind says of its last number. The random numbers are
  // drawn as they were when each group circled a ring of its own, so every animal keeps its seed and its size
  const onWay = (w, part) => [w.o, w.n, w.h, part * w.n * Math.fround(w.h)];
  // (the groups of section K count their path in points: a group starts at a whole point, and its pace is a whole
  // number of 4096ths of a point a second, the one nearest to v. seaPathG in swimmers.js says why)
  const onPoint = (w, part) => [w.o, w.n, w.h, round(part * w.n)];
  const paceOn = (w, v) => Math.fround(round(v / Math.fround(w.h) * 4096) / 4096 * Math.fround(w.h));

  // --- Kentuckia: six schools of 150 small ray-finned fish, two to a path, half a round apart. The pace of a school
  // is that of its path. The length of a fish is moved by up to a quarter of a percent, to where it beats a whole
  // number of 64ths of a beat a second in the mean (kentMove: so the shader and the zoo count the same beats)
  rseed(320);
  const kentuckias = [], kentuckiaZoo = [], kentPace = [0.44, 0.46, 0.42];
  for (let g = 0; g < 6; g++) {
    rnd(); rnd();                                                // (the speed and the way round it had on its ring)
    const w = SEA_WAYS.kentuckia[g % 3], sd = Math.fround(rnd()), v0 = paceOn(w, kentPace[g % 3]), at = onPoint(w, (0.13 + 0.29 * (g % 3) + 0.5 * floor(g / 3)) % 1);
    kentSchool(sd, v0); const vm = GK[51];
    kentuckiaZoo.push(...at, 0, v0, 0.10, sd);
    for (let j = 0; j < 150; j++) { const s = rnd(), size = rr(0.08, 0.12); kentuckias.push(...at, s, v0, vm * 64 / (1.4 * round(vm * 64 / (1.4 * size))), sd); }
  }
  deadOnFloor(kentuckias, 30, 0.08, 0.12, 0.033, 521);
  KENTUCKIA.data = new Float32Array(kentuckias);

  // --- Concavicaris: eight swarms of 300 small arthropods on three paths, three, three and two to a path, evenly
  // apart. A swarm drifts at the pace of its path, 5 to 6 cm a second
  rseed(330);
  const concavicaris = [], concavicarisZoo = [], ccPace = [0.055, 0.058, 0.052];
  for (let g = 0; g < 8; g++) {
    rnd(); rnd();                                                // (the speed and the way round it had on its ring)
    const sd = rnd(), p = g % 3, w = SEA_WAYS.concavicaris[p], v0 = paceOn(w, ccPace[p]), at = onPoint(w, (0.07 + 0.19 * p + floor(g / 3) / (p < 2 ? 3 : 2)) % 1);
    concavicarisZoo.push(...at, 0, v0, 0.06, sd);
    for (let j = 0; j < 300; j++) concavicaris.push(...at, rnd(), v0, rr(0.04, 0.07), sd);
  }
  deadOnFloor(concavicaris, 40, 0.04, 0.07, 0.075, 522);
  CONCAVICARIS.data = new Float32Array(concavicaris);

  // --- Goniatite: four groups of 40 early ammonoids on three paths (the first and the last share one, half a round
  // apart). A group moves at 10 to 12 cm a second
  rseed(340);
  const goniatites = [], goniatiteZoo = [], gonWay = [0, 1, 2, 0], gonPace = [0.11, 0.12, 0.10, 0.11], gonPart = [0.21, 0.55, 0.83, 0.71];
  for (let g = 0; g < 4; g++) {
    rnd(); rnd();                                                // (the speed and the way round it had on its ring)
    const sd = rnd(), w = SEA_WAYS.goniatite[gonWay[g]], v0 = paceOn(w, gonPace[g]), at = onPoint(w, gonPart[g]);
    goniatiteZoo.push(...at, 0, v0, rr(0.04, 0.08), sd);
    for (let j = 0; j < 40; j++) goniatites.push(...at, rnd(), v0, rr(0.03, 0.08), sd);
  }
  deadOnFloor(goniatites, 25, 0.03, 0.08, 0.046, 523);
  GONIATITE.data = new Float32Array(goniatites);

  // --- The three sharks (qa/devonian.md, section S): their paths and their instances as onWay above has them. Animals
  // that share a path are far apart along it

  // --- Cladoselache: three groups of 6 early sharks, each group on a path of its own. Each group its own pace: with
  // its swells every animal stays within 0.9 to 1.4 m/s while it cruises
  rseed(351);
  const cladoselaches = [], cladoPace = [1.13, 1.15, 1.165], cladoStart = [0.07, 0.40, 0.73];
  for (let g = 0; g < 3; g++) {
    rnd();                                                       // (the speed it had on its ring)
    const turn = rnd() < 0.5 ? 1 : -1, gs = (12 + floor(rnd() * 1000)) / 1024;
    // (the last number: its place in the group, 0 to 5, plus the seed of the group, a multiple of 1/1024)
    for (let j = 0; j < 6; j++) cladoselaches.push(...onWay(SEA_WAYS.cladoselache[g], cladoStart[g]), rnd(), turn * cladoPace[g], rr(1.4, 1.8), j + gs);
  }
  const cladoselacheZoo = new Float32Array(cladoselaches);
  deadOnFloor(cladoselaches, 2, 1.4, 1.8, 0.042, 524);
  CLADOSELACHE.data = new Float32Array(cladoselaches);

  // --- Stethacanthus: eight anvil sharks on three paths, three, three and two to a path. Those that share one are a
  // third of a round apart and each keeps a height of its own (1.2 m above the path, on it, 1.2 m below it), so they
  // can pass each other. Slow: each its own pace, with its swells within 0.15 to 0.45 m/s
  rseed(360);
  const stethacanthusArr = [];
  for (let i = 0; i < 8; i++) {
    for (let q = 0; q < 4; q++) rnd();                           // (where its ring was)
    const pace = 0.27 + 0.045 * rnd(), turn = rnd() < 0.5 ? 1 : -1, sd = rnd(), k = floor(i / 3);
    stethacanthusArr.push(...onWay(SEA_WAYS.stethacanthus[i % 3], (0.11 + 0.23 * (i % 3) + k / 3) % 1), sd, turn * pace, rr(0.8, 1.1), 1.2 * (1 - k));
  }
  const stethacanthusZoo = new Float32Array(stethacanthusArr);
  deadOnFloor(stethacanthusArr, 1, 0.8, 1.1, 0.042, 525, 0.074);
  STETHACANTHUS.data = new Float32Array(stethacanthusArr);

  // --- Ctenacanthus: six spine sharks on three paths, two to a path, half a round apart, one a metre above the path
  // and one a metre below it. Each its own pace: with its swells (a tenth) it stays within 0.5 to 0.8 m/s while it
  // cruises, as it was
  rseed(370);
  const ctenacanthusArr = [];
  for (let i = 0; i < 6; i++) {
    for (let q = 0; q < 4; q++) rnd();                           // (where its ring was)
    const spd = rr(0.56, 0.725) * (rnd() < 0.5 ? 1 : -1), sd = rnd(), k = floor(i / 3);
    ctenacanthusArr.push(...onWay(SEA_WAYS.ctenacanthus[i % 3], (0.29 + 0.31 * (i % 3) + k / 2) % 1), sd, spd, rr(1.4, 1.8), 1 - 2 * k);
  }
  const ctenacanthusZoo = new Float32Array(ctenacanthusArr);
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
  zooMove('cladoselache', cladoselacheZoo, zooCladoselache, 8, 2);
  zooMove('stethacanthus', stethacanthusZoo, zooStethacanthus, 6, 2);
  zooMove('ctenacanthus', ctenacanthusZoo, zooCtenacanthus, 8, 2);
  zooMove('dunkleosteus', dunkleZoo, zooDunkleosteus, 12, 2);
  zooMove('titanichthys', titanZoo, zooTitanichthys, 12, 2);
  backdrop('floor', -60, -45, -60, 60, -45, 60, 8, 80);
}
