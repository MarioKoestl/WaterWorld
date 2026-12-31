// Do the animals of the Carboniferous keep out of the wood, out of the anemones and out of each other? ways.mjs measures
// against the rock and knows a swarm as one line; here every single animal is asked for its place at 40 moments over ten
// minutes, by the JavaScript twin of its shader, and measured against the drowned forest (the table of bent pieces all
// wood is made of: CBP, scaletree.js), the columns of the anemones and the animal next to it.
//   node tools/wood.mjs [--moments 40]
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
const args = process.argv.slice(2), at = args.indexOf('--moments'), moments = at < 0 ? 40 : +args[at + 1];
const c = await connect(), ok = checker();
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
