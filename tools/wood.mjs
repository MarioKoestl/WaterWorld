// Do the animals of the Carboniferous keep out of the wood, out of the anemones and out of each other? ways.mjs measures
// against the rock and knows a swarm as one line; here every single animal is asked for its place at 40 moments over ten
// minutes, by the JavaScript twin of its shader, and measured against the drowned forest (the table of bent pieces all
// wood is made of: CBP, scaletree.js), the columns of the anemones and the animal next to it.
// The Permian has a reef in place of a forest: its animals are measured against everything that is solid in it, the
// drawn ground and every builder, fan, sea lily and lamp shell that stands on it (the points of their simple meshes), and
// against each other. There a body is a row of balls.
//   node tools/wood.mjs [carboniferous | permian] [--moments 40]
//   node tools/wood.mjs permian --seeds    finds for each group of the ammonoids a seed with which none touches another
//                                          of it or of the other groups on its way in ten minutes (the last number of each line of AM_GROUPS), and prints them
// RUN IT when a stump, a branch or a bed of anemones was moved, and after every change to a path (SEA_WAYS) or a motion.
// An animal of a later step is one more line in KINDS: its kind, its twin, which puts the place into GK[0..2] and the
// heading into GK[3..5], how long its body is (a number of its instance), and the points of the body that are measured
// (in lengths ahead of the middle: a shrimp has one, a fish several), and mud: how near these may come to the mud, in lengths
// (none for a kind that lands on it). At the end every kind is measured against the others. Needs `npm run build:dev` and a
// running test Chrome; no load of the graphics card matters. Prints the share of all places that are nearer than 3 cm to wood, and where; passes below 0.1 %.
import { connect, sleep, checker } from './cdp.mjs';
import { harness } from './harness.mjs';

