// Is the floor that an era's formula says the floor that is drawn? (docs/briefs/silurian-plan.md, step 1: "one floor
// for everything".) An animal that walks or swims low is placed by its shader, which cannot ask the sea floor: it
// asks a formula. Where the formula and the drawn ground differ, the animal sinks into the mud or hangs over it.
// No pictures: this tool measures.
//   node tools/floor.mjs [era] [--points 200000]
// era: default today. Needs `npm run build:dev` and a running test Chrome WITH the graphics card: the real sea floor
// is made by the card, and the shader itself is asked (a compute pass, nothing is drawn).
//
// What the era has to have: ERA.qaFloor = { fn, twin, box, where, keep }
//   fn     the name of the floor function of its shaders, (vec2f) -> f32, which every shader of an animal can call
//   twin   the same formula in JavaScript, (x, z) -> height
//   box    where to look: x and z from, x and z to
//   where  (x, z) -> whether the formula is meant to be the drawn floor at that place (not on rock that the density
//          function roughens, for example)
//   keep   how far the drawn floor may be from the formula there, in metres
// What it prints:
//   - the shader against its twin: the largest difference of fn and twin at 20,000 places of the box and 30 m round it;
//   - the twin against the floor as it is drawn: at --points places of the box where `where` says so, how far the
//     triangles of the terrain are over or under the formula, straight up and down: on the mean, for 99 in 100, the
//     largest, and where that is.
import { connect, sleep, checker } from './cdp.mjs';
import { needCard } from './card.mjs';
import { harness, guardBuild } from './harness.mjs';

