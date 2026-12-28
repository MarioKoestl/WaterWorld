// The gate pictures of ONE individual of a kind that stands still (quality-gate.md, step 2): body, head, diver,
// skin, and one picture of the field it stands in. turntable.mjs --qa cannot do this for something that stands: the
// zoo of an era gives such an exhibit one place over a whole patch of floor, not one line per individual, so its
// pictures frame the patch, and for an upright thing its "head" view aims past the animal. This tool reads the
// instances of the kinds the caller names and frames one of them.
//   node tools/standqa.mjs <era> <zoo id> --mat <n> [--tag <name>] [--at <x,z>] [--pick <n>] [--time <s>]
//                          [--fill <share>] [--field <m>] [--diver <m>] [--crown <lo,hi>] [--skin <m>] [--list]
// THIS RENDERS THE 3D SCENE: it needs the graphics card. Look at `node tools/chrome.mjs status` first.
// --mat:   the material number of the kind in the era's LOOK.mats (one number). That is what says which instances
//          are this exhibit: 5 and 6 are the two sea lilies of the Ordovician, 4 its horn coral.
// --tag:   what the pictures are called, default the material number: <tag>-body.png and so on.
// --at:    the individual nearest to this point instead of the one nearest to the first test pose.
// --pick:  the individual with this number in the list the tool prints.
// --kind:  only the individuals of this kind, as the list names it. One exhibit may be several kinds (the four
//          growth forms of a moss animal colony), and the rarer of them are not among the ten nearest.
// --fill:  the share of the picture's height the animal spans in body.png, default 0.8.
// --diver: from how far the diver's picture is taken. The default follows the size of the thing, 0.3 to 1 m: at
//          1 m a 3 cm shell is a speck, and the gate asks for an animal that fills a quarter of the picture.
// --crown: which band of the aux is the part head.png and skin.png aim at, default 0.5,1. It is the detailed part
//          of the thing: the crown of a sea lily, the polyp of a horn coral (-1,-0.66), the beak of a shell.
// --skin: from how far the skin picture is taken, counted from the middle of the thing. The default (0.14 of its
// size) suits a stem; for a dome or a lump give a little more than half its width, or the camera is inside it.
// --field: how far away the picture of the field is taken, default 3 m.
// --pitch: how far above the horizon the camera of body.png, head.png, skin.png and foot.png stands, in degrees.
//          The default follows the shape: something upright is seen from near its own height, something that lies
//          flat (a lamp shell) from well above, or its picture is a sliver seen edge on.
// --list:  only the list of the ten individuals nearest the point, no pictures.
// Output: tools/out/qa/<era>/<zoo id>/<tag>-body.png, -head.png, -diver.png, -skin.png, -field.png
import { connect, sleep, outFile } from './cdp.mjs';
import { needCard } from './card.mjs';
import { harness, guardBuild } from './harness.mjs';
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2), opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
const plain = args.filter((a, i) => !a.startsWith('--') && !/^--(?!list$|mock$)/.test(args[i - 1] || ''));
const [era, id] = plain;
const mat = +(opt('--mat') || 0), tag = opt('--tag') || 'm' + mat, time = +(opt('--time') || 20);
const fill = +(opt('--fill') || 0.8), field = +(opt('--field') || 3);
const near = opt('--at') ? opt('--at').split(',').map(Number) : null;
const crown = (opt('--crown') || '0.5,1').split(',').map(Number);
const onlyKind = opt('--kind') === null ? null : +opt('--kind');
const diverAt = opt('--diver') ? +opt('--diver') : 0;
const pick = opt('--pick') === null ? null : +opt('--pick'), list = args.includes('--list');
const pitchOpt = opt('--pitch') === null ? null : +opt('--pitch') * Math.PI / 180;
if (!era || !id || !opt('--mat')) { console.log('usage: node tools/standqa.mjs <era> <zoo id> --mat <n> [--tag <name>] [--at <x,z>] [--pick <n>] [--list]'); process.exit(1); }
guardBuild(era);

