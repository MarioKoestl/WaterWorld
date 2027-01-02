// ============================================================================
// renderer, camera and input
// ============================================================================
// The engine's part of the page. What makes a world one era and not another, it asks the era for: ERA, FLOOR, KINDS,
// makeWorld and the shader pieces (see CLAUDE.md, "adding an era")
const $ = (id) => document.getElementById(id);
const canvas = $('c'), info = $('i'), body = document.body;
// The ammonite on the title screen (template.html): the edge of a shell that doubles in size with every turn, three
// and a quarter turns of it, and ribs across the outer whorl, each curving from the turn before out to the edge. The
// picture has two paths, the edge and the finer ribs. Its viewBox in template.html fits this shape
{
  const shell = (a, k, g = 2) => { const r = 46 * k * pow(g, a / TAU); return (r * cos(a)).toFixed(1) + ' ' + (r * sin(a)).toFixed(1); };
  let edge = '', ribs = '';
  for (let i = -204; i <= 0; i++) edge += (edge ? 'L' : 'M') + shell(i / 10, 1);
  for (let i = -19; i <= 0; i++) { const a = i * TAU / 17; ribs += 'M' + shell(a - 0.2, 0.5) + 'Q' + shell(a + 0.06, 0.75) + ' ' + shell(a, 1); }
  const f = $('f'); f.setAttribute('d', edge); f.nextSibling.setAttribute('d', ribs);
  // The icon of the browser tab has to work at 16 pixels: a shell that grows faster (3.2 times with every turn), so
  // that its whorls stay apart, with seven bold ribs, on a dark tile
  edge = ribs = '';
  for (let i = -113; i <= 0; i++) edge += (edge ? 'L' : 'M') + shell(i / 10, 1, 3.2);
  for (let i = -6; i <= 0; i++) { const a = i * TAU / 7.5; ribs += 'M' + shell(a - 0.3, 1 / 3.2, 3.2) + 'Q' + shell(a + 0.08, 0.66, 3.2) + ' ' + shell(a, 1, 3.2); }
  const ico = document.createElement('link'); ico.rel = 'icon';
  ico.href = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-38 -56 96 96" fill="none" stroke="#ecc98b" stroke-linecap="round"><rect x="-38" y="-56" width="96" height="96" rx="21" fill="#03222d" stroke="none"/><path stroke-width="9" d="${edge}"/><path stroke-width="5.5" d="${ribs}"/></svg>`);
  document.head.append(ico);
}
// the timeline of the title menu scrolls sideways where it does not fit: bring the era of this page into view
document.querySelector('nav b').scrollIntoView({ inline: 'center', block: 'nearest' });
// The game is for a computer (docs/briefs/scope.md). What is left of the touch controls and of the phone layout stays
// as it is, but is not checked: mob says whether the pointer is a finger, and a phone held upright gets the page
// turned on its side (see template.html)
const mob = matchMedia('(pointer:coarse)').matches, rot = matchMedia('(orientation:portrait) and (pointer:coarse)');
// loading bar: each stage glides it to `to` (the share done) over ~`ms` on the compositor, so it moves while this
// thread is busy
let loaded = 0, dead; // dead: the graphics device was lost
const say = (m, to, ms) => {
  if (!dead) $('s').textContent = m;
  const a = $('b').animate({ transform: [`scaleX(${loaded})`, `scaleX(${to})`] }, { duration: ms, fill: 'forwards', easing: 'cubic-bezier(.3,.5,.5,1)' });
  loaded = to;
  // go on once the animation runs: one not started before the thread gets busy stays stuck (timer: hidden tabs)
  return new Promise((r) => { a.ready.then(() => setTimeout(r)); setTimeout(r, document.hidden ? 0 : 1e3); });
};
const fail = (m) => { throw new Error(m, { cause: 1 }); }; // cause marks a message that is shown as it is
if (!navigator.gpu) fail('This scene needs WebGPU. Try a current Chrome or Edge.');
const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
if (!adapter) fail('No WebGPU adapter found.');
$('w').hidden = !!navigator.userAgentData; // only Chromium-based browsers have it
const hasTS = adapter.features.has('timestamp-query');
const device = await adapter.requestDevice({ requiredFeatures: hasTS ? ['timestamp-query'] : [] });
device.addEventListener('uncapturederror', (e) => console.error('GPU: ' + e.error.message));
// out of memory or a GPU timeout: say what happened
device.lost.then((l) => {
  if (l.reason === 'destroyed') return; // the page is closing
  dead = body.className = 'l e'; $('s').textContent = 'The graphics device was lost. Reload the page to try again.';
});
const ctx = canvas.getContext('webgpu'), FMT = navigator.gpu.getPreferredCanvasFormat();
const Q = device.queue, HDR = 'rgba16float', DEPTH = 'depth32float';
const TU = GPUTextureUsage, BU = GPUBufferUsage, SS = GPUShaderStage;

const mod = (code) => device.createShaderModule({ code });
const buf = (data, usage) => { const b = device.createBuffer({ size: (data.byteLength + 3) & ~3, usage: usage | BU.COPY_DST }); Q.writeBuffer(b, 0, data.buffer || data, data.byteOffset || 0, data.byteLength); return b; };
const tex = (w, h, format, usage, o = {}) => device.createTexture({ size: [w, h, o.d || 1], format, usage, mipLevelCount: o.mips || 1, sampleCount: o.samples || 1, dimension: o.d ? '3d' : '2d' });

// ---------------------------------------------------------------- static resources
const sRep = device.createSampler({ addressModeU: 'repeat', addressModeV: 'repeat', magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'linear', maxAnisotropy: 8 });
const sClamp = device.createSampler({ magFilter: 'linear', minFilter: 'linear' });
const sCmp = device.createSampler({ compare: 'less-equal', magFilter: 'linear', minFilter: 'linear' });
const tShadow = tex(SHADOW, SHADOW, DEPTH, TU.RENDER_ATTACHMENT | TU.TEXTURE_BINDING);
const tDummy = tex(1, 1, DEPTH, TU.RENDER_ATTACHMENT | TU.TEXTURE_BINDING);
const tWater = tex(WATER, WATER, HDR, TU.RENDER_ATTACHMENT | TU.TEXTURE_BINDING, { mips: 5 });
const tDetail = tex(1024, 1024, 'rgba8unorm', TU.RENDER_ATTACHMENT | TU.TEXTURE_BINDING, { mips: 11 });
const tVol = tex(NX / 2, NY / 2, 'rg8unorm', TU.TEXTURE_BINDING | TU.COPY_DST, { d: NZ / 2 });
const tMap = tex(512, 512, 'rgba8unorm', TU.TEXTURE_BINDING | TU.COPY_DST);

const UB = new Float32Array(60), UBS = new Float32Array(60);
const ubo = device.createBuffer({ size: 240, usage: BU.UNIFORM | BU.COPY_DST }), uboS = device.createBuffer({ size: 240, usage: BU.UNIFORM | BU.COPY_DST });
const WT = new Float32Array(4), uboW = device.createBuffer({ size: 16, usage: BU.UNIFORM | BU.COPY_DST });

// An era may have one table of numbers that many of its shaders read and that is too long to stand in each of them as a
// constant (the compiler works on it once for every shader): ERA.table, a Float32Array, four numbers to a point, 4,096
// points at the most. A shader that reads it declares it itself, at binding 9: @group(0) @binding(9) var<uniform>
const table = ERA.table && buf(ERA.table, BU.UNIFORM);
// And it may have one picture of its own, for a pattern that is drawn by its makeWorld and too fine for a formula: ERA.skin, { size, data }: size points
// to a side (a power of two), and a function that returns its bytes, four to a point, once the world is built. It repeats, and the finer mips are made
// here. A shader that reads it declares it itself, at binding 10: @group(0) @binding(10) var ...: texture_2d<f32>
const skinN = ERA.skin && Math.log2(ERA.skin.size) + 1, tSkin = ERA.skin && tex(ERA.skin.size, ERA.skin.size, 'rgba8unorm', TU.RENDER_ATTACHMENT | TU.TEXTURE_BINDING | TU.COPY_DST, { mips: skinN });
const VF = SS.VERTEX | SS.FRAGMENT;
const bgl0 = device.createBindGroupLayout({ entries: [
  { binding: 0, visibility: VF, buffer: {} },
  { binding: 1, visibility: VF, sampler: {} }, { binding: 2, visibility: VF, sampler: {} }, { binding: 3, visibility: VF, sampler: { type: 'comparison' } },
  { binding: 4, visibility: VF, texture: { sampleType: 'depth' } },
  { binding: 5, visibility: VF, texture: {} }, { binding: 6, visibility: VF, texture: {} },
  { binding: 7, visibility: VF, texture: { viewDimension: '3d' } }, { binding: 8, visibility: VF, texture: {} },
  ...(table ? [{ binding: 9, visibility: VF, buffer: {} }] : []), ...(tSkin ? [{ binding: 10, visibility: VF, texture: {} }] : [])] });
const mkBG0 = (u, sh) => device.createBindGroup({ layout: bgl0, entries: [
  { binding: 0, resource: { buffer: u } }, { binding: 1, resource: sRep }, { binding: 2, resource: sClamp }, { binding: 3, resource: sCmp },
  { binding: 4, resource: sh.createView() }, { binding: 5, resource: tWater.createView() }, { binding: 6, resource: tDetail.createView() },
  { binding: 7, resource: tVol.createView() }, { binding: 8, resource: tMap.createView() },
  ...(table ? [{ binding: 9, resource: { buffer: table } }] : []), ...(tSkin ? [{ binding: 10, resource: tSkin.createView() }] : [])] });