const args = process.argv.slice(2), opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const era = args.find((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--')) || 'today';
const points = +(opt('--points') || 200000);
guardBuild(era);
await needCard();
const c = await connect(), ok = checker();
await c.desktop();
await c.open(harness(era, { ground: true })); await sleep(500); await c.loaded(); await sleep(400);
await c.w('frame = () => {}; 0');
const R = JSON.parse(await c.w(`(async () => {
  const Q = ERA.qaFloor; if (!Q) return JSON.stringify({ none: 1 });
  const [x0, z0, x1, z1] = Q.box, out = { keep: Q.keep, fn: Q.fn };
  let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  // -- the shader against its twin
  {
    const n = 20000, inp = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { inp[i * 4] = x0 - 30 + rnd() * (x1 - x0 + 60); inp[i * 4 + 1] = z0 - 30 + rnd() * (z1 - z0 + 60); }
    device.pushErrorScope('validation');
    const module = device.createShaderModule({ code: W_ANIM + \`
@group(0) @binding(40) var<storage, read> qaI: array<vec4f>;
@group(0) @binding(41) var<storage, read_write> qaO: array<vec4f>;
@compute @workgroup_size(64) fn qaFloor(@builtin(global_invocation_id) id: vec3u) {
  let k = id.x; if (k >= arrayLength(&qaI)) { return; }
  qaO[k] = vec4f(\${Q.fn}(qaI[k].xy), 0., 0., 0.);
}\` });
    const pipe = await device.createComputePipelineAsync({ layout: 'auto', compute: { module, entryPoint: 'qaFloor' } });
    const err = await device.popErrorScope(); if (err) return JSON.stringify({ err: 'the shader of the floor check did not compile: ' + err.message });
    const bi = device.createBuffer({ size: n * 16, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST }), bo = device.createBuffer({ size: n * 16, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC }), br = device.createBuffer({ size: n * 16, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
    device.queue.writeBuffer(bi, 0, inp);
    const bg = device.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [{ binding: 40, resource: { buffer: bi } }, { binding: 41, resource: { buffer: bo } }] });
    const enc = device.createCommandEncoder(), ps = enc.beginComputePass();
    ps.setPipeline(pipe); ps.setBindGroup(0, bg); ps.dispatchWorkgroups(Math.ceil(n / 64)); ps.end();
    enc.copyBufferToBuffer(bo, 0, br, 0, n * 16); device.queue.submit([enc.finish()]);
    await br.mapAsync(GPUMapMode.READ);
    const H = new Float32Array(br.getMappedRange()); let worst = 0, at = null;
    for (let k = 0; k < n; k++) { const d = Math.abs(H[k * 4] - Q.twin(inp[k * 4], inp[k * 4 + 1])); if (d >= worst) { worst = d; at = [inp[k * 4], inp[k * 4 + 1]]; } }
    br.unmap(); bi.destroy(); bo.destroy(); br.destroy();
    out.twin = { n, worst, at };
  }
  // -- the twin against the triangles of the terrain: sorted into bins of 25 cm over the box
  {
    const { wp, ib } = window.__ground, BIN = 0.25, nx = Math.ceil((x1 - x0) / BIN), nz = Math.ceil((z1 - z0) / BIN), bins = new Array(nx * nz);
    for (let q = 0; q + 2 < ib.length; q += 3) {
      const a = ib[q] * 3, b = ib[q + 1] * 3, d = ib[q + 2] * 3;
      const lx = Math.min(wp[a], wp[b], wp[d]), hx = Math.max(wp[a], wp[b], wp[d]), lz = Math.min(wp[a + 2], wp[b + 2], wp[d + 2]), hz = Math.max(wp[a + 2], wp[b + 2], wp[d + 2]);
      if (hx < x0 || lx > x1 || hz < z0 || lz > z1) continue;
      const i0 = Math.max(0, Math.floor((lx - x0) / BIN)), i1 = Math.min(nx - 1, Math.floor((hx - x0) / BIN)), j0 = Math.max(0, Math.floor((lz - z0) / BIN)), j1 = Math.min(nz - 1, Math.floor((hz - z0) / BIN));
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) (bins[i + nx * j] || (bins[i + nx * j] = [])).push(a, b, d);
    }
    // the height of the drawn ground at a place: of the triangles over and under it the one nearest to h
    const drawn = (x, z, h) => {
      const L = bins[Math.min(nx - 1, Math.floor((x - x0) / BIN)) + nx * Math.min(nz - 1, Math.floor((z - z0) / BIN))]; let best = NaN;
      if (L) for (let k = 0; k < L.length; k += 3) {
        const a = L[k], b = L[k + 1], d = L[k + 2], ax = wp[a], az = wp[a + 2], e1x = wp[b] - ax, e1z = wp[b + 2] - az, e2x = wp[d] - ax, e2z = wp[d + 2] - az, det = e1x * e2z - e1z * e2x;
        if (Math.abs(det) < 1e-12) continue;
        const u = ((x - ax) * e2z - (z - az) * e2x) / det, v = (e1x * (z - az) - e1z * (x - ax)) / det;
        if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
        const y = wp[a + 1] + u * (wp[b + 1] - wp[a + 1]) + v * (wp[d + 1] - wp[a + 1]);
        if (!(Math.abs(y - h) >= Math.abs(best - h))) best = y;
      }
      return best;
    };
    const errs = []; let worst = 0, at = null, none = 0, tried = 0, over = 0, sum = 0;
    for (let i = 0; i < ${points}; i++) {
      const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0);
      if (!Q.where(x, z)) continue;
      tried++;
      const h = Q.twin(x, z), y = drawn(x, z, h);
      if (!(y === y)) { none++; continue; }
      const e = y - h, ae = Math.abs(e); errs.push(ae); sum += e; if (ae > Q.keep) over++;
      if (ae >= Math.abs(worst)) { worst = e; at = [x, h, z]; }
    }
    errs.sort((p, q) => p - q);
    out.drawn = { tried, none, n: errs.length, mean: errs.reduce((s, v) => s + v, 0) / (errs.length || 1), bias: sum / (errs.length || 1), p50: errs[errs.length >> 1] || 0, p99: errs[Math.floor(errs.length * 0.99)] || 0, worst, at, over };
  }
  return JSON.stringify(out);
})()`));
const mm = (v) => (v * 1000).toFixed(1) + ' mm';
if (R.none) console.log(`${era} names no floor formula: no ERA.qaFloor.`);
else if (R.err) ok('the floor function compiles into a compute pass', false, R.err);
else {
  ok(`${R.fn}() of the shader is its twin in JavaScript`, R.twin.worst < 2e-3, `largest difference ${mm(R.twin.worst)} at x ${R.twin.at[0].toFixed(1)}, z ${R.twin.at[1].toFixed(1)}, ${R.twin.n} places`);
  const D = R.drawn;
  console.log(`  the drawn floor against the formula, at ${D.n} places where the formula is meant to be the floor` + (D.none ? ` (${D.none} more have no drawn ground over or under them)` : '') + ':');
  console.log(`    on the mean ${mm(D.mean)} apart (the drawn floor lies ${mm(Math.abs(D.bias))} ${D.bias >= 0 ? 'higher' : 'lower'} on the whole), half of them within ${mm(D.p50)}, 99 in 100 within ${mm(D.p99)}`);
  ok(`the drawn floor is the formula to within ${mm(R.keep)}`, D.n > 0 && Math.abs(D.worst) <= R.keep, D.n ? `the largest: the drawn floor ${mm(Math.abs(D.worst))} ${D.worst >= 0 ? 'over' : 'under'} the formula at x ${D.at[0].toFixed(2)}, z ${D.at[2].toFixed(2)} (floor at ${D.at[1].toFixed(2)} m); ${D.over} of ${D.n} places are further apart than the limit` : 'no place to measure');
}
ok.done();
process.exit(0);