const KINDS = {
  belotelson: { kind: 'BELO', twin: 'beMove', length: 6, body: [0] },
  bandringa: { kind: 'BANDR', twin: 'bdMove', length: 6, body: [0.47, 0.24, 0, -0.2, -0.45], mud: 0.1 },
  rhabdoderma: { kind: 'RHAB', twin: 'rhMove', length: 6, body: [0.45, 0.2, -0.1, -0.45], mud: 0.1 },
  adelophthalmus: { kind: 'ADELO', twin: 'adMove', length: 6, body: [0.45, 0.22, 0, -0.22, -0.45], mud: 0.3 },
  tullimonstrum: { kind: 'TULLY', twin: 'tuMove', length: 6, body: [0.12, -0.08, -0.28, -0.47], mud: 0.03 },
  euproops: { kind: 'EUPRO', twin: 'epReal', length: 6, body: [0.12, -0.1, -0.35] },
};
// The Permian: of each kind its list, its twin, how wide it is across the shell (from an instance), which group it belongs to, and the balls its body is made of: [to the side, up, ahead, how thick], all in parts of that width
const REEF = {
  ammonoid: { list: 'amAll()', twin: 'amMove', width: '(d, i) => d[i + 6] % 1', balls: [[0, 0, 0, 0.30], ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => [0, 0.38 * Math.sin(k * Math.PI / 4), 0.38 * Math.cos(k * Math.PI / 4), 0.20]), [0, 0.12, 0.62, 0.16], [0, -0.06, 0.66, 0.09]], arms: 'reefArms' },
  cooperoceras: { list: 'coAll()', twin: 'coMove', width: '(d, i) => d[i + 6]', balls: [...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => [0, 0.42 * Math.sin(k * Math.PI / 4), 0.42 * Math.cos(k * Math.PI / 4), 0.22]), ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((k) => [1, -1].map((s) => [0.60 * s, 0.52 * Math.sin(k * Math.PI / 4), 0.52 * Math.cos(k * Math.PI / 4), 0.05])), [0, -0.10, 0.40, 0.20], [0, -0.22, 0.54, 0.18], [0, -0.27, 0.68, 0.12], [0, -0.43, 0.50, 0.09]] },
};
// Where the soft arms of an ammonoid are at this moment (GK holds its motion): what its vertex shader does with each of them (vsAmmo, shLimb), at three places of its outer part. In the measure of its shell, as the balls
const ARMS = `window.reefArms = (d, i) => {
  const t = GK[60], s = d[i + 4], fm = floor(d[i + 6]), mo = GK[10], o = [], fr = (v) => v - floor(v), turn = (k, u) => k[0] * u + k[1] * (u ** 2 + .8 * u ** 5) + k[2] * (sin(k[3] + 5.4 * u) - sin(k[3]));
  for (let k = 0; k < 10; k++) {
    const [P, D, u] = AM_Q[fm][k], L = P[3], sk = fr(s * 7.13 + k * .381966), v = [u[1] * D[2] - u[2] * D[1], u[2] * D[0] - u[0] * D[2], u[0] * D[1] - u[1] * D[0]], j2 = floor(k / 2), w1 = TAU * (fr(t * (560 + floor(fr(s * 3.31) * 300)) / 4096) + fr(s * 9.7)) - .55 * j2 + 2.1 * (k & 1) + .5 * sin(TAU * (fr(t * (150 + floor(sk * 200)) / 4096) + sk * 3)), h1 = fr(sk * 13) - .5, h2 = fr(sk * 31) - .5, h3 = fr(sk * 57) - .5, op = 1 - mo;
    const kx = [-.35 * v[1] + .25 * h1, -.50 * v[1] + .9 * h2, .24, -w1], ky = [-.35 * u[1] + mix(-.35, .05, op) + .3 * h3, -.50 * u[1] + mix(-.1, .45, op) + 1.5 * h1, .40, 1.7 - w1];
    for (const U of [0.55, 0.78, 1]) { const q = [0, 0, 0]; for (let j = 0; j < 8; j++) { const w = (j + .5) / 8 * U, a = turn(kx, w), b = turn(ky, w); q[0] += sin(a) * cos(b); q[1] += sin(b); q[2] += cos(a) * cos(b); } o.push([0, 1, 2].map((c) => P[c] + (v[c] * q[0] + u[c] * q[1] + D[c] * q[2]) * U * L / 8).concat(D[3] * (1.05 - 0.8 * U))); }
  }
  return o;
}; 0`;
const args = process.argv.slice(2), at = args.indexOf('--moments'), moments = at < 0 ? 40 : +args[at + 1], era = args.find((a) => /^[a-z]+$/.test(a)) || 'carboniferous';
if (!['carboniferous', 'permian'].includes(era)) { console.error('only the Carboniferous and the Permian say here what is solid in them'); process.exit(1); }
const c = await connect(), ok = checker();
if (era === 'permian') { await reef(); process.exit(0); }
await c.desktop(); await c.open(harness('carboniferous')); await sleep(400); await c.loaded(); await c.w('frame = () => {}; 0');
for (const [id, k] of Object.entries(KINDS)) {
  const r = JSON.parse(await c.w(`(() => {
    // the wood: the tree piece by piece, then every stump and branch with its place, its turn and its size
    const S = CBP.slice(0, CB_TREE).map((g) => (q) => cbFar(g, q));
    const put = (K, P) => { for (let o = 0; o < K.data.length; o += 8) { const [x, y, z, , yaw, sl, k, sd] = K.data.slice(o, o + 8), cy = cos(yaw), sy = sin(yaw);
      S.push((q) => { const dx = q[0] - x, dz = q[2] - z, l = hypot(dx, dz); if (l > 6.5) return 9; const Y = sd >= 1 ? mix(y, cbFloor(q[0], q[2]), sstep(0.35 * k, 1.2 * k, l)) : y, p = [(dx * cy - dz * sy) / k, 0, (dx * sy + dz * cy) / k]; p[1] = (q[1] - Y) / k - p[2] * sl; let m = 9; for (const g of P) m = min(m, cbFar(g, p)); return m * k; }); } };
    CB_BOUGH.forEach(([a, b], v) => put([BOUGH1, BOUGH2][v], CBP.slice(a, b))); CB_ST.forEach((V, v) => put(STUMPS[v], V.P));
    const es = ESSEX.data, E = new Map(), sq = (x, z) => floor(x * 2) * 4096 + floor(z * 2); for (let i = 0; i < es.length; i += 8) { const s = sq(es[i], es[i + 2]); if (!E.has(s)) E.set(s, []); E.get(s).push(i); }
    const d = ${k.kind}.data, n = d.length / 8, out = { n, wood: 0, near: 1e9, nearAt: '', es: 0, pairs: 0, where: {}, mud: 0, low: 1e9 };
    for (let m = 0; m < ${moments}; m++) {
      const t = 3 + m * 600 / ${moments}, C = new Map(); GK[60] = t;
      for (let i = 0; i < n; i++) {
        ${k.twin}(d, i * 8); const q = [GK[0], GK[1], GK[2]], L = d[i * 8 + ${k.length}], h = q[1] - cbFloor(q[0], q[2]); let w = 9; for (const e of [${k.body}]) { const p = [0, 1, 2].map((c) => q[c] + GK[3 + c] * e * L), g = p[1] - cbFloor(p[0], p[2]); if (g < ${k.mud || 0} * L) out.mud++; if (g < out.low) out.low = g; for (const f of S) { const v = f(p); if (v < w) w = v; } }
        if (w < out.near) { out.near = w; out.nearAt = q.map((v) => v.toFixed(2)).join(', ') + ' after ' + t.toFixed(0) + ' s (animal ' + i + ')'; }
        if (w < 0.03) { out.wood++; const s = round(q[0]) + ',' + round(q[2]); out.where[s] = (out.where[s] || 0) + 1; }
        let hit = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const e of E.get(sq(q[0] + a * 0.5, q[2] + b * 0.5)) || []) if (hypot(es[e] - q[0], es[e + 2] - q[2]) < 0.03 + 0.3 * L && h - 0.137 * L < es[e + 5]) hit = 1; out.es += hit;
        const s = [floor(q[0] * 5), floor(q[1] * 5), floor(q[2] * 5)].join(); if (!C.has(s)) C.set(s, []); for (const o of C.get(s)) if (hypot(o[0] - q[0], o[1] - q[1], o[2] - q[2]) < 0.35 * L) out.pairs++; C.get(s).push(q);
      }
    }
    return JSON.stringify(out); })()`)), all = r.n * moments, pc = (v) => (100 * v / all).toFixed(3) + ' %';
  ok(`${id}: ${r.n} animals keep out of the wood`, r.wood / all < 0.001, `${pc(r.wood)} of ${all} places nearer than 3 cm, the nearest ${(r.near * 100).toFixed(1)} cm at ${r.nearAt}`);
  if (r.wood) console.log('      by square metre (x,z: places): ' + Object.entries(r.where).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([s, v]) => `${s}: ${v}`).join('  '));
  if (k.mud) ok(`${id}: and out of the mud`, !r.mud, `the lowest nose or tail ${(r.low * 100).toFixed(1)} cm over it`);
  ok(`${id}: and out of the anemones`, r.es / all < 0.001, pc(r.es));
  ok(`${id}: and out of each other`, r.pairs / all < 0.01, `${(r.pairs / moments).toFixed(1)} pairs at a moment nearer than a third of their length`);
}
// every kind against every other: is a point of one body within a tenth of the two lengths of a point of the other?
const x = JSON.parse(await c.w(`(() => { const K = [${Object.entries(KINDS).map(([id, k]) => `{ id: '${id}', d: ${k.kind}.data, f: ${k.twin}, l: ${k.length}, b: [${k.body}] }`)}], out = {};
  for (let m = 0; m < ${moments}; m++) { const t = 3 + m * 600 / ${moments}, C = new Map(); GK[60] = t;
    K.forEach((k, a) => { for (let i = 0; i < k.d.length; i += 8) { k.f(k.d, i); const L = k.d[i + k.l], met = new Set(); for (const e of k.b) { const p = [0, 1, 2].map((c) => GK[c] + GK[3 + c] * e * L), s = p.map((v) => floor(v * 10));
      for (let u = 0; u < 27; u++) for (const o of C.get([s[0] + u % 3 - 1, s[1] + floor(u / 3) % 3 - 1, s[2] + floor(u / 9) - 1].join()) || []) if (o[3] !== a && hypot(o[0] - p[0], o[1] - p[1], o[2] - p[2]) < 0.1 * (L + o[4])) met.add(o[3]);
      const q = s.join(); if (!C.has(q)) C.set(q, []); C.get(q).push([...p, a, L]); } for (const o of met) { const n = K[o].id + ' and ' + k.id; out[n] = (out[n] || 0) + 1; } } }); }
  return JSON.stringify([out, K.map((k) => k.d.length / 8)]); })()`));