const bg0 = mkBG0(ubo, tShadow), bg0s = mkBG0(uboS, tDummy);
const pl0 = device.createPipelineLayout({ bindGroupLayouts: [bgl0] });

const bglBlit = device.createBindGroupLayout({ entries: [{ binding: 0, visibility: SS.FRAGMENT, texture: {} }, { binding: 1, visibility: SS.FRAGMENT, sampler: {} }] });
const plBlit = device.createPipelineLayout({ bindGroupLayouts: [bglBlit] });
const mBlit = mod(W_BLIT);
const blitPipe = (entry, format, add) => device.createRenderPipeline({ layout: plBlit, vertex: { module: mBlit, entryPoint: 'vs' },
  fragment: { module: mBlit, entryPoint: entry, targets: [{ format, blend: add ? { color: { srcFactor: 'one', dstFactor: 'one' }, alpha: { srcFactor: 'one', dstFactor: 'one' } } : undefined }] } });
const pMip8 = blitPipe('fsMip', 'rgba8unorm'), pMip16 = blitPipe('fsMip', HDR), pDown0 = blitPipe('fsDown0', HDR), pDown = blitPipe('fsDown', HDR), pUp = blitPipe('fsUp', HDR, true);
const blitBG = (view) => device.createBindGroup({ layout: bglBlit, entries: [{ binding: 0, resource: view }, { binding: 1, resource: sClamp }] });
const colorAtt = (view, clear) => ({ view, loadOp: clear ? 'clear' : 'load', storeOp: 'store', clearValue: [0, 0, 0, 0] });

// vertex layouts
const A = (shaderLocation, offset, format) => ({ shaderLocation, offset, format });
const vbSolid = { arrayStride: 16, attributes: [A(0, 0, 'float32x3'), A(1, 12, 'snorm8x4')] };
const ibSolid = { arrayStride: 48, stepMode: 'instance', attributes: [A(2, 0, 'float32x4'), A(3, 16, 'float32x4'), A(4, 32, 'float32x4')] };
const ibLeaf = { arrayStride: 36, stepMode: 'instance', attributes: [A(0, 0, 'float32x4'), A(1, 16, 'float32x4'), A(2, 32, 'unorm8x4')] };
const ibAnim = { arrayStride: 32, stepMode: 'instance', attributes: [A(2, 0, 'float32x4'), A(3, 16, 'float32x4')] };
const ibBub = { arrayStride: 32, stepMode: 'instance', attributes: [A(0, 0, 'float32x4'), A(1, 16, 'float32x4')] };
const ibSnow = { arrayStride: 16, stepMode: 'instance', attributes: [A(0, 0, 'float32x4')] };

// (these three give promises: see PIPES below)
const scenePipe = (m, vsE, fsE, buffers, o = {}) => device.createRenderPipelineAsync({ layout: pl0,
  vertex: { module: m, entryPoint: vsE, buffers, constants: o.constants },
  fragment: { module: m, entryPoint: fsE, targets: [{ format: HDR, blend: o.blend, writeMask: o.mask }] },
  primitive: { topology: o.strip ? 'triangle-strip' : 'triangle-list', cullMode: o.cull || 'none' },
  depthStencil: { format: DEPTH, depthWriteEnabled: !o.blend, depthCompare: o.same ? 'greater-equal' : 'greater' }, multisample: { count: AA } });
const shadowPipe = (m, vsE, buffers, o = {}) => device.createRenderPipelineAsync({ layout: pl0,
  vertex: { module: m, entryPoint: vsE, buffers, constants: o.constants },
  primitive: { topology: o.strip ? 'triangle-strip' : 'triangle-list', cullMode: o.cull || 'none' },
  depthStencil: { format: DEPTH, depthWriteEnabled: true, depthCompare: 'less', depthBias: 2, depthBiasSlopeScale: 1.5 } });
const fullPipe = (module, format) => device.createRenderPipelineAsync({ layout: 'auto', vertex: { module, entryPoint: 'vs' }, fragment: { module, entryPoint: 'fs', targets: [{ format }] } });

await say('Compiling shaders…', 0.05, 300);
const mSolid = mod(W_SOLID), mLeaf = mod(W_LEAF), mAnim = mod(W_ANIM), mSurf = mod(W_SURF), mSpr = mod(W_SPR);
const OVER = { color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' }, alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' } };
const ADD = { color: { srcFactor: 'one', dstFactor: 'one' }, alpha: { srcFactor: 'one', dstFactor: 'one' } };
// PIPES: the pipelines of the frame, in the order of the names they get further down ("the pipelines are there").
// They are all asked for at once and waited for there, after the world is built: the browser compiles them side by
// side in the meantime. One after the other they took it 7 s on a first visit (it keeps them for the next one),
// and everything the graphics card was given after them had to wait
const PIPES = Promise.all([
  scenePipe(mSolid, 'vs', 'fs', [vbSolid, ibSolid], { cull: 'back', same: ERA.groundDepth }),
  scenePipe(mSolid, 'vs', 'fs', [vbSolid, ibSolid]),
  scenePipe(mLeaf, 'vs', 'fs', [ibLeaf], { strip: true, constants: { ROWS: 9 } }),
  scenePipe(mLeaf, 'vs', 'fs', [ibLeaf], { strip: true, constants: { ROWS: 5 } }),
  scenePipe(mLeaf, 'vs', 'fs', [ibLeaf], { strip: true, constants: { ROWS: 3, FAR: 70 } }),
  scenePipe(mLeaf, 'vs', 'fs', [ibLeaf], { strip: true, constants: { ROWS: 3 } }),
  scenePipe(mSurf, 'vs', 'fs', [], { strip: true }), scenePipe(mSurf, 'vsB', 'fsB', [], { strip: true }),
  scenePipe(mSpr, 'vsBub', 'fsBub', [ibBub], { strip: true, blend: OVER }),
  scenePipe(mSpr, 'vsSnow', 'fsSnow', [ibSnow], { strip: true, blend: ADD }),
  scenePipe(mLeaf, 'vsGl', 'fsGl', [ibBub], { strip: true, blend: ADD, constants: { ROWS: 7 } }),
  shadowPipe(mSolid, 'vs', [vbSolid, ibSolid]), shadowPipe(mSolid, 'vs', [vbSolid, ibSolid], { cull: 'front' }),
  shadowPipe(mLeaf, 'vs', [ibLeaf], { strip: true, constants: { ROWS: 3 } }),
  fullPipe(mod(W_WATER), HDR), fullPipe(mod(W_RBLUR), HDR), fullPipe(mod(W_RAYS), HDR), fullPipe(mod(W_POST), FMT),
  ERA.groundDepth ? scenePipe(mSolid, 'vs', 'fsNo', [vbSolid, ibSolid], { cull: 'back', mask: 0 }) : 0]);
// what the era draws (KINDS in tools.js): solid things share one pipeline, each animal has its own shaders. A
// see-through animal (glass) is laid over what is behind it and leaves the depth as it is: GLASS lists those.
// (kinds with the same two shaders share one: each asked for by itself is compiled by itself on a first visit, and an era can have a hundred such kinds)
const once = (m, key, f) => { if (!m.has(key)) m.set(key, f()); return m.get(key); }, PIPE1 = new Map(), PIPE2 = new Map();
const PIPEK = Promise.all(KINDS.map((k) => (k.solid ? 0 : once(PIPE1, k.vs + ' ' + k.fs + (k.glass ? ' glass' : ''), () => scenePipe(mAnim, k.vs, k.fs, [vbSolid, ibAnim], k.glass ? { blend: OVER } : {})))));
// (and for those of them that stand still and cast a shadow, the one that draws them into the shadow map)
const PIPESH = Promise.all(KINDS.map((k) => (k.solid || !k.shadow ? 0 : once(PIPE2, k.vsh || k.vs, () => shadowPipe(mAnim, k.vsh || k.vs, [vbSolid, ibAnim])))));
const GLASS = KINDS.filter((k) => k.glass);

const waterViews = [0, 1, 2, 3, 4].map((m) => tWater.createView({ baseMipLevel: m, mipLevelCount: 1 }));
const waterBG = waterViews.map((v) => blitBG(v));
const waterPass = waterViews.map((v) => ({ colorAttachments: [colorAtt(v, true)] }));

// ---------------------------------------------------------------- sun + shadow matrix
const SUN = (() => { const v = ERA.sun, l = hypot(...v); return v.map((c) => c / l); })();
{
  const L = SUN, lr = [L[1], -L[0], 0], ll = hypot(...lr); lr[0] /= ll; lr[1] /= ll;
  const lu = [L[1] * lr[2] - L[2] * lr[1], L[2] * lr[0] - L[0] * lr[2], L[0] * lr[1] - L[1] * lr[0]];
  // the shadow map covers the world 225 m to each side of its middle. An era that is a small sea may say how far is
  // enough for it (ERA.shadow, in metres): its shadows are that much finer
  const R = ERA.shadow || 225, d0 = -175 * R / 225, d1 = 125 * R / 225, m = UBS;
  m[0] = lr[0] / R; m[4] = lr[1] / R; m[8] = lr[2] / R; m[12] = 0;
  m[1] = lu[0] / R; m[5] = lu[1] / R; m[9] = lu[2] / R; m[13] = 0;
  m[2] = -L[0] / (d1 - d0); m[6] = -L[1] / (d1 - d0); m[10] = -L[2] / (d1 - d0); m[14] = d1 / (d1 - d0);
  m[3] = 0; m[7] = 0; m[11] = 0; m[15] = 1;
  for (let i = 0; i < 16; i++) { UBS[16 + i] = m[i]; UB[16 + i] = m[i]; }
  for (let i = 0; i < 3; i++) { UB[48 + i] = UBS[48 + i] = SUN[i]; }
  UBS[32] = 0; UBS[33] = -20; UBS[34] = 0; UBS[35] = 0; UBS[58] = 1;
  Q.writeBuffer(uboS, 0, UBS);
}

