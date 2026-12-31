// A map of an era from above with everything alive on it, and how much of it there is: what stands (every instance of
// a solid kind that names its exhibit, and the leaves), what moves (every animal at the scene time, and the way it
// goes in the minutes after), the edge of the sea, the test poses and the flight path.
//   node tools/map.mjs [era] [--time <seconds>] [--minutes 10] [--near 5] [--page <ground test page>] [--out <file>]
// IT NEEDS THE REAL SEA FLOOR, which the graphics card makes: look at `node tools/chrome.mjs status` first. It draws
// nothing with the card. era: default today. Needs `npm run build:dev` and a running test Chrome.
// --time: the scene time of the map, default 20. --minutes: how long the ways of the animals are followed, default 10.
// --near: the distance within which the life round each test pose is counted, default 5 m.
// --page: a test page that exists already (a saved older state; it has to keep the terrain, harness.mjs `ground`).
// --out: where the picture goes under tools/out/, default qa/<era>/map.png.
// It prints, for every exhibit, how many there are (instances of the kinds that name it with `id` in their kind(),
// the places and the animals the zoo has for it), the size of the sea (ERA.edge: a radius, or a box with round
// corners), and for each test pose what lives within --near metres of its camera.
// What it reads from the page: KINDS (a solid kind: twelve floats an instance, the first three its place; an animal
// kind: eight floats, the first three its place unless the kind has `where`, see kind() in engine/tools.js), the zoo
// (ZA, ZK), ERA.edge, ERA.views, the flight path, and the terrain as it is drawn.
import { writeFileSync } from 'node:fs';
import { connect, sleep, outFile } from './cdp.mjs';
import { needCard } from './card.mjs';
import { harness, guardBuild } from './harness.mjs';

