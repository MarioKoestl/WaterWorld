// How does an animal move? The numbers that docs/briefs/motion-plan.md asks for (its rules 2, 4, 5 and 6), for every
// exhibit of an era whose ZOO entry has qaMotion. No pictures: this tool measures.
//   node tools/motion.mjs [era] [--only <zoo id>,...]
//   node tools/motion.mjs [era] --plain <zoo id>,... [--minutes 20] [--page <test page>]
//   node tools/motion.mjs [era] --places <zoo id>,... [--page <test page>]
//   node tools/motion.mjs [era] --map
// era: default today. Needs `npm run build:dev` and a running test Chrome WITH the graphics card: the shader itself is
// asked what it does (a compute pass, nothing is drawn, so a loaded card only makes it slower).
//
// What the era gives: ZOO[id].qaMotion = {
//   list    (optional) (): the animals to follow, as a list of instances of its own, where the list the zoo has for
//           the exhibit holds groups and not animals (a school, a swarm). Without it: the zoo's list
//   fn      the name of the WGSL function of the kind that says what an animal is doing at a time:
//           fn(a: vec4f, b: vec4f, t: f32) -> a struct with p (its middle), T (the way it swims), kl (how sharply it
//           turns, per body length), vr, bp (the phase of the tail beat, 0 to TAU), amp (how wide the beat is), mo (how
//           far the mouth is open), fin (vec2f, the angles of the pectoral fins), rb (its bank), bd (the metres its
//           tail has beaten for). a and b are the two halves of its instance. The function must not read the uniforms
//   js      (list, i, t, o): the same in JavaScript, for the animal whose instance starts at list[i], at the time t,
//           into o: 0..2 p, 3..5 T, 6 rb, 7 bp / TAU, 8 amp, 9 mo, 10 and 11 fin, 12 kl, 13 bd, and from 14 on its
//           clocks: one number for everything in the function that is cut with fract, floor or step of the time. A
//           clock passes a whole number exactly where that cut is: a seam
//   clocks  what each clock is, in words
//   plain   (): is the animal doing nothing but cruise, at the time of the last call of js
//   round   (optional) (list, i): the seconds of one round, for an animal whose beat does not count the metres of
//           its path (one of a swarm that swims its own way inside a cloud that drifts along the path). Without it a
//           round is over when the tail has beaten for the length of the path
//   drift   (optional) true: the animal swims in water that moves (a swarm that drifts). js then writes the place of
//           that water into o[40..42], and rule 6 compares the beat with the speed through that water
//   len, cruise, stride   (list, i): the metres of its path, its cruising speed in m/s, the metres per tail beat
//   tail, tailDeg, jaw, jawDeg, fin   what the pose is worth: how far the tail tip swings to a side (in body lengths)
//           and by how many degrees it turns at amp 1, how long the jaw is and by how many degrees it drops at mo 1,
//           how long a pectoral fin is
//   keep    what the brief asks: length and depth (two numbers each, metres), far (metres from the middle of the
//           world at most), bend (the path bends no tighter than this many body lengths), cruise (m/s, two numbers),
//           beat (how far the speed over ground may be from the speed of the beat, as a part of 1) }
//
// What it prints for each kind:
//   - the shader against its JavaScript twin at 3000 times for every animal (the largest difference of the pose);
//   - rule 2: the length of the path, the time for a round, the depth range, the speed range, the time of one tail
//     beat at cruising speed, for every animal, over one round from the scene time 0;
//   - rule 4: for every clock the largest step of the pose across its seams. Two numbers: the step of the formula
//     (the twin, which counts with 16 digits, from 0.1 microseconds before the seam to 0.1 after it), and how far the
//     shader is from the twin at 129 scene times in a row round the seam: neighbours as a float can tell them apart
//     (the scene time is a float in the shader, and at a seam a float can fall on the wrong side). Seams near the
//     scene times 60 s and 1800 s, ten of each clock for every animal. In body lengths and in degrees (limits: 0.001
//     and 0.5, for both);
//   - rule 5: the two animals whose tails beat most alike, and by how many beats they drift apart in a round;
//   - rule 6: the largest difference between the speed over ground and the speed its tail beats for (metres per
//     beat times beats per second), while the tail beats;
//   - how near the animals of the kind come to each other, how far from the middle they get, how tight their way bends.
// Floor, rock and the lens are the business of ways.mjs (--reach), not of this tool.
//
// --plain:  for exhibits without qaMotion (or a page from before a rework): the same of rule 2 as far as the line of
//           the zoo tells it, followed for --minutes: depth, speed, and when it first comes back to where it began.
// --places: one checksum of the instances and one of the zoo lines at six scene times for every animal of these
//           exhibits. Two builds print the same where nothing about these animals has changed.
// --map:    no numbers but a picture, tools/out/qa/<era>/paths.png: every path the era names (its function qaPaths:
//           { ways: [{ name, ways: [[[x, z, y], ...], ...] }], rings: [[x, z, radius, half length], ...] (what drifts
//           on a circle), views: [[x, z], ...] }), seen from above, north of the picture is -z.
// --page:   a test page (tools/harness.mjs) other than that of the current build.
import { writeFileSync } from 'node:fs';
import { connect, sleep, checker, outFile } from './cdp.mjs';
import { needCard } from './card.mjs';
import { harness, guardBuild } from './harness.mjs';