// ---------------------------------------------------------------- world generation
await say(ERA.load[0], 0.25, 1200);
let D;
{
  const prims = FLOOR.prims;
  const m = mod(W_DENS), p = device.createComputePipeline({ layout: 'auto', compute: { module: m, entryPoint: 'main' } });
  const size = NX * NY * NZ * 4;
  const u = new ArrayBuffer(48), uu = new Uint32Array(u), uf = new Float32Array(u);
  uu[0] = NX; uu[1] = NY; uu[2] = NZ; uf[4] = OX; uf[5] = OY; uf[6] = OZ; uf[7] = VS;
  uu.set(FLOOR.counts, 8);
  const bu = buf(new Uint8Array(u), BU.UNIFORM), bp = buf(prims, BU.STORAGE);
  const bd = device.createBuffer({ size, usage: BU.STORAGE | BU.COPY_SRC }), br = device.createBuffer({ size, usage: BU.MAP_READ | BU.COPY_DST });
  const bg = device.createBindGroup({ layout: p.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: bu } }, { binding: 1, resource: { buffer: bd } }, { binding: 2, resource: { buffer: bp } }] });
  const e = device.createCommandEncoder(), c = e.beginComputePass();
  c.setPipeline(p); c.setBindGroup(0, bg); c.dispatchWorkgroups(NX / 4, NY / 4, NZ / 4); c.end();
  e.copyBufferToBuffer(bd, 0, br, 0, size);
  Q.submit([e.finish()]);
  await br.mapAsync(GPUMapMode.READ);
  D = new Float32Array(br.getMappedRange().slice(0));
  br.unmap(); br.destroy(); bd.destroy();
  // rock connected to the seabed: each column's unbroken run up from the bottom is, and the rock above a gap
  // (overhangs, specks) is when it touches rock that is. What never connects is a speck of noise floating in
  // the water (surface nets would make it a small box), so it becomes water
  const S = NX * NY, R = new Uint8Array(D.length), O = [1, -1, NX, -NX, S, -S], b = new Uint8Array(NX), L = [];
  for (let i = 0; i < D.length;) { b.fill(1); for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++, i++) if (D[i] <= 0) b[x] = 0; else if (b[x]) R[i] = 1; else L.push(i); }
  for (let k = 1; k; L.reverse()) { k = 0; for (const i of L) if (!R[i] && O.some((o) => R[i + o])) R[i] = k = 1; }
  for (const i of L) if (!R[i]) D[i] = -D[i];
}
// Distance to the rock for collide(), in 1/127 m (> 0 in rock, clamped to ±1 m), kept only in the 4x4x4-voxel
// bricks near the surface within the camera's reach (~2 MB). CI per brick: 0 all water, 1 all rock, n brick n-2 in CG.
const CO = 52, CN = 102, CI = new Uint16Array(CN * CN * NY / 4);
let CG = new Int8Array(64 * 65534);
{
  let n = 0;
  for (let bz = 0; bz < CN; bz++) for (let by = 1; by < NY / 4 - 1; by++) for (let bx = 0; bx < CN; bx++) {
    if (hypot(bx - CN / 2 + 0.5, bz - CN / 2 + 0.5) > 52) continue; // more than 156 m out: never reached
    let lo = 127, hi = -127;
    for (let z = 0; z < 4; z++) for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const i = CO + bx * 4 + x + NX * (by * 4 + y + NY * (CO + bz * 4 + z)), gz = D[i + NX * NY] - D[i - NX * NY];
      const gx = D[i + 1] - D[i - 1], g = D[i + NX] - D[i - NX], l = sqrt(gx * gx + g * g + gz * gz) / 1.5;
      const q = round(clamp(D[i] / max(l, 0.05), -1, 1) * 127);
      CG[n * 64 + x + 4 * y + 16 * z] = q; if (q < lo) lo = q; if (q > hi) hi = q;
    }
    CI[bx + CN * (by + NY / 4 * bz)] = lo === hi && lo * lo === 16129 ? +(lo > 0) : (n++, n + 1);
  }
  CG = CG.slice(0, n * 64);
}
await say(ERA.load[1], 0.32, 400);
const T = buildTerrain(D);

// the era's six viewpoints (position, look-at; keys 1 to 6) and its 60 s camera path (position + look-at, Catmull-Rom),
// which its makeWorld keeps clear and dev.js flies along
const VIEWS = ERA.views, FLY = ERA.fly;
const FLYN = FLY.length / 6, FLYT = 60, LUTN = 1024, flyLUT = new Float32Array(LUTN + 1);
const flyPts = [];
// per-frame float state lives in one preallocated array, so the frame loop allocates no heap numbers
const F = new Float64Array(32), P6 = new Float64Array(6);
const CX = 0, CY = 1, CZ = 2, YAW = 3, PIT = 4, FX = 5, FY = 6, FZ = 7, RX = 8, RZ = 9, UX = 10, UY = 11, UZ = 12, VX = 13, VY = 14, VZ = 15, TIME = 16, FLT = 17, LAST = 18, GPU = 19, HUDT = 20, SPL = 21, MX = 22, MY = 23, MZ = 24, PS = 25, PV = 26;
F[PS] = 1; F[PV] = 1; // the size of the player as a factor, and its speed as one (see "the size of the player" below)
// aim the camera from P6 = position + look-at point
function aim() {
  const dx = P6[3] - P6[0], dy = P6[4] - P6[1], dz = P6[5] - P6[2];
  F[CX] = P6[0]; F[CY] = P6[1]; F[CZ] = P6[2];
  F[YAW] = atan2(dx, -dz); F[PIT] = atan2(dy, sqrt(dx * dx + dz * dz));
}
const lookAt = (x, y, z, tx, ty, tz) => { P6[0] = x; P6[1] = y; P6[2] = z; P6[3] = tx; P6[4] = ty; P6[5] = tz; aim(); };
// camera spline (Catmull-Rom over position + look-at) at parameter F[SPL]
function flyRaw() {
  const s = F[SPL]; let i = floor(s) | 0; if (i > FLYN - 2) i = FLYN - 2;
  const u = s - i, i0 = (i > 0 ? i - 1 : 0) * 6, i1 = i * 6, i2 = (i + 1) * 6, i3 = (i + 2 < FLYN ? i + 2 : FLYN - 1) * 6;
  for (let o = 0; o < 6; o++) {
    const a = FLY[i0 + o], b = FLY[i1 + o], c = FLY[i2 + o], d = FLY[i3 + o];
    P6[o] = 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  }
  aim();
}
{ // arc-length table: flyLUT[k] = spline parameter at fraction k/LUTN of the total path length
  const M = 4096, len = new Float32Array(M + 1); let px = 0, py = 0, pz = 0;
  for (let k = 0; k <= M; k++) { F[SPL] = k / M * (FLYN - 1); flyRaw(); if (k) len[k] = len[k - 1] + hypot(F[CX] - px, F[CY] - py, F[CZ] - pz); px = F[CX]; py = F[CY]; pz = F[CZ]; }
  for (let k = 0, j = 0; k <= LUTN; k++) { const d = k / LUTN * len[M]; while (j < M - 1 && len[j + 1] < d) j++; flyLUT[k] = (j + (d - len[j]) / max(len[j + 1] - len[j], 1e-6)) / M * (FLYN - 1); }
}
// camera on the scripted path at time F[FLT]
function flyAt() {
  let s = F[FLT] / FLYT; s = s < 0 ? 0 : s > 1 ? 1 : s; s = s * s * (3 - 2 * s) * 0.25 + s * 0.75;
  s *= LUTN; let k = floor(s) | 0; if (k > LUTN - 1) k = LUTN - 1;
  F[SPL] = flyLUT[k] + (flyLUT[k + 1] - flyLUT[k]) * (s - k); flyRaw();
}
for (let t = 0; t <= FLYT; t += 0.1) { F[FLT] = t; flyAt(); flyPts.push([F[CX], F[CY], F[CZ]]); }
for (const p of VIEWS) flyPts.push([p[0], -40, p[2]]);

await say(ERA.load[2], 0.73, 2500);
// the era scatters its world with the engine's tools, then everything is packed for the graphics card
let tools = makeTools(D, T, flyPts, VIEWS);
makeWorld(tools);
const Wd = tools.finish();
for (const p of VIEWS) p[1] += Wd.gy(p[0], p[2]);
tools = D = Wd.gy = T.smp = null; // with the tools goes the generator's working memory (about 200 MB)

