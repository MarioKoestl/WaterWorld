// A turntable of one exhibit of an era: one individual from nine sides, close enough to judge its shape. Eight views
// from where it spans a third of the picture's height, turned with the animal (front, rear, side, top, from below,
// and three from an angle), and one as a diver sees it from 2 m. They are the pictures for the visual critic's
// question: is this a solid animal or a flat cut-out, and from which views? kinds.mjs takes its picture from where the
// hint appears, which is too far for small kinds. The scene time is frozen, so the pictures can be repeated.
// The side and the angles show the side the sun shines on. A level view in which the ground hides the animal is
// taken from a little higher, and the tool says so. A stone or a plant in front of it the tool does not notice:
// look at the page, and take another individual (--pick) where one is in the way.
//   node tools/turntable.mjs <era> <zoo id> [name] [--page <test.html>] [--time <seconds>] [--pick <n>] [--at <x,z>] [--fill <share>] [--walk] [--list]
// THIS RENDERS THE 3D SCENE: it needs the graphics card. Look at `node tools/chrome.mjs status` first.
// zoo id: the id of an entry in the era's ZOO. name: the label of this run, default the era. Needs `npm run build:dev`
// and a running test Chrome.
// --page: a test page that exists already, in place of the one made from the era's dev page (for a saved older state).
// --time: the scene time, default 20.
// --pick: the individual with this number in the list the tool prints. Without it: of an animal the largest one, of
//         those that move and stand free (no other animal between it and the cameras) if there are such; of something
//         that stands the place nearest to the first test pose.
// --at:   the individual nearest to this point instead.
// --fill: the share of the picture's height it spans, default a third (0.5: half as far away).
// --walk: in addition eight consecutive pictures, 0.2 s of scene time apart, of angle-level and of diver.
// --list: only the list of all individuals (it loads the world, so it needs the card too), no pictures.
// --flip: its front is the other end of its line (for an exhibit whose line the zoo gives from head to tail).
// --swim: with --qa, two more pictures of an animal that leaves the ground now and then (a swimming burst), at
//         the top of the next burst of the chosen individual: swim-side.png from the side and swim-below.png
//         from below and behind, and eight swim-0..7.png from the side over --span seconds round that top, to
//         judge what the limbs do. For an animal that stays on the ground it says so and takes none.
// --feel: with --qa, eight pictures feel-0..7.png of the same individual while it walks (the moment it is
//         lowest), --every seconds apart, from the front and above, for the motion of the limbs in front.
// A strike: where the ZOO entry of the exhibit has qaStrike (a function of the era: the scene time at which the next
//         strike of an individual begins), --qa also takes front-shut.png (the head from the front a second before
//         it), head-top.png (the head from above, at the same moment), front-open.png (with the mouth wide open)
//         and strike-0..7.png (from the side, from its start to its end). The era says the timing too:
//         qaStrikeOpen, the seconds into the strike at which the mouth is wide open (0.13 without it), and
//         qaStrikeSpan, the seconds the eight pictures are spread over (0.28 without it, which is 0.04 s apart).
//         qaStrikeName: what the eight are called instead of strike (run-0..7.png for a feeding run).
//         qaStrikeView: [how many body lengths wide the eight are, how far ahead of its middle they look], where
//         the strike is seen on the whole animal and not at its head (0.7 wide round the head without it).
//         quarter-open.png: the head from the front quarter at the moment the mouth is wide open.
// Fins:   where the ZOO entry has qaFins (two rows of [ahead, to the side, up, wide, round, up, lit]: where the middle of
//         a fin is from the middle of the animal and how wide the picture of it is, all in body lengths, and from
//         where it is looked at: degrees round from the animal's front and up; a seventh number 1 takes the fin on
//         the side the sun shines on, without it the one on the side in the shade), --qa also takes fin.png: the
//         two fins side by side, against the light, so that it comes through what is thin. At the cruising moment
//         of qaCruise, if there is one.
//         It also takes head.png anew, exactly from the side and level (the view in which a skull is drawn, to lay
//         one over the other), head-below.png (the same from a little below) and quarter.png, the head from the
//         front quarter, all a second before the strike.
// Cruising: where the ZOO entry has qaCruise (a function of the era: the scene time from which an individual does
//         nothing but cruise for at least 2.5 s), --qa also takes swim-0..7.png: the whole animal from above,
//         0.25 s apart (--swim-every), the camera going with it, to judge how it swims. Not together with --swim,
//         which has pictures of that name.
// One of a group: where the list the zoo has for the exhibit holds groups, not animals (a school), qaOne of its ZOO
//         entry (a function of the era: (list, i) writes the line of one animal of the group at i into ZP, for the
//         scene time F[TIME], and gives its length) says which animal the pictures of --qa show. body, head, diver
//         and skin want it in full view: the groups are tried in the order of the list until one has its animal
//         seen both from the side and from a diver's place (against the same picture without the animals, so wood
//         or a stone in front of it counts too). --pick and --at name the group themselves.
// A group: where the ZOO entry has qaGroup ({ name, next, at, every }: what the pictures are called, a function of the
//         era for the scene time at which the group of an individual next does what is to be seen, one for the middle
//         of the group at a scene time (into an array: its place, the way it swims, how many metres it spans), and the
//         seconds between two pictures), --qa also takes <name>-0..7.png: the whole group from above. With dist
//         and el in qaGroup: from that many metres, that many degrees above its side (a school as a diver sees it
//         from 15 m), not from above and as near as it fits. With near too: the same moments again from that many
//         metres, as <name>-near-0..7.png (small animals are dots from 15 m). The camera
//         goes along with the group but not to the side with it, so a swerve shows. (The first time at which the
//         group is deep enough for a camera that far over it.)
// --every, --span: seconds between the eight --feel pictures (default 0.5) and over all eight of --swim
//         (default 0.9, about one stroke).
// Output: tools/out/turntable/<name>/<id>-front.png ... -diver.png, <id>-angle-level-walk1.jpg ... and <id>.html, a
// page that shows them all
import { writeFileSync, readFileSync, rmSync } from 'node:fs';
import { connect, sleep, outFile } from './cdp.mjs';
import { needCard } from './card.mjs';
import { harness, guardBuild } from './harness.mjs';
import { readPng } from './png.mjs';

const args = process.argv.slice(2), opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args[i + 1]; };
// (--walk, --list, --flip, --mock, --qa, --swim and --feel take no value: what follows them is a name)
const plain = args.filter((a, i) => !a.startsWith('--') && !/^--(?!walk$|list$|flip$|mock$|qa$|swim$|feel$)/.test(args[i - 1] || ''));
const [era, id, name = era] = plain, time = +(opt('--time') || 20), fill = +(opt('--fill') || 1 / 3), walk = args.includes('--walk');
const pick = opt('--pick') === null ? null : +opt('--pick'), near = opt('--at') ? opt('--at').split(',').map(Number) : null, qa = args.includes('--qa');
const swim = args.includes('--swim'), feel = args.includes('--feel');
const every = +(opt('--every') || 0.5), span = +(opt('--span') || 0.9), every2 = +(opt('--swim-every') || 0.4), every3 = +(opt('--swim-every') || 0.25);
if (!id) { console.log('usage: node tools/turntable.mjs <era> <zoo id> [name] [--page <test.html>] [--time <seconds>] [--pick <n>] [--at <x,z>] [--fill <share>] [--walk]'); process.exit(1); }
if (!opt('--page')) guardBuild(era);

