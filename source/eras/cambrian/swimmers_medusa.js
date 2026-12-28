// ============================================================================
// cambrian: the jellyfish Burgessomedusa
// ============================================================================
// Its mesh, its shaders and, for the zoo, where it is at a time. world.js lists it as a kind and gives it its
// instances. The mesh is modelled around the origin, y up: the instance says how large the animal is in the world.
// aux, the fourth number of a vertex, tells the shaders which part of the animal a vertex belongs to.
// What it shares with the other animals of this era (pieces for the mesh, the light on a skin, giving way to the
// viewer) is in swimmers.js.

// The jellyfish Burgessomedusa phasmiformis in the round. Moon, Caron and Moysiuk (Proceedings of the Royal Society B
// 290, 2023: https://pmc.ncbi.nlm.nih.gov/articles/PMC10394413) describe it from 182 fossils, every one pressed flat.
// From them, in heights of the bell: the bell is oblong, 0.4 wide, and tapers to a smooth, domed top; it has four
// sides (some fossils are "cuboidal") and four textured zones down its corners with smooth ones between them. The
// stomach is a large half ball under the top, the top third of the height. From it hangs a thin column, the mouth
// tube, to between a half and two thirds of the height (here 0.62). Four long ovoid gonads, 0.45 long, lie along the
// corners, halfway between the rim and the tube. More than 90 tentacles like fingers, 0.15 long and evenly spaced,
// grow from the inner side of the rim and taper to a smooth point. No canals, no sense organs and no shelf at the rim
// were found.
// Estimates, because no fossil shows them: how thick the wall is (as in living box jellyfish: about 0.09 at the top,
// 0.03 down the sides, under 0.01 at the rim), the four shallow pouches of the stomach and the four lips of the mouth.
// One unit from the rim (y = 0) to the top (y = 1), the tentacles hang below.
// MD_TOP: how high the hollow under the bell reaches. mdOut, mdIn: how wide the bell is at a height on its outside
// and in its hollow (half of it, across its flat sides). mdEx: its outline at a height, from square with round
// corners (4.2) below to a circle (2) at the top. fsMedusa has mdOut and the thickness of the wall too: change one,
// change the other
const MD_TOP = 0.91;
const mdOut = (y) => 0.2 * sqrt(max(1 - pow(max(y, 0), 3.4), 0));
const mdIn = (y) => 0.176 * sqrt(max(1 - pow(max(y, 0) / MD_TOP, 3), 0)) + 0.016 * (1 - sstep(0, 0.14, y));
const mdEx = (y) => 2 + 2.2 * (1 - sstep(0.5, 0.97, y));
// the outline of a section at the angle a: e = 2 a circle, more a square with round corners, less a star with four
// blunt points on the axes
const mdSq = (a, e) => { const c = cos(a), s = sin(a), k = pow(pow(abs(c), e) + pow(abs(s), e), -1 / e); return [c * k, s * k]; };
// n angles that stand evenly along such an outline (evenly by angle, the corners would get fewer)
const mdEven = (n, e) => {
  const M = 1440, L = [0]; let p = mdSq(0, e);
  for (let k = 1; k <= M; k++) { const q = mdSq(k / M * TAU, e); L.push(L[k - 1] + hypot(q[0] - p[0], q[1] - p[1])); p = q; }
  return Array.from({ length: n }, (_, j) => { const l = (j + 0.5) / n * L[M]; let k = 0; while (L[k + 1] < l) k++; return (k + (l - L[k]) / (L[k + 1] - L[k])) / M * TAU; });
};
// The mesh. The animal is see-through: its triangles are laid over each other in the order of the mesh, and nothing
// sorts them. So the parts come from the inside out: the hollow under the bell, the stomach with the mouth tube, the
// gonads, the tentacles, and last the outside of the bell with its rim. Every part but the hollow is shown from its
// outside only (fsMedusa), so each is built with its outside as its front. The order is right from the side, from
// above and from below.
// aux: 0 the outside of the bell, -0.5 the hollow, -0.75 a gonad, -0.9 the mouth tube, -1 the stomach. Above 0 a
// tentacle, which carries two numbers there: (1 + 16 k + h) / 127, with k the ring down the tentacle (0 at its root,
// 6 its tip) and h a number of its own from 0 to 15, so that each tentacle can move a little differently
function meshMedusa() {
  const m = new Mesh();
  // a ring of points round the axis at the height y, w wide, with the outline e, at the angles A
  const ring = (y, w, e, A, aux) => A.map((a) => { const [x, z] = mdSq(a, e); return m.v(x * w, y, z * w, aux); });
  // A surface through rings that all go round the same way (from +x towards +z), closed with a point before the
  // first (first) and after the last (last) where one is given. With the rings from the top down its front is its
  // outside, from the bottom up its inside
  const skin = (rings, first, last) => {
    for (let k = 0; k < rings.length - 1; k++) for (let s = 0, n = rings[k].length; s < n; s++) { const s2 = (s + 1) % n; m.quad(rings[k][s], rings[k][s2], rings[k + 1][s2], rings[k + 1][s]); }
    const a = rings[0], b = rings[rings.length - 1];
    if (first !== undefined) for (let s = 0; s < a.length; s++) m.tri(a[(s + 1) % a.length], a[s], first);
    if (last !== undefined) for (let s = 0; s < b.length; s++) m.tri(b[s], b[(s + 1) % b.length], last);
  };
  // n angles round the axis; bend: closer together at the four corners, where the outline of the bell turns
  const round = (n, bend = 0) => Array.from({ length: n }, (_, s) => { const u = s / n * TAU; return u + bend * sin(4 * u); });
  // the hollow, from the rim up: its front looks into the hollow
  const AI = round(48, 0.12), hollow = [];
  for (let k = 0; k < 14; k++) { const y = 0.001 + (MD_TOP - 0.001) * (1 - pow(1 - k / 14, 2)); hollow.push(ring(y, mdIn(y), mdEx(y / MD_TOP), AI, -0.5)); }
  skin(hollow, undefined, m.v(0, MD_TOP, 0, -0.5));
  // the stomach: a dome that fills the top of the hollow, with four shallow pouches towards the flat sides; its
  // under side runs into the mouth tube, a thin column that ends in four lips (each: height, half width, outline, aux)
  const AO = round(16), gut = [];
  for (const y of [0.893, 0.875, 0.85, 0.815, 0.775, 0.735, 0.7, 0.672]) gut.push(ring(y, 0.84 * mdIn(y + 0.012), 1.5, AO, -1));
  for (const [y, w, e, aux] of [[0.648, 0.1, 1.55, -1], [0.628, 0.076, 1.65, -1], [0.612, 0.052, 1.8, -1], [0.598, 0.035, 2, -1], [0.57, 0.027, 2, -0.9], [0.51, 0.024, 2, -0.9],
    [0.45, 0.024, 2, -0.9], [0.415, 0.027, 1.8, -0.9], [0.395, 0.036, 1.5, -0.9], [0.382, 0.048, 1.3, -0.9], [0.386, 0.03, 1.3, -0.9]]) gut.push(ring(y, w, e, AO, aux));
  skin(gut, m.v(0, 0.899, 0, -1), m.v(0, 0.405, 0, -0.9));
  // the gonads: four long ovoids along the corners, flat towards the wall, thickest below their middle and a
  // little lumpy
  for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
    const d = [sx * sqrt(0.5), sz * sqrt(0.5)], c = [-d[1], d[0]], rings = [], out = (s) => mix(0.11, 0.124, s);
    for (let k = 1; k < 10; k++) {
      const s = k / 10, f = pow(sin(PI * pow(s, 1.2)), 0.75), row = [];
      for (let b = 0; b < 8; b++) {
        const a = b / 8 * TAU, lump = 1 + 0.12 * sin(k * 2.3 + sx * 1.9 + sz * 0.7 + b * 2.4), r = out(s) + cos(a) * 0.019 * f * lump, t = sin(a) * 0.034 * f * lump;
        row.push(m.v(d[0] * r + c[0] * t, 0.65 - 0.45 * s, d[1] * r + c[1] * t, -0.75));
      }
      rings.push(row);
    }
    skin(rings, m.v(d[0] * out(0), 0.653, d[1] * out(0), -0.75), m.v(d[0] * out(1), 0.197, d[1] * out(1), -0.75));
  }
  // the tentacles: 96 fingers under the inner side of the rim, evenly spaced along it. Each as long as it likes
  // (0.1 to 0.17), curving out a little, round, and tapering to a blunt point
  const AT = mdEven(96, 4.2);
  for (let j = 0; j < 96; j++) {
    const [x, z] = mdSq(AT[j], 4.2), l = hypot(x, z), d = [x / l, z / l], c = [-d[1], d[0]];
    const h = 0.1 + 0.07 * ihash(j, 3, 7), o = 0.04 + 0.2 * ihash(j, 5, 1), own = floor(16 * ihash(j, 9, 4)), rings = [];
    for (let k = 0; k < 6; k++) {
      const q = k / 6, r = 0.188 * (1 + o * q * q), rad = 0.0068 * pow(1 - pow(q, 2.4), 0.6), row = [];
      for (let s = 0; s < 5; s++) { const b = s / 5 * TAU, e = cos(b) * rad, f = sin(b) * rad; row.push(m.v(x * r + d[0] * e + c[0] * f, 0.006 - h * q, z * r + d[1] * e + c[1] * f, (1 + 16 * k + own) / 127)); }
      rings.push(row);
    }
    skin(rings, undefined, m.v(x * 0.188 * (1 + o), 0.006 - h, z * 0.188 * (1 + o), (97 + own) / 127));
  }
  // the outside of the bell, from the top down, the rings closer together where it rounds off; then round the rim
  // to the edge of the hollow: the rim is a lip with a thickness
  const AB = round(64, 0.12), bell = [];
  for (let k = 18; k >= 0; k--) { const y = 1 - pow(1 - k / 19, 2.2); bell.push(ring(y, mdOut(y), mdEx(y), AB, 0)); }
  bell.push(ring(-0.005, 0.1962, 4.2, AB, 0), ring(0.001, mdIn(0.001), 4.2, AB, 0));
  skin(bell, m.v(0, 1, 0, 0));
  return m;
}
// MD_ST: how far one pulse carries it, in heights of its bell. MD_PUSH: for how many pulse lengths the push of one
// pulse lasts (more than one: it never comes to a halt between two pulses)
const MD_ST = 0.18, MD_PUSH = 1.5;
const S_MEDUSA = /*wgsl*/`
// Instance: a = the place it keeps about (the middle of its bell) and two fifths of the radius of the round it
// travels there (w), b = where in its cycle of bout and rest it is at the time 0 (0 to TAU), a number no longer
// used, the height of its bell, a seed.
// What a jellyfish is doing at a moment (docs/briefs/cambrian-life.md, stage C; every number is an estimate: no
// fossil shows how it swam). vsMedusa draws that. mdMove in JavaScript, below the shaders, is its twin for the zoo
// and for the checks: change one, change the other (node tools/motion.mjs cambrian says whether the two agree).
// It swims in bouts: n pulses (3 to 6, each animal its own number), one every 2.5 to 3.3 s, then it rests for a good
// one and a half times as long and sinks, then again; each cycle begins a little sooner or later than the last. A
// pulse carries it MD_ST bell heights along the way its bell leans: up, and a little to the side. The bell leans
// the way it travels, 14 to 21 degrees, and that way turns slowly: the side steps of its bouts lie on a round of
// 4 to 9 cm about its place (no wider: the next jellyfish floats 30 cm away), which takes it two to eight minutes. In the rest it sinks back what the
// bout has lifted it, a little more or less from one cycle to the next (within 6 cm of its height), with the
// tentacles spread. And the current carries it (stage A): the surge of the gust at its place (gustS in air.js, the
// one the drifting specks get) shifts it down the current and back. It gives way to the water by two fifths of what
// a speck does: 10 cm to either side at the very most.
// p: the middle of its bell; T: the way its bell points (up, leaning); vr: how fast it travels against the mean of a
// bout; bp: where in its pulse; amp: 1 while it pulses, 0 while it rests; mo: how far the tentacles are spread; bd:
// the metres its pulses have carried it; q: the pulses of this bout so far (below 0 before it, above n after it);
// n: the pulses of a bout. (kl, fin, rb: what tools/motion.mjs asks of every kind)
const MD_ST = ${MD_ST}; const MD_PUSH = ${MD_PUSH};
struct MdMove { p: vec3f, T: vec3f, kl: f32, vr: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32, q: f32, n: f32 }
fn mdMove(a: vec4f, b: vec4f, t: f32) -> MdMove {
  var m: MdMove;
  let sd = b.w; let sz = b.z;
  // ---- the cycle of bout and rest: 19 to 51 s, the longer the more pulses a bout has. (The cycles a second, kc,
  // are a whole number of 4096ths: the same number here and in the zoo, and seaTurns counts with it for hours
  // without loss. lp: how far into this cycle, lk: which cycle, x0: where in the cycle the bout begins)
  let n = 3. + floor(seaH(sd, 5.9) * 4.);
  let A = select(select(select(80., 95., n < 5.5), 119., n < 4.5), 159., n < 3.5);
  let kc = (A + floor(seaH(sd, 13.3) * .32 * A)) / 4096.; let lf = b.x / TAU;
  let lp = fract(seaTurns(t, kc, 4096.) + lf); let lk = round(t * kc + lf - lp);
  // (x0 goes up and down with the scattered number and never jumps with it: where that number wraps from 1 to 0
  // the shader and the zoo may round to different sides, and with a jump there they were a pulse apart for a cycle)
  let x0 = .03 + .1 * abs(2. * seaScat(lk, sd) - 1.);
  let q = (lp - x0) * 2.6 * n;
  // ---- the way of this bout, in pulses (W), and how fast it grows (W1): every pulse pushes for MD_PUSH pulse
  // lengths, softly on and off, so the pushes run into each other
  var W = 0.; var W1 = 0.;
  for (var j = 0.; j < n - .5; j += 1.) { let u = (q - j) / MD_PUSH; W += seaQ(u); W1 += seaQ1(u); }
  // ---- where that takes it. tl: how far the bell leans; st: the metres of one pulse, dh of them to the side and dv
  // up; th: where on its round (the side steps of all its bouts so far, lk cycles of n pulses and W of this one)
  let tl = .24 + .12 * seaH(sd, 9.1); let dr = select(-1., 1., seaH(sd, 7.7) < .5); let R = 2.5 * a.w;
  let st = MD_ST * sz; let dh = st * sin(tl); let dv = st * cos(tl); let c = dh / (TAU * R);
  let th = TAU * (dr * fract(fract(lk * (n * c)) + W * c) + seaH(sd, 3.1));
  // (the height it starts a cycle from: B, a little other each time and never far from a.y. The rest takes it
  // from the top of this bout down to where the next one starts)
  let B0 = .3 * sz * sin(.83 * lk + 17. * sd); let B1 = .3 * sz * sin(.83 * (lk + 1.) + 17. * sd);
  let S = ss(x0 + .42, 1., lp); let sg = .4 * gustS(a.xz, t);
  m.p = vec3f(a.x + R * cos(th) + DRIFT.x * sg, a.y + B0 + dv * W - (n * dv + B0 - B1) * S, a.z + R * sin(th) + DRIFT.z * sg);
  // ---- the bell leans the way it travels, and a little this way and that (a turn in 30 s and in 37 s)
  let lean = tl * dr * vec2f(0. - sin(th), cos(th))
    + .07 * vec2f(sin(TAU * seaTurns(t, 137. / 4096., 4096.) + 9. * sd), cos(TAU * seaTurns(t, 111. / 4096., 4096.) + 5. * sd));
  let ang = length(lean); let k = sin(ang) / ang;
  m.T = vec3f(lean.x * k, cos(ang), lean.y * k);
  m.kl = 0.; m.vr = W1 / MD_PUSH; m.bp = TAU * fract(clamp(q, 0., n)); m.amp = ss(0., .25, q) * (1. - ss(n - .25, n, q));
  m.mo = ss(x0 + .4, x0 + .52, lp) * (1. - ss(.9, 1., lp));
  m.fin = vec2f(0.); m.rb = 0.; m.bd = st * (lk * n + W); m.q = q; m.n = n;
  return m;
}
// how far the bell is drawn in at the pulse count q of a bout of n pulses (the whole pulses, and how far into the
// next): it draws in quickly and lets go slowly. Before the bout and after it: not at all
fn mdK(q: f32, n: f32) -> f32 { let u = fract(q); return ss(0., .3, u) * ss(1., .3, u) * step(0., q) * step(q, n); }
// how milky the jelly of the wall is: how much of the light a way of one height of the bell through it scatters
const MD_MILK = 2.5;
@vertex fn vsMedusa(i: VI) -> VO {
  var o: VO;
  let t = g.cam.w; let sd = i.b.w; let au = i.n.w; let m = mdMove(i.a, i.b, t); let fq = m.q; let fp = TAU * fq;
  // a tentacle carries two numbers in aux (see meshMedusa): how far down it a place is (tn, 1 at its tip), and a
  // number of its own (th)
  let cd = round(au * 127.) - 1.; let isT = step(0., cd); let tk = floor(max(cd, 0.) / 16.);
  let tn = isT * tk / 6.; let th = (max(cd, 0.) - 16. * tk) / 16.;
  var l = i.p; let hy = sat(l.y); let r2 = dot(l.xz, l.xz); let cx = l.x * l.x / max(r2, 1e-8);
  // The pulse (fq: the pulses of this bout so far, see mdMove; in the rest between two bouts the bell hangs open).
  // The rim leads: it draws in first and most, the wall above it follows a little later and less, the top
  // hardly moves. The flat sides fold in further than the four corners (c4: 1 at a side, -1 at a corner; the lower
  // half of the bell is the soft one in the fossils). What is inside goes with the wall beside it. The tentacles
  // follow the rim like whips: a place down a tentacle is where the rim was a little earlier, each tentacle with
  // its own delay. And the bell gets a little longer as it draws in
  let c4 = (8. * cx * cx - 8. * cx + 1.) * ss(.03, .1, sqrt(r2));
  let k = mdK(fq - (1.1 * hy + tn * (1.3 + .9 * th)) / TAU, m.n);
  let sq = 1. - .22 * k * pow(1. - hy, 1.6) * (1. + .35 * c4);
  l = vec3f(l.x * sq, l.y * (1. + .05 * mdK(fq - .0955, m.n) * step(0., l.y)), l.z * sq);
  // the mouth tube hangs: it swings a little, and its lips open as the bell draws in
  let hang = step(-.95, au) * step(au, -.82) * sat((.6 - l.y) / .22);
  let lip = 1. + .3 * mdK(fq - .1273, m.n) * hang * ss(.44, .39, l.y);
  l = vec3f(l.x * lip + hang * hang * .02 * sin(t * .8 + sd * 23.), l.y, l.z * lip + hang * hang * .02 * cos(t * .67 + sd * 41.));
  // the tentacles sway, each in its own slow rhythm and each set a little to one side, in waves that run down them;
  // and they trail behind the bell as it rises with its pulse. While it rests and sinks they spread (m.mo): out
  // from the rim, their ends lifted by the water it sinks through
  let rd = normalize(l.xz + vec2f(1e-5, 0.)); let td = vec2f(-rd.y, rd.x); let ta = pow(tn, 1.5);
  let own = rd * (.018 * sin(t * .9 + th * 6.28 + 2.2 * tn + sd * 31.) + .012 + .075 * m.mo * (.7 + .6 * fract(th * 3.7 + sd)))
    + td * (.022 * sin(t * .63 + th * 19. - 2.8 * tn + sd * 17.) + .05 * (fract(th * 7.37 + sd) - .5));
  l = vec3f(l.x + own.x * ta, l.y + tn * .025 * m.amp * (sin(fp - 1.6 - 1.2 * tn) - sin(fp - 1.6)) + .04 * m.mo * tn * tn, l.z + own.y * ta);
  // The current streams them to the lee side (stage A): the water goes past the bell, which keeps about its place,
  // and takes the tentacles with it, further the stronger the gust and the further down a tentacle, each a
  // little later than the one beside it, with a ripple that runs down it. In a lull they hang as they did. (The
  // way the current goes, turned into the animal's own space: each stands turned its own way, c0 and s0)
  let c0 = cos(sd * 40.); let s0 = sin(sd * 40.);
  let gf = gust(i.a.xz, t - .3 * th - .25 * tn);
  let lee = vec2f(FLOW.x * c0 + FLOW.y * s0, FLOW.y * c0 - FLOW.x * s0) * (ta * (.012 + .038 * gf * gf / (1. + .25 * gf * gf)) * (1. + .25 * sin(t * 2.1 - 4. * tn + th * 11.)));
  l = vec3f(l.x + lee.x, l.y + .35 * length(lee) * tn, l.z + lee.y);
  // the soft lower half of the bell sways a little, and the tentacles with it
  let sk = (1. - hy) * (1. - hy) * .03;
  l = vec3f(l.x + sk * sin(t * .5 + sd * 13.), l.y, l.z + sk * cos(t * .43 + sd * 7.));
  // each stands turned its own way
  let p = vec3f(l.x * c0 - l.z * s0, l.y - .5, l.x * s0 + l.z * c0);
  let n0 = vec3f(i.n.x * c0 - i.n.z * s0, i.n.y, i.n.x * s0 + i.n.z * c0);
  // and leans the way it travels (m.T of mdMove: where its top points): turned about its middle, and its normals
  // with it
  let ca = m.T.y; let sa = length(m.T.xz); let ax = vec3f(m.T.z, 0., 0. - m.T.x) / max(sa, 1e-4);
  let pw = p * ca + cross(ax, p) * sa + ax * dot(ax, p) * (1. - ca);
  let n = n0 * ca + cross(ax, n0) * sa + ax * dot(ax, n0) * (1. - ca);
  let w = dodge(m.p, .4 * i.b.z + 2. * g.fwd.w, 1., .55 * i.b.z) + pw * i.b.z;
  // (to the fragment shader a tentacle says how far down it a place is: .03 at its root, 1 at its tip)
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = n; o.op = i.p; o.sd = sd; o.lt = mix(au, .03 + .97 * tn, isT);
  return o;
}
// It is see-through (glass in its kind): this returns its colour times its alpha, and the alpha.
// Colours are free: no fossil shows them. The bell is glass with a milk in it, blue-white: clear where one looks
// straight through its wall and milky where the view runs along it, so that the outside and the hollow each show
// their own outline, with the wall between them. Its jelly scatters the blue of the light and lets the warm part
// through, so against the sun it glows warm. Inside it the stomach, rose, the mouth tube, pale, and the gonads,
// orange; the tentacles pale with warm tips. Each animal in its own tone, from rose to orange
@fragment fn fsMedusa(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let lt = i.lt; let sd = i.sd; let y = i.op.y;
  let organ = step(lt, -.62); let inner = step(-.62, lt) * step(lt, -.25); let tent = step(.015, lt); let wall = 1. - organ - inner - tent;
  let gon = organ * step(-.82, lt); let tube = (organ - gon) * step(-.95, lt); let stom = organ - gon - tube;
  let tn = sat((lt - .03) / .97) * tent;
  let an = atan2(i.op.z, i.op.x + 1e-5);
  // two looks at the mottling, each turned its own way (one alone shows the grid of the texture), with a share of
  // the height in them (or they run in streaks down the wall); coarser on what is inside
  let q = i.op * mix(1., .5, organ);
  let tg = textureSample(tD, sR, vec2f(q.x * 41. + q.z * 23., q.z * 37. - q.x * 19.) + q.y * vec2f(29., 43.) + sd) * .5
    + textureSample(tD, sR, vec2f(q.x * 67. - q.z * 31., q.z * 71. + q.x * 43.) + q.y * vec2f(53., 31.) + .37) * .5;
  // (the relief fades where it would be finer than the pixels)
  let fine = ss(.02, .005, fwidth(i.op.x) + fwidth(i.op.y) + fwidth(i.op.z));
  // The relief. Outside: granules on the four corner zones, the sides and the top smooth (as the fossils show them).
  // In the hollow: the fine bands of the muscle that draws the bell in. The stomach lies in folds, the gonads are
  // grainy
  let cz = pow(abs(sin(2. * an)), 4.) * ss(.97, .72, y) * wall;
  let band = (.5 + .5 * cos(y * TAU * 34.)) * ss(.9, .5, y) * inner;
  let fold = (.5 + .5 * cos(an * 14. + 4. * tg.a)) * stom;
  let ns = normalize(i.n) * select(-1., 1., ff);
  let nr = skinRelief(ns, i.wp, ((tg.a - .5) * .0008 * cz - band * .00025 + fold * .0009 + (tg.b - .5) * .0018 * gon) * fine);
  // Only the hollow is seen from both its sides. Every other part shows its outside alone: the far side of the bell
  // would be laid over what is inside it, and the far side of a round thing over its near side
  if (!ff && inner < .5) { return vec4f(0.); }
  let V = normalize(g.cam.xyz - i.wp); let dist = distance(g.cam.xyz, i.wp); let L = g.sun.xyz;
  // (a tentacle is too thin for its five sides to show: its light is that of a round, soft thing)
  let n = normalize(mix(nr, V, .6 * tent)); let ndv = sat(dot(n, V)); let nds = sat(dot(ns, V)); let edge = pow(1. - ndv, 2.5);
  let z = zone(i.wp); let vv = vol(i.wp); let sh = shadow1(i.wp);
  let E = sunE(i.wp.y, z) * sh; let am = amb(i.wp, vec3f(n.x, abs(n.y) * .5 + .45, n.z), vv.g, z);
  let hue = fract(sd * 5.3); let tone = fract(sd * 13.7);
  // From afar it is a soft pale shape and not a drawn outline: its skins count for more there and their edges for
  // less, and what is inside is denser
  let far = ss(6. * TSC, 26. * TSC, dist);
  // The wall. Its jelly is milky by the way the view takes through it: wo is how wide the bell is at this height, tw
  // how thick its wall (mdOut and mdIn of the mesh). Straight through, the way is the thickness; at a slant it is
  // longer, up to where the view misses the hollow and leaves by the outside again. On top of that the skin of the
  // outside, milky towards its edge, and the frost of the corner zones
  let wo = max(.2 * sqrt(max(1. - pow(sat(y), 3.4), 0.)), .08);
  let tw = .008 + .018 * ss(0., .14, y) + .075 * pow(ss(.3, 1., y), 3.);
  let milk = 1. - exp(-MD_MILK * min(tw / max(nds, .07), 2. * wo * nds));
  let aw = .06 + .12 * far + (.48 - .18 * far) * edge + milk + cz * (.05 + .14 * tg.a * fine);
  // the skin of the hollow: milky towards its edge too, so the hollow has its own outline inside that of the bell
  let ai = .07 + .1 * far + (.46 - .14 * far) * pow(1. - ndv, 2.) + .06 * band;
  // what is inside is denser in its middle than at its edge, as a soft body is; the tentacles denser to their tips
  let ao = (mix(.56, .72, gon) - .12 * tube + .32 * ndv) * (1. + .3 * far);
  let at = mix(.5, .76, tn) + .18 * far;
  // (and it goes with the haze: beyond what the water lets one see, nothing of it is left)
  let al = min(wall * aw + inner * ai + organ * ao + tent * at, .95) * ss(70., 35., dist);
  // the colours: the bell blue-white, its hollow a little warmer; stomach and gonads rose to orange, mottled, dark in
  // the folds; the mouth tube pale with lips of the stomach's colour; the tentacles pale with warm tips
  let warm = mix(vec3f(.9, .28, .32), vec3f(1., .46, .16), hue);
  var co = mix(warm, vec3f(1., .52, .2), .6 * gon);
  co = mix(co, vec3f(.92, .72, .68), tube * ss(.37, .43, y)) * (.68 + .64 * tg.a) * (1. - .42 * fold) * mix(.82, 1.18, tone);
  let alb = wall * mix(vec3f(.88, .9, 1.5), vec3f(.76, .96, 1.4), hue) + inner * vec3f(1., .86, 1.2) + organ * co
    + tent * mix(vec3f(.93, .88, .93), vec3f(1., .56, .36), ss(.2, 1., tn));
  // its light. Glass takes it from all round, and little from the sun: what is inside is lit as a soft round body,
  // darker where it turns away from the viewer
  let glass = wall + inner; let dif = sat(dot(n, L));
  let c = alb * (E * mix(.32 + .52 * dif, .2 + .22 * dif, glass) + am * mix(1.35, 1.75, glass)) * mix(1., .58 + .42 * ndv, organ);
  // the sheen of the outside: a soft light of the sun on the smooth shape, not on every granule (that glitters)
  let H = normalize(V + L);
  let spec = E * (pow(sat(dot(ns, H)), 70.) * (wall * .75 + organ * .18 + tent * .22) + pow(sat(dot(ns, H)), 10.) * wall * .07) * (1. - .6 * far);
  // Where the sun comes through, it glows. Its jelly lets the warm light through; organs glow in their colour but
  // less than the bell, so the hollow and the organs read from below instead of burning out
  let gc = wall * vec3f(1., .97, .82) + inner * vec3f(1., .9, .85) + organ * co * co * 1.3 + tent * vec3f(1., .8, .7);
  let back = pow(sat(-dot(V, L)), 3.) * 1.2 + .12 * sat(-dot(n, L)) + .05;
  let damp = mix(1., .3, sat(-V.y * 1.5));
  let gl = gc * E * back * TRANS * (wall * (.3 + .7 * edge) + inner * .5 + organ * .7 + tent * .8) * damp;
  return vec4f(min(max(fog(c, i.wp, z), vec3f(0.)), vec3f(40.)) * al + (gl * al * 1.5 + spec * ss(70., 35., dist)) * exp(-sg(z) * dist), al);
}
`;
// ---------------------------------------------------------------- zoo
// What a jellyfish is doing: mdMove of the shader, step for step (change one, change the other; node
// tools/motion.mjs cambrian says whether the two agree). For the animal at i in the list a, at the scene time SK[60],
// into SK (swimmers.js): 16..18 the middle of its bell, 19..21 the way the bell points, 22 kl, 23 vr, 24 bp, 25 amp,
// 26 mo, 27 and 28 fin, 29 rb, 30 bd; 40..42 how far the surge of the current has carried the water it swims in; 44
// the pulses of this bout so far, 45 the pulses of a bout. And for the checks its clocks: 32 the cycles of bout and
// rest, 33 the pulses of this bout, 34 the pushes that have ended, 35 the stages of a cycle. (The surge is gustSJ of
// air.js, written out. The time comes in SK[60], not as an argument. Nothing here allocates)
const mdMove = (a, i) => {
  const t = SK[60], sz = a[i + 6], sd = a[i + 7];
  const n = 3 + floor(seaH(sd, 5.9) * 4), A = n < 3.5 ? 159 : n < 4.5 ? 119 : n < 5.5 ? 95 : 80;
  const kc = (A + floor(Math.fround(Math.fround(seaH(sd, 13.3) * Math.fround(0.32)) * A))) / 4096, lc = t * kc + a[i + 4] / TAU, lk = floor(lc), lp = lc - lk;
  const x0 = 0.03 + 0.1 * abs(2 * seaScat(lk, sd) - 1), q = (lp - x0) * 2.6 * n;
  let W = 0, W1 = 0; for (let j = 0; j < n; j++) { const u = (q - j) / MD_PUSH; W += seaQ(u); W1 += seaQ1(u); }
  const tl = 0.24 + 0.12 * seaH(sd, 9.1), dr = seaH(sd, 7.7) < 0.5 ? 1 : -1, R = 2.5 * a[i + 3], st = MD_ST * sz, dh = st * sin(tl), dv = st * cos(tl), c = dh / (TAU * R);
  const th = TAU * (dr * seaFr(seaFr(lk * (n * c)) + W * c) + seaH(sd, 3.1));
  const B0 = 0.3 * sz * sin(0.83 * lk + 17 * sd), B1 = 0.3 * sz * sin(0.83 * (lk + 1) + 17 * sd), S = sstep(x0 + 0.42, 1, lp);
  const fu = a[i] * FLOWJ[0] + a[i + 2] * FLOWJ[1], fv = -a[i] * FLOWJ[1] + a[i + 2] * FLOWJ[0], pa = t * 0.185 - fu * 0.37 + 0.6 * sin(fv * 0.11 + t * 0.03);
  const sg = 0.4 * (-2.140541 * cos(pa) - 0.321081 * cos(2 * pa) - 0.833333 * cos(t * 0.3 - fu * 0.6 + fv * 0.17 + 1.7) - 1.851852 * cos(t * 0.108 + fu * 0.02));
  SK[40] = DRIFTJ[0] * sg; SK[41] = 0; SK[42] = DRIFTJ[1] * sg;
  SK[16] = a[i] + R * cos(th) + SK[40]; SK[17] = a[i + 1] + B0 + dv * W - (n * dv + B0 - B1) * S; SK[18] = a[i + 2] + R * sin(th) + SK[42];
  const lx = -tl * dr * sin(th) + 0.07 * sin(TAU * (t * 137 / 4096) + 9 * sd), lz = tl * dr * cos(th) + 0.07 * cos(TAU * (t * 111 / 4096) + 5 * sd), ang = sqrt(lx * lx + lz * lz), k = sin(ang) / ang;
  SK[19] = lx * k; SK[20] = cos(ang); SK[21] = lz * k;
  const qc = q < 0 ? 0 : q > n ? n : q;
  SK[22] = 0; SK[23] = W1 / MD_PUSH; SK[24] = TAU * seaFr(qc); SK[25] = sstep(0, 0.25, q) * (1 - sstep(n - 0.25, n, q));
  SK[26] = sstep(x0 + 0.4, x0 + 0.52, lp) * (1 - sstep(0.9, 1, lp)); SK[27] = 0; SK[28] = 0; SK[29] = 0; SK[30] = st * (lk * n + W);
  SK[32] = lc; SK[33] = qc; SK[34] = clamp(q - 0.5, 0, n + 1);
  SK[35] = (lp >= x0 + 0.4) + (lp >= x0 + 0.42) + (lp >= x0 + 0.52) + (lp >= 0.9) + (q >= 0) + (q >= 0.25) + (q >= n - 0.25);
  SK[44] = q; SK[45] = n;
};
// A line up its bell, from near the rim to near the top, leaning as the bell leans. Its middle gives way to the
// viewer as its shader does, the line with it
const zooMedusa = (a, i) => {
  SK[60] = F[TIME]; mdMove(a, i);
  const sz = a[i + 6];
  ZP[0] = SK[16]; ZP[1] = SK[17]; ZP[2] = SK[18]; ZH[0] = 0.55 * sz; ZH[1] = 0.4 * sz; zooDodge(1);
  ZP[0] -= 0.4 * sz * SK[19]; ZP[1] -= 0.4 * sz * SK[20]; ZP[2] -= 0.4 * sz * SK[21];
  ZP[3] = 0.8 * sz * SK[19]; ZP[4] = 0.8 * sz * SK[20]; ZP[5] = 0.8 * sz * SK[21]; ZP[7] = sz * 0.22;
};
// For the checks. tools/motion.mjs (see there for what each part means): the twin of the shader's mdMove with its
// state and its clocks, what its way and its pulse are, what the pose is worth, and what stage C asks this kind to
// keep. drift: the speed that has to follow the pulse is the one through the water, which the surge of the current
// shifts (SK[40..42]). Its round: the one its side steps make about its place; the way of a round is what its
// pulses carry it meanwhile, up and to the side
const mdN = (a, i) => 3 + floor(seaH(a[i + 7], 5.9) * 4);
const mdPer = (a, i) => { const n = mdN(a, i), A = n < 3.5 ? 159 : n < 4.5 ? 119 : n < 5.5 ? 95 : 80; return 4096 / (A + floor(Math.fround(Math.fround(seaH(a[i + 7], 13.3) * Math.fround(0.32)) * A))); };
const mdQa = {
  fn: 'mdMove', drift: true,
  js: (a, i, t, o) => {
    SK[60] = t; mdMove(a, i);
    for (let q = 0; q < 6; q++) o[q] = SK[16 + q];
    o[6] = SK[29]; o[7] = SK[24] / TAU; o[8] = SK[25]; o[9] = SK[26]; o[10] = SK[27]; o[11] = SK[28]; o[12] = SK[22]; o[13] = SK[30];
    o[14] = SK[32]; o[15] = SK[33]; o[16] = SK[34]; o[17] = SK[35]; o[40] = SK[40]; o[41] = SK[41]; o[42] = SK[42];
  },
  clocks: ['a cycle of bout and rest ends', 'a pulse ends', 'the push of a pulse ends', 'a stage of the cycle: the bout begins and ends, it begins to sink, the tentacles spread and close'],
  // (is it in the middle of a bout at the time of the last call of js: every push that runs is a whole one)
  plain: () => SK[44] > 1 && SK[44] < SK[45] - 0.5,
  len: (a, i) => TAU * 2.5 * a[i + 3] / sin(0.24 + 0.12 * seaH(a[i + 7], 9.1)),
  round: (a, i) => TAU * 2.5 * a[i + 3] / (mdN(a, i) * MD_ST * a[i + 6] * sin(0.24 + 0.12 * seaH(a[i + 7], 9.1))) * mdPer(a, i),
  cruise: (a, i) => MD_ST * a[i + 6] * 2.6 * mdN(a, i) / mdPer(a, i), stride: (a, i) => MD_ST * a[i + 6],
  // the rim draws in by a fifth of the half width of the bell, 0.04 bell heights, and turns by about 12 degrees; the
  // tentacles (the jaw of the check) are 0.15 long and spread by about 30 degrees
  tail: 0.04, tailDeg: 12, jaw: 0.15, jawDeg: 30, fin: 0,
  keep: { depth: [33, 47.5], beat: 0.15 },
};
// tools/turntable.mjs --qa. mdBellAt: where the animal at i is at the scene time T, into o (with a heading that stays,
// so the camera keeps its side: a bell has no front). mdNextBout: the scene time, at or after t, at which the next
// bout of the animal at i begins
const mdBellAt = (a, i, T, o) => { SK[60] = T; mdMove(a, i); o[0] = SK[16]; o[1] = SK[17]; o[2] = SK[18]; o[3] = 1; o[4] = 0; o[5] = 0; o[6] = 0.3; };
const mdNextBout = (a, i, t) => {
  const sd = a[i + 7], per = mdPer(a, i), lf = a[i + 4] / TAU;
  for (let k = floor(t / per + lf) - 1; ; k++) { const tb = (k - lf + 0.03 + 0.1 * abs(2 * seaScat(k, sd) - 1)) * per; if (tb >= t) return tb; }
};