await say(ERA.load[3], 0.94, 1200);
// the meshes of everything the era draws (KINDS, see tools.js), all in one vertex and one index buffer
const meshes = [];
for (const k of KINDS) { meshes.push(k.m = k.mesh()); if (k.lod) meshes.push(k.lm = k.lod()); }
let nV = 0, nI = 0;
for (const m of meshes) { m.v0 = nV; m.i0 = nI; nV += m.nv; nI += m.ib.length; }
const allV = new Uint8Array(nV * 16), allI = new Uint32Array(nI);
for (const m of meshes) { allV.set(new Uint8Array(m.vb), m.v0 * 16); allI.set(m.ib, m.i0); }
const vbMesh = buf(allV, BU.VERTEX), ibMesh = buf(allI, BU.INDEX);
const vbTerrain = buf(new Uint8Array(T.vb), BU.VERTEX), ibTerrain = T.far ? device.createBuffer({ size: T.ib.byteLength + T.far.ib.byteLength, usage: BU.INDEX | BU.COPY_DST }) : buf(T.ib, BU.INDEX);
if (T.far) { Q.writeBuffer(ibTerrain, 0, T.ib); Q.writeBuffer(ibTerrain, T.ib.byteLength, T.far.ib); }
// the one instance the terrain is drawn with: where it is, not turned
const ibOne = buf(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0]), BU.VERTEX);
// each kind has its instances in a buffer of its own (an animal: eight floats each, a solid thing: twelve)
for (const k of KINDS) { if (!k.solid && !k.cells) k.n = k.data.length / 8; if (k.n) k.buf = buf(k.data, BU.VERTEX); }
// A see-through kind is drawn far to near, so that what is nearer lies over what is further away: render() puts its
// instances in that order in every frame. For that the first three floats of such an instance have to say (about)
// where the animal is. ord: the order, kept from frame to frame. far: how far each one is. out: the instances in order
for (const k of GLASS) { k.ord = new Uint16Array(k.n); for (let i = 0; i < k.n; i++) k.ord[i] = i; k.far = new Float32Array(k.n); k.out = new Float32Array(k.n * 8); }
// An animal kind with a simpler mesh (lod) for far ones: render() splits its instances by the distance of their
// first three floats from the camera (or of the place its `where` gives), from lodFrom metres on the simpler mesh
// is drawn. out: near ones at the
// front of the buffer, far ones behind
const ALOD = KINDS.filter((k) => !k.solid && !k.glass && !k.cells && k.lm);
for (const k of ALOD) { k.out = new Float32Array(k.n * 8); k.nNear = k.n; k.nFar0 = k.n; }
const ibBig = buf(new Uint8Array(Wd.big.buf), BU.VERTEX), ibBigF = buf(new Uint8Array(Wd.bigF.buf), BU.VERTEX), ibSmall = buf(new Uint8Array(Wd.small.buf), BU.VERTEX);
const ibBubbles = buf(Wd.bubbles, BU.VERTEX), ibSnowB = buf(Wd.snow, BU.VERTEX);
const ibGl = buf(Wd.glints, BU.VERTEX), nGl = Wd.glints.length / 8;
const nBub = Wd.bubbles.length / 8, nSnow = Wd.snow.length / 4;
Q.writeTexture({ texture: tVol }, Wd.volD, { bytesPerRow: NX, rowsPerImage: NY / 2 }, [NX / 2, NY / 2, NZ / 2]);
Q.writeTexture({ texture: tMap }, Wd.gm, { bytesPerRow: 2048 }, [512, 512]);

// ---------------------------------------------------------------- the pipelines are there (asked for in PIPES above)
const [pTerrain, pSolid, pLeaf, pLeaf5, pLeafS, pLeafF, pSurf, pBack, pBub, pSnow, pGl, pSolidSh, pTerrSh, pLeafSh, pWater, pRB, pRays, pPost, pDepth] = await PIPES;
(await PIPEK).forEach((p, i) => { KINDS[i].pipe = p || pSolid; });
(await PIPESH).forEach((p, i) => { KINDS[i].sh = p; });
const bgWater = device.createBindGroup({ layout: pWater.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: uboW } }] });

// ---------------------------------------------------------------- one-time bakes: detail texture, shadow map
{
  const m = mod(W_DETAIL), p = device.createRenderPipeline({ layout: 'auto', vertex: { module: m, entryPoint: 'vs' }, fragment: { module: m, entryPoint: 'fs', targets: [{ format: 'rgba8unorm' }] } });
  const e = device.createCommandEncoder();
  let r = e.beginRenderPass({ colorAttachments: [colorAtt(tDetail.createView({ baseMipLevel: 0, mipLevelCount: 1 }), true)] });
  r.setPipeline(p); r.draw(3); r.end();
  if (tSkin) Q.writeTexture({ texture: tSkin }, ERA.skin.data(), { bytesPerRow: ERA.skin.size * 4 }, [ERA.skin.size, ERA.skin.size]);
  for (const [t, n] of [[tDetail, 11], [tSkin, skinN]]) for (let i = 1; t && i < n; i++) {
    r = e.beginRenderPass({ colorAttachments: [colorAtt(t.createView({ baseMipLevel: i, mipLevelCount: 1 }), true)] });
    r.setPipeline(pMip8); r.setBindGroup(0, blitBG(t.createView({ baseMipLevel: i - 1, mipLevelCount: 1 }))); r.draw(3); r.end();
  }
  r = e.beginRenderPass({ colorAttachments: [], depthStencilAttachment: { view: tShadow.createView(), depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'store' } });
  r.setBindGroup(0, bg0s);
  r.setPipeline(pTerrSh);
  r.setVertexBuffer(0, vbTerrain); r.setVertexBuffer(1, ibOne); r.setIndexBuffer(ibTerrain, 'uint32');
  r.drawIndexed(T.ib.length, 1, 0, 0, 0);
  r.setPipeline(pSolidSh); r.setVertexBuffer(0, vbMesh); r.setIndexBuffer(ibMesh, 'uint32');
  // the solid kinds that cast a shadow (see kind() in tools.js)
  for (const k of KINDS) if (k.solid && k.n && k.shadow) { r.setVertexBuffer(1, k.buf); r.drawIndexed(k.m.ib.length, k.n, k.m.i0, k.m.v0, 0); }
  for (const k of KINDS) if (k.sh && k.n) { r.setPipeline(k.sh); r.setVertexBuffer(1, k.buf); r.drawIndexed(k.m.ib.length, k.n, k.m.i0, k.m.v0, 0); }
  if (Wd.big.n) { r.setPipeline(pLeafSh); r.setVertexBuffer(0, ibBig); r.draw(6, Wd.big.n); }
  r.end();
  Q.submit([e.finish()]);
}
// the GPU has its own copies now: let go of the generator's (about 300 MB)
for (const o of [Wd.big, Wd.bigF, Wd.small]) o.buf = o.data = 0;
for (const k of KINDS) if (k.solid) k.data = 0;
Wd.glints = Wd.volD = Wd.gm = T.vb = T.ib = T.wp = T.wn = 0;
if (T.far) T.far.ib = 0;

// ---------------------------------------------------------------- render targets (rebuilt on resize)
// The scene is drawn at `pix` pixels and scaled up to the window. frame() tunes it and the draw distance scale `det`
// for 60 fps; both start where the last visit left them (quality.js), kept in their range.
const PIXMAX = 2560 * 1440, PIXMIN = mob ? 25e4 : 5e5, DETMIN = 0.4;
let W = 0, H = 0, DW = 0, DH = 0, pix = clamp(+SV[0] || (mob ? 1280 * 720 : PIXMAX), PIXMIN, PIXMAX), det = clamp(+SV[1] || 1, DETMIN, 1), dynN = 0, dynT = 0, dynG = 0, dynGN = 0, dynBad = 0, dynOk = 0, dynWait = 3;
let passScene, passRays, passBlur, bgBlur, passPost, bgRays, bgPost, bloomPass = [], bloomBG = [], targets = [];
const NB = 6;
function resize() {
  DW = max(2, round(canvas.clientWidth * devicePixelRatio)); DH = max(2, round(canvas.clientHeight * devicePixelRatio));
  const s = min(1, sqrt(pix / (DW * DH)));
  const w = max(2, round(DW * s) & ~1), h = max(2, round(DH * s) & ~1);
  if (w === W && h === H) return;
  dynN = dynG = dynGN = 0; dynT = -300; // let the new size settle before measuring again
  W = w; H = h; canvas.width = W; canvas.height = H;
  ctx.configure({ device, format: FMT, alphaMode: 'opaque' });
  for (const t of targets) t.destroy();
  const tMS = tex(W, H, HDR, TU.RENDER_ATTACHMENT, { samples: AA }), tDp = tex(W, H, DEPTH, TU.RENDER_ATTACHMENT | TU.TEXTURE_BINDING, { samples: AA });
  const tRes = tex(W, H, HDR, TU.RENDER_ATTACHMENT | TU.TEXTURE_BINDING), tRay = tex(W / 2, H / 2, HDR, TU.RENDER_ATTACHMENT | TU.TEXTURE_BINDING), tRay2 = tex(W / 2, H / 2, HDR, TU.RENDER_ATTACHMENT | TU.TEXTURE_BINDING);
  targets = [tMS, tDp, tRes, tRay, tRay2];
  const bl = [];
  for (let i = 0; i < NB; i++) { const t = tex(max(1, W >> (i + 1)), max(1, H >> (i + 1)), HDR, TU.RENDER_ATTACHMENT | TU.TEXTURE_BINDING); bl.push(t); targets.push(t); }
  const vDp = tDp.createView(), vRes = tRes.createView(), vRay = tRay.createView(), vRay2 = tRay2.createView(), vBl = bl.map((t) => t.createView());
  passScene = { colorAttachments: [{ view: tMS.createView(), resolveTarget: vRes, loadOp: 'clear', storeOp: 'discard', clearValue: [0, 0, 0, 1] }],
    depthStencilAttachment: { view: vDp, depthClearValue: 0, depthLoadOp: 'clear', depthStoreOp: 'store' } };
  passRays = { colorAttachments: [colorAtt(vRay, true)] };
  passBlur = { colorAttachments: [colorAtt(vRay2, true)] };
  bgBlur = device.createBindGroup({ layout: pRB.getBindGroupLayout(0), entries: [{ binding: 0, resource: vRay }] });
  passPost = { colorAttachments: [{ view: null, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1] }] };
  bgRays = device.createBindGroup({ layout: pRays.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: ubo } }, { binding: 1, resource: sRep }, { binding: 2, resource: sCmp },
    { binding: 3, resource: tShadow.createView() }, { binding: 4, resource: tWater.createView() }, { binding: 5, resource: vDp }, { binding: 6, resource: tVol.createView() }, { binding: 7, resource: sClamp }] });
  bgPost = device.createBindGroup({ layout: pPost.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: ubo } }, { binding: 1, resource: sClamp }, { binding: 2, resource: vRes },
    { binding: 3, resource: vRay2 }, { binding: 4, resource: vBl[0] }, { binding: 5, resource: vDp }] });
  bloomPass = []; bloomBG = [];
  // down: res -> b0 -> ... -> b5 ; up: b5 -> b4 (additive) ... -> b0
  for (let i = 0; i < NB; i++) { bloomPass.push({ colorAttachments: [colorAtt(vBl[i], true)] }); bloomBG.push(blitBG(i ? vBl[i - 1] : vRes)); }
  for (let i = NB - 1; i > 0; i--) { bloomPass.push({ colorAttachments: [colorAtt(vBl[i - 1], false)] }); bloomBG.push(blitBG(vBl[i])); }
  UB[52] = W; UB[53] = H; UB[54] = 1 / W; UB[55] = 1 / H;
}
resize();
addEventListener('resize', resize);