// What runs inside the test page, in the scope of its bundle (it goes there as text). It knows no era: where the
// exhibit is it reads from the zoo (ZK, the places in Wd.zoo, the animals in ZA)
const inpage = (id) => {
  const k = ZK.indexOf(id), Z = Wd.zoo, own = [];
  const mid = (l) => [l[0] + l[3] / 2, l[1] + l[4] / 2, l[2] + l[5] / 2], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // the distance to the rock at a point (< 0 in water), as the camera's collision field has it (coarse: centimetres)
  const rock = (p) => { const s = [F[CX], F[CY], F[CZ]]; [F[CX], F[CY], F[CZ]] = p; sd(0); [F[CX], F[CY], F[CZ]] = s; return CS[0]; };
  // The line along the animal at i in the list of the mover o, at the scene time F[TIME] and for the camera where it
  // is: its start, the vector to its end, its radius. Of an animal with several lines (a shoal) the two ends that are
  // furthest apart, in the direction of its last line
  const line = (o, i) => {
    const e = []; let r = 0, v, a, b, d = -1;
    for (let p = 0; p < o.parts; p++) { o.at(o.list, i * 8, p); v = [ZP[3], ZP[4], ZP[5]]; e.push([ZP[0], ZP[1], ZP[2]], [ZP[0] + v[0], ZP[1] + v[1], ZP[2] + v[2]]); r = Math.max(r, ZP[7]); }
    for (const p of e) for (const q of e) if (far(p, q) > d) { d = far(p, q); a = p; b = q; }
    if ((b[0] - a[0]) * v[0] + (b[1] - a[1]) * v[1] + (b[2] - a[2]) * v[2] < 0) [a, b] = [b, a];
    return [...a, b[0] - a[0], b[1] - a[1], b[2] - a[2], r];
  };
  const at = (o, i, t) => { F[TIME] = t; return line(o, i); };
  // the same with the camera far away, so the line is where the animal is when it gives way to nobody
  const atFar = (m, i, t) => { const s = [F[CX], F[CY], F[CZ]]; F[CX] = F[CZ] = 0; F[CY] = 1e4; const l = at(ZA[m], i, t); [F[CX], F[CY], F[CZ]] = s; return l; };
  // when the next strike of the individual i of the mover m begins, at or after the scene time T (the era says)
  const strike = (m, i, T) => ZOO[id].qaStrike(ZA[m].list, i * 8, T);
  // from when on the individual i of the mover m does nothing but cruise, at or after the scene time T (the era says)
  const cruise = (m, i, T) => ZOO[id].qaCruise(ZA[m].list, i * 8, T);
  // when the group of the individual i next does what its pictures are to show, at or after the scene time T, and
  // where the group is at T: its middle, the way it swims, how many metres it spans (the era says)
  const GO = new Float64Array(8);
  const group = (m, i, T) => ZOO[id].qaGroup.next(ZA[m].list, i * 8, T);
  const groupAt = (m, i, T) => { ZOO[id].qaGroup.at(ZA[m].list, i * 8, T, GO); return [...GO]; };
  // one animal of the group i of the mover m (qaOne of the era): its line at the scene time T, as atFar, and its length
  const oneAt = (m, i, T) => { const s = [F[CX], F[CY], F[CZ]]; F[CX] = F[CZ] = 0; F[CY] = 1e4; F[TIME] = T; const z = ZOO[id].qaOne(ZA[m].list, i * 8), l = [ZP[0], ZP[1], ZP[2], ZP[3], ZP[4], ZP[5], ZP[7], z]; [F[CX], F[CY], F[CZ]] = s; return l; };
  // Every individual of the exhibit at the scene time T: its number n, its line l, whether it moves, and how far it
  // goes in a tenth of a second (way). The animals (m: which mover, i: which of its list). Where there is none,
  // what stands: the twelve places nearest to ref (x, z), or to the first test pose, or the one place `one`. The
  // camera is far away meanwhile: an animal gives way to a viewer that is close
  const all = (T, ref, one) => {
    const out = [], v = ERA.views[0];
    F[CX] = F[CZ] = 0; F[CY] = 1e4;
    for (let m = 0, n = 0; m < ZA.length; m++) if (ZA[m].k === k) for (let i = 0; i < ZA[m].list.length / 8; i++, n++) {
      const o = ZA[m], l = at(o, i, T), c = mid(l), a = mid(at(o, i, T - 0.05)), b = mid(at(o, i, T + 0.05));
      out.push({ n, m, i, l, way: [b[0] - a[0], b[1] - a[1], b[2] - a[2]], moves: [3.7, 11.3, 23.9].some((d) => far(mid(at(o, i, T + d)), c) > 1e-6) });
    }
    F[TIME] = T;
    // (gap: how far from its middle the nearest other animal of the zoo is, whatever its kind)
    const others = [];
    for (const o of ZA) for (let i = 0; i < o.list.length / 8; i++) for (let p = 0; p < o.parts; p++) { o.at(o.list, i * 8, p); others.push([o, i, ZP[0], ZP[1], ZP[2], ZP[3], ZP[4], ZP[5], ZP[7]]); }
    for (const e of out) {
      const c = mid(e.l); e.gap = 1e9;
      for (const [o, i, ax, ay, az, vx, vy, vz, r] of others) if (o !== ZA[e.m] || i !== e.i) {
        const vv = vx * vx + vy * vy + vz * vz, s = vv > 0 ? Math.min(1, Math.max(0, ((c[0] - ax) * vx + (c[1] - ay) * vy + (c[2] - az) * vz) / vv)) : 0;
        e.gap = Math.min(e.gap, far(c, [ax + vx * s, ay + vy * s, az + vz * s]) - r);
      }
    }
    if (out.length) return { count: out.length, list: out };
    for (let i = 0; i < Z.n; i++) if (Z.data[i * ZN + 8] === k) {
      const l = [...Z.data.subarray(i * ZN, i * ZN + 6), Math.abs(Z.data[i * ZN + 7])], c = mid(l);
      out.push({ n: i, m: -1, i, l, way: [0, 0, 0], moves: false, d: ref ? Math.hypot(c[0] - ref[0], c[2] - ref[1]) : far(c, v) });
    }
    return { count: out.length, list: one === null ? out.sort((a, b) => a.d - b.d).slice(0, 12) : out.filter((e) => e.n === one) };
  };
  // The kinds that are drawn with the instances of the mover m, each with its count. A see-through one among them,
  // while one that is not see-through has these instances too, is a patch: the dark patch on the mud under a walker.
  // The camera of a view from below is under the ground, which is drawn with its back faces culled: it looks up
  // through it, but that patch would lie over the animal. So cam() leaves a patch out for those views (its count
  // k.n is 0 then) and gives it its count back for the others
  const chosen = (m) => { own.length = 0; if (m >= 0) for (const q of KINDS) if (q.data === ZA[m].list) own.push([q, q.n]); return own.length; };
  // (the same for one of a group. The zoo's list holds groups, so the kinds are those with the name of the exhibit)
  const chosenOne = () => { own.length = 0; for (const q of KINDS) if (q.id === id && q.n) own.push([q, q.n]); return own.length; };
  const patch = (q) => !!q.glass && own.some(([o]) => !o.glass);
  // The camera at p, looking at t, the player ps times a diver (its near plane with it). Straight up or down the
  // yaw is open: there yaw and pit say how it looks. hide: 1 a view from below, without the patch; 2 without the
  // animal itself (what would the picture be without it?); 0 all of it
  const cam = (ps, p, t, yaw, pit, hide) => {
    F[PS] = ps; lookAt(...p, ...t); if (yaw !== null) { F[YAW] = yaw; F[PIT] = pit; }
    F[VX] = F[VY] = F[VZ] = 0;
    for (const [q, n] of own) q.n = hide && patch(q) === (hide === 1) ? 0 : n;
    return 0;
  };
  // is the spot p in open water, m from the rock (0.6 unless the caller asks for less), with a clear line to t?
  const free = (p, t, m = 0.6) => { let ok = rock(p) < 0 - m; for (let s = 0.2; ok && s < 0.9; s += 0.2) ok = rock(p.map((v, j) => v + (t[j] - v) * s)) < -0.1; return ok; };
  // one frame at the scene time T, without hint and card (the frame loop is stopped: nothing else draws)
  const draw = async (T) => { F[TIME] = T; zooOff(); render(); render(); await Q.onSubmittedWorkDone(); return 0; };
  // draw with dodge suppressed: the view matrix uses the real camera (from cam()), but g.cam.xyz in the uniform
  // buffer is overridden to fc so the dodge shader thinks the viewer is far away
  const _fc = new Float32Array(4);
  const drawNoDodge = async (T, fx, fy, fz) => {
    F[TIME] = T; zooOff();
    const os = Q.submit.bind(Q);
    let hits = 0;
    Q.submit = function(c) { hits++; _fc[0] = fx; _fc[1] = fy; _fc[2] = fz; _fc[3] = UB[35]; Q.writeBuffer(ubo, 128, _fc); return os(c); };
    render(); render();
    Q.submit = os;
    await Q.onSubmittedWorkDone();
    return 0;
  };
  const headLen = (m, i) => {
    if (m < 0) return [0, 0];
    const o = ZA[m], sz = o.list[i * 8 + 6];
    let kk = KINDS.find(q => q.data === o.list);
    if (!kk) kk = KINDS.find(q => q.data && q.data.length === o.list.length && q.data[0] === o.list[0] && q.data[1] === o.list[1]);
    // without a marked soft head (aux .875 to 1 in front of the body), a walker's head is the front third:
    // a little larger and further forward, so limbs round the head stay in the frame
    if (!kk || !kk.m || !kk.m.vb) return [sz * 0.3, 0.37 * sz];
    const f = new Float32Array(kk.m.vb), s = new Int8Array(kk.m.vb), nv = kk.m.nv;
    let mZ = -1e9, sZ = -1e9, mR = 0;
    for (let v = 0; v < nv; v++) { const z = f[v * 4 + 2], a = s[v * 16 + 15]; if (z > mZ) mZ = z; if (a >= 0 && a <= 56 && z > sZ) sZ = z; }
    if (sZ < 0 || sZ > mZ * 0.95 || mZ < 1e-6) return [sz * 0.3, 0.37 * sz];
    for (let v = 0; v < nv; v++) { const z = f[v * 4 + 2], a = s[v * 16 + 15]; if (a > 56 && a < 64 && abs(z - sZ) < mZ * 0.03) { const r = hypot(f[v * 4], f[v * 4 + 1]); if (r > mR) mR = r; } }
    if (mR < 1e-6) return [sz * 0.3, 0.37 * sz];
    return [(mZ - sZ + 2 * mR) / mZ * sz, ((sZ + mZ) / 2 - 0.5) * sz];
  };
  // The scene time in [T0, T0 + W] at which this individual's middle is highest, how far that is over its lowest
  // in the same window, the time at which it is lowest, and its line at the highest: for an animal that leaves
  // the ground now and then (a swimming burst) those are the top of one burst and a moment of plain walking.
  // Stepped by st seconds, the camera far away meanwhile (it would give way to a near one, and then the line
  // would not be where the animal is)
  const peak = (m, i, T0, W, st) => {
    if (m < 0) return [T0, 0, T0];
    const o = ZA[m], cx = F[CX], cy = F[CY], cz = F[CZ];
    F[CX] = F[CZ] = 0; F[CY] = 1e4;
    let bt = T0, lt = T0, hi = -1e9, lo = 1e9;
    for (let T = T0; T <= T0 + W; T += st) { const y = mid(at(o, i, T))[1]; if (y > hi) { hi = y; bt = T; } if (y < lo) { lo = y; lt = T; } }
    // when it left the ground: the last time before the top at which it was still as low as it gets
    const back = Math.max(T0, bt - 20);
    let lo2 = 1e9, st0 = bt;
    for (let T = back; T <= bt; T += st) { const y = mid(at(o, i, T))[1]; if (y < lo2) lo2 = y; }
    for (let T = back; T <= bt; T += st) if (mid(at(o, i, T))[1] < lo2 + 0.05) st0 = T;
    const l = at(o, i, bt);
    F[CX] = cx; F[CY] = cy; F[CZ] = cz;
    at(o, i, T0);
    return [bt, hi - lo, lt, st0, ...l];
  };
  return { k, ids: ZK, name: k < 0 ? '' : ZOO[id].name, qaEye: k < 0 ? null : ZOO[id].qaEye || null, qaStrike: k >= 0 && !!ZOO[id].qaStrike, qaStrikeAt: k < 0 ? null : [ZOO[id].qaStrikeOpen || 0.13, ZOO[id].qaStrikeSpan || 0.28], qaStrikeName: k < 0 ? '' : ZOO[id].qaStrikeName || 'strike', qaStrikeView: k < 0 ? null : ZOO[id].qaStrikeView || null, qaFins: k < 0 ? null : ZOO[id].qaFins || null, qaCruise: k >= 0 && !!ZOO[id].qaCruise, qaGroup: k >= 0 && ZOO[id].qaGroup ? { name: ZOO[id].qaGroup.name, every: ZOO[id].qaGroup.every, dist: ZOO[id].qaGroup.dist || 0, near: ZOO[id].qaGroup.near || 0, el: ZOO[id].qaGroup.el || 84 } : null, qaOne: k >= 0 && !!ZOO[id].qaOne, oneAt, atFar, strike, cruise, group, groupAt, tanh: TANH, near: NEAR, sun: ERA.sun, all, chosen, chosenOne, at: (m, i, T) => at(ZA[m], i, T), cam, rock, free, draw, drawNoDodge, bz: (m, i) => m >= 0 ? ZA[m].list[i * 8 + 6] : 0, headLen, peak };
};

