// The gate pictures of ONE individual of a kind that stands still (quality-gate.md, step 2): body, head, diver,
// skin, and one picture of the field it stands in. turntable.mjs --qa cannot do this for something that stands: the
// zoo of an era gives such an exhibit one place over a whole patch of floor, not one line per individual, so its
// pictures frame the patch, and for an upright thing its "head" view aims past the animal. This tool reads the
// instances of the kinds the caller names and frames one of them.
//   node tools/standqa.mjs <era> <zoo id> --mat <n> [--tag <name>] [--at <x,z>] [--pick <n>] [--time <s>]
//                          [--fill <share>] [--field <m>] [--list]
// THIS RENDERS THE 3D SCENE: it needs the graphics card. Look at `node tools/chrome.mjs status` first.
// --mat:   the material number of the kind in the era's LOOK.mats (one number). That is what says which instances
//          are this exhibit: 5 and 6 are the two sea lilies of the Ordovician, 4 its horn coral.
// --tag:   what the pictures are called, default the material number: <tag>-body.png and so on.
// --at:    the individual nearest to this point instead of the one nearest to the first test pose.
// --pick:  the individual with this number in the list the tool prints.
// --fill:  the share of the picture's height the animal spans in body.png, default 0.9.
// --field: how far away the picture of the field is taken, default 3 m.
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
const pick = opt('--pick') === null ? null : +opt('--pick'), list = args.includes('--list');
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
const inpage = (mat) => {
  // every instance of a solid kind whose material is mat: where it stands, its scale and its turn, and from its
  // mesh how high it is, where the crown of it is (aux above .5) and where the middle of its stem is
  const qrot = (q, v) => {
    const tx = 2 * (q[1] * v[2] - q[2] * v[1]), ty = 2 * (q[2] * v[0] - q[0] * v[2]), tz = 2 * (q[0] * v[1] - q[1] * v[0]);
    return [v[0] + q[3] * tx + q[1] * tz - q[2] * ty, v[1] + q[3] * ty + q[2] * tx - q[0] * tz, v[2] + q[3] * tz + q[0] * ty - q[1] * tx];
  };
  const shape = (k) => {
    const f = new Float32Array(k.m.vb), s = new Int8Array(k.m.vb), nv = k.m.nv;
    let lo = 1e9, hi = -1e9, cx = 0, cy = 0, cz = 0, cn = 0, sy = 0, sn = 0, wide = 0;
    for (let v = 0; v < nv; v++) {
      const x = f[v * 4], y = f[v * 4 + 1], z = f[v * 4 + 2], a = s[v * 16 + 15] / 127;
      if (y < lo) lo = y; if (y > hi) hi = y;
      if (a > 0.5) { cx += x; cy += y; cz += z; cn++; }
      if (a > 0.12 && a < 0.45) { sy += y; sn++; }
    }
    for (let v = 0; v < nv; v++) { const a = s[v * 16 + 15] / 127; if (a > 0.5) wide = Math.max(wide, Math.hypot(f[v * 4] - cx / cn, f[v * 4 + 2] - cz / cn)); }
    return { lo, hi, crown: cn ? [cx / cn, cy / cn, cz / cn] : [0, hi, 0], stemY: sn ? sy / sn : (lo + hi) / 2, wide: wide * 2, nv, tris: k.m.ib.length / 3 };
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
        o.push({ n: o.length, kind: j, x: a[0], y: a[1], z: a[2], sc, H: (sh.hi - sh.lo) * sc,
          crown: [a[0] + cr[0], a[1] + cr[1], a[2] + cr[2]], stemY: a[1] + sh.stemY * sc, wide: sh.wide * sc, nv: sh.nv, tris: sh.tris });
      }
    }
    return o;
  };
  const rock = (p) => { const s = [F[CX], F[CY], F[CZ]]; [F[CX], F[CY], F[CZ]] = p; sd(0); [F[CX], F[CY], F[CZ]] = s; return CS[0]; };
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
await c.w(`ui(false); body.className = 'g p'; frame = () => {}; F[TIME] = ${time}; pix = PIXMAX; det = 1; dynT = -Infinity; resize(); zooOff(); window.__sq = (${inpage})(${mat}); 0`);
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
L.sort((a, b) => Math.hypot(a.x - ref[0], a.z - ref[1]) - Math.hypot(b.x - ref[0], b.z - ref[1]));
L.forEach((q, i) => { q.n = i; });
for (const q of L.slice(0, 10)) console.log(`  ${String(q.n).padStart(4)}  kind ${q.kind}  at ${m3([q.x, q.y, q.z])}  ${cm(q.H)} high, crown ${cm(q.wide)} across, ${q.nv} vertices, ${q.tris} triangles`);
if (list) await end(0);
const e = pick !== null ? L.find((q) => q.n === pick) : L[0];
if (!e) await end(1, `material ${mat}: ${L.length} of it, none has the number ${pick}`);
console.log(`this one: number ${e.n}, ${cm(e.H)} high at ${m3([e.x, e.y, e.z])}`);