// the test page of harness.mjs, plus the instances of the solid kinds, which main.js lets go of after it has put
// them on the graphics card
const page = harness(era);
const MARK = 'const Wd = tools.finish();';
let h = readFileSync(page, 'utf8');
if (h.split(MARK).length !== 2) { console.error('the marker of harness.mjs was not found in ' + page); process.exit(1); }
h = h.replace(MARK, () => MARK + ' window.__inst = KINDS.map((k) => (k.solid ? { data: k.data, n: k.n } : null));');
const out = page.replace(/-test\.html$/, '-standqa.html');
writeFileSync(out, h);

// What runs inside the test page. It knows no era: the instances come from window.__inst, the meshes from KINDS.
const inpage = (mat, cl, ch) => {
  // every instance of a solid kind whose material is mat: where it stands, its scale and its turn, and from its
  // mesh how large it is, where the middle of it lies, where its crown is (the vertices whose aux lies between cl
  // and ch) and where the middle of its stem is
  const qrot = (q, v) => {
    const tx = 2 * (q[1] * v[2] - q[2] * v[1]), ty = 2 * (q[2] * v[0] - q[0] * v[2]), tz = 2 * (q[0] * v[1] - q[1] * v[0]);
    return [v[0] + q[3] * tx + q[1] * tz - q[2] * ty, v[1] + q[3] * ty + q[2] * tx - q[0] * tz, v[2] + q[3] * tz + q[0] * ty - q[1] * tx];
  };
  const shape = (k) => {
    const f = new Float32Array(k.m.vb), s = new Int8Array(k.m.vb), nv = k.m.nv;
    let lo = 1e9, hi = -1e9, cx = 0, cy = 0, cz = 0, cn = 0, sy = 0, sn = 0, wide = 0;
    const bl = [1e9, 1e9, 1e9], bh = [-1e9, -1e9, -1e9];
    for (let v = 0; v < nv; v++) {
      const x = f[v * 4], y = f[v * 4 + 1], z = f[v * 4 + 2], a = s[v * 16 + 15] / 127;
      for (let c = 0; c < 3; c++) { const p = f[v * 4 + c]; if (p < bl[c]) bl[c] = p; if (p > bh[c]) bh[c] = p; }
      if (y < lo) lo = y; if (y > hi) hi = y;
      if (a >= cl && a <= ch) { cx += x; cy += y; cz += z; cn++; }
      if (a > 0.12 && a < 0.45) { sy += y; sn++; }
    }
    for (let v = 0; v < nv; v++) { const a = s[v * 16 + 15] / 127; if (a >= cl && a <= ch) wide = Math.max(wide, Math.hypot(f[v * 4] - cx / cn, f[v * 4 + 2] - cz / cn)); }
    // size is the largest measure of the thing, not its height: what lies flat on the mud (a lamp shell) or on
    // its side (a horn coral) has to be framed by its length, or every picture of it is taken from a centimetre
    const size = Math.max(bh[0] - bl[0], bh[1] - bl[1], bh[2] - bl[2]);
    return { lo, hi, size, ctr: [(bl[0] + bh[0]) / 2, (bl[1] + bh[1]) / 2, (bl[2] + bh[2]) / 2],
      crown: cn ? [cx / cn, cy / cn, cz / cn] : [0, hi, 0], stemY: sn ? sy / sn : (lo + hi) / 2, wide: wide * 2, nv, tris: k.m.ib.length / 3 };
  };
  const all = () => {
    const o = [];
    for (let j = 0; j < KINDS.length; j++) {
      const k = KINDS[j], d = window.__inst[j];
      if (!k.solid || !d || !d.n) continue;
      if (Math.abs(d.data[8] - mat) > 0.4) continue;
      const sh = shape(k);
      for (let i = 0; i < d.n; i++) {
        const a = d.data.subarray(i * 12, i * 12 + 12), sc = a[3], q = [a[4], a[5], a[6], a[7]];
        const cr = qrot(q, [sh.crown[0] * sc, sh.crown[1] * sc, sh.crown[2] * sc]);
        const ct = qrot(q, [sh.ctr[0] * sc, sh.ctr[1] * sc, sh.ctr[2] * sc]);
        o.push({ n: o.length, kind: j, x: a[0], y: a[1], z: a[2], sc, H: (sh.hi - sh.lo) * sc, size: sh.size * sc,
          ctr: [a[0] + ct[0], a[1] + ct[1], a[2] + ct[2]],
          crown: [a[0] + cr[0], a[1] + cr[1], a[2] + cr[2]], stemY: a[1] + sh.stemY * sc, wide: sh.wide * sc, nv: sh.nv, tris: sh.tris });
      }
    }
    return o;
  };
  // how near the rock is at a place, measured at the size of the player the picture is taken at: the collision
  // field of a diver keeps 12 cm from the mud, which would lift every picture of a 4 cm shell to above it
  const rock = (p, ps) => { const s = [F[CX], F[CY], F[CZ]], o = F[PS]; F[PS] = ps; [F[CX], F[CY], F[CZ]] = p; sd(0); F[PS] = o; [F[CX], F[CY], F[CZ]] = s; return CS[0]; };
  const cam = (ps, p, t) => { F[PS] = ps; lookAt(...p, ...t); F[VX] = F[VY] = F[VZ] = 0; return 0; };
  const draw = async (T) => { F[TIME] = T; zooOff(); render(); render(); await Q.onSubmittedWorkDone(); return 0; };
  return { all, rock, cam, draw, tanh: TANH, near: NEAR, sun: ERA.sun, views: ERA.views, nv: KINDS.map((k) => k.m && k.m.nv) };
};