await needCard();
const c = await connect();
await c.desktop();
if (args.includes('--mock')) await c.mock(); // only to try the tool itself: the pictures are empty
await c.open(opt('--page') || harness(era)); await sleep(500); await c.loaded();
const js = JSON.stringify, tt = (call) => c.w('__tt.' + call);
const end = async (code, say) => { if (say) console.log(say); const logs = c.news(); console.log(logs.length ? 'console:\n' + logs.join('\n') : 'console: no messages'); await c.done(); process.exit(code); };
// into the scene as with a captured mouse, frame loop stopped, full resolution and full draw distance
await c.w(`ui(false); body.className = 'g p'; frame = () => {}; F[TIME] = ${time}; pix = PIXMAX; det = 1; dynT = -Infinity; resize(); zooOff(); window.__tt = (${inpage})(${js(id)}); 0`);
const I = await c.ev('({ k: __tt.k, ids: __tt.ids, name: __tt.name, qaEye: __tt.qaEye, qaStrike: __tt.qaStrike, qaStrikeAt: __tt.qaStrikeAt, qaStrikeName: __tt.qaStrikeName, qaStrikeView: __tt.qaStrikeView, qaFins: __tt.qaFins, qaCruise: __tt.qaCruise, qaGroup: __tt.qaGroup, qaOne: __tt.qaOne, tanh: __tt.tanh, near: __tt.near, sun: __tt.sun })');
if (I.k < 0) await end(1, `${id}: no entry of ZOO has this id. There are: ${I.ids.join(', ')}`);
await sleep(2600); // the menu's blur fades out
console.log('canvas', await c.w("W + 'x' + H"));

