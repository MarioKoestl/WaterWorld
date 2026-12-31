// The current of an era in numbers (docs/briefs/ordovician-life.md, stages J to L; cambrian-life.md, stage A).
// No pictures: this tool measures.
//   node tools/flow.mjs [era] [--minutes 10] [--mat <n>,<n>,...] [--at <x,z>]
// era: default today. Needs `npm run build:dev` and a running test Chrome WITH the graphics card: the shaders
// themselves are asked what they do (a compute pass, nothing is drawn, so a loaded card only makes it slower).
//
// What the era has to have: gust() and gustS() in its AIR with their twins gustJ and gustSJ in JavaScript, FLOWJ and
// DRIFTJ, DRIFT in its AIR, and what an era may have besides (snowDrift, SNOWW, standSway or standSway3). An era whose
// water goes to and fro has tide() and tideS() as well, with their twins tideJ and tideSJ, and snowGo.
//
// What it prints:
//   - the shader against its twin: the largest difference of gust() and gustJ, of gustS() and gustSJ, at 20,000
//     places and times;
//   - the gust at the first test pose (or at --at) over --minutes: smallest, largest, mean, and the seconds from one
//     peak to the next; and how far the slope of the surge is from the gust's excess (it has to be its integral);
//   - a tide, if the era has one: the shader against its twins, whether tideS() is the integral of tide(), when it
//     turns, and how far it carries what drifts;
//   - the surge: the largest anywhere, in seconds and in centimetres at the speed of the current;
//   - the drifting specks, from the engine's own formula and the era's snowDrift: how fast they are on the mean, the
//     slowest and the fastest found, in cm/s (4,000 specks, followed for --minutes). Not for an era whose snowDrift
//     reads a texture (the height of the floor): a compute pass has none bound;
//   - --mat: for every solid kind whose instances have one of these materials and sway (a last instance number
//     below 0), what the era's standSway does to up to 400 of them over --minutes: how far the highest point of the
//     thing leans from where it stands at rest, in degrees, in the deepest lull and the strongest gust and on the
//     mean; the largest lean; how far that point moves at most; and how far any point of the thing comes down below
//     the height it has at rest at the foot of the thing (the lowest point of the mesh, which is in the ground).
import { readFileSync, writeFileSync } from 'node:fs';
import { connect, sleep, checker } from './cdp.mjs';
import { needCard } from './card.mjs';
import { harness, guardBuild } from './harness.mjs';