await needCard();
const c = await connect();
await c.desktop();
if (args.includes('--mock')) await c.mock();
await c.open(out); await sleep(500); await c.loaded();
const js = JSON.stringify, tt = (call) => c.w('__sq.' + call);
const end = async (code, say) => { if (say) console.log(say); const logs = c.news(); console.log(logs.length ? 'console:\n' + logs.join('\n') : 'console: no messages'); await c.done(); process.exit(code); };
await c.w(`ui(false); body.className = 'g p'; frame = () => {}; F[TIME] = ${time}; pix = PIXMAX; det = 1; dynT = -Infinity; resize(); zooOff(); window.__sq = (${inpage})(${mat}, ${crown[0]}, ${crown[1]}); 0`);
const I = await c.ev('({ tanh: __sq.tanh, near: __sq.near, sun: __sq.sun, views: __sq.views })');
await sleep(2600);
const [pw, ph] = await c.ev('[innerWidth, innerHeight]');
console.log('canvas', pw + 'x' + ph);

const add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), len = (a) => Math.hypot(...a), unit = (a) => a.map((v) => v / len(a));
const cm = (m) => (m >= 0.995 ? m.toFixed(2) + ' m' : (m * 100).toFixed(1) + ' cm');
const m3 = (v) => v.map((x) => x.toFixed(2)).join(' ');
const L = await tt('all()');
if (!L.length) await end(1, `no instance of a solid kind of ${era} has material ${mat}`);
const ref = near || [I.views[0][0], I.views[0][2]];
if (onlyKind !== null) { const K = L.filter((q) => q.kind === onlyKind); if (!K.length) await end(1, `no instance of kind ${onlyKind} has material ${mat}`); L.length = 0; L.push(...K); }
L.sort((a, b) => Math.hypot(a.x - ref[0], a.z - ref[1]) - Math.hypot(b.x - ref[0], b.z - ref[1]));
L.forEach((q, i) => { q.n = i; });
const byKind = new Map();
for (const q of L) byKind.set(q.kind, (byKind.get(q.kind) || 0) + 1);
console.log(`material ${mat}: ${L.length} of them, by kind ` + [...byKind].sort((x, y) => x[0] - y[0]).map(([k, n]) => k + ":" + n).join(" "));
for (const q of L.slice(0, 10)) console.log(`  ${String(q.n).padStart(4)}  kind ${q.kind}  at ${m3([q.x, q.y, q.z])}  ${cm(q.size)} large, ${cm(q.H)} high, crown ${cm(q.wide)} across, ${q.nv} vertices, ${q.tris} triangles`);
if (list) await end(0);
const e = pick !== null ? L.find((q) => q.n === pick) : L[0];
if (!e) await end(1, `material ${mat}: ${L.length} of it, none has the number ${pick}`);
console.log(`this one: number ${e.n}, kind ${e.kind}, ${cm(e.size)} large and ${cm(e.H)} high at ${m3([e.x, e.y, e.z])}, ${e.nv} vertices`);