const args = process.argv.slice(2), opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const plain = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--')), era = plain[0] || 'today';
const list = (n) => (opt(n) ? opt(n).split(',') : []);
const O = { only: list('--only'), plain: list('--plain'), places: list('--places'), minutes: +(opt('--minutes') || 20), map: args.includes('--map') };
if (!opt('--page')) guardBuild(era);
await needCard();
const c = await connect(), ok = checker();
await c.desktop();
await c.open(opt('--page') || harness(era)); await sleep(500); await c.loaded(); await sleep(400);
await c.w('frame = () => {}; 0');

// Runs inside the page, in the scope of the bundle
const page = async (O) => {
  const hex = (a) => { const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let x = 2166136261; for (let i = 0; i < b.length; i++) { x ^= b[i]; x = Math.imul(x, 16777619); } return b.length + ':' + (x >>> 0).toString(16); };
  const res = { places: [], plain: [], kinds: [] }, t0 = F[TIME], movers = (id) => ZA.filter((m) => ZK[m.k] === id);
  // ---- --map: the paths from above, 300 m across, with the rings on which things drift and the test poses
  if (O.map) {
    if (typeof qaPaths !== 'function') return JSON.stringify({ map: null });
    const M = qaPaths(), S = 1800, sc = S / 300, cv = document.createElement('canvas'), X = (x) => S / 2 + x * sc;
    cv.width = S + 520; cv.height = S; const g2 = cv.getContext('2d'), COL = ['#ff5d5d', '#ffb347', '#f4e04d', '#5fd38d', '#4dc3ff', '#c08bff', '#ff8ad8', '#9be0d0'];
    g2.fillStyle = '#0b1013'; g2.fillRect(0, 0, cv.width, S);
    g2.strokeStyle = '#26323a'; g2.lineWidth = 1; g2.fillStyle = '#5c6b74'; g2.font = '18px system-ui, sans-serif';
    for (let r = 30; r <= 150; r += 30) { g2.beginPath(); g2.arc(S / 2, S / 2, r * sc, 0, 7); g2.stroke(); g2.fillText(r + ' m', S / 2 + 4, S / 2 - r * sc - 4); }
    g2.beginPath(); g2.moveTo(0, S / 2); g2.lineTo(S, S / 2); g2.moveTo(S / 2, 0); g2.lineTo(S / 2, S); g2.stroke();
    g2.strokeStyle = 'rgba(150, 110, 70, 0.35)';
    for (const [x, z, r, h] of M.rings || []) { const ro = Math.hypot(r, h); g2.lineWidth = Math.max(2, (ro - r) * sc); g2.beginPath(); g2.arc(X(x), X(z), (r + ro) / 2 * sc, 0, 7); g2.stroke(); }
    g2.font = '20px system-ui, sans-serif';
    M.ways.forEach((K, q) => {
      g2.strokeStyle = g2.fillStyle = COL[q % COL.length]; g2.lineWidth = 2.5; let lo = 1e9, hi = -1e9, len = '';
      K.ways.forEach((w, e) => {
        let L = 0; g2.beginPath();
        w.forEach((p, k) => { const b = w[(k + 1) % w.length]; L += Math.hypot(b[0] - p[0], b[1] - p[1], b[2] - p[2]); lo = Math.min(lo, -p[2]); hi = Math.max(hi, -p[2]); if (k) g2.lineTo(X(p[0]), X(p[1])); else g2.moveTo(X(p[0]), X(p[1])); });
        g2.closePath(); g2.stroke(); len += (e ? ', ' : '') + L.toFixed(0);
        g2.fillText(String(e + 1), X(w[0][0]) + 5, X(w[0][1]) - 5);
      });
      g2.fillText(K.name + ': ' + len + ' m, ' + lo.toFixed(0) + ' to ' + hi.toFixed(0) + ' m deep', S + 14, 40 + q * 34);
    });
    g2.fillStyle = '#ffffff';
    (M.views || []).forEach((v, k) => { g2.beginPath(); g2.arc(X(v[0]), X(v[1]), 6, 0, 7); g2.fill(); g2.fillText('pose ' + (k + 1), X(v[0]) + 9, X(v[1]) + 6); });
    g2.fillStyle = '#8f9da5'; g2.fillText('brown: where the floating logs drift', S + 14, 40 + M.ways.length * 34 + 20);
    g2.fillText('the number: where a path begins', S + 14, 40 + M.ways.length * 34 + 54);
    return JSON.stringify({ map: cv.toDataURL('image/png') });
  }
  const pct = (a, q) => a[Math.min(a.length - 1, Math.floor(q * a.length))];

  // ---- --places
  for (const id of O.places) for (const m of movers(id)) {
    const L = [], n = m.list.length / 8;
    for (const t of [0, 7.3, 61.7, 333.3, 1800.1, 3599.9]) { F[TIME] = t; for (let i = 0; i < n; i++) for (let p = 0; p < m.parts; p++) { m.at(m.list, i * 8, p); L.push(ZP[0], ZP[1], ZP[2], ZP[3], ZP[4], ZP[5], ZP[7]); } }
    res.places.push({ id, n, parts: m.parts, data: hex(m.list), lines: hex(new Float32Array(L)) });
  }

  // ---- --plain: the middle of the first line the zoo has for the animal
  for (const id of O.plain) for (const m of movers(id)) {
    const n = m.list.length / 8, dt = 1 / 60, N = Math.round(O.minutes * 3600), rows = [];
    for (let i = 0; i < n; i++) {
      const sp = new Float64Array(N); let x0 = 0, y0 = 0, z0 = 0, px = 0, py = 0, pz = 0, away = false, back = -1, wayBack = 0, way = 0, yLo = 1e9, yHi = -1e9, far = 0;
      for (let k = 0; k <= N; k++) {
        F[TIME] = k * dt; m.at(m.list, i * 8, 0);
        const x = ZP[0] + ZP[3] / 2, y = ZP[1] + ZP[4] / 2, z = ZP[2] + ZP[5] / 2;
        if (!k) { x0 = x; y0 = y; z0 = z; } else {
          const d = Math.hypot(x - px, y - py, z - pz); sp[k - 1] = d / dt; way += d;
          const e = Math.hypot(x - x0, y - y0, z - z0);
          if (e > 5) away = true; else if (away && back < 0 && e < 0.5) { back = k * dt; wayBack = way; }
        }
        if (y < yLo) yLo = y; if (y > yHi) yHi = y; far = Math.max(far, Math.hypot(x, z));
        px = x; py = y; pz = z;
      }
      sp.sort();
      rows.push({ back, wayBack, depth: [-yHi, -yLo], speed: [sp[0], pct(sp, 0.05), pct(sp, 0.5), pct(sp, 0.95), sp[N - 1]], far, size: m.list[i * 8 + 6] });
    }
    res.plain.push({ id, rows });
  }

  // ---- the exhibits with qaMotion
  const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
  const next = (t, k) => { f32[0] = t; u32[0] += k; return f32[0]; };        // the float k places after t
  // what the shader says: 12 floats in for every sample (a, b, the time), 16 out
  const runner = async (fn) => {
    device.pushErrorScope('validation');
    const module = device.createShaderModule({ code: W_ANIM + `
@group(0) @binding(40) var<storage, read> qaI: array<vec4f>;
@group(0) @binding(41) var<storage, read_write> qaO: array<vec4f>;
@compute @workgroup_size(64) fn qaMain(@builtin(global_invocation_id) id: vec3u) {
  let k = id.x; if (3u * k + 2u >= arrayLength(&qaI)) { return; }
  let m = ${fn}(qaI[3u * k], qaI[3u * k + 1u], qaI[3u * k + 2u].x);
  qaO[4u * k] = vec4f(m.p, m.rb); qaO[4u * k + 1u] = vec4f(m.T, m.bp / TAU);
  qaO[4u * k + 2u] = vec4f(m.amp, m.mo, m.fin); qaO[4u * k + 3u] = vec4f(m.kl, m.bd, m.vr, 0.);
}` });
    const pipe = await device.createComputePipelineAsync({ layout: 'auto', compute: { module, entryPoint: 'qaMain' } });
    const err = await device.popErrorScope(); if (err) throw new Error('the shader of the check did not compile: ' + err.message);
    return async (inp) => {
      const n = inp.length / 12, out = new Float32Array(n * 14), CH = 262144;
      for (let s = 0; s < n; s += CH) {
        const e = Math.min(n, s + CH), cnt = e - s;
        const bi = device.createBuffer({ size: cnt * 48, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
        const bo = device.createBuffer({ size: cnt * 64, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
        const br = device.createBuffer({ size: cnt * 64, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
        device.queue.writeBuffer(bi, 0, inp, s * 12, cnt * 12);
        const bg = device.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [{ binding: 40, resource: { buffer: bi } }, { binding: 41, resource: { buffer: bo } }] });
        const enc = device.createCommandEncoder(), ps = enc.beginComputePass();
        ps.setPipeline(pipe); ps.setBindGroup(0, bg); ps.dispatchWorkgroups(Math.ceil(cnt / 64)); ps.end();
        enc.copyBufferToBuffer(bo, 0, br, 0, cnt * 64); device.queue.submit([enc.finish()]);
        await br.mapAsync(GPUMapMode.READ);
        const r = new Float32Array(br.getMappedRange());
        // (to the order of the twin: p, T, rb, bp, amp, mo, fin, kl, bd)
        for (let q = 0; q < cnt; q++) { const a = q * 16, b = (s + q) * 14; out[b] = r[a]; out[b + 1] = r[a + 1]; out[b + 2] = r[a + 2]; out[b + 3] = r[a + 4]; out[b + 4] = r[a + 5]; out[b + 5] = r[a + 6]; out[b + 6] = r[a + 3]; out[b + 7] = r[a + 7]; out[b + 8] = r[a + 8]; out[b + 9] = r[a + 9]; out[b + 10] = r[a + 10]; out[b + 11] = r[a + 11]; out[b + 12] = r[a + 12]; out[b + 13] = r[a + 13]; }
        br.unmap(); bi.destroy(); bo.destroy(); br.destroy();
      }
      return out;
    };
  };
  // how far two poses are apart, as what is seen: in body lengths and in degrees, and which part of the pose it is
  const PARTS = ['its place', 'its heading', 'its bank', 'the tail (phase)', 'the tail (width)', 'the jaw', 'a fin', 'the bend of its body'], DEG = 180 / Math.PI;
  const apart = (qa, sz, A, a, B, b, o) => {
    const set = (bl, dg, k) => { if (bl > o.bl) { o.bl = bl; o.blPart = k; } if (dg > o.dg) { o.dg = dg; o.dgPart = k; } };
    o.bl = 0; o.dg = 0; o.blPart = 0; o.dgPart = 0;
    set(Math.hypot(A[a] - B[b], A[a + 1] - B[b + 1], A[a + 2] - B[b + 2]) / sz, 0, 0);
    const dot = A[a + 3] * B[b + 3] + A[a + 4] * B[b + 4] + A[a + 5] * B[b + 5], la = Math.hypot(A[a + 3], A[a + 4], A[a + 5]), lb = Math.hypot(B[b + 3], B[b + 4], B[b + 5]);
    const cx = A[a + 4] * B[b + 5] - A[a + 5] * B[b + 4], cy = A[a + 5] * B[b + 3] - A[a + 3] * B[b + 5], cz = A[a + 3] * B[b + 4] - A[a + 4] * B[b + 3];
    const ang = Math.atan2(Math.hypot(cx, cy, cz), dot) * DEG; set(0.5 * ang / DEG, ang, 1); set(0, Math.abs(la - lb) * DEG, 1);
    set(0, Math.abs(A[a + 6] - B[b + 6]) * DEG, 2);
    let ph = Math.abs(A[a + 7] - B[b + 7]); ph -= Math.round(ph); ph = Math.abs(ph) * 2 * Math.PI;
    const amp = Math.max(Math.abs(A[a + 8]), Math.abs(B[b + 8]));
    set(qa.tail * amp * ph, qa.tailDeg * amp * ph, 3);
    const da = Math.abs(A[a + 8] - B[b + 8]); set(qa.tail * da, qa.tailDeg * da, 4);
    const dm = Math.abs(A[a + 9] - B[b + 9]); set(qa.jaw * qa.jawDeg / DEG * dm, qa.jawDeg * dm, 5);
    const df = Math.max(Math.abs(A[a + 10] - B[b + 10]), Math.abs(A[a + 11] - B[b + 11])); set(qa.fin * df, df * DEG, 6);
    const dk = Math.abs(A[a + 12] - B[b + 12]); set(0.125 * dk, 0.5 * dk * DEG, 7);
  };

  for (const id of ZK) {
    const qa = ZOO[id].qaMotion; if (!qa || (O.only.length && !O.only.includes(id))) continue;
    const L = qa.list ? qa.list() : movers(id)[0].list, n = L.length / 8, o = new Float64Array(64), o2 = new Float64Array(64), NC = qa.clocks.length;
    const K = { id, n, fn: qa.fn, clocks: qa.clocks, keep: qa.keep, parts: PARTS, animals: [], seams: [] };
    const run = await runner(qa.fn);

    // -- rule 2 and rule 6: one round of every animal, 60 times a second
    const dt = 1 / 60; let span = 0;
    for (let a = 0; a < n; a++) {
      const i = a * 8, sz = L[i + 6], len = qa.len(L, i), sp = [], cr = [];
      let yLo = 1e9, yHi = -1e9, far = 0, diff = 0, diffAt = 0, bend = 1e9, bendAt = 0, round = -1, bd0 = 0;
      let ax = 0, ay = 0, az = 0, ab = 0, bx = 0, by = 0, bz = 0, bb = 0, bAmp = 0, bPlain = false, wa = [0, 0, 0], wb = [0, 0, 0];
      const whole = qa.round ? qa.round(L, i) : 0;
      for (let k = 0; k < 7200 * 60; k++) {
        const t = k * dt; qa.js(L, i, t, o); const pl = qa.plain();
        const x = o[0], y = o[1], z = o[2], d = o[13], w = qa.drift ? [o[40], o[41], o[42]] : [0, 0, 0];
        if (!k) bd0 = d;
        if (k > 1) {
          // (the sample before this one, from its two neighbours)
          const vx = (x - ax) / (2 * dt), vy = (y - ay) / (2 * dt), vz = (z - az) / (2 * dt), v = Math.hypot(vx, vy, vz), vb = (d - ab) / (2 * dt);
          const gx = (x - 2 * bx + ax) / (dt * dt), gy = (y - 2 * by + ay) / (dt * dt), gz = (z - 2 * bz + az) / (dt * dt);
          const kap = Math.hypot(vy * gz - vz * gy, vz * gx - vx * gz, vx * gy - vy * gx) / (v * v * v);
          sp.push(v); if (bPlain) cr.push(v);
          // (rule 6: through the water it swims in, where that moves)
          const vw = qa.drift ? Math.hypot(vx - (w[0] - wa[0]) / (2 * dt), vy - (w[1] - wa[1]) / (2 * dt), vz - (w[2] - wa[2]) / (2 * dt)) : v;
          if (bAmp > 0.3) { const e = Math.abs(vw - vb) / vw; if (e > diff) { diff = e; diffAt = t - dt; } }
          if (1 / (kap * sz) < bend) { bend = 1 / (kap * sz); bendAt = t - dt; }
        }
        if (y < yLo) yLo = y; if (y > yHi) yHi = y; far = Math.max(far, Math.hypot(x, z));
        ax = bx; ay = by; az = bz; ab = bb; bx = x; by = y; bz = z; bb = d; bAmp = o[8]; bPlain = pl; wa = wb; wb = w;
        if (whole ? t >= whole : Math.abs(d - bd0) >= len) { round = t; break; }
      }
      sp.sort((p, q) => p - q); cr.sort((p, q) => p - q); span = Math.max(span, round);
      K.animals.push({ size: sz, len, round, depth: [-yHi, -yLo], speed: [sp[0], pct(sp, 0.05), pct(sp, 0.5), pct(sp, 0.95), sp[sp.length - 1]], cruising: [cr[0], cr[cr.length - 1]], cruise: qa.cruise(L, i), stride: qa.stride(L, i), diff, diffAt, bend, bendAt, far });
    }

    // -- rule 5 and how near they come to each other: all of them at the same times, four times a second, for the
    // longest round of the kind
    {
      const N = Math.ceil(span * 4), P = new Float32Array(n * N * 3), B = new Float64Array(n * N);
      for (let a = 0; a < n; a++) for (let k = 0; k < N; k++) { qa.js(L, a * 8, k * 0.25, o); P[(a * N + k) * 3] = o[0]; P[(a * N + k) * 3 + 1] = o[1]; P[(a * N + k) * 3 + 2] = o[2]; B[a * N + k] = o[13] / qa.stride(L, a * 8); }
      let least = 1e9, pair = null; const nn = [];
      let alike = 1e9, alikePair = null;
      for (let a = 0; a < n; a++) {
        const near = new Float32Array(N).fill(1e9);
        for (let b = 0; b < n; b++) if (b !== a) {
          let lo = 1e9, hi = -1e9;
          for (let k = 0; k < N; k++) {
            const p = (a * N + k) * 3, q = (b * N + k) * 3, d = Math.hypot(P[p] - P[q], P[p + 1] - P[q + 1], P[p + 2] - P[q + 2]);
            if (d < near[k]) near[k] = d;
            if (d < least) { least = d; pair = [a, b, k * 0.25]; }
            const e = B[a * N + k] - B[b * N + k]; if (e < lo) lo = e; if (e > hi) hi = e;
          }
          if (b > a && hi - lo < alike) { alike = hi - lo; alikePair = [a, b]; }
        }
        for (let k = 0; k < N; k++) nn.push(near[k] / L[a * 8 + 6]);
      }
      nn.sort((p, q) => p - q);
      K.near = { least, pair, bl: [nn[0], pct(nn, 0.05), pct(nn, 0.5), pct(nn, 0.95), nn[nn.length - 1]] }; K.alike = { beats: alike, pair: alikePair }; K.span = span;
    }

    // -- the shader against its twin: 3000 scene times within the first hour for every animal
    {
      const M = 3000, inp = new Float32Array(n * M * 12); let sd = 12345;
      for (let a = 0; a < n; a++) for (let k = 0; k < M; k++) { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; const b = (a * M + k) * 12; for (let q = 0; q < 8; q++) inp[b + q] = L[a * 8 + q]; inp[b + 8] = sd / 4294967296 * 3600; }
      const G = await run(inp), w = { bl: 0, dg: 0, blPart: 0, dgPart: 0 }, T = { bl: 0, dg: 0, blPart: 0, dgPart: 0, blAt: null, dgAt: null };
      for (let a = 0; a < n; a++) for (let k = 0; k < M; k++) {
        const b = a * M + k, t = inp[b * 12 + 8]; qa.js(L, a * 8, t, o);
        apart(qa, L[a * 8 + 6], G, b * 14, o, 0, w);
        if (w.bl > T.bl) { T.bl = w.bl; T.blPart = w.blPart; T.blAt = [a, t]; }
        if (w.dg > T.dg) { T.dg = w.dg; T.dgPart = w.dgPart; T.dgAt = [a, t]; }
      }
      K.twin = T; K.twinN = n * M;
    }

    // -- rule 4: the seams. Where a clock passes a whole number: the step of the twin from 0.1 microseconds before it
    // to 0.1 after it (the formula itself), and the shader against the twin at 129 neighbouring floats of the time
    {
      const HALF = 64, W = 2 * HALF + 1, PER = 10, jobs = [], oA = new Float64Array(64), oB = new Float64Array(64);
      const fl = (a, t, cI) => { qa.js(L, a * 8, t, o2); return Math.floor(o2[14 + cI]); };
      for (let a = 0; a < n; a++) for (const w0 of [60, 1800]) {
        const len = Math.min(Math.max(K.animals[a].round, 300), 900), found = []; for (let q = 0; q < NC; q++) found.push([]);
        const prev = new Float64Array(NC);
        for (let k = 0; k * (1 / 30) <= len; k++) {
          const t = w0 + k / 30; qa.js(L, a * 8, t, o);
          for (let q = 0; q < NC; q++) { const f = Math.floor(o[14 + q]); if (k && f !== prev[q]) { let lo = t - 1 / 30, hi = t; for (let it = 0; it < 48; it++) { const mid = 0.5 * (lo + hi); if (fl(a, mid, q) === prev[q]) lo = mid; else hi = mid; } found[q].push(hi); } prev[q] = f; }
        }
        for (let q = 0; q < NC; q++) { const F2 = found[q], step = Math.max(1, F2.length / PER); for (let e = 0; e < PER && Math.floor(e * step) < F2.length; e++) jobs.push({ a, q, t: F2[Math.floor(e * step)] }); }
      }
      const inp = new Float32Array(jobs.length * W * 12);
      jobs.forEach((j, e) => { const tf = Math.fround(j.t); for (let k = 0; k < W; k++) { const b = (e * W + k) * 12; for (let q = 0; q < 8; q++) inp[b + q] = L[j.a * 8 + q]; inp[b + 8] = next(tf, k - HALF); } });
      const G = await run(inp), w = { bl: 0, dg: 0, blPart: 0, dgPart: 0 };
      for (let q = 0; q < NC; q++) K.seams.push({ clock: qa.clocks[q], n: 0, bl: 0, dg: 0, blPart: 0, dgPart: 0, blAt: null, dgAt: null, fbl: 0, fdg: 0, fblPart: 0, fdgPart: 0 });
      jobs.forEach((j, e) => {
        const S = K.seams[j.q], sz = L[j.a * 8 + 6]; S.n++;
        qa.js(L, j.a * 8, j.t - 1e-7, oA); qa.js(L, j.a * 8, j.t + 1e-7, oB); apart(qa, sz, oA, 0, oB, 0, w);
        if (w.bl > S.fbl) { S.fbl = w.bl; S.fblPart = w.blPart; }
        if (w.dg > S.fdg) { S.fdg = w.dg; S.fdgPart = w.dgPart; }
        for (let k = 0; k < W; k++) {
          qa.js(L, j.a * 8, inp[(e * W + k) * 12 + 8], oA); apart(qa, sz, G, (e * W + k) * 14, oA, 0, w);
          if (w.bl > S.bl) { S.bl = w.bl; S.blPart = w.blPart; S.blAt = [j.a, j.t]; }
          if (w.dg > S.dg) { S.dg = w.dg; S.dgPart = w.dgPart; S.dgAt = [j.a, j.t]; }
        }
      });
      K.seamTimes = jobs.length;
    }
    res.kinds.push(K);
  }
  F[TIME] = t0;
  return JSON.stringify(res);
};

const R = JSON.parse(await c.w(`(${page.toString()})(${JSON.stringify(O)})`));
if (O.map) {
  if (!R.map) console.log(`${era} has no qaPaths: nothing to draw`);
  else { const f = outFile('qa', era, 'paths.png'); writeFileSync(f, Buffer.from(R.map.split(',')[1], 'base64')); console.log('map', f); }
  await c.done(); process.exit(0);
}
const f = (x, d = 1) => x.toFixed(d), rg = (a, d = 1) => `${f(a[0], d)} to ${f(a[1], d)}`, span = (rows, get, d = 1) => rg([Math.min(...rows.map(get)), Math.max(...rows.map(get))], d);

for (const p of R.places) console.log(`places  ${p.id}: ${p.n} animals, ${p.parts} lines each. instances ${p.data}, zoo lines at six times ${p.lines}`);
for (const p of R.plain) {
  console.log(`\n${p.id}: ${p.rows.length} animals, from the line of the zoo, ${O.minutes} minutes`);
  p.rows.forEach((r, a) => console.log(`  ${String(a).padStart(2)}: ${r.back < 0 ? 'not back where it began' : `back where it began after ${f(r.back, 0)} s and ${f(r.wayBack, 0)} m`}, depth ${rg(r.depth)} m, speed ${f(r.speed[0], 2)} to ${f(r.speed[4], 2)} m/s (nine tenths of the time ${f(r.speed[1], 2)} to ${f(r.speed[3], 2)}), at most ${f(r.far, 0)} m from the middle, body ${f(r.size, 2)} m`));
  const b = p.rows.filter((r) => r.back >= 0);
  console.log(`  all: ${b.length ? `round ${span(b, (r) => r.wayBack, 0)} m in ${span(b, (r) => r.back, 0)} s, ` : ''}depth ${f(Math.min(...p.rows.map((r) => r.depth[0])))} to ${f(Math.max(...p.rows.map((r) => r.depth[1])))} m, speed ${f(Math.min(...p.rows.map((r) => r.speed[0])), 2)} to ${f(Math.max(...p.rows.map((r) => r.speed[4])), 2)} m/s (nine tenths of the time ${f(Math.min(...p.rows.map((r) => r.speed[1])), 2)} to ${f(Math.max(...p.rows.map((r) => r.speed[3])), 2)})`);
}
for (const K of R.kinds) {
  const A = K.animals, kp = K.keep || {};
  console.log(`\n${K.id}: ${K.n} animals, shader ${K.fn}`);
  console.log('  rule 2, one round of each from the scene time 0:');
  A.forEach((r, a) => console.log(`  ${String(a).padStart(4)}: path ${f(r.len, 0)} m, round ${f(r.round, 0)} s, depth ${rg(r.depth)} m, speed ${f(r.speed[0], 2)} to ${f(r.speed[4], 2)} m/s, cruising ${rg(r.cruising, 2)}, one beat ${f(r.stride / r.cruise, 2)} s (${f(r.stride, 2)} m), body ${f(r.size, 2)} m; rule 6: ${f(r.diff * 100)} % at ${f(r.diffAt, 1)} s; tightest bend ${f(r.bend, 1)} body lengths at ${f(r.bendAt, 1)} s; ${f(r.far, 0)} m from the middle`));
  const dLo = Math.min(...A.map((r) => r.depth[0])), dHi = Math.max(...A.map((r) => r.depth[1])), cLo = Math.min(...A.map((r) => r.cruising[0])), cHi = Math.max(...A.map((r) => r.cruising[1]));
  const diff = Math.max(...A.map((r) => r.diff)), bend = Math.min(...A.map((r) => r.bend)), far = Math.max(...A.map((r) => r.far));
  console.log(`   all: path ${span(A, (r) => r.len, 0)} m, round ${span(A, (r) => r.round, 0)} s, depth ${f(dLo)} to ${f(dHi)} m, speed ${f(Math.min(...A.map((r) => r.speed[0])), 2)} to ${f(Math.max(...A.map((r) => r.speed[4])), 2)} m/s, cruising ${f(cLo, 2)} to ${f(cHi, 2)} m/s, one beat at cruising speed ${span(A, (r) => r.stride / r.cruise, 2)} s`);
  if (kp.length) ok(`${K.id}: the paths are ${kp.length[0]} to ${kp.length[1]} m long`, A.every((r) => r.len >= kp.length[0] && r.len <= kp.length[1]), span(A, (r) => r.len, 0) + ' m');
  if (kp.depth) ok(`${K.id}: it keeps ${kp.depth[0]} to ${kp.depth[1]} m deep`, dLo >= kp.depth[0] && dHi <= kp.depth[1], `${f(dLo)} to ${f(dHi)} m`);
  if (kp.cruise) ok(`${K.id}: it cruises at ${kp.cruise[0]} to ${kp.cruise[1]} m/s`, cLo >= kp.cruise[0] && cHi <= kp.cruise[1], `${f(cLo, 2)} to ${f(cHi, 2)} m/s`);
  if (kp.far) ok(`${K.id}: within ${kp.far} m of the middle`, far <= kp.far, f(far, 0) + ' m');
  if (kp.bend) ok(`${K.id}: its way bends no tighter than ${kp.bend} body lengths`, bend >= kp.bend, f(bend, 1) + ' body lengths');
  ok(`${K.id}: rule 6, the speed over ground follows the beat to ${f((kp.beat || 0.15) * 100, 0)} %`, diff <= (kp.beat || 0.15), `largest difference ${f(diff * 100)} %`);
  const T = K.twin;
  ok(`${K.id}: the shader and its JavaScript twin agree (${K.twinN} times)`, T.bl < 0.004 && T.dg < 0.5, `largest difference ${f(T.bl, 5)} body lengths (${K.parts[T.blPart]}, animal ${T.blAt[0]} at ${f(T.blAt[1], 2)} s), ${f(T.dg, 3)} degrees (${K.parts[T.dgPart]}, animal ${T.dgAt[0]} at ${f(T.dgAt[1], 2)} s)`);
  console.log(`  rule 4, ${K.seamTimes} seams: the step of the pose across each (from 0.1 microseconds before it to 0.1 after it, in the JavaScript twin), and how far the shader is from the twin at 129 scene times in a row round it:`);
  for (const S of K.seams) {
    if (!S.n) { console.log(`        ${S.clock}: no such seam in the times looked at`); continue; }
    ok(`${K.id}: no jump where ${S.clock} (${S.n} seams)`, S.fbl < 0.001 && S.fdg < 0.5 && S.bl < 0.001 && S.dg < 0.5, `step ${f(S.fbl, 6)} body lengths (${K.parts[S.fblPart]}), ${f(S.fdg, 4)} degrees (${K.parts[S.fdgPart]}); the shader within ${f(S.bl, 5)} body lengths (${K.parts[S.blPart]}, animal ${S.blAt[0]} at ${f(S.blAt[1], 2)} s) and ${f(S.dg, 3)} degrees (${K.parts[S.dgPart]}, animal ${S.dgAt[0]} at ${f(S.dgAt[1], 2)} s)`);
  }
  if (K.alike.pair) ok(`${K.id}: rule 5, no two beat in step`, K.alike.beats >= 1, `the two most alike, animals ${K.alike.pair[0]} and ${K.alike.pair[1]}, drift ${f(K.alike.beats)} tail beats apart within ${f(K.span, 0)} s`);
  const N = K.near; if (N.pair) console.log(`  the next animal of its kind: ${f(N.bl[0], 2)} body lengths at the nearest (${f(N.least, 2)} m, animals ${N.pair[0]} and ${N.pair[1]} at ${f(N.pair[2], 1)} s), nine tenths of the time ${f(N.bl[1], 1)} to ${f(N.bl[3], 1)}, half of the time nearer than ${f(N.bl[2], 1)}`);
}
for (const l of c.news().filter((l) => /GPU|exception|error/i.test(l))) console.log(l);
await c.done();
process.exit(R.kinds.length ? (ok.done() ? 1 : 0) : 0);