if (Object.keys(KINDS).length > 1) ok('and the kinds out of each other', Object.values(x[0]).reduce((a, b) => a + b, 0) / moments < 2, Object.entries(x[0]).map(([n, v]) => `${n}: ${(v / moments).toFixed(2)} at a moment`).join(', ') || 'none');
const logs = c.news(); console.log(logs.length ? 'console:\n' + logs.join('\n') : 'console: no messages');
const fails = ok.done(); await c.done(); process.exit(fails ? 1 : 0);

async function reef() {
  await c.desktop(); await c.open(harness(era, { ground: true })); await sleep(400); await c.loaded(); await c.w('frame = () => {}; 0');
  if (args.includes('--seeds')) {
    const k = REEF.ammonoid, S = [];
    for (let g = 0; g < await c.w('AM_GROUPS.length'); g++) { const r = await c.w(`(() => { const B = ${JSON.stringify(k.balls)}, W = ${k.width}, L = AM_GROUPS[${g}];
      let best = [1e9, 0]; for (let sd = 1; sd <= 60; sd++) { L[6] = sd; const all = [], gr = []; amMake(all, gr); const d = new Float32Array(all); const I = []; for (let h = 0; h <= ${g}; h++) if (AM_GROUPS[h][0] === L[0]) for (let q = 0; q < gr[h * 8 + 4]; q++) I.push([(gr[h * 8 + 2] + q) * 8, h === ${g}]); let hit = 0;
        for (let m = 0; m < 1000 && hit < best[0]; m++) { GK[60] = m * 0.6; const P = []; for (const [i, own] of I) { amMove(d, i); const D = W(d, i), hx = GK[3], hz = GK[5], b = GK[11] + GK[12], cb = cos(b), sb = sin(b); const p = { x: GK[0], y: GK[1], z: GK[2], D, hx, hz, cb, sb, B: null }; if (own) for (const o of P) { const e = (p.x - o.x) ** 2 + (p.y - o.y) ** 2 + (p.z - o.z) ** 2; if (e > (1.05 * (D + o.D)) ** 2) continue; for (const u of [p, o]) if (!u.B) u.B = B.map(([x, y, z, r]) => { const Y = y * u.cb - z * u.sb, Z = y * u.sb + z * u.cb; return [u.x + (u.hz * x + u.hx * Z) * u.D, u.y + Y * u.D, u.z + (u.hz * Z - u.hx * x) * u.D, r * u.D]; }); for (const a of p.B) for (const b of o.B) if ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2 < (a[3] + b[3]) ** 2) { hit++; } } P.push(p); } }
        if (hit < best[0]) best = [hit, sd]; if (!hit) break; }
      L[6] = best[1]; return JSON.stringify(best); })()`); S.push(JSON.parse(r)); }
    console.log('seeds: ' + S.map((s) => s[1]).join(', ') + '\ntouches left: ' + S.map((s) => s[0]).join(', ')); await c.done(); process.exit(0);
  }
  // the points of everything solid, in cubes of 20 cm, only those near a way
  const n0 = JSON.parse(await c.w(`(() => {
    const near = new Set(), K = (x, y, z, s) => (Math.floor(x / s) + 512) * 1048576 + (Math.floor(y / s) + 512) * 1024 + Math.floor(z / s) + 512;
    for (const w of Object.values(SEA_WAYS).flat()) for (let k = 1; k <= w.n; k++) { const p = w.P.slice(k * 4, k * 4 + 4); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let e = -3; e <= 3; e++) near.add(K(p[0] + a * 0.5, p[1] + b * 0.5, p[2] + e * 0.5, 0.5)); }
    const keep = (x, y, z) => near.has(K(x, y, z, 0.5)), C = window.__C = new Map(), put = (x, y, z) => { if (!keep(x, y, z)) return; const k = K(x, y, z, 0.2); let L = C.get(k); if (!L) C.set(k, L = []); L.push(x, y, z); n++; }; let n = 0; window.__K = K;
    const { wp, ib } = window.__ground, H = Math.hypot;
    for (let t = 0; t < ib.length; t += 3) { const a = ib[t] * 3, b = ib[t + 1] * 3, c = ib[t + 2] * 3; if (!keep(wp[a], wp[a + 1], wp[a + 2]) && !keep(wp[b], wp[b + 1], wp[b + 2])) continue; const l = Math.max(H(wp[a] - wp[b], wp[a + 1] - wp[b + 1], wp[a + 2] - wp[b + 2]), H(wp[a] - wp[c], wp[a + 1] - wp[c + 1], wp[a + 2] - wp[c + 2])), m = Math.min(16, Math.ceil(l / 0.04)); for (let i = 0; i <= m; i++) for (let j = 0; i + j <= m; j++) { const u = i / m, v = j / m, w = 1 - u - v; put(w * wp[a] + u * wp[b] + v * wp[c], w * wp[a + 1] + u * wp[b + 1] + v * wp[c + 1], w * wp[a + 2] + u * wp[b + 2] + v * wp[c + 2]); } }
    const g = n, ten = (v) => v - Math.floor(v * 0.1 + 0.001) * 10, one = (v) => v - Math.floor(v), stand = (k, sc) => { const m = k.mesh(), f = new Float32Array(m.vb), D = k.data && k.data.length ? k.data : k.at ? k.at.flat() : []; for (let o = 0; o < D.length; o += 8) { const x = D[o], y = D[o + 1], z = D[o + 2]; if (!keep(x, y, z)) continue; const s = sc(D[o + 3]), q = H(D[o + 4], D[o + 5], D[o + 6], D[o + 7]), a = D[o + 4] / q, b = D[o + 5] / q, c = D[o + 6] / q, w = D[o + 7] / q;
      for (let i = 0; i < m.nv; i++) { const p0 = f[i * 4], p1 = f[i * 4 + 1], p2 = f[i * 4 + 2], tx = 2 * (b * p2 - c * p1), ty = 2 * (c * p0 - a * p2), tz = 2 * (a * p1 - b * p0); put(x + (p0 + w * tx + b * tz - c * ty) * s, y + (p1 + w * ty + c * tx - a * tz) * s, z + (p2 + w * tz + a * ty - b * tx) * s); } } };
    for (const k of SPGF) stand(k, ten); stand(CONEF, (v) => one(v) * 0.1); for (const k of BRYOF) stand(k, ten); for (const k of CRINF) stand(k, (v) => ten(v) * 1.05); for (const k of CRING) stand(k, ten); for (const k of PRODF) stand(k, (v) => one(v) * 2); return JSON.stringify([g, n]); })()`));
  ok('the solid things near the ways are found', n0[0] > 1e5 && n0[1] > n0[0], `${n0[0]} points of the ground, ${n0[1] - n0[0]} of what stands on it`);
  await c.w(ARMS); const body = (k) => `const d = ${k.list}, W = ${k.width}, B0 = ${JSON.stringify(k.balls)}`, place = (k) => `${k.twin}(d, i); const B = ${k.arms ? `B0.concat(${k.arms}(d, i))` : 'B0'}, D = W(d, i), hx = GK[3], hz = GK[5], b = GK[11] + GK[12], cb = cos(b), sb = sin(b), P = B.map(([x, y, z, r]) => { const Y = y * cb - z * sb, Z = y * sb + z * cb; return [GK[0] + (hz * x + hx * Z) * D, GK[1] + Y * D, GK[2] + (hz * Z - hx * x) * D, r * D]; })`;
  for (const [id, k] of Object.entries(REEF)) {
    const r = JSON.parse(await c.w(`(() => { ${body(k)}; const C = window.__C, K = window.__K, n = d.length / 8, out = { n, hit: 0, low: 9, at: '', where: {}, pairs: 0, close: 9, pat: '' };
      for (let m = 0; m < ${moments}; m++) { const t = 3 + m * 600 / ${moments}, G = new Map(); GK[60] = t;
        for (let i = 0; i < d.length; i += 8) { ${place(k)}; let w = 9; for (const [x, y, z, r] of P) for (let a = -1; a < 2; a++) for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) { const L = C.get(K(x + a * 0.2, y + e * 0.2, z + f * 0.2, 0.2)); if (L) for (let q = 0; q < L.length; q += 3) w = min(w, hypot(L[q] - x, L[q + 1] - y, L[q + 2] - z) - r); }
          if (w < out.low) { out.low = w; out.at = P[0].slice(0, 3).map((v) => v.toFixed(2)).join(', ') + ' after ' + t.toFixed(0) + ' s (number ' + i / 8 + ', the way at ' + d[i] + ')'; } if (w < 0) { out.hit++; out.where[d[i]] = (out.where[d[i]] || 0) + 1; }
          const u = [GK[0], GK[1], GK[2]], s = u.map((v) => floor(v * 2)); let met = 0; for (let a = 0; a < 27; a++) for (const o of G.get([s[0] + a % 3 - 1, s[1] + floor(a / 3) % 3 - 1, s[2] + floor(a / 9) - 1].join()) || []) { if (hypot(o.u[0] - u[0], o.u[1] - u[1], o.u[2] - u[2]) > 1.2 * (D + o.D)) continue; let c = 9; for (const p of P) for (const q of o.P) c = min(c, hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) - p[3] - q[3]); if (c < out.close) { out.close = c; out.pat = i / 8 + ' and ' + o.i / 8; } if (c < 0) met++; } out.pairs += met;
          const q = s.join(); if (!G.has(q)) G.set(q, []); G.get(q).push({ u, D, P, i }); } }
      return JSON.stringify(out); })()`)), all = r.n * moments;
    ok(`${id}: ${r.n} animals keep out of everything solid`, r.hit / all < 0.0005, `${r.hit} of ${all} places touch, the nearest ${(r.low * 100).toFixed(1)} cm at ${r.at}`);
    if (r.hit) console.log('      by the way (where it begins in the table: places): ' + Object.entries(r.where).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([s, v]) => `${s}: ${v}`).join('  '));
    ok(`${id}: and out of each other`, r.pairs / all < 0.0005, `${r.pairs} touch at ${moments} moments, the nearest two ${(r.close * 100).toFixed(1)} cm apart (${r.pat})`);
  }
  const x = JSON.parse(await c.w(`(() => { let n = 0, lo = 9; for (let m = 0; m < ${moments}; m++) { GK[60] = 3 + m * 600 / ${moments}; const G = new Map(); ${Object.values(REEF).map((k, a) => `{ ${body(k)}; for (let i = 0; i < d.length; i += 8) { ${place(k)}; const s = [0, 1, 2].map((c) => floor(GK[c] * 2)); if (!${a}) { const q = s.join(); if (!G.has(q)) G.set(q, []); G.get(q).push(P); } else { let hit = 0; for (let a = 0; a < 27; a++) for (const o of G.get([s[0] + a % 3 - 1, s[1] + floor(a / 3) % 3 - 1, s[2] + floor(a / 9) - 1].join()) || []) for (const p of P) for (const q of o) { const c = hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) - p[3] - q[3]; lo = min(lo, c); if (c < 0) hit = 1; } n += hit; } } }`).join('\n')} } return JSON.stringify([n, lo]); })()`));
  ok('and the kinds out of each other', x[0] < 3, `${x[0]} touch at ${moments} moments, the nearest ${(x[1] * 100).toFixed(1)} cm`);
  const logs = c.news(); console.log(logs.length ? 'console:\n' + logs.join('\n') : 'console: no messages');
  const fails = ok.done(); await c.done(); process.exit(fails ? 1 : 0);
}