// ---------------------------------------------------------------- timing (GPU timestamp queries)
let qs, qResolve, qRead = [], tsBegin, tsEnd;
if (hasTS) {
  qs = device.createQuerySet({ type: 'timestamp', count: 2 });
  qResolve = device.createBuffer({ size: 16, usage: BU.QUERY_RESOLVE | BU.COPY_SRC });
  for (let i = 0; i < 6; i++) {
    const b = device.createBuffer({ size: 16, usage: BU.MAP_READ | BU.COPY_DST });
    const o = { b, busy: false, done: null };
    o.done = () => {
      const a = new BigInt64Array(b.getMappedRange());
      const ms = Number(a[1] - a[0]) / 1e6; F[GPU] = ms; b.unmap(); o.busy = false;
      if (dynT > 0 && ms > 0 && ms < 1e3) { dynG += ms; dynGN++; }
    };
    qRead.push(o);
  }
  tsBegin = { querySet: qs, beginningOfPassWriteIndex: 0 }; tsEnd = { querySet: qs, endOfPassWriteIndex: 1 };
}

// ---------------------------------------------------------------- frame
let hud = false;
let kf = 0, kb = 0, kl = 0, kr = 0, ku = 0, kd = 0, ks = 0, mdx = 0, mdy = 0, lkx = 0, lky = 0, l2x = 0, l2y = 0, hN = 0, hMax = 0, hMin = 1e9, hPer = 1e9, hLate = 0, hTot = 0, tId = -1, tN = 0, tx0 = 0, ty0 = 0, tx = 0, ty = 0;
// (the edge of an era: a number, how far from the middle of the world the player swims; or [x, z, half width, half
// length], a box with round corners about a middle of its own, for a sea that is not a disc about the origin)
const TANH = 0.6, NEAR = 0.1, RAYS = ERA.rays, TOP = ERA.top, BOTTOM = ERA.bottom, EDGE = ERA.edge, EBOX = EDGE.length ? EDGE : null;
const submitList = [null];
const rowOrd = new Uint8Array(CELLS);
// Draws the cells of a cell-sorted buffer that are in view and within [minD, maxD) (scaled by `det`, but not for the
// terrain) as merged runs, nearest rows first.
function drawCells(r, start, lo, hi, mar, indexed, verts, minD, maxD) {
  const cx = F[CX], cy = F[CY], cz = F[CZ], fx = F[FX], fy = F[FY], fz = F[FZ], rx = F[RX], rz = F[RZ], ux = F[UX], uy = F[UY], uz = F[UZ];
  const ds = indexed === 1 ? 1 : det * det;
  const tx = TANH * W / H, hw = CELLW * 0.5, ex = hw + mar, min2 = minD * minD * ds, max2 = maxD * maxD * ds;
  for (let k = 0; k < CELLS; k++) {
    const rw = rowOrd[k], row = rw * CELLS, pz = OZ + (rw + 0.5) * CELLW - cz, hz = max(abs(pz) - hw, 0);
    let run = -1;
    for (let x = 0; x <= CELLS; x++) {
      const c = row + x; let v = false;
      if (x < CELLS) {
        const l = lo[c], h = hi[c];
        if (l <= h) {
          const px = OX + (x + 0.5) * CELLW - cx, py = (l + h) * 0.5 - cy, ey = (h - l) * 0.5 + mar, hx = max(abs(px) - hw, 0), h2 = hx * hx + hz * hz;
          if (h2 < max2 && h2 >= min2) {
            const lim = px * fx + py * fy + pz * fz + ex * abs(fx) + ey * abs(fy) + ex * abs(fz);
            if (lim >= 0 && abs(px * rx + pz * rz) - ex * (abs(rx) + abs(rz)) <= lim * tx) v = abs(px * ux + py * uy + pz * uz) - ex * (abs(ux) + abs(uz)) - ey * abs(uy) <= lim * TANH;
          }
        }
      }
      if (v) { if (run < 0) run = c; } else if (run >= 0) {
        const a = start[run], n = start[c] - a;
        if (n > 0) { if (indexed === 1) r.drawIndexed(n * 6, 1, a * 6, 0, 0); else if (indexed) r.drawIndexed(indexed.ib.length, n, indexed.i0, indexed.v0, a); else r.draw(verts, n, 0, a); }
        run = -1;
      }
    }
  }
}
// The same for a kind with finer cells (`cells` of kind() above 1, tools.js): n times finer each way than the culling
// grid. Only the cells within maxD of the camera are looked at, and a cell with nothing in it does not end a run.
// mesh 1: the ground itself (drawGround), whose cells hold pairs of triangles
function drawFine(r, k, mesh, minD, maxD) {
  const cx = F[CX], cy = F[CY], cz = F[CZ], fx = F[FX], fy = F[FY], fz = F[FZ], rx = F[RX], rz = F[RZ], ux = F[UX], uy = F[UY], uz = F[UZ];
  const G = CELLS * k.cells, cw = CELLW / k.cells, start = k.start, lo = k.lo, hi = k.hi, tri = mesh === 1, ds = tri ? 1 : det, mar = tri ? 1.5 : 1, tx = TANH * W / H, hw = cw * 0.5, ex = hw + mar, min2 = minD * minD * ds * ds, max2 = maxD * maxD * ds * ds, R = maxD * ds;
  let x0 = floor((cx - R - OX) / cw) | 0, x1 = floor((cx + R - OX) / cw) | 0, z0 = floor((cz - R - OZ) / cw) | 0, z1 = floor((cz + R - OZ) / cw) | 0;
  x0 = x0 < 0 ? 0 : x0; z0 = z0 < 0 ? 0 : z0; x1 = x1 > G - 1 ? G - 1 : x1; z1 = z1 > G - 1 ? G - 1 : z1;
  for (let rw = z0; rw <= z1; rw++) {
    const row = rw * G, pz = OZ + (rw + 0.5) * cw - cz, hz = max(abs(pz) - hw, 0);
    let run = -1, end = 0;
    for (let x = x0; x <= x1; x++) {
      const c = row + x, l = lo[c], h = hi[c]; if (l > h) continue;
      const px = OX + (x + 0.5) * cw - cx, py = (l + h) * 0.5 - cy, ey = (h - l) * 0.5 + mar, hx = max(abs(px) - hw, 0), h2 = hx * hx + hz * hz;
      let v = false;
      if (h2 < max2 && h2 >= min2) {
        const lim = px * fx + py * fy + pz * fz + ex * abs(fx) + ey * abs(fy) + ex * abs(fz);
        if (lim >= 0 && abs(px * rx + pz * rz) - ex * (abs(rx) + abs(rz)) <= lim * tx) v = abs(px * ux + py * uy + pz * uz) - ex * (abs(ux) + abs(uz)) - ey * abs(uy) <= lim * TANH;
      }
      if (v) { if (run < 0) run = c; end = c + 1; } else if (run >= 0) { if (tri) r.drawIndexed((start[end] - start[run]) * 6, 1, start[run] * 6, 0, 0); else r.drawIndexed(mesh.ib.length, start[end] - start[run], mesh.i0, mesh.v0, start[run]); run = -1; }
    }
    if (run >= 0) { if (tri) r.drawIndexed((start[end] - start[run]) * 6, 1, start[run] * 6, 0, 0); else r.drawIndexed(mesh.ib.length, start[end] - start[run], mesh.i0, mesh.v0, start[run]); }
  }
}
// The ground. An era that makes its own mesh of it may sort it into finer cells (T.cells: that many times finer each way), so that less of it is drawn
// that is outside the picture, and hand over a second, simpler list of triangles for what is further off than T.lodFrom metres (T.far, with cells of its
// own: ib, cells, start, lo, hi; its `start` counts on from the end of T.ib).
// ERA.groundDepth draws it twice: before the kinds only how near it is, after them its colour, and that is worked out only for what nothing hides. It pays
// where much of the ground lies behind other ground or under what stands on it, and its shader is dear (a wall seen from close by: 4 of 16 ms)
function drawGround(r, pipe) {
  r.setVertexBuffer(0, vbTerrain); r.setVertexBuffer(1, ibOne); r.setIndexBuffer(ibTerrain, 'uint32'); r.setPipeline(pipe);
  if (!T.cells) drawCells(r, T.start, T.lo, T.hi, 1.5, 1, 0, 0, 240);
  else if (T.far) { drawFine(r, T, 1, 0, T.lodFrom); drawFine(r, T.far, 1, T.lodFrom, 240); } else drawFine(r, T, 1, 0, 240);
}
function render() {
  // camera basis (right vector is horizontal)
  const cx = F[CX], cy = F[CY], cz = F[CZ], pitch = F[PIT], yaw = F[YAW];
  const cp = cos(pitch), fy = sin(pitch), rx = cos(yaw), rz = sin(yaw), fx = cp * rz, fz = -cp * rx;
  const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
  F[FX] = fx; F[FY] = fy; F[FZ] = fz; F[RX] = rx; F[RZ] = rz; F[UX] = ux; F[UY] = uy; F[UZ] = uz;
  const asp = W / H, sx = 1 / (TANH * asp), sy = 1 / TANH, m = UB;
  m[0] = rx * sx; m[4] = 0; m[8] = rz * sx; m[12] = -(rx * cx + rz * cz) * sx;
  m[1] = ux * sy; m[5] = uy * sy; m[9] = uz * sy; m[13] = -(ux * cx + uy * cy + uz * cz) * sy;
  m[2] = 0; m[6] = 0; m[10] = 0; m[14] = NEAR * F[PS];
  m[3] = fx; m[7] = fy; m[11] = fz; m[15] = -(fx * cx + fy * cy + fz * cz);
  m[32] = cx; m[33] = cy; m[34] = cz; m[35] = F[TIME];
  m[36] = rx; m[37] = 0; m[38] = rz; m[39] = TANH * asp;
  m[40] = ux; m[41] = uy; m[42] = uz; m[43] = TANH;
  m[44] = fx; m[45] = fy; m[46] = fz; m[47] = NEAR * F[PS];
  ERA.tick(); // the era's own numbers: the share of its second water at the camera, the exposure
  m[57] = RAYS; m[58] = det;
  Q.writeBuffer(ubo, 0, UB);
  WT[0] = F[TIME]; Q.writeBuffer(uboW, 0, WT);
  // what is see-through: far to near (the order changes little from frame to frame, so sorting it is cheap)
  for (let i = 0; i < GLASS.length; i++) {
    const k = GLASS[i], d = k.data, f = k.far, o = k.ord, n = k.n; if (!n) continue;
    for (let j = 0; j < n; j++) { const x = d[j * 8] - cx, y = d[j * 8 + 1] - cy, z = d[j * 8 + 2] - cz; f[j] = x * x + y * y + z * z; }
    for (let j = 1; j < n; j++) { const v = o[j]; let m = j - 1; while (m >= 0 && f[o[m]] < f[v]) { o[m + 1] = o[m]; m--; } o[m + 1] = v; }
    for (let j = 0; j < n; j++) { const s = o[j] * 8, t = j * 8; for (let q = 0; q < 8; q++) k.out[t + q] = d[s + q]; }
    Q.writeBuffer(k.buf, 0, k.out);
  }
  // animals with a simpler far mesh: near ones to the front of the buffer, far ones behind (ALOD above). A kind
  // with `far` leaves out what is further than that from the camera: its first three floats, widened by its
  // fourth (how far one animal strays from them). One with `wide` leaves out what is outside the picture as well
  const pw = TANH * asp, pa = sqrt(1 + pw * pw), pb = sqrt(1 + TANH * TANH);
  for (let i = 0; i < ALOD.length; i++) {
    const k = ALOD[i], d = k.data, out = k.out, lf = k.lodFrom * k.lodFrom, fr = k.far || 0, wd = k.wide || 0, n = k.n; if (!n) continue;
    let a = 0, b = n * 8;
    for (let j = 0; j < n; j++) {
      const o = j * 8; let x = d[o] - cx, y = d[o + 1] - cy, z = d[o + 2] - cz;
      if (k.where) { k.where(d, o); x = ZP[0] - cx; y = ZP[1] - cy; z = ZP[2] - cz; }
      if (wd) {
        const R = wd + (fr ? d[o + 3] : 0), s = x * fx + y * fy + z * fz;
        if (s < -R || abs(x * rx + z * rz) > s * pw + R * pa || abs(x * ux + y * uy + z * uz) > s * TANH + R * pb) continue;
      }
      const dd = x * x + y * y + z * z;
      if (dd < lf) { for (let q = 0; q < 8; q++) out[a + q] = d[o + q]; a += 8; }
      else if (!fr || dd < (fr + d[o + 3]) * (fr + d[o + 3])) { b -= 8; for (let q = 0; q < 8; q++) out[b + q] = d[o + q]; }
    }
    k.nNear = a / 8; k.nFar0 = b / 8;
    Q.writeBuffer(k.buf, 0, k.out);
  }

  { let cr = floor((cz - OZ) / CELLW) | 0; cr = cr < 0 ? 0 : cr > CELLS - 1 ? CELLS - 1 : cr; let n = 0; rowOrd[n++] = cr; for (let d = 1; d < CELLS; d++) { if (cr - d >= 0) rowOrd[n++] = cr - d; if (cr + d < CELLS) rowOrd[n++] = cr + d; } }
  const e = device.createCommandEncoder();
  let slot = null;
  if (hasTS) { for (let i = 0; i < qRead.length; i++) if (!qRead[i].busy) { slot = qRead[i]; break; } }
  waterPass[0].timestampWrites = slot ? tsBegin : undefined;
  passPost.timestampWrites = slot ? tsEnd : undefined;
  // animated water texture + mips
  let r = e.beginRenderPass(waterPass[0]); r.setPipeline(pWater); r.setBindGroup(0, bgWater); r.draw(3); r.end();
  for (let i = 1; i < 5; i++) { r = e.beginRenderPass(waterPass[i]); r.setPipeline(pMip16); r.setBindGroup(0, waterBG[i - 1]); r.draw(3); r.end(); }
  // scene
  r = e.beginRenderPass(passScene);
  r.setBindGroup(0, bg0);
  // (an era whose kinds hide much of the ground, large ones near the eye, may have the ground drawn after them:
  // ERA.groundLast. What lies behind them is not worked out then)
  if (pDepth) drawGround(r, pDepth); else if (!ERA.groundLast) drawGround(r, pTerrain);
  // What the era draws, in its order (KINDS in tools.js). A kind is all drawn at once, or by culling cell up to its
  // distance, with its simpler mesh from lodFrom on. Nothing here knows what the kinds are, and nothing is allocated
  r.setVertexBuffer(0, vbMesh); r.setIndexBuffer(ibMesh, 'uint32');
  for (let i = 0, p = null; i < KINDS.length; i++) {
    const k = KINDS[i]; if (!k.n || k.glass) continue;
    if (k.pipe !== p) r.setPipeline(p = k.pipe);
    r.setVertexBuffer(1, k.buf);
    if (!k.cells) {
      if (k.lm) { if (k.nNear) r.drawIndexed(k.m.ib.length, k.nNear, k.m.i0, k.m.v0, 0); if (k.n - k.nFar0) r.drawIndexed(k.lm.ib.length, k.n - k.nFar0, k.lm.i0, k.lm.v0, k.nFar0); }
      else r.drawIndexed(k.m.ib.length, k.n, k.m.i0, k.m.v0, 0);
    }
    else if (k.cells > 1) { if (k.lod) { drawFine(r, k, k.m, 0, k.lodFrom); drawFine(r, k, k.lm, k.lodFrom, k.far); } else drawFine(r, k, k.m, k.from || 0, k.far); }
    else if (k.lod) { drawCells(r, k.start, k.lo, k.hi, 3, k.m, 0, 0, k.lodFrom); drawCells(r, k.start, k.lo, k.hi, 3, k.lm, 0, k.lodFrom, k.far); }
    else drawCells(r, k.start, k.lo, k.hi, 3, k.m, 0, 0, k.far);
  }
  if (pDepth || ERA.groundLast) { drawGround(r, pTerrain); r.setIndexBuffer(ibMesh, 'uint32'); }
  // leaves: 9-row blades up close, 5 rows mid-range, a decimated set far away
  r.setPipeline(pLeaf); r.setVertexBuffer(0, ibBig); drawCells(r, Wd.big.start, Wd.big.lo, Wd.big.hi, 5, false, 18, 0, 24);
  r.setPipeline(pLeaf5); drawCells(r, Wd.big.start, Wd.big.lo, Wd.big.hi, 5, false, 10, 24, 58);
  r.setPipeline(pLeafF); r.setVertexBuffer(0, ibBigF); drawCells(r, Wd.bigF.start, Wd.bigF.lo, Wd.bigF.hi, 5, false, 6, 58, 150);
  r.setPipeline(pLeafS); r.setVertexBuffer(0, ibSmall); drawCells(r, Wd.small.start, Wd.small.lo, Wd.small.hi, 1.5, false, 6, 0, 70);
  r.setPipeline(pSurf); r.draw(4);
  r.setPipeline(pBack); r.draw(4);
  // what is see-through, over all of that
  for (let i = 0; i < GLASS.length; i++) {
    const k = GLASS[i]; if (!k.n) continue;
    r.setPipeline(k.pipe); r.setVertexBuffer(0, vbMesh); r.setVertexBuffer(1, k.buf); r.drawIndexed(k.m.ib.length, k.n, k.m.i0, k.m.v0, 0);
  }
  // sprites, where the era has any
  if (nBub) { r.setPipeline(pBub); r.setVertexBuffer(0, ibBubbles); r.draw(4, nBub); }
  if (nGl) { r.setPipeline(pGl); r.setVertexBuffer(0, ibGl); r.draw(4, nGl); }
  if (nSnow) { r.setPipeline(pSnow); r.setVertexBuffer(0, ibSnowB); r.draw(4, nSnow); }
  r.end();
  // light shafts
  r = e.beginRenderPass(passRays); r.setPipeline(pRays); r.setBindGroup(0, bgRays); r.draw(3); r.end();
  r = e.beginRenderPass(passBlur); r.setPipeline(pRB); r.setBindGroup(0, bgBlur); r.draw(3); r.end();
  // bloom
  for (let i = 0; i < bloomPass.length; i++) {
    r = e.beginRenderPass(bloomPass[i]); r.setPipeline(i === 0 ? pDown0 : i < NB ? pDown : pUp); r.setBindGroup(0, bloomBG[i]); r.draw(3); r.end();
  }
  // composite
  passPost.colorAttachments[0].view = ctx.getCurrentTexture().createView();
  r = e.beginRenderPass(passPost); r.setPipeline(pPost); r.setBindGroup(0, bgPost); r.draw(3); r.end();
  if (slot) { e.resolveQuerySet(qs, 0, 2, qResolve, 0); e.copyBufferToBuffer(qResolve, 0, slot.b, 0, 16); }
  submitList[0] = e.finish();
  Q.submit(submitList);
  if (slot) { slot.busy = true; slot.b.mapAsync(GPUMapMode.READ).then(slot.done); }
}