const args = process.argv.slice(2), opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const era = args.find((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--')) || 'today';
const time = +(opt('--time') || 20), minutes = +(opt('--minutes') || 10), near = +(opt('--near') || 5);
if (!opt('--page')) guardBuild(era);
await needCard();
const c = await connect();
await c.desktop();
if (args.includes('--mock')) await c.mock(); // only to try the tool itself: the floor is a made-up one
await c.open(opt('--page') || harness(era, { ground: true })); await sleep(500);
const t0 = Date.now(); await c.loaded(); await sleep(300);
console.log('loaded in', ((Date.now() - t0) / 1000).toFixed(1), 's');
await c.w('frame = () => {}; 0');
const res = JSON.parse(await c.w(`(() => {
  const E = ERA.edge, box = E.length ? [E[0] - E[2], E[1] - E[3], E[0] + E[2], E[1] + E[3]] : [-E, -E, E, E], M = 18;
  const x0 = box[0] - M, z0 = box[1] - M, x1 = box[2] + M, z1 = box[3] + M, px = Math.max(4, Math.min(24, Math.floor(2400 / Math.max(x1 - x0, z1 - z0))));
  const Wp = Math.round((x1 - x0) * px), Hp = Math.round((z1 - z0) * px), P = (x, z) => [(x - x0) * px, (z - z0) * px];
  const cv = document.createElement('canvas'); cv.width = Wp; cv.height = Hp + 150; const g = cv.getContext('2d');
  // ---- the floor: the lowest drawn surface at each place, shaded by its height and its slope; darker where rock hangs over it
  const { wp, solid, leaves: LV } = window.__ground, H = new Float32Array(Wp * Hp).fill(1e9), TOP = new Float32Array(Wp * Hp).fill(-1e9), bw = Math.ceil(0.75 * px * 0.75);
  for (let k = 0; k < wp.length; k += 3) {
    const a = Math.round((wp[k] - x0) * px), b = Math.round((wp[k + 2] - z0) * px), y = wp[k + 1];
    for (let j = Math.max(0, b - bw); j <= Math.min(Hp - 1, b + bw); j++) for (let i = Math.max(0, a - bw); i <= Math.min(Wp - 1, a + bw); i++) { const o = i + Wp * j; if (y < H[o]) H[o] = y; if (y > TOP[o]) TOP[o] = y; }
  }
  let lo = 1e9, hi = -1e9; for (let o = 0; o < H.length; o++) if (H[o] < 1e8) { lo = Math.min(lo, H[o]); hi = Math.max(hi, H[o]); }
  const im = g.createImageData(Wp, Hp), span = Math.min(hi - lo, 8) || 1;
  for (let j = 0; j < Hp; j++) for (let i = 0; i < Wp; i++) {
    const o = i + Wp * j, h = H[o] > 1e8 ? hi : H[o], hr = H[Math.min(i + 1, Wp - 1) + Wp * j], hd = H[i + Wp * Math.min(j + 1, Hp - 1)];
    const k = Math.min(1, (h - lo) / span), sh = Math.max(0.55, Math.min(1.25, 1 - 0.35 * ((hr > 1e8 ? h : hr) - h + (hd > 1e8 ? h : hd) - h) * px));
    const over = TOP[o] - h > 1.5 ? 0.72 : 1, q = o * 4;
    im.data[q] = (150 + 70 * k) * sh * over; im.data[q + 1] = (150 + 62 * k) * sh * over; im.data[q + 2] = (140 + 50 * k) * sh * over; im.data[q + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  // ---- what lives here, by exhibit: colour, dot size
  const PAL = ['#d81b78', '#ef6c00', '#2e7d32', '#1565c0', '#6a1b9a', '#00838f', '#c62828', '#4e342e', '#9e9d24', '#37474f', '#ad1457', '#283593'], col = {}, cnt = {}, ids = [];
  const of = (id) => { if (!(id in col)) { col[id] = PAL[ids.length % PAL.length]; ids.push(id); cnt[id] = { kinds: 0, places: 0, movers: 0, inside: 0, beyond: 0 }; } return col[id]; };
  // (in the sea: within the edge the player is held by)
  const inSea = (x, z) => (E.length ? ((x - E[0]) / E[2]) ** 4 + ((z - E[1]) / E[3]) ** 4 <= 1 : Math.hypot(x, z) <= E);
  // the leaves (a thread of algae, a blade): brown specks, every one of the large and every fourth of the small
  let leaves = 0;
  g.fillStyle = 'rgba(120,85,15,0.55)';
  for (const [L, step] of [[LV[0], 1], [LV[1], 4]]) { if (!L) continue; const f = new Float32Array(L.buffer || L), n = f.length / 9; leaves += n; for (let i = 0; i < n; i += step) { const [a, b] = P(f[i * 9], f[i * 9 + 2]); if (a >= 0 && b >= 0 && a < Wp && b < Hp) g.fillRect(a, b, 1, 1); } }
  // where every animal and every standing thing is: [id, x, y, z, moves]
  const all = [], t = ${time}, tKeep = F[TIME]; F[TIME] = t;
  KINDS.forEach((k, i) => {
    const data = k.solid ? solid[i] : k.data; if (!k.n || !data) return;
    const id = k.id || (k.solid ? '' : (k.vs || 'kind ' + i)); if (!id || (k.glass && !k.id)) return;
    of(id); cnt[id].kinds += k.n;
    const st = k.solid ? 12 : 8;
    // (mv: it moves. A thing with shaders of its own may stand still, a fallen tree or a leaf: what moves, the zoo follows)
    // (where an animal is: its kind says it (where), or the zoo does, if it follows the animals of this list; if the
    // zoo follows only its groups, a swarm or a shoal, the animals are shared out evenly among the places of those)
    const mv = !k.solid && ZA.some((o) => ZK[o.k] === id) ? 1 : 0, own = k.solid || k.where ? null : ZA.find((o) => o.list === data), groups = k.solid || k.where || own ? [] : ZA.filter((o) => ZK[o.k] === id);
    if (groups.length) {
      const G = []; for (const o of groups) for (let q = 0; q < o.list.length; q += 8) { o.at(o.list, q, 0); G.push([ZP[0] + ZP[3] / 2, ZP[1] + ZP[4] / 2, ZP[2] + ZP[5] / 2]); }
      for (let n = 0; n < k.n; n++) { const p = G[Math.floor(n * G.length / k.n)]; all.push([id, p[0], p[1], p[2], 1]); }
      return;
    }
    for (let o = 0; o < k.n * st; o += st) {
      let x = data[o], y = data[o + 1], z = data[o + 2];
      if (own) { own.at(data, o, 0); x = ZP[0] + ZP[3] / 2; y = ZP[1] + ZP[4] / 2; z = ZP[2] + ZP[5] / 2; } else if (!k.solid && k.where) { k.where(data, o); x = ZP[0]; y = ZP[1]; z = ZP[2]; }
      all.push([id, x, y, z, mv]);
    }
  });
  for (let i = 0; i < Wd.zoo.n; i++) { const id = ZK[Wd.zoo.data[i * ZN + 8] | 0]; of(id); cnt[id].places++; }
  for (const o of ZA) { const id = ZK[o.k]; of(id); cnt[id].movers += o.list.length / 8; }
  for (const a of all) cnt[a[0]][inSea(a[1], a[3]) ? 'inside' : 'beyond']++;
  for (const a of all) { const [x, y] = P(a[1], a[3]); if (x < 0 || y < 0 || x >= Wp || y >= Hp) continue; g.fillStyle = col[a[0]]; const s = a[4] ? 3 : 2; g.fillRect(x - s / 2, y - s / 2, s, s); }
  // ---- the animals of the zoo: the way of each in the ${minutes} minutes after, and where it is at the scene time
  for (const o of ZA) {
    const id = ZK[o.k]; g.strokeStyle = col[id]; g.fillStyle = col[id];
    for (let i = 0; i < o.list.length; i += 8) {
      let far = 0; const pts = [];
      for (let s = 0; s <= ${minutes * 60}; s += 2) { F[TIME] = t + s; o.at(o.list, i, 0); const x = ZP[0] + ZP[3] / 2, z = ZP[2] + ZP[5] / 2; pts.push(x, z); far = Math.max(far, Math.hypot(x - pts[0], z - pts[1])); }
      if (far > 0.6) { g.globalAlpha = 0.55; g.lineWidth = 1.2; g.beginPath(); for (let q = 0; q < pts.length; q += 2) { const [a, b] = P(pts[q], pts[q + 1]); q ? g.lineTo(a, b) : g.moveTo(a, b); } g.stroke(); g.globalAlpha = 1; }
      const [a, b] = P(pts[0], pts[1]); g.beginPath(); g.arc(a, b, far > 0.6 ? 4 : 1.6, 0, 7); g.fill();
    }
  }
  F[TIME] = tKeep;
  // ---- the edge of the sea, the flight path, the test poses
  g.strokeStyle = '#000'; g.lineWidth = 2; g.setLineDash([8, 6]); g.beginPath();
  for (let q = 0; q <= 360; q++) { const a = q / 360 * 2 * Math.PI, cs = Math.cos(a), sn = Math.sin(a); let x, z; if (E.length) { const r = 1 / Math.sqrt(Math.sqrt(cs ** 4 + sn ** 4)); x = E[0] + E[2] * cs * r; z = E[1] + E[3] * sn * r; } else { x = E * cs; z = E * sn; } const [u, v] = P(x, z); q ? g.lineTo(u, v) : g.moveTo(u, v); }
  g.stroke(); g.setLineDash([]);
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 1.5; g.beginPath(); flyPts.slice(0, flyPts.length - ERA.views.length).forEach((p, k) => { const [a, b] = P(p[0], p[2]); k ? g.lineTo(a, b) : g.moveTo(a, b); }); g.stroke();
  const poses = ERA.views.map((v, k) => {
    const [a, b] = P(v[0], v[2]), [d, e] = P(v[3], v[5]), l = Math.hypot(d - a, e - b) || 1;
    g.strokeStyle = '#000'; g.fillStyle = '#ffeb3b'; g.lineWidth = 2; g.beginPath(); g.moveTo(a, b); g.lineTo(a + (d - a) / l * 2.5 * px, b + (e - b) / l * 2.5 * px); g.stroke();
    g.beginPath(); g.arc(a, b, 7, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#000'; g.font = 'bold 11px sans-serif'; g.fillText(String(k + 1), a - 3, b + 4);
    const n = {}; let moving = 0, total = 0;
    for (const q of all) if (Math.hypot(q[1] - v[0], q[2] - v[1], q[3] - v[2]) < ${near}) { n[q[0]] = (n[q[0]] || 0) + 1; total++; moving += q[4]; }
    return { at: [v[0], v[1], v[2]], n, total, moving };
  });
  // ---- a grid of 10 m, north, a legend
  g.strokeStyle = 'rgba(0,0,0,0.18)'; g.fillStyle = 'rgba(0,0,0,0.7)'; g.font = '12px sans-serif'; g.lineWidth = 1;
  for (let x = Math.ceil(x0 / 10) * 10; x < x1; x += 10) { const [a] = P(x, 0); g.beginPath(); g.moveTo(a, 0); g.lineTo(a, Hp); g.stroke(); g.fillText('x ' + x, a + 3, 13); }
  for (let z = Math.ceil(z0 / 10) * 10; z < z1; z += 10) { const [, b] = P(0, z); g.beginPath(); g.moveTo(0, b); g.lineTo(Wp, b); g.stroke(); g.fillText('z ' + z, 3, b - 3); }
  g.fillStyle = '#fff'; g.fillRect(0, Hp, Wp, 150); g.fillStyle = '#000'; g.font = '14px sans-serif';
  g.fillText('${era}: the sea from above at ' + t + ' s. Dashed: its edge. White: the flight path. Yellow: the test poses. Lines: the ways of the animals in ${minutes} min. Grid 10 m, ' + px + ' px to a metre.', 10, Hp + 20);
  ids.forEach((id, k) => { const x = 10 + (k % 4) * Math.floor((Wp - 20) / 4), y = Hp + 46 + Math.floor(k / 4) * 24; g.fillStyle = col[id]; g.fillRect(x, y - 11, 13, 13); g.fillStyle = '#000'; g.fillText(id + ': ' + (cnt[id].kinds || cnt[id].movers || cnt[id].places), x + 19, y); });
  { const k = ids.length, x = 10 + (k % 4) * Math.floor((Wp - 20) / 4), y = Hp + 46 + Math.floor(k / 4) * 24; g.fillStyle = 'rgb(120,85,15)'; g.fillRect(x, y - 11, 13, 13); g.fillStyle = '#000'; g.fillText('leaves (threads of algae): ' + leaves, x + 19, y); }
  return JSON.stringify({ png: cv.toDataURL('image/png'), cnt, ids, poses, edge: E.length ? Array.from(E) : E, leaves, px, kinds: KINDS.map((k, i) => ({ i, id: k.id || '', n: k.n || 0, solid: !!k.solid, vs: k.vs || '', tris: k.m && k.m.ib ? k.m.ib.length / 3 : 0, lod: k.lm && k.lm.ib ? k.lm.ib.length / 3 : 0 })) });
})()`));
const file = outFile(opt('--out') || `qa/${era}/map.png`);
writeFileSync(file, Buffer.from(res.png.split(',')[1], 'base64'));
const E = res.edge;
console.log(E.length ? `the sea: a box with round corners, ${2 * E[2]} m by ${2 * E[3]} m about x ${E[0]}, z ${E[1]} (${(4 * E[2] * E[3] * 0.927).toFixed(0)} m2 with its rock)` : `the sea: a disc of ${E} m radius about the middle of the world (${(Math.PI * E * E).toFixed(0)} m2 with its rock)`);
console.log('how many there are (instances drawn / places of the zoo / animals or groups the zoo follows), and of the instances how many are in the sea and how many beyond its edge:');
for (const id of res.ids) { const n = res.cnt[id]; console.log(`  ${id.padEnd(16)} ${String(n.kinds || '-').padStart(7)} / ${String(n.places || '-').padStart(6)} / ${String(n.movers || '-').padStart(5)}${n.kinds ? `     ${String(n.inside).padStart(6)} in the sea, ${String(n.beyond).padStart(5)} beyond` : ''}`); }
console.log(`  leaves (threads of algae and the like): ${res.leaves}`);
console.log('by kind: ' + res.kinds.filter((k) => k.n).map((k) => `${k.id || k.vs || 'solid ' + k.i} ${k.n} x ${k.tris}${k.lod ? '/' + k.lod : ''}`).join(', '));
console.log(`within ${near} m of each test pose, at ${time} s:`);
res.poses.forEach((p, k) => console.log(`  pose ${k + 1}: ${p.total} in all, ${p.moving} of them animals that move  (${Object.entries(p.n).map(([id, n]) => id + ' ' + n).join(', ') || 'nothing'})`));
console.log('map: ' + file);
const logs = c.news(); if (logs.length) console.log('console:\n' + logs.join('\n'));
await c.done();