// ---------------------------------------------------------------- which one
const add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s), len = (a) => Math.hypot(...a), unit = (a) => a.map((v) => v / len(a)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mid = (l) => add(l, l.slice(3, 6), 0.5).slice(0, 3);
// How large an exhibit is for the picture: the length of its line and its radius, of a point twice its radius. (The
// line of a walker ends short of head and tail, and its radius is half its width: with this its body spans the share
// --fill of the picture's height, lengthwise in the side view.)
const size = (l) => l[6] + Math.max(len(l.slice(3, 6)), l[6]);
// how far the cameras of the eight views are from it, and whether it stands free: no other animal is nearer to its
// middle than they are, so none stands in front of it in a picture
const away = (l) => size(l) / (2 * I.tanh * fill), alone = (q) => q.gap > away(q.l);
const A = await tt(`all(${time}, ${js(near)}, ${js(pick)})`), L = A.list, animal = L.length > 0 && L[0].m >= 0;
if (animal) L.sort((a, b) => b.moves - a.moves || alone(b) - alone(a) || size(b.l) - size(a.l));
const flat = (e) => Math.hypot(mid(e.l)[0] - near[0], mid(e.l)[2] - near[1]);
let e = pick !== null ? L.find((q) => q.n === pick) : near && animal ? L.reduce((a, b) => (flat(b) < flat(a) ? b : a), L[0]) : L[0];
if (!e) await end(1, pick !== null ? `${id}: ${A.count} of it in this world, none has the number ${pick}` : `${id}: none of it in this world`);
const m3 = (v) => v.map((x) => x.toFixed(3)).join(' '), cm = (m) => (m >= 0.995 ? m.toFixed(2) + ' m' : (m * 100).toFixed(1) + ' cm');
console.log(`${id} (${I.name}): ${A.count} ${animal ? 'animals. Those that move first, of them those that stand free, the largest first' : 'places. The nearest first'} (--pick <number> takes another, --at <x,z> the nearest to a point):`);
// (how fast it is at this scene time: a walker stands at the corners of its round)
const list = args.includes('--list');
for (const q of [...L.slice(0, list ? L.length : 10), ...(L.indexOf(e) > 9 && !list ? [e] : [])]) console.log(`  ${String(q.n).padStart(5)}  at ${m3(mid(q.l))}  ${cm(size(q.l)).padStart(8)}${!animal ? '' : (q.moves ? `  moves, now ${cm(len(q.way) * 10)}/s` : '  still') + (alone(q) ? ', stands free' : `, another animal ${cm(Math.max(q.gap, 0))} from it`)}${q === e ? '  <- this one' : ''}`);
if (list) await end(0);
// One of a group (see the head of this file): which one, seen from which of its sides, from where by the diver
const one = qa && I.qaOne && animal && !args.includes('--mock'); let side = 0, dv = null;
if (one) {
  const [pw, ph] = await c.ev('[innerWidth, innerHeight]'), D = Math.PI / 180, part = outFile('qa', era, id + '/part.png');
  // (how much of a box in the middle of the picture changes when the animals are left out: w by h pixels of it)
  const share = async (ps, p, t, w, h) => {
    const px = [], clip = { x: (pw - w) >> 1, y: (ph - h) >> 1, width: w, height: h };
    for (const hide of [0, 2]) { await tt(`cam(${ps}, ${js(p)}, ${js(t)}, null, 0, ${hide})`); await tt(`draw(${time})`); await sleep(120); await c.shot(part, clip); px.push(readPng(part)); }
    let n = 0; const [a, b] = px; for (let i = 0; i < a.w * a.h; i++) if (Math.abs(a.px[i * a.ch] - b.px[i * b.ch]) + Math.abs(a.px[i * a.ch + 1] - b.px[i * b.ch + 1]) + Math.abs(a.px[i * a.ch + 2] - b.px[i * b.ch + 2]) > 18) n++;
    return n / (a.w * a.h);
  };
  await tt('chosenOne()'); let best = -1, tried = 0;
  for (const q of pick !== null || near ? [e] : L.slice(0, 24)) {
    const l = await tt(`oneAt(${q.m}, ${q.i}, ${time})`), t = mid(l), z = l[7], h = unit(l.slice(3, 6)), hl = unit([h[0], 0, h[2]]), r = cross(hl, [0, 1, 0]), dB = z * ph / (pw * I.tanh) * 1.3, wB = pw / 2.6, wD = z * ph / (2 * I.tanh); tried++;
    const sunny = Array.isArray(I.sun) && r[0] * I.sun[0] + r[2] * I.sun[2] < 0 ? -1 : 1, near2 = (d) => [1, 0.1, 0.01].find((k) => I.near * k <= d / 5) || 0.01;
    const el = ((await tt(`rock(${js(t)})`)) > -0.5 ? 50 : 20) * D, from = (az) => add(t, [0, 1, 2].map((j) => (hl[j] * Math.cos(az * D) + r[j] * Math.sin(az * D)) * Math.cos(el) + (j === 1 ? Math.sin(el) : 0)));
    for (const s of [sunny, -sunny]) {
      const a = await share(near2(dB), add(t, r, dB * s), t, Math.round(wB * 0.55), Math.round(wB * 0.08)); if (a < 0.5 && a <= best) continue;
      let b = -1, bp = null; for (const az of [40, 90, 0, 140, -40, -90]) { const p = from(az * s); if (!(await tt(`free(${js(p)}, ${js(t)}, 0.12)`))) continue; const k = await share(1, p, t, Math.max(8, Math.round(wD * 0.3)), Math.max(4, Math.round(wD * 0.06))); if (k > b) { b = k; bp = p; } if (k > 0.75) break; }
      if (Math.min(a, b) > best) { best = Math.min(a, b); e = { ...q, l }; side = s; dv = bp; }
      if (best > 0.75) break;
    }
    if (best > 0.75) break;
  }
  rmSync(part, { force: true });
  await tt(`cam(1, ${js(near ? [near[0], -1, near[1]] : [0, -1, 0])}, [0, -1, 1], null, 0, 0)`);             // (the animals are drawn again)
  if (e.l.length < 8) e = { ...e, l: await tt(`oneAt(${e.m}, ${e.i}, ${time})`) };
  console.log(`one of a group: ${cm(e.l[7])} long, of group ${e.n}, ${Math.round(100 * best)} % of its middle in view from the side and from the diver's place (${tried} groups looked at)`);
  if (best < 0.4) console.log('NOTE: something stands in front of it in body.png or diver.png, or it is hardly to be told from what is behind it. Try another --time');
}
if (animal && !one && !alone(e)) console.log(`NOTE: another animal is ${cm(Math.max(e.gap, 0))} from it, nearer than the cameras: it may stand in front of it in a picture`);

// ---------------------------------------------------------------- its frame and the nine cameras
// Its middle t is the middle of its line, its heading h the direction of that line (of a point: the way it goes, or
// +z), as it is: on a slope the views tilt with the animal. Up u is the world's up made perpendicular to h, r its
// right side. Something that stands upright (a line steeper than 60 degrees) is seen level, from +z as its front.
const t = mid(e.l), v = e.l.slice(3, 6), S = size(e.l), d = away(e.l), D = Math.PI / 180;
let h = len(v) > 1e-6 ? unit(v) : len(e.way) > 1e-6 ? unit(e.way) : [0, 0, 1];
if (Math.hypot(h[0], h[2]) < 0.5) h = [0, 0, 1];
if (args.includes('--flip')) h = h.map((q) => -q);
const s = Math.asin(h[1]), hl = unit([h[0], 0, h[2]]), u = [-Math.sin(s) * hl[0], Math.cos(s), -Math.sin(s) * hl[2]], r = cross(h, u), yaw = Math.atan2(h[0], -h[2]);
// the side that is seen from the side and from an angle: the one the sun of the era shines on (1 its right, -1 its left)
const lit = side || (Array.isArray(I.sun) && r[0] * I.sun[0] + r[1] * I.sun[1] + r[2] * I.sun[2] < 0 ? -1 : 1);
// the direction az round from the first of three axes towards the second and el up towards the third
const turn = ([f, r, u], az, el) => f.map((_, i) => (f[i] * Math.cos(az * D) + r[i] * Math.sin(az * D)) * Math.cos(el * D) + u[i] * Math.sin(el * D));
// The eight views: how far round from the front, and how far up. The camera is d from t and looks at t. From the top
// and from below the head points to the top of the picture: the camera has no roll, so its yaw and its pitch are set
// (the pitch goes past straight down where the animal heads downhill). In the side view of its right side the head
// points to the right. The camera may be in the rock or under the ground: nothing collides, the frame loop is stopped
const spot = (az, el) => add(t, turn([h, r, u], az * lit, el), d);
const views = [['front', 0, 0], ['rear', 180, 0], ['side', 90, 0], ['top', 0, 90], ['below', 0, -90], ['angle-above', 40, 35], ['angle-level', 40, 4], ['angle-below', 140, -30]]
  .map(([name, az, el]) => ({ name, az, el, p: spot(az, el), yaw: el === 90 ? yaw : el === -90 ? yaw + Math.PI : null, pit: el === 90 ? s - Math.PI / 2 : el === -90 ? Math.PI / 2 - s : 0, under: el < 0 }));
// (the last number: what the page leaves out, see cam() there. From below the patch under a walker, else nothing)
const cam = (w, ps, hide = w.under ? 1 : 0) => tt(`cam(${ps}, ${js(w.p)}, ${js(t)}, ${js(w.yaw)}, ${w.pit}, ${hide})`);
// how far the middle of the animal is from t at the scene time T, with the camera of the view w
const gone = async (w, ps, T = time) => { if (!animal || one) return 0; await cam(w, ps); return len(add(mid(await tt(`at(${e.m}, ${e.i}, ${T})`)), t, -1)); };
const kinds = await tt(`chosen(${e.m})`);
// The player's size for them: the largest of the three for which the near plane is no more than a fifth of the way
// to the animal (it must not cut it), and to which the animal does not give way (it does to a viewer that comes
// about as near as its own length and twice the near plane). But the smallest, where one of the cameras is within
// 5 cm of the ground (as the collision field has it): that is lower than a fish can get, and its near plane would
// cut the ground in front of the camera, a band along the bottom of the picture
const low = (await Promise.all(views.map((w) => tt(`rock(${js(w.p)})`)))).some((q) => Math.abs(q) < 0.05);
const sizes = low ? [0.01] : [1, 0.1, 0.01].filter((q) => I.near * q <= d / 5); if (!sizes.length) sizes.push(0.01);
let ps = sizes[0], off = 0;
for (const q of sizes) { ps = q; off = 0; for (const w of views) off = Math.max(off, await gone(w, q)); if (off < 1e-6) break; }
if (off >= 1e-6) console.log(`NOTE: it gives way to the camera by up to ${cm(off)}: the views are not all of the animal where it would be. A smaller --fill keeps the camera further away`);
// The diver: 2 m from it, 40 degrees to the side of its front, 50 degrees above the horizon where it is within half a
// metre of the ground and 20 degrees otherwise. Where rock is in the way there, from another side
const el = (await tt(`rock(${js(t)})`)) > -0.5 ? 50 : 20, level = [hl, cross(hl, [0, 1, 0]), [0, 1, 0]];
let diver = null;
for (const az of [40, -40, 90, -90, 140, -140, 0, 180]) { const p = add(t, turn(level, az * lit, el), 2); if (await tt(`free(${js(p)}, ${js(t)})`)) { diver = { name: 'diver', p, az }; break; } }
if (!diver) { diver = { name: 'diver', p: add(t, turn(level, 40 * lit, el), 2), az: 40 }; console.log('NOTE: no side of it has 2 m of open water for the diver: that view may be from inside the rock'); }
Object.assign(diver, { yaw: null, pit: 0, under: false });
if (await gone(diver, 1) >= 1e-6) console.log('NOTE: it gives way to the diver at 2 m');
console.log(`this one: number ${e.n} at ${m3(t)}, ${cm(S)} for the picture (line ${cm(len(v))}, radius ${cm(e.l[6])}), heading ${m3(h)}${animal ? e.moves ? ', it moves' : ', it stays where it is' : ''}`);
console.log(`views 1 to 8 from ${cm(d)}, the side and the angles of its ${lit > 0 ? 'right' : 'left'} side, the player ${ps} of a diver (near plane ${cm(I.near * ps)}); the diver from 2 m, ${el} degrees up, ${diver.az} degrees round from its front`);

// ---------------------------------------------------------------- the pictures
const out = (f) => outFile('turntable', name, `${id}-${f}`);
const shot = async (w, f, T, clip, hide) => { await cam(w, w === diver ? 1 : ps, hide); await tt(`draw(${T})`); await sleep(350); await c.shot(out(f), clip); };
// Is the animal in the picture? A view from the level of an animal on the ground looks along the ground, and a swell
// of a centimetre between hides it. How much of it is seen: the share of the pixels in the middle of the picture (a
// square a little larger than the animal) that change when it is not drawn. Where that is next to nothing, the camera
// goes up in steps of 5 degrees until it is seen, and on while much more of it comes out. (Only for an animal with
// kinds of its own, which the page can leave out. A stone in front of it, or a plant, is not noticed.)
const [pw, ph] = await c.ev('[innerWidth, innerHeight]'), box = Math.min(ph, Math.round(1.2 * fill * ph)), clip = { x: (pw - box) >> 1, y: (ph - box) >> 1, width: box, height: box }, FEW = 0.005;
if (qa) {
  const bz = one ? e.l[7] : animal ? await tt(`bz(${e.m}, ${e.i})`) : S;
  if (bz <= 0) await end(1, 'QA: cannot read body size for a static exhibit; use the turntable instead');
  const qaF = (f) => outFile('qa', era, `${id}/${f}`);
  const qw = Math.min(pw, 1600), qh = Math.round(qw * ph / pw);
  const qClip = { x: (pw - qw) >> 1, y: (ph - qh) >> 1, width: qw, height: qh };
  const qps = (dist) => [1, 0.1, 0.01].find((q) => I.near * q <= dist / 5) || 0.01;
  const qShot = async (f, qp, p, target) => {
    await tt(`cam(${qp}, ${js(p)}, ${js(target)}, null, 0, 0)`);
    await tt(`draw(${time})`); await sleep(350); await c.shot(qaF(f), qClip);
  };
  console.log(`QA: ${id}, body ${cm(bz)}`);
  // a third further out than the body alone needs: limbs reach past the body, and no animal may be cut by the edge
  const dB = bz * ph / (pw * I.tanh) * 1.3;
  await qShot('body.png', qps(dB), add(t, r, dB * lit), t);
  console.log(`body from ${cm(dB)}`);
  const hArr = one ? [0.3 * bz, 0.37 * bz] : animal ? await tt(`headLen(${e.m}, ${e.i})`) : [bz * 0.2, bz * 0.4];
  const hSz = hArr[0], ht = add(t, h, hArr[1]);
  const dH = hSz * ph / (pw * I.tanh);
  // from the side a little above and ahead, so limbs round the head (a basket, a crown) do not fill the lens
  const hdir = unit([0, 1, 2].map((j) => r[j] * 0.78 * lit + u[j] * 0.5 + h[j] * 0.25));
  if (animal && dH < bz) {
    const fCam = add(ht, r, bz * lit);
    await tt(`cam(${qps(dH)}, ${js(add(ht, hdir, dH))}, ${js(ht)}, null, 0, 0)`);
    await tt(`drawNoDodge(${time}, ${fCam[0]}, ${fCam[1]}, ${fCam[2]})`);
    await sleep(350); await c.shot(qaF('head.png'), qClip);
  } else {
    await qShot('head.png', qps(dH), add(ht, hdir, dH), ht);
  }
  console.log(`head from ${cm(dH)} (head region ${cm(hSz)})${animal && dH < bz ? ', dodge suppressed' : ''}`);
  const qLevel = [hl, cross(hl, [0, 1, 0]), [0, 1, 0]];
  const qEl = (await tt(`rock(${js(t)})`)) > -0.5 ? 50 : 20;
  let dp = dv;
  if (!dp) for (const az of [40, -40, 90, -90, 0, 180]) { const p = add(t, turn(qLevel, az * lit, qEl), 1); if (await tt(`free(${js(p)}, ${js(t)})`)) { dp = p; break; } }
  if (!dp) dp = add(t, turn(qLevel, 40 * lit, qEl), 1);
  await qShot('diver.png', 1, dp, t);
  console.log('diver from 1 m');
  // stage F of ordovician-life.md: the skin (the head from half the head distance, about 2 D for a cephalopod)
  // and the eye (a quarter of the picture wide), both with the dodge suppressed
  const mdir = (A, B, C, fa, fb, fc) => unit([0, 1, 2].map((j) => A[j] * fa + B[j] * fb + C[j] * fc));
  const fFar = add(ht, r, bz * lit);
  const noDodge = async (f, qp, p, target) => {
    await tt(`cam(${qp}, ${js(p)}, ${js(target)}, null, 0, 0)`);
    await tt(`drawNoDodge(${time}, ${fFar[0]}, ${fFar[1]}, ${fFar[2]})`);
    await sleep(350); await c.shot(qaF(f), qClip);
  };
  // the eye's and the skin's places come from the era: ZOO[id].qaEye = [along the line, to the side, up,
  // across], as fractions of the line's length. Without it, skin aims at the head's middle and there is no eye
  const sc = len(v) || bz, st = e.l.slice(0, 3);
  const qE = I.qaEye && animal ? I.qaEye : null;
  const skd = dH * 0.5;
  // the skin picture looks down on the top of the head, where the relief is strongest
  const tSk = qE ? [0, 1, 2].map((j) => st[j] + h[j] * qE[0] * sc + u[j] * qE[2] * sc * 2.5) : ht;
  await noDodge('skin.png', qps(skd), add(tSk, mdir(r, u, h, lit * .6, .65, .3), skd), tSk);
  console.log(`skin from ${cm(skd)} at ${m3(tSk)}`);
  if (qE) {
    const [eA, eS, eU, eX] = qE;
    const ep = [0, 1, 2].map((j) => st[j] + h[j] * eA * sc + r[j] * lit * eS * sc + u[j] * eU * sc);
    const dE = 2 * eX * sc * ph / (pw * I.tanh);
    if (I.qaCruise) {
      // (an animal that says when it only cruises: the eye at that moment, straight and level, the mouth shut. In a
      // bend it banks, and a lifted head takes the eye out of so close a picture)
      const cT = await tt(`cruise(${e.m}, ${e.i}, ${time})`), l = await tt(`atFar(${e.m}, ${e.i}, ${cT})`), hh = unit(l.slice(3, 6)), hz = unit([hh[0], 0, hh[2]]), aa = Math.asin(hh[1]);
      const uu = [-Math.sin(aa) * hz[0], Math.cos(aa), -Math.sin(aa) * hz[2]], rr = cross(hh, uu), s2 = len(l.slice(3, 6));
      const e2 = [0, 1, 2].map((j) => l[j] + hh[j] * eA * s2 + rr[j] * lit * eS * s2 + uu[j] * eU * s2), far = add(mid(l), rr, 1.5 * bz * lit);
      await tt(`cam(${qps(dE)}, ${js(add(e2, mdir(rr, uu, hh, lit * .94, .31, .15), dE))}, ${js(e2)}, null, 0, 0)`);
      await tt(`drawNoDodge(${cT}, ${far[0]}, ${far[1]}, ${far[2]})`);
      await sleep(350); await c.shot(qaF('eye.png'), qClip);
      console.log(`eye from ${cm(dE)} (eye ${cm(eX * sc)}) at ${m3(e2)}, at its cruising moment ${cT.toFixed(2)} s`);
    } else {
      await noDodge('eye.png', qps(dE), add(ep, mdir(r, u, h, lit * .94, .31, .15), dE), ep);
      console.log(`eye from ${cm(dE)} (eye ${cm(eX * sc)}) at ${m3(ep)}, line start ${m3(st)}`);
    }
  } else console.log('eye.png skipped: no qaEye on the ZOO entry');
  // --swim: two more pictures of an animal that leaves the ground now and then (a swimming burst), at the top
  // of the next burst of this individual: from the side and from below and behind, so the pose can be judged
  // the frame of an individual at the scene time T: its middle, and heading, right and up as they are then
  const frameAt = async (T) => {
    const l = await tt(`at(${e.m}, ${e.i}, ${T})`), c = mid(l), v = l.slice(3, 6);
    const hh = len(v) > 1e-6 ? unit(v) : h, hz = unit([hh[0], 0, hh[2]]), aa = Math.asin(hh[1]);
    const uu = [-Math.sin(aa) * hz[0], Math.cos(aa), -Math.sin(aa) * hz[2]];
    return { c, l, fr: [hh, cross(hh, uu), uu] };
  };
  // a run of eight pictures <stem>-0..7.png: the camera keeps az round from its front and el up, as far as d,
  // and follows the animal, so only what it does with itself shows. fwd moves what it looks at that far ahead
  // of the middle of the line, for a view in which the limbs in front have to fit
  const run8 = async (stem, T0, step, az, el, d, qp, fwd = 0) => {
    for (let k = 0; k < 8; k++) {
      const T = T0 + k * step, f = await frameAt(T), aim = add(f.c, f.fr[0], fwd);
      await tt(`cam(${qp}, ${js(add(aim, turn(f.fr, az * lit, el), d))}, ${js(aim)}, null, 0, 0)`);
      await tt(`draw(${T})`); await sleep(320); await c.shot(qaF(`${stem}-${k}.png`), qClip);
    }
  };
  let gotSwim = false, gotFeel = false, gotStrike = false, gotCruise = false, gotFins = false, gotGroup = false, strikeStep = 0, cruiseT = time;
  // A picture of the animal as it is without a viewer. The camera follows the frame of the animal as it is then, and
  // the animal is drawn as if the viewer were far away: so it gives way to no camera, and what moves from one
  // picture to the next is what the animal does with itself (its jolt too). along, up: what the camera looks at, from
  // the middle of the animal; dist: how far away it is; az, el: round from its front and up
  // (sunny: from the side of the animal that the sun shines on at that moment, not the one of the first pictures.
  // level: round the animal's level heading and the world's up, not its own: for a view from above, where the camera,
  // which has no roll, would else turn with every slope of the animal's way)
  const farShot = async (f, T, az, el, dist, along, up, sunny, level, one) => {
    const l = await tt(`${one ? 'oneAt' : 'atFar'}(${e.m}, ${e.i}, ${T})`), cc = mid(l), hh = unit(l.slice(3, 6)), hz = unit([hh[0], 0, hh[2]]), aa = Math.asin(hh[1]);
    const uu = [-Math.sin(aa) * hz[0], Math.cos(aa), -Math.sin(aa) * hz[2]], fr = level ? [hz, cross(hz, [0, 1, 0]), [0, 1, 0]] : [hh, cross(hh, uu), uu];
    const sd = sunny && Array.isArray(I.sun) ? (fr[1][0] * I.sun[0] + fr[1][1] * I.sun[1] + fr[1][2] * I.sun[2] < 0 ? -1 : 1) : lit;
    const aim = add(add(cc, hh, along), uu, up), far = add(cc, fr[1], 1.5 * (one ? l[7] : bz) * sd);
    await tt(`cam(${qps(dist)}, ${js(add(aim, turn(fr, az * sd, el), dist))}, ${js(aim)}, null, 0, 0)`);
    await tt(`drawNoDodge(${T}, ${far[0]}, ${far[1]}, ${far[2]})`);
    await sleep(350); await c.shot(qaF(f), qClip);
  };
  // A strike (see the head of this file): the era says when it begins, when the mouth is wide open and how long it takes
  if (I.qaStrike && animal) {
    const sT = await tt(`strike(${e.m}, ${e.i}, ${time})`), [sOpen, sSpan] = I.qaStrikeAt;
    strikeStep = +(sSpan / 7).toFixed(3);
    // (the picture is the middle of the window: qh of its ph pixels. From the front it is 0.42 body lengths high,
    // from the side 0.70 wide, round the head)
    const dFr = 0.21 * bz / I.tanh * ph / qh, dSd = 0.35 * bz * qh / qw / I.tanh * ph / qh;
    await farShot('front-shut.png', sT - 1, 14, 5, dFr, 0.44 * bz, -0.03 * bz);
    await farShot('head-top.png', sT - 1, 0, 84, dFr, 0.36 * bz, 0);
    // (the head exactly from the side, 0.6 body lengths wide at its middle, and from the front quarter)
    const dHd = 0.30 * bz * qh / qw / I.tanh * ph / qh;
    await farShot('head.png', sT - 1, 90, 0, dHd, 0.40 * bz, -0.02 * bz, true);
    await farShot('head-below.png', sT - 1, 82, -20, dHd, 0.40 * bz, -0.02 * bz, true);
    await farShot('quarter.png', sT - 1, 38, 8, 0.8 * dHd, 0.43 * bz, -0.02 * bz, true);
    await farShot('front-open.png', sT + sOpen, 14, 5, dFr, 0.44 * bz, -0.03 * bz);
    // (the open mouth from the front quarter too: does one see into it, and is anything open between jaw and head?)
    await farShot('quarter-open.png', sT + sOpen, 38, 8, 0.8 * dHd, 0.43 * bz, -0.03 * bz, true);
    // (and the same moment from 20 m, from the front quarter: is the open mouth seen from there, on the far mesh?)
    await farShot('snap-20m.png', sT + sOpen, 40, 5, 20, 0.2 * bz, 0, true);
    // (the eight of the strike: round the head, or as wide and as far ahead as the era says)
    const [sWide, sAlong] = I.qaStrikeView || [0.7, 0.31], dSt = dSd * sWide / 0.7;
    for (let k = 0; k < 8; k++) await farShot(`${I.qaStrikeName}-${k}.png`, sT + k * strikeStep, 90, 0, dSt, sAlong * bz, 0);
    gotStrike = true;
    console.log(`strike: it begins at scene time ${sT.toFixed(2)} s. front-shut 1 s before it, front-open and quarter-open ${sOpen} s into it, from ${cm(dFr)}; ${I.qaStrikeName}-0..7 from the side, ${strikeStep} s apart from its start, from ${cm(dSt)}`);
  }
  // Cruising (see the head of this file): the whole animal from above, its length across the picture (1.3 body
  // lengths wide), from the scene time the era gives
  if (I.qaCruise && animal && !swim) {
    // (of a group: one animal of it, at its own size)
    const b1 = I.qaOne ? (await tt(`oneAt(${e.m}, ${e.i}, ${time})`))[7] : bz;
    const cT = await tt(`cruise(${e.m}, ${e.i}, ${time})`), dTop = 0.65 * b1 * qh / qw / I.tanh * ph / qh;
    for (let k = 0; k < 8; k++) await farShot(`swim-${k}.png`, cT + k * every3, 90, 84, dTop, 0, 0, true, true, I.qaOne);
    gotCruise = true; cruiseT = cT;
    console.log(`cruise: swim-0..7 from above, ${every3} s apart from scene time ${cT.toFixed(2)} s, from ${cm(dTop)}`);
  }
  // A group (see the head of this file): all of it from above, from the moment the era names. The camera keeps the
  // heading the group had at that moment across the picture and goes along with it, but not to the side
  if (I.qaGroup && animal) {
    let gT = time, g0 = null, dG = 0;
    for (let tries = 0; tries < 60; tries++) {
      gT = await tt(`group(${e.m}, ${e.i}, ${gT})`); g0 = await tt(`groupAt(${e.m}, ${e.i}, ${gT})`);
      dG = I.qaGroup.dist || 0.5 * 1.15 * g0[6] * ph / qw / I.tanh;
      if (g0[1] + dG * Math.sin(I.qaGroup.el * D) < -1.5) break;   // (the camera stays under the surface)
      gT += 1;
    }
    const hz = unit([g0[3], 0, g0[5]]), fr = [hz, cross(hz, [0, 1, 0]), [0, 1, 0]], c0 = g0.slice(0, 3);
    for (const [dS, stem] of I.qaGroup.near ? [[dG, ''], [I.qaGroup.near, '-near']] : [[dG, '']]) for (let k = 0; k < 8; k++) {
      const T = gT + k * I.qaGroup.every, g = await tt(`groupAt(${e.m}, ${e.i}, ${T})`);
      const aim = add(c0, hz, (g[0] - c0[0]) * hz[0] + (g[2] - c0[2]) * hz[2]);
      await tt(`cam(${qps(dS)}, ${js(add(aim, turn(fr, 90, I.qaGroup.el), dS))}, ${js(aim)}, null, 0, 0)`);
      await tt(`draw(${T})`);                                       // (the camera is far from every one of them: none gives way)
      await sleep(350); await c.shot(qaF(`${I.qaGroup.name}${stem}-${k}.png`), qClip);
    }
    gotGroup = true;
    console.log(`group: ${I.qaGroup.name}-0..7 from ${I.qaGroup.el} degrees above its side, ${I.qaGroup.every} s apart from scene time ${gT.toFixed(2)} s, from ${cm(dG)}, the group ${(-g0[1]).toFixed(1)} m deep`);
  }
  // Fins (see the head of this file): two of them close and against the light, side by side in fin.png. The camera is
  // on the side of the animal that the sun does not shine on, so the light comes through what is thin
  if (I.qaFins && animal) {
    const hw = qw >> 1, half = { x: (pw - hw) >> 1, y: qClip.y, width: hw, height: qh }, parts = [];
    const l = await tt(`atFar(${e.m}, ${e.i}, ${cruiseT})`), cc = mid(l), hh = unit(l.slice(3, 6)), hz = unit([hh[0], 0, hh[2]]), aa = Math.asin(hh[1]);
    const uu = [-Math.sin(aa) * hz[0], Math.cos(aa), -Math.sin(aa) * hz[2]], fr = [hh, cross(hh, uu), uu];
    const sd0 = Array.isArray(I.sun) && fr[1][0] * I.sun[0] + fr[1][1] * I.sun[1] + fr[1][2] * I.sun[2] < 0 ? 1 : -1;   // the side in the shade
    for (const [fwd, side, up, wide, az, el, lit0] of I.qaFins.slice(0, 2)) {
      const sd = (lit0 || -1) * -sd0, far = add(cc, fr[1], 1.5 * bz * sd);
      const aim = add(add(add(cc, hh, fwd * bz), fr[1], side * bz * sd), uu, up * bz), dist = 0.5 * wide * bz * ph / (I.tanh * hw);
      await tt(`cam(${qps(dist)}, ${js(add(aim, turn(fr, az * sd, el), dist))}, ${js(aim)}, null, 0, 0)`);
      await tt(`drawNoDodge(${cruiseT}, ${far[0]}, ${far[1]}, ${far[2]})`);
      await sleep(350); const f = qaF(`fin-${parts.length}.png`); await c.shot(f, half); parts.push(readFileSync(f).toString('base64'));
    }
    const png = await c.ev(`(async () => { const im = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); return i; }; const a = await im(${js(parts[0])}), b = await im(${js(parts[1] || parts[0])}), cv = document.createElement('canvas'); cv.width = a.width + b.width; cv.height = a.height; const x = cv.getContext('2d'); x.drawImage(a, 0, 0); x.drawImage(b, a.width, 0); return cv.toDataURL('image/png').slice(22); })()`);
    writeFileSync(qaF('fin.png'), Buffer.from(png, 'base64'));
    for (let k = 0; k < parts.length; k++) rmSync(qaF(`fin-${k}.png`), { force: true });
    gotFins = true;
    console.log(`fins: fin.png, two fins against the light at scene time ${cruiseT.toFixed(2)} s`);
  }
  if ((swim || feel) && animal) {
    const pk = await tt(`peak(${e.m}, ${e.i}, ${time}, 120, .5)`), sT = pk[0], rise = pk[1], wT = pk[2], fT = pk[3];
    // --feel: while it walks, from the front and above, so the limbs in front are what one sees
    if (feel) {
      // (the limbs in front reach past the line, so the camera looks a fifth of the body ahead of its middle
      // and stands far enough out that all of them fit)
      const f0 = await frameAt(wT), dF = size(f0.l) * ph / (pw * I.tanh) * 1.75, fw = bz * 0.2;
      await run8('feel', wT, every, 0, 42, dF, qps(dF), fw);
      gotFeel = true;
      console.log(`feel: 8 pictures ${every} s apart from scene time ${wT.toFixed(1)} s (it walks there), from the front, 42 degrees up, ${cm(dF)} away, looking ${cm(fw)} ahead of the middle`);
    }
    if (!swim) { /* nothing more */ }
    else if (rise < bz * 0.5) console.log(`swim: it never gets more than ${cm(rise)} off its path in 120 s of scene time: no swim pictures`);
    else {
      const sl = pk.slice(4), sm = mid(sl), sv = sl.slice(3, 6);
      const sh2 = len(sv) > 1e-6 ? unit(sv) : h, shl = unit([sh2[0], 0, sh2[2]]), sa = Math.asin(sh2[1]);
      const su = [-Math.sin(sa) * shl[0], Math.cos(sa), -Math.sin(sa) * shl[2]], sFr = [sh2, cross(sh2, su), su];
      const dS = size(sl) * ph / (pw * I.tanh) * 1.3, qp = qps(dS);
      // the first of these angles with open water to it: a view from under the animal would otherwise end up
      // in the mud, which would hide it
      // (the view from under a swimming animal passes near the mud: there 25 cm of water is enough, where the
      // other cameras of the tool want 60)
      const spotFor = async (list, m) => {
        for (const [az, el] of list) { const p = add(sm, turn(sFr, az * lit, el), dS); if (await tt(`free(${js(p)}, ${js(sm)}, ${m})`)) return [p, az, el]; }
        const [az, el] = list[list.length - 1];
        return [add(sm, turn(sFr, az * lit, el), dS), az, el];
      };
      const sShot = async (f, p) => {
        await tt(`cam(${qp}, ${js(p)}, ${js(sm)}, null, 0, 0)`);
        await tt(`draw(${sT})`); await sleep(350); await c.shot(qaF(f), qClip);
      };
      const [sp, saz, sel] = await spotFor([[90, 0], [-90, 0], [90, 12], [-90, 12]], 0.6);
      await sShot('swim-side.png', sp);
      const [bp, baz, bel] = await spotFor([[180, -55], [155, -50], [180, -42], [155, -36], [180, -28], [180, -16]], 0.25);
      await sShot('swim-below.png', bp);
      // eight from the side over --span seconds round the top of the burst, to judge what the limbs do
      // eight from the side from the crouch on, --swim-every seconds apart, and eight from above over the
      // whole flight, for a swim that is a flight of its own and not a way along a round
      const dW = dS * 1.5, dT = dS * 2.1;
      await run8('swim', fT, every2, 90, 0, dW, qps(dW), bz * 0.1);
      await run8('swim-top', fT, (sT - fT) * 2.2 / 7, 0, 86, dT, qps(dT), bz * 0.1);
      console.log(`swim: 8 from the side ${every2} s apart from scene time ${fT.toFixed(1)} s (the crouch), from ${cm(dW)}, and 8 from above over ${((sT - fT) * 2.2).toFixed(1)} s from ${cm(dT)}`);
      // eight from below through the kick and the cruise, and eight of the landing from the side
      const dB2 = dS * 1.7, dL = dS * 1.5, endT = fT + (sT - fT) * 2.2;
      await run8('swim-below', fT, (sT - fT) * 1.7 / 7, 165, -45, dB2, qps(dB2), bz * 0.1);
      await run8('land', endT - 1.9, 0.25, 90, 0, dL, qps(dL), bz * 0.1);
      console.log(`swim-below: 8 from below and behind over ${((sT - fT) * 1.7).toFixed(1)} s from the crouch, from ${cm(dB2)}; land: 8 from the side 0.25 s apart from ${(endT - 1.9).toFixed(1)} s, from ${cm(dL)}`);
      gotSwim = true;
      console.log(`swim: at ${m3(sm)} at scene time ${sT.toFixed(1)} s, ${cm(rise)} over its lowest, both from ${cm(dS)}, the player ${qp} of a diver`);
      console.log(`swim-side ${saz} degrees round from its front, ${sel} up; swim-below ${baz} degrees round, ${bel} up`);
    }
  }
  const fig = (f, label) => `<figure><a href="${f}"><img src="${f}" alt="${label}"></a><figcaption>${label}</figcaption></figure>`;
  const row8 = (stem, label) => `<h3>${label}</h3><div>` + Array.from({ length: 8 }, (_, k) => fig(`${stem}-${k}.png`, `${k}`)).join('') + '</div>';
  writeFileSync(qaF('qa.html'), `<!doctype html><meta charset="utf-8"><title>QA: ${id}</title>\n<style>body{margin:0;padding:14px;background:#0b1013;color:#c8d3d8;font:14px/1.4 system-ui,sans-serif}h2,h3{margin:14px 0 8px}div{display:flex;gap:10px;flex-wrap:wrap}img{max-width:520px}</style>\n<h2>${I.name} (${id}), body ${cm(bz)}</h2>\n<div>${fig('body.png', 'body')}${fig('head.png', 'head')}${fig('diver.png', 'diver')}${fig('skin.png', 'skin')}${I.qaEye && animal ? fig('eye.png', 'eye') : ''}${gotSwim ? fig('swim-side.png', 'swimming, from the side') + fig('swim-below.png', 'swimming, from below and behind') : ''}</div>\n${gotStrike ? `<h3>the strike</h3><div>${fig('front-shut.png', 'from the front, mouth shut')}${fig('head-below.png', 'the head from the side and a little below')}${fig('quarter.png', 'the head from the front quarter')}${fig('head-top.png', 'the head from above')}${fig('front-open.png', 'from the front, in the strike')}${fig('quarter-open.png', 'from the front quarter, in the strike')}</div>` + row8(I.qaStrikeName, 'the strike from the side, ' + strikeStep + ' s apart') : ''}${gotFins ? `<h3>fins</h3><div>${fig('fin.png', 'two fins, against the light')}</div>` : ''}
${gotCruise ? row8('swim', 'cruising, from above, ' + every3 + ' s apart') : ''}
${gotGroup ? row8(I.qaGroup.name, 'its group, ' + I.qaGroup.every + ' s apart') + (I.qaGroup.near ? row8(I.qaGroup.name + '-near', 'the same from ' + I.qaGroup.near + ' m') : '') : ''}
${gotFeel ? row8('feel', `walking, from the front and above, ${every} s apart`) : ''}\n${gotSwim ? row8('swim', `swimming, from the side, ${every2} s apart from the crouch`) + row8('swim-top', 'the same flight from above') + row8('swim-below', 'from below, through the kick and the cruise') + row8('land', 'the landing from the side, 0.25 s apart') : ''}`);
  console.log('page', qaF('qa.html'));
  await end(0);
}
const seen = async (w) => {
  const px = []; for (const hide of [0, 2]) { await shot(w, 'part.png', time, clip, hide); px.push(readPng(out('part.png'))); }
  const [a, b] = px; let n = 0;
  for (let i = 0; i < a.w * a.h; i++) if (Math.abs(a.px[i * a.ch] - b.px[i * b.ch]) + Math.abs(a.px[i * a.ch + 1] - b.px[i * b.ch + 1]) + Math.abs(a.px[i * a.ch + 2] - b.px[i * b.ch + 2]) > 24) n++;
  return n / (a.w * a.h);
};
if (kinds && !args.includes('--mock')) {
  for (const w of views) if (w.el >= 0 && w.el < 30) {
    let now = await seen(w);
    if (now < FEW) for (let k = 1; k <= 6; k++) { const p = spot(w.az, w.el + 5 * k), q = await seen({ ...w, p }); if (now >= FEW && q < 1.5 * now) break; w.p = p; now = q; w.up = 5 * k; }
    if (w.up) w.note = now < FEW ? 'the ground hides it' : `${w.up} degrees higher: the ground hid it`;
    if (now < FEW) console.log(`NOTE: ${w.name}: the animal is not seen, also from ${w.up} degrees higher. Take another one (--pick)`);
  }
  rmSync(out('part.png'), { force: true });
}
const label = (w) => w.name + (w.note ? ` (${w.note})` : '');
for (const w of [...views, diver]) { await shot(w, w.name + '.png', time); console.log(label(w)); }
const walks = walk ? [views[6], diver] : [];
for (const w of walks) { for (let j = 0; j < 8; j++) await shot(w, `${w.name}-walk${j + 1}.jpg`, time + 0.2 * j); console.log(w.name, 'walking: its middle goes', cm(await gone(w, w === diver ? 1 : ps, time + 1.4)), 'from the first picture to the last'); }
// the page: the nine pictures in a grid of three by three, under them the walking ones, changing at their pace
const fig = (f, label, more = '') => `<figure><a href="${id}-${f}"><img src="${id}-${f}" alt="${label}"${more}></a><figcaption>${label}</figcaption></figure>`;
writeFileSync(outFile('turntable', name, id + '.html'), `<!doctype html><meta charset="utf-8"><title>${id}, ${name}</title>
<style>body { margin: 0; padding: 14px; background: #0b1013; color: #c8d3d8; font: 14px/1.4 system-ui, sans-serif; } h1 { margin: 0; font-size: 17px; } p { margin: 2px 0 12px; color: #84939b; }
div { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 20px; } figure { margin: 0; } img { display: block; width: 100%; } figcaption { padding-top: 3px; }</style>
<h1>${I.name} (${id}), ${name}</h1>
<p>Number ${e.n} at ${m3(t)}, ${cm(S)}, scene time ${time} s. Eight views from ${cm(d)}, the player ${ps} of a diver, and one as a diver from 2 m. A click opens a picture in full size.</p>
<div>${[...views, diver].map((w) => fig(w.name + '.png', label(w))).join('')}</div>
${walks.length ? `<h1>How it moves</h1>\n<p>Eight pictures, 0.2 s of scene time apart, shown at that pace.</p>\n<div>${walks.map((w) => fig(w.name + '-walk1.jpg', label(w), ` data-walk="${id}-${w.name}-walk"`)).join('')}</div>
<script>let n = 0; setInterval(() => { n = n % 8 + 1; for (const i of document.querySelectorAll('[data-walk]')) i.src = i.dataset.walk + n + '.jpg'; }, 200);</script>\n` : ''}`);
console.log('page', outFile('turntable', name, id + '.html'));
await end(0);