const args = process.argv.slice(2), opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const era = args.find((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--')) || 'today';
const O = { minutes: +(opt('--minutes') || 10), mats: opt('--mat') ? opt('--mat').split(',').map(Number) : [], at: opt('--at') ? opt('--at').split(',').map(Number) : null };
guardBuild(era);
// the test page of harness.mjs, plus the instances of the solid kinds, which main.js lets go of after it has put
// them on the graphics card (as standqa.mjs does)
const page = harness(era), MARK = 'const Wd = tools.finish();';
let h = readFileSync(page, 'utf8');
if (h.split(MARK).length !== 2) { console.error('the marker of harness.mjs was not found in ' + page); process.exit(1); }
const out = page.replace(/-test\.html$/, '-flow.html');
writeFileSync(out, h.replace(MARK, () => MARK + ' window.__inst = KINDS.map((k) => (k.solid ? { data: k.data, n: k.n } : null));'));

await needCard();
const c = await connect(), ok = checker();
await c.desktop();
await c.open(out); await sleep(500); await c.loaded(); await sleep(400);
await c.w('frame = () => {}; 0');

// Runs inside the page, in the scope of the bundle
const inpage = async (O) => {
  if (typeof gustJ !== 'function' || typeof gustSJ !== 'function') return { none: 1 };
  const res = { mats: [] }, T1 = O.minutes * 60;
  // a compute pass over rows of four floats in, four out: code is the WGSL of the module, body what a row k does
  const runner = async (code, body, perIn) => {
    device.pushErrorScope('validation');
    const module = device.createShaderModule({ code: code + `
@group(0) @binding(40) var<storage, read> qaI: array<vec4f>;
@group(0) @binding(41) var<storage, read_write> qaO: array<vec4f>;
@compute @workgroup_size(64) fn qaMain(@builtin(global_invocation_id) id: vec3u) {
  let k = id.x; if (${perIn}u * k + ${perIn - 1}u >= arrayLength(&qaI)) { return; }
  ${body}
}` });
    let pipe = null;
    try { pipe = await device.createComputePipelineAsync({ layout: 'auto', compute: { module, entryPoint: 'qaMain' } }); } catch (e) { /* said below */ }
    const err = await device.popErrorScope(); if (err || !pipe) return null;
    return async (inp) => {
      const n = inp.length / (4 * perIn), bi = device.createBuffer({ size: inp.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
      const bo = device.createBuffer({ size: n * 16, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC }), br = device.createBuffer({ size: n * 16, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
      device.queue.writeBuffer(bi, 0, inp);
      device.pushErrorScope('validation');
      let bg = null;
      try { bg = device.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [{ binding: 40, resource: { buffer: bi } }, { binding: 41, resource: { buffer: bo } }] }); } catch (e) { /* said below */ }
      if (await device.popErrorScope() || !bg) return null;
      const enc = device.createCommandEncoder(), ps = enc.beginComputePass();
      ps.setPipeline(pipe); ps.setBindGroup(0, bg); ps.dispatchWorkgroups(Math.ceil(n / 64)); ps.end();
      enc.copyBufferToBuffer(bo, 0, br, 0, n * 16); device.queue.submit([enc.finish()]);
      await br.mapAsync(GPUMapMode.READ);
      const r = new Float32Array(br.getMappedRange()).slice(); br.unmap(); bi.destroy(); bo.destroy(); br.destroy();
      return r;
    };
  };
  // an era whose current is a tide says tide() and tideS() in its AIR (twins tideJ, tideSJ): the strength of the
  // stream at a time (1 the full current one way, -1 the other) and its integral, and carries its specks by
  // snowGo(t) in place of t * DRIFT (see shaders.js)
  const TIDE = typeof tideJ === 'function', GO = /fn\s+snowGo\s*\(/.test(AIR);
  let seed = 12345; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
  // ---- the shader against its twin
  {
    const run = await runner(W_ANIM, 'let q = qaI[k]; qaO[k] = vec4f(gust(q.xy, q.z), gustS(q.xy, q.z), 0., 0.);', 1);
    if (!run) return { err: 'gust() and gustS() of the era did not compile into a compute pass' };
    const n = 20000, inp = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { inp[i * 4] = (rnd() - 0.5) * 300; inp[i * 4 + 1] = (rnd() - 0.5) * 300; inp[i * 4 + 2] = rnd() * 1800; }
    const r = await run(inp); let dg = 0, ds = 0;
    for (let i = 0; i < n; i++) { dg = Math.max(dg, Math.abs(r[i * 4] - gustJ(inp[i * 4], inp[i * 4 + 1], inp[i * 4 + 2]))); ds = Math.max(ds, Math.abs(r[i * 4 + 1] - gustSJ(inp[i * 4], inp[i * 4 + 1], inp[i * 4 + 2]))); }
    res.twin = [dg, ds];
  }
  if (TIDE) {
    const run = await runner(W_ANIM, 'let q = qaI[k]; qaO[k] = vec4f(tide(q.x), tideS(q.x), 0., 0.);', 1);
    if (!run) return { err: 'tide() and tideS() of the era did not compile into a compute pass' };
    const n = 20000, inp = new Float32Array(n * 4); for (let i = 0; i < n; i++) inp[i * 4] = i * 1800 / n;
    const r = await run(inp); let dt = 0, ds = 0, slope = 0, lo = 9, hi = -9, sl = 1e9, sh = -1e9; const turns = [];
    for (let i = 0; i < n; i++) {
      const t = inp[i * 4], v = tideJ(t), s = tideSJ(t);
      dt = Math.max(dt, Math.abs(r[i * 4] - v)); ds = Math.max(ds, Math.abs(r[i * 4 + 1] - s)); slope = Math.max(slope, Math.abs((tideSJ(t + 0.01) - tideSJ(t - 0.01)) / 0.02 - v));
      lo = Math.min(lo, v); hi = Math.max(hi, v); sl = Math.min(sl, s); sh = Math.max(sh, s);
      if (i && v * tideJ(inp[i * 4 - 4]) < 0) turns.push(t);
    }
    res.tide = { dt, ds, slope, lo, hi, way: sh - sl, turns };
  }
  // ---- the gust at one place, and the surge anywhere
  {
    const x = O.at ? O.at[0] : ERA.views[0][0], z = O.at ? O.at[1] : ERA.views[0][2];
    let lo = 9, hi = 0, sum = 0, n = 0, a = 0, b = 0, slope = 0; const peaks = [];
    for (let t = 0; t <= T1; t += 0.1) {
      const g = gustJ(x, z, t); if (g < lo) lo = g; if (g > hi) hi = g; sum += g; n++;
      if (n > 2 && a < b && b > g && b > 1.2) peaks.push(t - 0.1);
      a = b; b = g;
      slope = Math.max(slope, Math.abs((gustSJ(x, z, t + 0.01) - gustSJ(x, z, t - 0.01)) / 0.02 - (g - 1)));
    }
    const gaps = peaks.slice(1).map((p, i) => p - peaks[i]);
    let smax = 0; for (let i = 0; i < 200000; i++) smax = Math.max(smax, Math.abs(gustSJ((rnd() - 0.5) * 300, (rnd() - 0.5) * 300, rnd() * 3600)));
    res.gust = { x, z, lo, hi, mean: sum / n, peaks: peaks.length, gapLo: Math.min(...gaps), gapHi: Math.max(...gaps), gapMean: gaps.reduce((s, v) => s + v, 0) / (gaps.length || 1), slope, smax, drift: Math.hypot(DRIFTJ[0], DRIFTJ[1]) };
  }
  // ---- the drifting specks: the engine's own formula (vsSnow in shaders.js, without the wrap round the camera,
  // which moves a speck by a whole box and changes no speed), a twentieth of a second apart
  {
    const body = `let a = qaI[2u * k]; let t = qaI[2u * k + 1u].x; let dt = .05;
  let w0 = SNOWW * vec3f(sin(t * .3 + a.x * 60.), sin(t * .23 + a.y * 50.), cos(t * .27 + a.z * 70.));
  let t1 = t + dt; let w1 = SNOWW * vec3f(sin(t1 * .3 + a.x * 60.), sin(t1 * .23 + a.y * 50.), cos(t1 * .27 + a.z * 70.));
  let p0 = qaI[2u * k + 1u].yzw + w0; let p1 = qaI[2u * k + 1u].yzw + ${GO ? '(snowGo(t1) - snowGo(t))' : 'dt * DRIFT'} + w1;
  let v = (p1 + snowDrift(a, p1, t1) - p0 - snowDrift(a, p0, t)) / dt;
  qaO[k] = vec4f(v, length(v));`;
    const run = await runner(W_SPR, body, 2);
    const n = 4000, steps = Math.round(T1 / 2), inp = new Float32Array(n * 8); let r = null;
    let lo = 9, hi = 0, sum = 0, cnt = 0, hx = 0, up = 0;
    for (let s = 0; run && s < steps; s++) {
      for (let i = 0; i < n; i++) { for (let q = 0; q < 4; q++) inp[i * 8 + q] = rnd(); inp[i * 8 + 4] = s * 2 + rnd() * 2; inp[i * 8 + 5] = ERA.views[0][0] + (rnd() - 0.5) * 24; inp[i * 8 + 6] = ERA.views[0][1] + (rnd() - 0.5) * 6; inp[i * 8 + 7] = ERA.views[0][2] + (rnd() - 0.5) * 24; }
      r = await run(inp); if (!r) break;
      for (let i = 0; i < n; i++) { const v = r[i * 4 + 3]; if (v < lo) lo = v; if (v > hi) hi = v; sum += v; cnt++; hx = Math.max(hx, Math.hypot(r[i * 4], r[i * 4 + 2])); up = Math.max(up, r[i * 4 + 1]); }
    }
    res.snow = run && r ? { lo, hi, mean: sum / cnt, hx, up, n: cnt } : null;
  }
  // ---- what stands and sways
  if (O.mats.length) {
    const three = /fn\s+standSway3\s*\(/.test(W_SOLID);
    const call = three ? 'standSway3(p, r, a, m, qaI[5u * k + 4u].x, t)' : 'vec3f(standSway(p, a, m, qaI[5u * k + 4u].x, t), 0.).xzy';
    const run = await runner(W_SOLID, `let p = qaI[5u * k].xyz; let t = qaI[5u * k].w; let r = qaI[5u * k + 1u].xyz; let a = qaI[5u * k + 2u]; let m = qaI[5u * k + 3u];
  qaO[k] = vec4f(${call}, 0.);`, 5);
    if (!run) return { err: 'standSway of the era did not compile into a compute pass' };
    const qrot = (q, v) => { const tx = 2 * (q[1] * v[2] - q[2] * v[1]), ty = 2 * (q[2] * v[0] - q[0] * v[2]), tz = 2 * (q[0] * v[1] - q[1] * v[0]); return [v[0] + q[3] * tx + q[1] * tz - q[2] * ty, v[1] + q[3] * ty + q[2] * tx - q[0] * tz, v[2] + q[3] * tz + q[0] * ty - q[1] * tx]; };
    for (const mat of O.mats) {
      const M = { mat, n: 0, kinds: 0, lull: 1e9, lullAt: 0, gust: -1, gustAt: 0, mean: 0, cnt: 0, move: 0, down: 1e9, tall: 0 };
      for (let j = 0; j < KINDS.length; j++) {
        const k = KINDS[j], d = window.__inst[j];
        if (!k.solid || !d || !d.n || Math.abs(d.data[8] - mat) > 0.4 || !(d.data[11] < 0)) continue;
        M.kinds++; M.n += d.n;
        const f = new Float32Array(k.m.vb), s8 = new Int8Array(k.m.vb), nv = k.m.nv; let top = 0, low = 0;
        for (let v = 1; v < nv; v++) { if (f[v * 4 + 1] > f[top * 4 + 1]) top = v; if (f[v * 4 + 1] < f[low * 4 + 1]) low = v; }
        // up to 400 of its instances, each at 300 times: its highest point, for the lean
        const take = Math.min(d.n, 400), nt = 300, inp = new Float32Array(take * nt * 20), rest = [];
        for (let i = 0; i < take; i++) {
          const a = d.data.subarray((d.n > take ? Math.floor(i * d.n / take) : i) * 12).subarray(0, 12), sc = a[3], p = [f[top * 4] * sc, f[top * 4 + 1] * sc, f[top * 4 + 2] * sc], r = qrot([a[4], a[5], a[6], a[7]], p);
          rest.push(r);
          for (let q = 0; q < nt; q++) { const o = (i * nt + q) * 20; inp.set(p, o); inp[o + 3] = (q + rnd()) * T1 / nt; inp.set(r, o + 4); inp.set(a.subarray(0, 4), o + 8); inp.set(a.subarray(8, 12), o + 12); inp[o + 16] = s8[top * 16 + 15] / 127; }
        }
        const out = await run(inp); if (!out) return { err: 'standSway of the era reads a texture: not measured' };
        for (let i = 0; i < take; i++) for (let q = 0; q < nt; q++) {
          const o = (i * nt + q) * 4, r = rest[i], dx = out[o], dy = out[o + 1], dz = out[o + 2];
          // the angle between where the point stands at rest and where it is now, seen from the foot
          const l0 = Math.hypot(r[0], r[1], r[2]), l1 = Math.hypot(r[0] + dx, r[1] + dy, r[2] + dz), cs = (r[0] * (r[0] + dx) + r[1] * (r[1] + dy) + r[2] * (r[2] + dz)) / (l0 * l1), ang = Math.acos(Math.min(1, cs)) * 180 / Math.PI;
          const t = inp[(i * nt + q) * 20 + 3], g = gustJ(inp[(i * nt + q) * 20 + 8], inp[(i * nt + q) * 20 + 10], t);
          if (g < M.lull) { M.lull = g; M.lullAt = ang; } if (g > M.gust) { M.gust = g; M.gustAt = ang; }
          M.mean += ang; M.cnt++; M.max = Math.max(M.max || 0, ang); M.move = Math.max(M.move, Math.hypot(dx, dy, dz)); M.tall = Math.max(M.tall, r[1]);
        }
        // every vertex of 6 of them at 40 times: does any point come down to the height of the foot
        const tk = Math.min(d.n, 6), n2 = 40, in2 = new Float32Array(tk * n2 * nv * 20), ry = new Float32Array(tk * nv), base = [];
        for (let i = 0; i < tk; i++) {
          const a = d.data.subarray(Math.floor(i * d.n / tk) * 12).subarray(0, 12), sc = a[3], q4 = [a[4], a[5], a[6], a[7]];
          base.push(qrot(q4, [f[low * 4] * sc, f[low * 4 + 1] * sc, f[low * 4 + 2] * sc])[1]);
          for (let v = 0; v < nv; v++) {
            const p = [f[v * 4] * sc, f[v * 4 + 1] * sc, f[v * 4 + 2] * sc], r = qrot(q4, p); ry[i * nv + v] = r[1];
            for (let q = 0; q < n2; q++) { const o = ((i * n2 + q) * nv + v) * 20; in2.set(p, o); in2[o + 3] = (q + 0.5) * T1 / n2; in2.set(r, o + 4); in2.set(a.subarray(0, 4), o + 8); in2.set(a.subarray(8, 12), o + 12); in2[o + 16] = s8[v * 16 + 15] / 127; }
          }
        }
        const o2 = await run(in2);
        for (let i = 0; i < tk; i++) for (let q = 0; q < n2; q++) for (let v = 0; v < nv; v++) { const y = ry[i * nv + v] + o2[((i * n2 + q) * nv + v) * 4 + 1]; if (ry[i * nv + v] > base[i] + 1e-5 && o2[((i * n2 + q) * nv + v) * 4 + 1] !== 0) M.down = Math.min(M.down, y - base[i]); }
      }
      M.mean /= M.cnt || 1; res.mats.push(M);
    }
  }
  return res;
};
const R = await c.w(`(${inpage})(${JSON.stringify(O)})`);
const f = (v, d = 2) => v.toFixed(d);
if (R.none) console.log(`${era} has no current: no gustJ and gustSJ.`);
else if (R.err) ok(R.err, false);
else {
  console.log(`\n${era}: the current`);
  ok('gust() of the shader is gustJ', R.twin[0] < 2e-3, 'largest difference ' + R.twin[0].toExponential(1));
  ok('gustS() of the shader is gustSJ', R.twin[1] < 5e-3, 'largest difference ' + R.twin[1].toExponential(1) + ' s');
  const g = R.gust;
  console.log(`  the gust at ${f(g.x, 1)}, ${f(g.z, 1)} over ${O.minutes} minutes: ${f(g.lo)} to ${f(g.hi)}, mean ${f(g.mean)}; ${g.peaks} peaks above 1.2, ${f(g.gapLo, 1)} to ${f(g.gapHi, 1)} s apart (${f(g.gapMean, 1)} s on the mean)`);
  ok('the slope of the surge is the excess of the gust', g.slope < 0.08, 'largest difference ' + f(g.slope, 3));
  if (R.tide) {
    const q = R.tide;
    ok('tide() of the shader is tideJ', q.dt < 2e-3, 'largest difference ' + q.dt.toExponential(1));
    ok('tideS() of the shader is tideSJ', q.ds < 2e-2, 'largest difference ' + q.ds.toExponential(1) + ' s');
    ok('the slope of tideS is the tide', q.slope < 1e-3, 'largest difference ' + q.slope.toExponential(1));
    console.log(`  the tide: from ${f(q.lo)} to ${f(q.hi)} of the full current, it turns at ${q.turns.slice(0, 4).map((t) => f(t, 0)).join(', ')} s and carries what drifts ${f(q.way * g.drift, 1)} m to and fro (the current named below is that of the full tide)`);
  }
  console.log(`  the mean current: ${f(g.drift * 100, 1)} cm/s; from ${f(g.drift * g.lo * 100, 1)} to ${f(g.drift * g.hi * 100, 1)} cm/s there. The largest surge anywhere: ${f(g.smax)} s, ${f(g.smax * g.drift * 100, 1)} cm`);
  if (R.snow) console.log(`  the specks (${R.snow.n} samples): ${f(R.snow.mean * 100, 1)} cm/s on the mean, the slowest ${f(R.snow.lo * 100, 1)}, the fastest ${f(R.snow.hi * 100, 1)} cm/s (sideways at most ${f(R.snow.hx * 100, 1)}; upwards at most ${f(R.snow.up * 100, 1)})`);
  else console.log('  the specks: not measured (the snowDrift of this era reads a texture)');
  for (const M of R.mats) {
    if (!M.cnt) { console.log(`  material ${M.mat}: no solid kind with it sways`); continue; }
    console.log(`  material ${M.mat}: ${M.n} in ${M.kinds} kinds, up to ${f(M.tall * 100, 1)} cm high. Its highest point leans ${f(M.lullAt, 1)} degrees in the deepest lull found (gust ${f(M.lull)}), ${f(M.gustAt, 1)} in the strongest gust (${f(M.gust)}), ${f(M.mean, 1)} on the mean, ${f(M.max, 1)} at most; it moves ${f(M.move * 100, 1)} cm at most`);
    ok(`material ${M.mat}: no point that moves comes down to the foot`, M.down > 0, M.down > 1e8 ? 'nothing moves up or down' : 'the lowest keeps ' + f(M.down * 1000, 1) + ' mm over the lowest point of the thing');
  }
}
const logs = c.news(); if (logs.length) console.log('console:\n' + logs.join('\n'));
await c.done();
process.exit(R.none || R.err ? 1 : ok.done() ? 1 : 0);