// CS[j] = distance to the rock (metres, < 0 in water) at the camera + CE[3j..3j+2]: the camera, then ±0.375 m on
// each axis for the gradient
const CE = new Float64Array([0, 0, 0, .375, 0, 0, -.375, 0, 0, 0, .375, 0, 0, -.375, 0, 0, 0, .375, 0, 0, -.375]), CS = new Float64Array(7);
const cv = (x, y, z) => { const b = CI[(x >> 2) + CN * ((y >> 2) + NY / 4 * (z >> 2))]; return b > 1 ? CG[b * 64 - 128 + (x & 3) + 4 * (y & 3) + 16 * (z & 3)] : b * 254 - 127; };
function sd(j) {
  const x = (F[CX] + CE[j * 3] - OX) / VS - CO, y = (F[CY] + CE[j * 3 + 1] - OY) / VS, z = (F[CZ] + CE[j * 3 + 2] - OZ) / VS - CO;
  const ix = x | 0, iy = y | 0, iz = z | 0, u = x - ix, v = y - iy, a = cv(ix, iy, iz), b = cv(ix, iy + 1, iz), c = cv(ix, iy, iz + 1), d = cv(ix, iy + 1, iz + 1);
  const p = a + (cv(ix + 1, iy, iz) - a) * u, q = b + (cv(ix + 1, iy + 1, iz) - b) * u, r = c + (cv(ix + 1, iy, iz + 1) - c) * u, s = d + (cv(ix + 1, iy + 1, iz + 1) - d) * u;
  const e = p + (q - p) * v; CS[j] = (e + (r + (s - r) * v - e) * (z - iz)) / 127;
}
// Moves the camera by F[MX..MZ] in steps shorter than its radius (CR for a diver, times the size of the player F[PS]:
// so it can't pass through thin rock), pushing it back out after each step and dropping velocity into the rock, so it
// slides along. A small player swims faster than its size says (SIZES below), so a frame takes more steps for it: about
// 4 for a fish and 13 for a shrimp at full speed, each a few reads of the collision field.
const CR = 0.5;
function collide() {
  const cr = CR * F[PS], n = floor(sqrt(F[MX] * F[MX] + F[MY] * F[MY] + F[MZ] * F[MZ]) / (0.8 * cr)) + 1;
  for (let i = 0; i < n; i++) {
    F[CX] += F[MX] / n; F[CY] += F[MY] / n; F[CZ] += F[MZ] / n;
    for (let k = 0; k < 2; k++) {
      sd(0); const s = CS[0] + cr; if (s <= 0) break;
      for (let j = 1; j < 7; j++) sd(j);
      let gx = CS[1] - CS[2], gy = CS[3] - CS[4], gz = CS[5] - CS[6]; const l = sqrt(gx * gx + gy * gy + gz * gz);
      if (l < 0.075) break; // flat: deep in rock
      gx /= l; gy /= l; gz /= l; const vn = F[VX] * gx + F[VY] * gy + F[VZ] * gz;
      F[CX] -= gx * s; F[CY] -= gy * s; F[CZ] -= gz * s;
      if (vn > 0) { F[VX] -= gx * vn; F[VY] -= gy * vn; F[VZ] -= gz * vn; }
    }
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const dtr = now - F[LAST]; F[LAST] = now;
  let dt = dtr / 1000; if (dt > 0.1) dt = 0.1;
  // Dynamic resolution for 60 fps: every second (0.4 s behind the menu) scale the load by k
  if (dtr < 1e3 && (dynT += dtr) > 0 && (dynN++, dynT > (menu ? 400 : 1000))) {
    const a = dynT / dynN, g = dynGN ? dynG / dynGN : 0; let k = 1;
    // with GPU timing: keep it between 9.8 and 13.6 ms
    if (g) { if (g > 13.6 || g < 9.8) k = 11.7 / g; }
    // without: slow for two periods in a row means fewer pixels, and twice as long before trying to go back up
    else if (a > 17.6) { dynOk = 0; if (++dynBad > 1) { k = 15 / a; dynBad = 0; dynWait = min(dynWait * 2, 60); } }
    // at the display's rate there is no telling if there is room, so try a little more now and then
    else { dynBad = 0; if (a < 12.5) k = 15 / a; else if (++dynOk > dynWait) { k = 1.17; dynOk = 0; } }
    k = k < 0.5 ? 0.5 : k > 1.7 ? 1.7 : k; const top = min(PIXMAX, DW * DH), mid = max(top / 2, PIXMIN), was = pix + det;
    // too slow: pixels down to `mid` first, then draw distance, then the remaining pixels; faster goes back the same way
    if (k < 1 ? pix > mid || det <= DETMIN : pix < mid || det >= 1) {
      const end = k < 1 ? (det > DETMIN ? mid : PIXMIN) : det < 1 ? mid : top;
      pix *= k; if (k < 1 ? pix < end : pix > end) pix = end;
    } else { det *= sqrt(k); det = det < DETMIN ? DETMIN : det > 1 ? 1 : det; }
    if (was !== pix + det) keep('abyssal', [pix < top ? pix | 0 : '', det]); // nothing kept at full resolution
    dynN = dynT = dynG = dynGN = 0; resize();
  }
  F[TIME] += dt;
  {
    // touch: holding the finger away from where it went down keeps turning, like a joystick
    if (tId >= 0) {
      const tr = 4 / (innerWidth < innerHeight ? innerWidth : innerHeight); let jx = (tx - tx0) * tr, jy = (ty - ty0) * tr;
      jx = jx > 1 ? 1 : jx < -1 ? -1 : jx; jy = jy > 1 ? 1 : jy < -1 ? -1 : jy;
      lkx += jx * 1.5 * dt; lky += jy * dt;
    }
    // mouse look through two cascaded low-pass stages
    const kq = 1 - exp(-dt * 30); lkx += mdx * 0.0022; lky += mdy * 0.0022; mdx = 0; mdy = 0;
    const ax = lkx * kq, ay = lky * kq; lkx -= ax; lky -= ay; l2x += ax; l2y += ay;
    const dyw = l2x * kq, dpt = l2y * kq; l2x -= dyw; l2y -= dpt;
    const yaw = F[YAW] + dyw; let pitch = F[PIT] - dpt; pitch = pitch < -1.55 ? -1.55 : pitch > 1.55 ? 1.55 : pitch;
    const sp = (ks || tN > 1 ? 26 : 7) * F[PV], k = 1 - exp(-dt * 4.5), mf = tId >= 0 ? 0.7 : kf - kb, mr = kr - kl, mu = ku - kd, cp = cos(pitch), sy = sin(yaw), cw = cos(yaw);
    const vx = F[VX] + ((sy * cp * mf + cw * mr) * sp - F[VX]) * k, vy = F[VY] + ((sin(pitch) * mf + mu) * sp - F[VY]) * k, vz = F[VZ] + ((-cw * cp * mf + sy * mr) * sp - F[VZ]) * k;
    let x = F[CX] + vx * dt, y = F[CY] + vy * dt, z = F[CZ] + vz * dt;
    if (EBOX) { const u = (x - EBOX[0]) / EBOX[2], v = (z - EBOX[1]) / EBOX[3], q = sqrt(sqrt(u * u * u * u + v * v * v * v)); if (q > 1) { x = EBOX[0] + (x - EBOX[0]) / q; z = EBOX[1] + (z - EBOX[1]) / q; } }
    else { const rad = sqrt(x * x + z * z); if (rad > EDGE) { x *= EDGE / rad; z *= EDGE / rad; } }
    y = y < BOTTOM ? BOTTOM : y > TOP ? TOP : y;
    F[YAW] = yaw; F[PIT] = pitch; F[VX] = vx; F[VY] = vy; F[VZ] = vz; F[MX] = x - F[CX]; F[MY] = y - F[CY]; F[MZ] = z - F[CZ];
    collide();
  }
  render();
  zoo();
  if (hud) {
    hN++; if (dtr > hMax) hMax = dtr; if (dtr < hMin) hMin = dtr; if (dtr > hPer * 1.5) { hLate++; hTot++; }
    F[HUDT] += dtr / 1000;
    if (F[HUDT] > 0.5) { info.textContent = `${(hN / F[HUDT]).toFixed(0)} fps  ·  worst frame ${hMax.toFixed(1)} ms  ·  late frames ${hLate} (total ${hTot})  ·  GPU ${F[GPU].toFixed(2)} ms  ·  ${W}x${H} (${W * 100 / DW | 0}%)`; F[HUDT] = 0; hPer = hMin; hN = 0; hMax = 0; hMin = 1e9; hLate = 0; }
  }
}

// ---------------------------------------------------------------- the size of the player (docs/briefs/scale.md)
// Diver, fish or shrimp: one factor for how far the camera keeps from rock (collide) and for what is cut off in front
// of it (the near plane in render). Nothing else changes: the world, the haze, the light, the swim limits and the
// reach of the zoo are the same at every size. The key C goes round the three, a label names the new size for two
// seconds, and the browser remembers it (quality.js).
// The speed (frame) has a factor of its own, the third number of a size: a fish and a shrimp swim much faster than a
// tenth and a hundredth of a diver (2.45 and 0.84 m a second, 9.1 and 3.1 with Shift). That is not how fast such a
// swimmer would be: at its true speed the way from one garden to the next takes minutes (Mario, 2026-11-17).
// A camera without a body sees the same from the same spot at every size: so on shrinking the player moves towards
// what it looks at, until that is as many times nearer as the player is smaller. What it looked at is then that many
// times larger on the screen, as it would be for a small swimmer. On growing it moves back the same way, as far as the
// water behind it lets it (at most 8 m)
const SIZES = [[1, 'Diver · 1.8 m', 1], [0.1, 'Fish · 18 cm', 0.35], [0.01, 'Shrimp · 1.8 cm', 0.12]], sizeTag = $('u');
let psz = PSZ, sizeT = 0;
F[PS] = SIZES[psz][0]; F[PV] = SIZES[psz][2];
// the distance to rock at a point (metres, below 0 in water), from the field of the collision
const rockAt = (x, y, z) => { const a = F[CX], b = F[CY], c = F[CZ]; F[CX] = x; F[CY] = y; F[CZ] = z; sd(0); F[CX] = a; F[CY] = b; F[CZ] = c; return CS[0]; };
// how far ahead the player looks at something: the exhibit the hint names (zoo.js), else the first rock along the
// view, up to 40 m. 0: nothing in sight
const ahead = () => {
  if (zKind >= 0) return ZF[4];
  for (let t = 0.02; t < 40;) { const d = rockAt(F[CX] + F[FX] * t, F[CY] + F[FY] * t, F[CZ] + F[FZ] * t); if (d > -0.01) return t; t += d < -0.06 ? -d * 0.8 : 0.04; }
  return 0;
};
// moves the camera up to `want` metres along the view (back where `want` is below 0), stopping where the rock would
// come nearer than `room`
const glide = (want, room) => {
  const dir = want < 0 ? -1 : 1, n = abs(want);
  let s = 0; while (s < n && rockAt(F[CX] + F[FX] * dir * (s + 0.01), F[CY] + F[FY] * dir * (s + 0.01), F[CZ] + F[FZ] * dir * (s + 0.01)) < -room) s += 0.01;
  F[CX] += F[FX] * dir * s; F[CY] += F[FY] * dir * s; F[CZ] += F[FZ] * dir * s;
};
const grow = () => {
  const t = ahead(), was = F[PS];
  psz = (psz + 1) % 3; F[PS] = SIZES[psz][0]; F[PV] = SIZES[psz][2]; keep('abyssalSize', psz);
  sizeTag.textContent = SIZES[psz][1]; sizeTag.className = 'on'; clearTimeout(sizeT); sizeT = setTimeout(() => { sizeTag.className = ''; }, 2000);
  const k = F[PS] / was; F[VX] = F[VY] = F[VZ] = 0;
  if (t > 0) glide(k < 1 ? t * (1 - k) : -min(t * (k - 1), 8), CR * F[PS]);
  // Grown next to rock, the camera is pushed out until it has its room again (a jump is fine), and never left inside
  for (let i = 0; i < 40; i++) { F[MX] = F[MY] = F[MZ] = 0; collide(); sd(0); if (CS[0] + CR * F[PS] < 1e-3) break; }
  for (let i = 0; i < 300; i++) { sd(0); if (CS[0] < -0.01) break; F[CY] += 0.1; }
};

// ---------------------------------------------------------------- input
const key = (e, v) => {
  switch (e.code) {
    case 'KeyW': kf = v; break; case 'KeyS': kb = v; break; case 'KeyA': kl = v; break; case 'KeyD': kr = v; break;
    case 'KeyE': ku = v; break; case 'KeyQ': kd = v; break; case 'ShiftLeft': case 'ShiftRight': ks = v; break;
    default: if (v && !e.repeat) {
      if (e.code === 'KeyH') { hud = !hud; hTot = 0; hPer = 1e9; info.textContent = ''; }
      else if (e.code === 'KeyM') mute();
      else if (e.code === 'Escape') ui(true);
      else if (e.code === 'Space') zooKey();
      else if (e.code === 'KeyC') grow();
    }
  }
};
// behind the menu only the stats and mute keys work
addEventListener('keydown', (e) => { if (menu && e.code !== 'KeyH' && e.code !== 'KeyM') return; sound(); key(e, 1); });
addEventListener('keyup', (e) => key(e, 0));
const release = () => { kf = kb = kl = kr = ku = kd = ks = 0; tId = -1; tN = 0; };
const capture = () => { sound(); const p = canvas.requestPointerLock({ unadjustedMovement: true }); if (p && p.catch) p.catch(() => canvas.requestPointerLock()).catch(() => 0); };
// A click on the scene captures the mouse and reads the card like Space does. Not a click that a touch left behind:
// a tap on the hint or the card ends as a click on the scene when they have gone by the time the finger lifts
canvas.addEventListener('click', (e) => { if (e.pointerType !== 'touch') { capture(); zooKey(); } });
addEventListener('mousemove', (e) => { if (document.pointerLockElement === canvas) { mdx += e.movementX; mdy += e.movementY; } });
addEventListener('blur', release);
const touch = (e) => {
  e.preventDefault(); sound(); tN = e.touches.length;
  let f = null, first = false; for (let i = 0; i < tN; i++) if (e.touches[i].identifier === tId) f = e.touches[i];
  if (!f) { tId = -1; if (tN) { f = e.touches[0]; tId = f.identifier; first = true; } }
  if (f) {
    // the touch axes turn with the page when it lies on its side
    const x = rot.matches ? f.clientY : f.clientX, y = rot.matches ? -f.clientX : f.clientY, s = 1100 / min(innerWidth, innerHeight);
    if (first) { tx0 = x; ty0 = y; } else { mdx += (x - tx) * s; mdy += (y - ty) * s; } // the view follows the finger at once
    tx = x; ty = y;
  }
};
for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) canvas.addEventListener(n, touch, { passive: false });

