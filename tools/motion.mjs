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
//   pace    (optional) (list, i, t): how fast the animal goes on the mean of one beat round that time (m/s), for one that
//           swims in jets and wanders in its group: there a jet carries it now further and now less, and rule 6 asks
//           whether its speed within each jet is that of the jet (against half its cruising speed at least: where it
//           turns round in its wandering it all but stands)
//   size    (optional) (list, i): how long its body is (metres), where that is not the seventh number of its instance
//   ground  (optional) (x, z): the height of the sea floor there, for an animal that keeps to the floor and whose p.y
//           is its height over it (its vertex shader adds the floor from a formula that JavaScript has no exact copy
//           of). The depths of rule 2 are then those of the floor less that height; speeds and bends stay those of
//           the path itself, without the slope of the floor
//   floorFn (optional, with ground) the name of the WGSL function (vec2f) -> f32 that the shader of the kind takes
//           for the height of the floor. The tool asks it under the way of every animal and compares it with ground:
//           where the two differ, the animal is drawn that much too low or too high (keep.mud: how many metres they
//           may differ; 0.05 without it)
//   len, cruise, stride   (list, i): the metres of its path, its cruising speed in m/s, the metres per tail beat
//   tail, tailDeg, jaw, jawDeg, fin   what the pose is worth: how far the tail tip swings to a side (in body lengths)
//           and by how many degrees it turns at amp 1, how long the jaw is and by how many degrees it drops at mo 1,
//           how long a pectoral fin is
//   feet    (optional) for an animal that walks: { fn, pts, be, clock }. fn is the name of the WGSL function
//           fn(a: vec4f, b: vec4f, t: f32, q: vec4f) -> vec3f that says where the place q of the mesh (its aux in q.w)
//           is at a time, from a point that does not move, in body lengths, y up from the ground; pts the places where
//           its feet touch the ground: x, y, z, aux, and how far each is ahead in its step; be the share of a step a
//           foot is on the ground; clock the number of the clock in o that counts the steps. The clock at o[15] then
//           has to pass a whole number where the animal stops, the one at o[16] where it goes on. With it come
//   stands, turns   (): does it stand, does it turn on the spot, at the time of the last call of js
//   corners (list, i): the corners of its round
//   keep    what the brief asks: length and depth (two numbers each, metres), far (metres from the middle of the
//           world at most), bend (the path bends no tighter than this many body lengths), cruise (m/s, two numbers),
//           beat (how far the speed over ground may be from the speed of the beat, as a part of 1), mates (true: rule 5
//           asks only for two that stay near each other, within 30 body lengths on the mean: many groups far apart) }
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
//   - rule 5: the two animals whose tails beat most alike, and by how many beats they drift apart in a round. Of a
//     kind with more than 200 animals only those two count that come within 30 body lengths of each other: among
//     hundreds of thousands of pairs two are alike for a round by chance, and far apart nobody sees them together;
//   - rule 6: the largest difference between the speed over ground and the speed its tail beats for (metres per
//     beat times beats per second), while the tail beats;
//   - how near the animals of the kind come to each other, how far from the middle they get, how tight their way bends;
//   - where the era names floorFn: how far the floor of the shader is from the sea floor under the way of the animals.
// And for a walker (feet), asked of the shader, foot by foot:
//   - no foot slides: how far a foot that is on the ground (less than a thousandth of a body length over it) gets from
//     where it was set down, until it is lifted, 60 times a second for 34 s from the scene time 0 and again from 7200 s;
//   - no foot jumps: how far a foot gets from one float of the scene time to the next, round the moments where it is
//     lifted and set down;
//   - what its feet do while it stands (all of them on the ground), turns on the spot and walks (some of them lifted);
//   - rule 2: how long its stops are; rule 6: the steps of the walker times their length against its speed over ground,
//     while it walks straight on;
//   - rule 6 of docs/briefs/cambrian-life.md, stage D: its neighbours (the three nearest of its kind, for half an
//     hour): how often two stop within a tenth of a second of each other, go on within one, or do both (and, to
//     see how near that comes, how often they do both within two tenths). It fails when the same two do both more
//     than three times, or when it happens at more than one stop in 10,000: with hundreds of walkers (stage E) a
//     stop of one meets a stop of another by chance now and then, two whose rounds take nearly the same time meet
//     again some minutes later, and the looks are an eighth of a second apart, so a tenth of a second is not told
//     from a little more. Two that are in step do it at every stop, some two hundred times in the half hour.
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
  // An era may have a table its shaders read from a buffer (ERA.table, see engine/main.js): these shaders get it too. Then the
  // layout is written out, because an automatic one holds only what an entry point reads, and not every one reads the table
  const withTable = !!ERA.table, qaTable = withTable ? [{ binding: 9, resource: { buffer: table } }] : [];
  const qaLayout = withTable ? device.createPipelineLayout({ bindGroupLayouts: [device.createBindGroupLayout({ entries: [{ binding: 9, visibility: GPUShaderStage.COMPUTE, buffer: {} },
    { binding: 40, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'read-only-storage' } }, { binding: 41, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } }] })] }) : 'auto';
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
    const pipe = await device.createComputePipelineAsync({ layout: qaLayout, compute: { module, entryPoint: 'qaMain' } });
    const err = await device.popErrorScope(); if (err) throw new Error('the shader of the check did not compile: ' + err.message);
    return async (inp) => {
      const n = inp.length / 12, out = new Float32Array(n * 14), CH = 262144;
      for (let s = 0; s < n; s += CH) {
        const e = Math.min(n, s + CH), cnt = e - s;
        const bi = device.createBuffer({ size: cnt * 48, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
        const bo = device.createBuffer({ size: cnt * 64, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
        const br = device.createBuffer({ size: cnt * 64, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
        device.queue.writeBuffer(bi, 0, inp, s * 12, cnt * 12);
        const bg = device.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [{ binding: 40, resource: { buffer: bi } }, { binding: 41, resource: { buffer: bo } }, ...qaTable] });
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
    const run = await runner(qa.fn), sizeOf = qa.size || ((l, i) => l[i + 6]);

    // -- rule 2 and rule 6: one round of every animal, 60 times a second
    const dt = 1 / 60; let span = 0;
    for (let a = 0; a < n; a++) {
      const i = a * 8, sz = sizeOf(L, i), len = qa.len(L, i), vc = qa.cruise(L, i), sp = [], cr = [];
      let yLo = 1e9, yHi = -1e9, far = 0, diff = 0, diffAt = 0, bend = 1e9, bendAt = 0, round = -1, bd0 = 0;
      let ax = 0, ay = 0, az = 0, ab = 0, bx = 0, by = 0, bz = 0, bb = 0, bAmp = 0, bPlain = false, wa = [0, 0, 0], wb = [0, 0, 0];
      const whole = qa.round ? qa.round(L, i) : 0;
      // (a walker: its steps, counted, against its speed over ground)
      let s1 = 0, s2 = 0, plains = 0, steps = 0; const stride = qa.stride(L, i);
      for (let k = 0; k < 7200 * 60; k++) {
        const t = k * dt; qa.js(L, i, t, o); const pl = qa.plain();
        const x = o[0], y = o[1], z = o[2], d = o[13], w = qa.drift ? [o[40], o[41], o[42]] : [0, 0, 0];
        if (!k) bd0 = d;
        if (k > 1) {
          // (the sample before this one, from its two neighbours)
          const vx = (x - ax) / (2 * dt), vy = (y - ay) / (2 * dt), vz = (z - az) / (2 * dt), v = Math.hypot(vx, vy, vz), vb = (d - ab) / (2 * dt) * (qa.pace ? qa.pace(L, i, t - dt) / vc : 1);
          const gx = (x - 2 * bx + ax) / (dt * dt), gy = (y - 2 * by + ay) / (dt * dt), gz = (z - 2 * bz + az) / (dt * dt);
          const kap = Math.hypot(vy * gz - vz * gy, vz * gx - vx * gz, vx * gy - vy * gx) / (v * v * v);
          sp.push(v); if (bPlain) cr.push(v);
          if (qa.feet && pl && plains > 1) steps = Math.max(steps, Math.abs((o[qa.feet.clock] - s1) * stride / (2 * dt) - v) / v);
          // (rule 6: through the water it swims in, where that moves)
          const vw = qa.drift ? Math.hypot(vx - (w[0] - wa[0]) / (2 * dt), vy - (w[1] - wa[1]) / (2 * dt), vz - (w[2] - wa[2]) / (2 * dt)) : v;
          // (against a twentieth of its cruising speed at least: one that turns on the spot has none)
          if (bAmp > 0.3) { const e = Math.abs(vw - vb) / Math.max(vw, (qa.pace ? 0.5 : 0.05) * vc); if (e > diff) { diff = e; diffAt = t - dt; } }
          if (1 / (kap * sz) < bend) { bend = 1 / (kap * sz); bendAt = t - dt; }
        }
        const yw = qa.ground ? y + qa.ground(x, z) : y;
        if (yw < yLo) yLo = yw; if (yw > yHi) yHi = yw; far = Math.max(far, Math.hypot(x, z));
        ax = bx; ay = by; az = bz; ab = bb; bx = x; by = y; bz = z; bb = d; bAmp = o[8]; bPlain = pl; wa = wb; wb = w; plains = pl ? plains + 1 : 0; if (qa.feet) { s1 = s2; s2 = o[qa.feet.clock]; }
        if (whole ? t >= whole : Math.abs(d - bd0) >= len) { round = t; break; }
      }
      sp.sort((p, q) => p - q); cr.sort((p, q) => p - q); span = Math.max(span, round);
      K.animals.push({ size: sz, len, round, depth: [-yHi, -yLo], speed: [sp[0], pct(sp, 0.05), pct(sp, 0.5), pct(sp, 0.95), sp[sp.length - 1]], cruising: cr.length ? [cr[0], cr[cr.length - 1]] : null, cruise: qa.cruise(L, i), stride, steps, diff, diffAt, bend, bendAt, far });
    }

    // -- the floor the shader knows against the sea floor, under the way of every animal, twice a second
    if (qa.floorFn && qa.ground) {
      const pts = [], who = [];
      for (let a = 0; a < n; a++) for (let t = 0; t <= K.animals[a].round; t += 0.5) { qa.js(L, a * 8, t, o); pts.push(o[0], o[2], 0, 0); who.push(a, t); }
      const inp = new Float32Array(pts), cnt = inp.length / 4;
      device.pushErrorScope('validation');
      const module = device.createShaderModule({ code: W_ANIM + `
@group(0) @binding(40) var<storage, read> qaI: array<vec4f>;
@group(0) @binding(41) var<storage, read_write> qaO: array<vec4f>;
@compute @workgroup_size(64) fn qaFloor(@builtin(global_invocation_id) id: vec3u) {
  let k = id.x; if (k >= arrayLength(&qaI)) { return; }
  qaO[k] = vec4f(${qa.floorFn}(qaI[k].xy), 0., 0., 0.);
}` });
      const pipe = await device.createComputePipelineAsync({ layout: qaLayout, compute: { module, entryPoint: 'qaFloor' } });
      const err = await device.popErrorScope(); if (err) throw new Error('the shader of the floor check did not compile: ' + err.message);
      const bi = device.createBuffer({ size: cnt * 16, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST }), bo = device.createBuffer({ size: cnt * 16, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC }), br = device.createBuffer({ size: cnt * 16, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
      device.queue.writeBuffer(bi, 0, inp);
      const bg = device.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [{ binding: 40, resource: { buffer: bi } }, { binding: 41, resource: { buffer: bo } }, ...qaTable] });
      const enc = device.createCommandEncoder(), ps = enc.beginComputePass();
      ps.setPipeline(pipe); ps.setBindGroup(0, bg); ps.dispatchWorkgroups(Math.ceil(cnt / 64)); ps.end();
      enc.copyBufferToBuffer(bo, 0, br, 0, cnt * 16); device.queue.submit([enc.finish()]);
      await br.mapAsync(GPUMapMode.READ);
      const H = new Float32Array(br.getMappedRange()); let worst = 0, at = null;
      for (let k = 0; k < cnt; k++) { const d = qa.ground(inp[k * 4], inp[k * 4 + 1]) - H[k * 4]; if (Math.abs(d) >= Math.abs(worst)) { worst = d; at = [who[k * 2], who[k * 2 + 1], inp[k * 4], inp[k * 4 + 1]]; } }
      br.unmap(); bi.destroy(); bo.destroy(); br.destroy();
      K.floor = { worst, at };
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
          let lo = 1e9, hi = -1e9, dm = 1e9, far = 0;
          for (let k = 0; k < N; k++) {
            const p = (a * N + k) * 3, q = (b * N + k) * 3, d = Math.hypot(P[p] - P[q], P[p + 1] - P[q + 1], P[p + 2] - P[q + 2]);
            if (d < near[k]) near[k] = d; if (d < dm) dm = d; far += d / N;
            if (d < least) { least = d; pair = [a, b, k * 0.25]; }
            const e = B[a * N + k] - B[b * N + k]; if (e < lo) lo = e; if (e > hi) hi = e;
          }
          if (b > a && hi - lo < alike && (qa.keep && qa.keep.mates ? far < 30 * sizeOf(L, a * 8) : n <= 200 || dm < 30 * sizeOf(L, a * 8))) { alike = hi - lo; alikePair = [a, b]; }
        }
        for (let k = 0; k < N; k++) nn.push(near[k] / sizeOf(L, a * 8));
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
        apart(qa, sizeOf(L, a * 8), G, b * 14, o, 0, w);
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

    // -- the feet of a walker, in its shader, and its neighbours
    if (qa.feet) {
      const Q = qa.feet, NF = Q.pts.length, num = (v) => { const s = String(+v.toFixed(7)); return /[.e]/.test(s) ? s : s + '.'; };
      const WIN = 256, code = W_ANIM + `
@group(0) @binding(40) var<storage, read> qaI: array<vec4f>;
@group(0) @binding(41) var<storage, read_write> qaO: array<vec4f>;
const QAF = array<vec4f, ${NF}>(${Q.pts.map((p) => 'vec4f(' + p.slice(0, 4).map(num).join(', ') + ')').join(', ')});
fn qaAt(k: u32, f: u32, t: f32) -> vec3f { return ${Q.fn}(qaI[3u * k], qaI[3u * k + 1u], t, QAF[f]) - vec3f(0., QAF[f].y, 0.); }
// one foot (.y of the third vector) from the time .x on, 256 times 1/60 s: how far it slides on the ground, how high it is
// lifted, how low it gets, how often it is set down
@compute @workgroup_size(64) fn qaSlide(@builtin(global_invocation_id) id: vec3u) {
  let k = id.x; if (3u * k + 2u >= arrayLength(&qaI)) { return; } let c = qaI[3u * k + 2u]; let f = u32(c.y);
  var on = false; var foot = vec3f(0.); var o = vec4f(0., -1., 1., 0.);
  for (var q = 0u; q < ${WIN}u; q++) {
    let p = qaAt(k, f, c.x + f32(q) / 60.); let now = p.y < .001;
    if (now && !on) { foot = p; o.w += 1.; }
    if (now) { o.x = max(o.x, distance(p.xz, foot.xz)); }
    on = now; o.y = max(o.y, p.y); o.z = min(o.z, p.y);
  }
  qaO[k] = o;
}
// one foot at 129 floats of the time in a row round .x: the largest step from one to the next
@compute @workgroup_size(64) fn qaJump(@builtin(global_invocation_id) id: vec3u) {
  let k = id.x; if (3u * k + 2u >= arrayLength(&qaI)) { return; } let c = qaI[3u * k + 2u]; let f = u32(c.y); let u = bitcast<u32>(c.x);
  var was = qaAt(k, f, bitcast<f32>(u - 64u)); let first = was; var o = vec4f(0.);
  for (var q = 1u; q < 129u; q++) { let p = qaAt(k, f, bitcast<f32>(u - 64u + q)); o.x = max(o.x, distance(p, was)); was = p; }
  o.y = distance(first, was); qaO[k] = o;
}
// all feet at the time .x: how many are off the ground, the highest and the lowest
@compute @workgroup_size(64) fn qaLift(@builtin(global_invocation_id) id: vec3u) {
  let k = id.x; if (3u * k + 2u >= arrayLength(&qaI)) { return; } let t = qaI[3u * k + 2u].x; var o = vec4f(0., -1., 1., 0.);
  for (var f = 0u; f < ${NF}u; f++) { let y = qaAt(k, f, t).y; o.x += select(0., 1., y > .001); o.y = max(o.y, y); o.z = min(o.z, y); }
  qaO[k] = o;
}`;
      device.pushErrorScope('validation');
      const module = device.createShaderModule({ code }), pipes = {}, bad = (await module.getCompilationInfo()).messages.find((m) => m.type === 'error');
      if (bad) throw new Error('the shader of the foot check: ' + bad.message + ' at ' + code.slice(Math.max(0, bad.offset - 60), bad.offset + 60));
      for (const e of ['qaSlide', 'qaJump', 'qaLift']) pipes[e] = await device.createComputePipelineAsync({ layout: qaLayout, compute: { module, entryPoint: e } });
      const err = await device.popErrorScope(); if (err) throw new Error('the shader of the foot check did not compile: ' + err.message);
      // jobs: [animal, time, foot]. In parts, so that no one of them keeps the card for long
      const ask = async (entry, jobs) => {
        const cnt = jobs.length, out = new Float32Array(cnt * 4), CH = entry === 'qaLift' ? 65536 : 8192;
        for (let s = 0; s < cnt; s += CH) {
          const m = Math.min(CH, cnt - s), inp = new Float32Array(m * 12);
          for (let k = 0; k < m; k++) { const [a, t, f] = jobs[s + k]; for (let q = 0; q < 8; q++) inp[k * 12 + q] = L[a * 8 + q]; inp[k * 12 + 8] = t; inp[k * 12 + 9] = f; }
          const bi = device.createBuffer({ size: m * 48, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST }), bo = device.createBuffer({ size: m * 16, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC }), br = device.createBuffer({ size: m * 16, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
          device.queue.writeBuffer(bi, 0, inp);
          const bg = device.createBindGroup({ layout: pipes[entry].getBindGroupLayout(0), entries: [{ binding: 40, resource: { buffer: bi } }, { binding: 41, resource: { buffer: bo } }, ...qaTable] });
          const enc = device.createCommandEncoder(), ps = enc.beginComputePass();
          ps.setPipeline(pipes[entry]); ps.setBindGroup(0, bg); ps.dispatchWorkgroups(Math.ceil(m / 64)); ps.end();
          enc.copyBufferToBuffer(bo, 0, br, 0, m * 16); device.queue.submit([enc.finish()]);
          await br.mapAsync(GPUMapMode.READ); out.set(new Float32Array(br.getMappedRange()), s * 4);
          br.unmap(); bi.destroy(); bo.destroy(); br.destroy();
        }
        return out;
      };
      const R = K.feet = { count: NF };
      // (the windows overlap by a few times: a foot set down in one is followed on in the next from where it is there)
      { const jobs = []; for (let a = 0; a < n; a++) for (const t0 of [0, 7200]) for (let w = 0; w < 8; w++) for (let f = 0; f < NF; f++) jobs.push([a, t0 + w * 4.25, f]);
        const G = await ask('qaSlide', jobs); R.slide = 0; R.high = 0; R.low = 0; R.downs = 0; R.late = 0;
        jobs.forEach((j, k) => { if (G[k * 4] > R.slide) { R.slide = G[k * 4]; R.slideAt = j; } if (j[1] >= 7200) R.late = Math.max(R.late, G[k * 4]); R.high = Math.max(R.high, G[k * 4 + 1]); R.low = Math.min(R.low, G[k * 4 + 2]); R.downs += G[k * 4 + 3]; }); R.windows = jobs.length; }
      // where a foot is lifted and set down: its step passes be and a whole number
      { const jobs = [], at = (a, t, f, e) => { qa.js(L, a * 8, t, o2); return Math.floor(o2[Q.clock] + Q.pts[f][4] - e); };
        for (let a = 0; a < n; a++) for (const t0 of [60, 1800]) for (let q = 0; q < 8; q++) {
          const f = (a * 5 + q * 7) % NF, e = q & 1 ? Q.be : 0; let was = at(a, t0 + q, f, e);
          for (let k = 1; k < 1200; k++) { const t = t0 + q + k / 60, now = at(a, t, f, e); if (now === was) continue; let lo = t - 1 / 60, hi = t; for (let it = 0; it < 40; it++) { const m = (lo + hi) / 2; if (at(a, m, f, e) === was) lo = m; else hi = m; } jobs.push([a, hi, f]); break; }
        }
        const G = await ask('qaJump', jobs); R.jump = 0; R.jumps = jobs.length; jobs.forEach((j, k) => { if (G[k * 4] > R.jump) { R.jump = G[k * 4]; R.jumpAt = j; } }); }
      // what they do while it stands (from half a second after it stopped until half a second before it goes), turns, walks
      { const jobs = [], what = []; let sd = 777;
        for (let a = 0; a < n; a++) for (let k = 0; k < 600; k++) { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; const t = Math.fround(sd / 4294967296 * 3600); qa.js(L, a * 8, t, o); let w = qa.turns() ? 1 : 2; if (qa.stands()) { w = 0; for (const d of [-0.5, 0.5]) { qa.js(L, a * 8, t + d, o); if (!qa.stands()) w = 3; } } jobs.push([a, t, 0]); what.push(w); }
        const G = await ask('qaLift', jobs); R.does = [0, 1, 2].map(() => ({ n: 0, lifted: 0, some: 0, most: 0, high: -1, low: 1 }));
        jobs.forEach((j, k) => { const D = R.does[what[k]]; if (!D) return; const u = G[k * 4]; D.n++; D.lifted += u; D.some += u > 0 ? 1 : 0; D.most = Math.max(D.most, u); D.high = Math.max(D.high, G[k * 4 + 1]); D.low = Math.min(D.low, G[k * 4 + 2]); }); }
      // its stops, and those of its neighbours: when it stops and when it goes on, for half an hour. (Between two looks
      // the clocks run evenly enough to say to a few thousandths of a second when one passes a whole number)
      { const T = 1800, dt = 1 / 8, stops = []; let sLo = 1e9, sHi = -1e9, share = 0;
        for (let a = 0; a < n; a++) {
          const st = [], go = []; let p1 = 0, p2 = 0;
          for (let k = 0; k <= T / dt; k++) { const t = k * dt; qa.js(L, a * 8, t, o); const c1 = o[15], c2 = o[16]; if (k) { const w1 = Math.floor(c1), w2 = Math.floor(c2); if (w1 > Math.floor(p1)) st.push(t - dt * (c1 - w1) / (c1 - p1)); if (w2 > Math.floor(p2)) go.push(t - dt * (c2 - w2) / (c2 - p2)); } p1 = c1; p2 = c2; }
          while (go.length && go[0] < st[0]) go.shift(); const m = Math.min(st.length, go.length), S = []; for (let q = 0; q < m; q++) S.push([st[q], go[q]]);
          const d = S.map((s) => s[1] - s[0]); K.animals[a].corners = qa.corners(L, a * 8); K.animals[a].stops = [Math.min(...d), d.reduce((x, y) => x + y, 0) / m, Math.max(...d)];
          sLo = Math.min(sLo, ...d); sHi = Math.max(sHi, ...d); share += d.reduce((x, y) => x + y, 0) / (S[m - 1][1] - S[0][0]) / n; stops.push(S);
        }
        const at = (a) => { const s = [L[a * 8], L[a * 8 + 2]]; return s; }; let both = 0, wide = 0, begin = 0, end = 0, total = 0, bothPair = null, least = 1e9, dist = 0, most = 0, pairsN = 0;
        for (let a = 0; a < n; a++) {
          const A = at(a), near = Array.from({ length: n }, (_, b) => b).filter((b) => b !== a).map((b) => { const B = at(b); return [Math.hypot(A[0] - B[0], A[1] - B[1]), b]; }).sort((p, q) => p[0] - q[0]).slice(0, 3);
          for (const [d, b] of near) { dist = Math.max(dist, d); pairsN++; let q = 0, mine = 0; for (const s of stops[a]) { total++; const B = stops[b]; while (q < B.length - 1 && B[q + 1][0] <= s[0]) q++; let x = 1e9, y = 1e9, z = 1e9;
            for (const e of [q - 2, q - 1, q, q + 1, q + 2, q + 3]) if (B[e]) { const u = Math.abs(B[e][0] - s[0]), v = Math.abs(B[e][1] - s[1]); x = Math.min(x, u); y = Math.min(y, v); z = Math.min(z, Math.max(u, v)); }
            if (x < 0.1) begin++; if (y < 0.1) end++; if (z < 0.1) { both++; mine++; } if (z < 0.2) wide++; if (z < least) { least = z; bothPair = [a, b, s[0]]; } } most = Math.max(most, mine); }
        }
        R.stops = [sLo, sHi]; R.share = share; R.pairs = { total, begin, end, both, wide, least, at: bothPair, dist, most, pairsN }; }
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
const f = (x, d = 1) => (x == null ? 'none' : x.toFixed(d)), rg = (a, d = 1) => `${f(a[0], d)} to ${f(a[1], d)}`, span = (rows, get, d = 1) => rg([Math.min(...rows.map(get)), Math.max(...rows.map(get))], d);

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
  // (a walker goes a few centimetres: in those)
  if (K.feet) A.forEach((r, a) => console.log(`  ${String(a).padStart(4)}: path ${f(r.len * 100)} cm, ${r.corners} corners, round ${f(r.round, 0)} s, stops ${rg([r.stops[0], r.stops[2]])} s (${f(r.stops[1])} on average), depth ${rg(r.depth, 2)} m, speed ${f(r.speed[0] * 100, 2)} to ${f(r.speed[4] * 100, 2)} cm/s, walking straight on ${r.cruising ? rg(r.cruising.map((v) => v * 100), 2) : 'never at its full pace'}, one step ${f(r.stride / r.cruise, 2)} s (${f(r.stride * 100, 2)} cm), body ${f(r.size * 100)} cm`));
  else A.forEach((r, a) => console.log(`  ${String(a).padStart(4)}: path ${f(r.len, 0)} m, round ${f(r.round, 0)} s, depth ${rg(r.depth)} m, speed ${f(r.speed[0], 2)} to ${f(r.speed[4], 2)} m/s, cruising ${rg(r.cruising, 3)}, one beat ${f(r.stride / r.cruise, 2)} s (${f(r.stride, 2)} m), body ${f(r.size, 2)} m; rule 6: ${f(r.diff * 100)} % at ${f(r.diffAt, 1)} s; tightest bend ${f(r.bend, 1)} body lengths at ${f(r.bendAt, 1)} s; ${f(r.far, 0)} m from the middle`));
  const CR = A.filter((r) => r.cruising).map((r) => r.cruising), dLo = Math.min(...A.map((r) => r.depth[0])), dHi = Math.max(...A.map((r) => r.depth[1])), cLo = Math.min(...CR.map((r) => r[0])), cHi = Math.max(...CR.map((r) => r[1]));
  const diff = Math.max(...A.map((r) => r.diff)), bend = Math.min(...A.map((r) => r.bend)), far = Math.max(...A.map((r) => r.far));
  if (K.feet) {
    const Q = K.feet, N = Q.pairs, [st, tu, wa] = Q.does, bl = (x) => f(x, 5) + ' body lengths';
    console.log(`   all: path ${span(A, (r) => r.len * 100)} cm, ${Math.min(...A.map((r) => r.corners))} to ${Math.max(...A.map((r) => r.corners))} corners, round ${span(A, (r) => r.round, 0)} s, stops ${rg(Q.stops)} s (it stands ${f(Q.share * 100, 0)} % of the time), depth ${f(dLo)} to ${f(dHi)} m, speed 0 to ${f(Math.max(...A.map((r) => r.speed[4])) * 100, 2)} cm/s, walking straight on ${f(cLo * 100, 2)} to ${f(cHi * 100, 2)} cm/s, one step at that pace ${span(A, (r) => r.stride / r.cruise, 2)} s`);
    ok(`${K.id}: no foot slides (${Q.count} feet, set down ${Q.downs} times)`, Q.slide < 0.002, `on the ground a foot gets ${bl(Q.slide)} from where it was set down at the most (animal ${Q.slideAt[0]}, foot ${Q.slideAt[2]}, in the 4.3 s from ${Q.slideAt[1]} s on); after two hours ${bl(Q.late)}`);
    ok(`${K.id}: no foot goes into the ground`, Q.low > -0.0005, `lowest ${bl(Q.low)}, lifted by up to ${f(Q.high, 3)}`);
    ok(`${K.id}: no foot jumps where it is lifted or set down (${Q.jumps} times)`, Q.jump < 0.001, `largest step from one float of the time to the next ${bl(Q.jump)}`);
    ok(`${K.id}: while it stands all its feet are on the ground`, st.n > 0 && st.most === 0, `${st.n} looks, ${st.most} feet lifted at the most`);
    ok(`${K.id}: while it turns on the spot its feet step`, tu.n > 0 && tu.some > 0.6 * tu.n, `${tu.n} looks, in ${f(tu.some / tu.n * 100, 0)} % of them feet are lifted, ${f(tu.lifted / tu.n)} of ${Q.count} on average; walking: ${f(wa.some / wa.n * 100, 0)} %, ${f(wa.lifted / wa.n)}`);
    ok(`${K.id}: walking straight on, its steps times their length are its speed over ground`, Math.max(...A.map((r) => r.steps)) < 0.01, `largest difference ${f(Math.max(...A.map((r) => r.steps)) * 100, 2)} %`);
    ok(`${K.id}: its stops last 1 to 8 s`, Q.stops[0] >= 1 && Q.stops[1] <= 8, rg(Q.stops, 2) + ' s');
    ok(`${K.id}: no two neighbours stop and go on together`, N.most <= 3 && N.both * 10000 <= N.total, `${N.total} stops against those of the three nearest (${N.pairsN} pairs, up to ${f(N.dist, 2)} m away) in half an hour: ${N.both} times both within 0.1 s, ${N.most} times the same two at the most (${N.wide} times within 0.2 s), ${N.begin} times they stop, ${N.end} times they go on within 0.1 s; the nearest to both: ${f(N.least, 2)} s`);
  } else console.log(`   all: path ${span(A, (r) => r.len, 0)} m, round ${span(A, (r) => r.round, 0)} s, depth ${f(dLo)} to ${f(dHi)} m, speed ${f(Math.min(...A.map((r) => r.speed[0])), 2)} to ${f(Math.max(...A.map((r) => r.speed[4])), 2)} m/s, cruising ${f(cLo, 2)} to ${f(cHi, 2)} m/s, one beat at cruising speed ${span(A, (r) => r.stride / r.cruise, 2)} s`);
  if (kp.length) ok(`${K.id}: the paths are ${kp.length[0]} to ${kp.length[1]} m long`, A.every((r) => r.len >= kp.length[0] && r.len <= kp.length[1]), span(A, (r) => r.len, 0) + ' m');
  if (kp.depth) ok(`${K.id}: it keeps ${kp.depth[0]} to ${kp.depth[1]} m deep`, dLo >= kp.depth[0] && dHi <= kp.depth[1], `${f(dLo)} to ${f(dHi)} m`);
  if (kp.cruise) ok(`${K.id}: it cruises at ${kp.cruise[0]} to ${kp.cruise[1]} m/s`, cLo >= kp.cruise[0] && cHi <= kp.cruise[1], `${f(cLo, 3)} to ${f(cHi, 3)} m/s`);
  if (kp.far) ok(`${K.id}: within ${kp.far} m of the middle`, far <= kp.far, f(far, 0) + ' m');
  if (kp.bend) ok(`${K.id}: its way bends no tighter than ${kp.bend} body lengths`, bend >= kp.bend, f(bend, 1) + ' body lengths');
  ok(`${K.id}: rule 6, the speed over ground follows the beat to ${f((kp.beat || 0.15) * 100, 0)} %`, diff <= (kp.beat || 0.15), `largest difference ${f(diff * 100)} %`);
  if (K.floor) ok(`${K.id}: the floor its shader knows is the sea floor under its way, to ${f((kp.mud || 0.05) * 100)} cm`, Math.abs(K.floor.worst) <= (kp.mud || 0.05), `at the most the sea floor is ${f(Math.abs(K.floor.worst) * 100)} cm ${K.floor.worst > 0 ? 'over' : 'under'} it (animal ${K.floor.at[0]} at ${f(K.floor.at[1], 1)} s, at x ${f(K.floor.at[2])}, z ${f(K.floor.at[3])})`);
  const T = K.twin;
  ok(`${K.id}: the shader and its JavaScript twin agree (${K.twinN} times)`, T.bl < 0.004 && T.dg < 0.5, `largest difference ${f(T.bl, 5)} body lengths (${K.parts[T.blPart]}, animal ${T.blAt[0]} at ${f(T.blAt[1], 2)} s), ${f(T.dg, 3)} degrees (${K.parts[T.dgPart]}, animal ${T.dgAt[0]} at ${f(T.dgAt[1], 2)} s)`);
  console.log(`  rule 4, ${K.seamTimes} seams: the step of the pose across each (from 0.1 microseconds before it to 0.1 after it, in the JavaScript twin), and how far the shader is from the twin at 129 scene times in a row round it:`);
  for (const S of K.seams) {
    if (!S.n) { console.log(`        ${S.clock}: no such seam in the times looked at`); continue; }
    ok(`${K.id}: no jump where ${S.clock} (${S.n} seams)`, S.fbl < 0.001 && S.fdg < 0.5 && S.bl < 0.001 && S.dg < 0.5, `step ${f(S.fbl, 6)} body lengths (${K.parts[S.fblPart]}), ${f(S.fdg, 4)} degrees (${K.parts[S.fdgPart]}); the shader within ${f(S.bl, 5)} body lengths (${K.parts[S.blPart]}, animal ${S.blAt[0]} at ${f(S.blAt[1], 2)} s) and ${f(S.dg, 3)} degrees (${K.parts[S.dgPart]}, animal ${S.dgAt[0]} at ${f(S.dgAt[1], 2)} s)`);
  }
  if (K.alike.pair) ok(`${K.id}: rule 5, no two beat in step`, K.alike.beats >= 1, `the two most alike, animals ${K.alike.pair[0]} and ${K.alike.pair[1]}, drift ${f(K.alike.beats)} tail beats apart within ${f(K.span, 0)} s${K.n > 200 ? ' (of those that come within 30 body lengths of each other)' : ''}`);
  const N = K.near; if (N.pair) console.log(`  the next animal of its kind: ${f(N.bl[0], 2)} body lengths at the nearest (${f(N.least, 2)} m, animals ${N.pair[0]} and ${N.pair[1]} at ${f(N.pair[2], 1)} s), nine tenths of the time ${f(N.bl[1], 1)} to ${f(N.bl[3], 1)}, half of the time nearer than ${f(N.bl[2], 1)}`);
}
for (const l of c.news().filter((l) => /GPU|exception|error/i.test(l))) console.log(l);
await c.done();
process.exit(R.kinds.length ? (ok.done() ? 1 : 0) : 0);