// the sun's side, so that the pictures show the lit side
const sun = Array.isArray(I.sun) ? unit([I.sun[0], 0, I.sun[2]]) : [1, 0, 0];
// three quarters towards the sun: a thing that stands upright under a high sun shows its lit face only
// to a camera on the sun's side (seen across the sun its whole side is in its own shade)
const side = unit([sun[0] * 0.8 + sun[2] * 0.6, 0, sun[2] * 0.8 - sun[0] * 0.6]);
const qps = (dist) => [1, 0.1, 0.01].find((q) => I.near * q <= dist / 5) || 0.01;
const qaF = (f) => outFile('qa', era, `${id}/${tag}-${f}`);
// a square picture: a thing that stands upright fills a wide one only in its middle
const box = Math.min(ph, 1100), clip = { x: (pw - box) >> 1, y: (ph - box) >> 1, width: box, height: box };
// the picture is a square cut out of the middle of the window, so it shows only box / ph of what the camera sees:
// without this every picture framed to fill it ran over its edges
const crop = ph / box;
const shot = async (f, p, t) => {
  let q = p.slice();
  const ps = qps(len(add(q, t, -1)));
  for (let i = 0; i < 12 && (await tt(`rock(${js(q)}, ${ps})`)) > -0.12 * ps; i++) q = add(q, [0, 1, 0], 0.08 * ps);
  await tt(`cam(${ps}, ${js(q)}, ${js(t)})`);
  await tt(`draw(${time})`); await sleep(360); await c.shot(qaF(f), clip);
  console.log(`${f} from ${cm(len(add(q, t, -1)))} at ${m3(q)}`);
};
// how far above the horizon the camera stands: a thing as high as it is wide is seen from near its own height,
// a flat one from well above
const pitch = pitchOpt === null ? 0.1 + 0.85 * Math.max(0, Math.min(1, 1.15 - e.H / Math.max(e.size, 1e-6))) : pitchOpt;
const eye = (t, d) => add(add(t, side, d * Math.cos(pitch)), [0, 1, 0], d * Math.sin(pitch));
console.log(`from ${(pitch * 180 / Math.PI).toFixed(0)} degrees above the horizon`);
// body: the whole animal, its largest measure filling `fill` of the picture
const foot = [e.x, e.y, e.z], tB = e.ctr;
const dB = e.size * crop / (2 * I.tanh * fill);
await shot('body.png', eye(tB, dB), tB);
// head: the crown, from the side and a little above, so that the bowl of the arms is seen
const dH = Math.max(e.wide, e.size * 0.3) * crop / (2 * I.tanh * 0.62);
await shot('head.png', eye(e.crown, dH), e.crown);
// diver: as a diver meets it, from a little above and from as far as its size allows (--diver)
const dv = diverAt || Math.min(1, Math.max(0.3, e.size * 7));
const tD = [e.x + (e.crown[0] - e.x) * 0.8, e.ctr[1] + e.H * 0.22, e.z + (e.crown[2] - e.z) * 0.8];
await shot('diver.png', add(add(tD, side, dv * 0.95), [0, 1, 0], dv * 0.32), tD);
// skin: the stem and the cup from close up, where the relief of the surface shows
const tS = [e.x + (e.crown[0] - e.x) * 0.45, e.stemY + (e.crown[1] - e.stemY) * 0.5, e.z + (e.crown[2] - e.z) * 0.45];
const dS = opt('--skin') ? +opt('--skin') : Math.max(0.035, e.size * 0.14) * crop;
await shot('skin.png', eye(tS, dS), tS);
// foot: where it meets the ground, from close up and a little above
const tF = [e.x, e.y + e.H * 0.1, e.z];
await shot('foot.png', eye(tF, Math.max(0.06, e.size * 1.25)), tF);
// field: the meadow it stands in, from `field` metres and the height of a diver's eye over the mud
await shot('field.png', add(add(foot, side, field), [0, 1, 0], 1.5), [e.x, e.ctr[1] + e.H * 0.2, e.z]);
console.log('pictures in ' + qaF('').replace(/-$/, ''));
await end(0);