// the sun's side, so that the pictures show the lit side
const sun = Array.isArray(I.sun) ? unit([I.sun[0], 0, I.sun[2]]) : [1, 0, 0];
// three quarters towards the sun: a thing that stands upright under a high sun shows its lit face only
// to a camera on the sun's side (seen across the sun its whole side is in its own shade)
const side = unit([sun[0] * 0.8 + sun[2] * 0.6, 0, sun[2] * 0.8 - sun[0] * 0.6]);
const qps = (dist) => [1, 0.1, 0.01].find((q) => I.near * q <= dist / 5) || 0.01;
const qaF = (f) => outFile('qa', era, `${id}/${tag}-${f}`);
// a square picture: a thing that stands upright fills a wide one only in its middle
const box = Math.min(ph, 1100), clip = { x: (pw - box) >> 1, y: (ph - box) >> 1, width: box, height: box };
const shot = async (f, p, t) => {
  let q = p.slice();
  for (let i = 0; i < 12 && (await tt(`rock(${js(q)})`)) > -0.12; i++) q = add(q, [0, 1, 0], 0.08);
  await tt(`cam(${qps(len(add(q, t, -1)))}, ${js(q)}, ${js(t)})`);
  await tt(`draw(${time})`); await sleep(360); await c.shot(qaF(f), clip);
  console.log(`${f} from ${cm(len(add(q, t, -1)))} at ${m3(q)}`);
};
// body: the whole animal, from the side, filling `fill` of the picture's height
const foot = [e.x, e.y, e.z], tB = [e.x, e.y + e.H * 0.5, e.z];
const dB = e.H / (2 * I.tanh * fill);
await shot('body.png', add(add(tB, side, dB * 0.96), [0, 1, 0], dB * 0.1), tB);
// head: the crown, from the side and a little above, so that the bowl of the arms is seen
const dH = Math.max(e.wide, e.H * 0.3) / (2 * I.tanh * 0.62);
await shot('head.png', add(add(e.crown, side, dH * 0.82), [0, 1, 0], dH * 0.5), e.crown);
// diver: from 1 m, a little above, as a diver meets it, aimed at the crown
const tD = [e.x + (e.crown[0] - e.x) * 0.8, e.y + e.H * 0.72, e.z + (e.crown[2] - e.z) * 0.8];
await shot('diver.png', add(add(tD, side, 0.95), [0, 1, 0], 0.3), tD);
// skin: the stem and the cup from close up, where the relief of the surface shows
const tS = [e.x + (e.crown[0] - e.x) * 0.45, e.stemY + (e.crown[1] - e.stemY) * 0.5, e.z + (e.crown[2] - e.z) * 0.45];
const dS = Math.max(0.1, e.H * 0.14);
await shot('skin.png', add(add(tS, side, dS * 0.92), [0, 1, 0], dS * 0.3), tS);
// foot: where it meets the ground, from close up and a little above
const tF = [e.x, e.y + 0.008, e.z];
await shot('foot.png', add(add(tF, side, 0.2), [0, 1, 0], 0.055), tF);
// field: the meadow it stands in, from `field` metres and the height of a diver's eye over the mud
await shot('field.png', add(add(foot, side, field), [0, 1, 0], 1.5), [e.x, e.y + e.H * 0.6, e.z]);
console.log('pictures in ' + qaF('').replace(/-$/, ''));
await end(0);