// ---------------------------------------------------------------- menu
// The scene keeps rendering (blurred by CSS) behind the menu. Esc, losing the mouse or the corner button open it.
let menu = true;
const bDive = $('d');
const ui = (m) => {
  if (dead) return;
  menu = m; body.className = m ? 'm' : document.pointerLockElement ? 'g p' : 'g';
  // focus the dive button so Enter works (delayed: it can't take focus while still hidden)
  if (m) { release(); zooOff(); setTimeout(() => menu && bDive.focus(), 100); } else document.activeElement.blur();
};
const go = () => {
  sound(); ui(false); bDive.textContent = 'Resume';
  // phones: go fullscreen and ask for landscape; where that is refused the CSS rotation still applies
  if (mob) document.documentElement.requestFullscreen?.()?.then(() => screen.orientation.lock('landscape')).catch(() => 0);
  if (!mob) capture();
};
bDive.onclick = go; $('o').onclick = () => ui(true);
document.addEventListener('pointerlockchange', () => ui(!document.pointerLockElement));

// draw the first frame and wait for the GPU to finish it (pipelines get compiled on first use) before the reveal
lookAt(...VIEWS[0]);
await say(ERA.load[4], 1, 400);
render(); await Q.onSubmittedWorkDone();
ui(true);
requestAnimationFrame((t) => { F[LAST] = t; requestAnimationFrame(frame); });
