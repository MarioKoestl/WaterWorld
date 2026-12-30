// ============================================================================
// silurian: straight-shelled cephalopods (orthocones)
// ============================================================================
// Its mesh, its shaders and what it does at a time (orMove, in WGSL and again in JavaScript). world.js lists it as
// a kind and gives it its instances. What it shares with the other animals of this era is in swimmers.js.
// It is the orthocone of the Ordovician (its swimmers_orthocones.js: the shell, and the soft parts of
// nautiloidSoft with ten arms and no hood), as the brief asks ("As in the Ordovician: a straight smooth cone"),
// on the paths of this era and with a plain shell. docs/research/silurian/orthocone.md says what was read:
//   - which straight shells Saaremaa has, how slender they were and how large: read by a research agent, NOT
//     checked by me, and not used: the cone keeps the proportions of the Ordovician's (estimate);
//   - colour: Manda and Turek 2015 (Estonian Journal of Earth Sciences 64 (1), 74 to 79, read by me) describe
//     "densely packed narrow longitudinal colour bands" on Lyecoceras? columnare of the late Ludlow of Gotland.
//     That is another island and another genus than the shells named for Saaremaa, so the shell here is plain, as
//     the brief asks: one horn tone, uneven at three sizes, with its growth lines as relief;
//   - posture: the same paper reads the bands "around the entire shell circumference" as a "vertical or
//     subvertical life orientation", and the "hyponomic sinus" as "active pulse-jet propulsion". The plan asks
//     for an animal that swims shell tip first, one jet a cycle. Both are in: a jet levels the animal out and
//     drives it tip first, and between jets its shell rises by 17 to 60 degrees, head down (estimate);
//   - soft parts: Mehl 1984 (Paläontologische Zeitschrift 58, 211 to 229, abstract read), on a straight shell of
//     the same age (Ludlow) from Bolivia: "The imprints of soft parts point that the orthocerates had 10 arms, two
//     of them shaped to long tentacles as recent coleoids have". So ten arms, the fourth pair longer. Which pair,
//     how much longer, head, eyes and funnel: built after squid and Nautilus (estimate).
// The mesh is modelled with the tip of the shell at the origin and the head at +z, y up; the shell is 0.55 of
// the unit long, the arms reach to about 1, the two long ones to 1.2: the instance says how large the animal is
// (shell 0.2 to 0.6 m).
// aux: 0-0.44 shell, 0.45-0.48 rim, 0.49-0.53 interior, 0.54-0.62 body, 0.63-0.68 eye ball,
//      0.69-0.72 eye socket, 0.73-0.75 socket rim and mouth, 0.76-0.94 arm, 0.95-1.0 funnel
function meshOrthocone(lo) {
  // lo: the simpler mesh for far ones (stage C5), about a fifth of the triangles
  const m = new Mesh();
  rseed(700);
  // SM 22 since stage F3 round 1: a rounder lip and body silhouette close up
  const SL = 0.55, SM = lo ? 10 : 22, SN = lo ? 12 : 30, OR = 0.075;
  const hn = (x) => { const v = sin(x * 127.1 + 311.7) * 43758.5453; return v - floor(v); };
  const sn = (x) => { const i = floor(x), f = x - i, u = f * f * (3 - 2 * f); return hn(i) * (1 - u) + hn(i + 1) * u; };
  // shell cross-section: wider than tall, visible irregularity and growth waviness
  const SR = (t) => (0.003 + (OR - 0.003) * pow(t, 0.73)) * (1 + 0.025 * sin(t * 72) + 0.015 * sn(t * 19) + 0.008 * sn(t * 43));
  const SO = (t, a) => (1 + 0.12 * cos(2 * a)) * (1 + 0.06 * sn(a * 1.8 + t * 7.3) + 0.03 * sn(a * 4.2 + t * 11));
  const SA = (t) => [sin(t * 2.9) * 0.006 + sin(t * 7.1) * 0.003, cos(t * 3.3) * 0.005 + cos(t * 5.7) * 0.003];

  // --- shell: ring by ring, each with its own radius and slight noise
  const shR = [];
  for (let k = 0; k <= SN; k++) {
    const t = k / SN, [dx, dy] = SA(t), r = SR(t), ring = [];
    for (let j = 0; j < SM; j++) { const a = j / SM * TAU; ring.push(m.v(dx + r * SO(t, a) * cos(a), dy + r * sin(a), t * SL, t * 0.44)); }
    shR.push(ring);
  }
  for (let k = 0; k < SN; k++) for (let j = 0; j < SM; j++) { const j2 = (j + 1) % SM; m.quad(shR[k][j], shR[k][j2], shR[k + 1][j2], shR[k + 1][j]); }
  const tip = m.v(0, 0, 0, 0);
  for (let j = 0; j < SM; j++) m.tri(shR[0][(j + 1) % SM], shR[0][j], tip);

  // --- rim: a rounded lip 0.06 D thick, rolled forward and back in, no sheet edge (qa 5a)
  const [ax, ay] = SA(1), DD = 2 * OR;
  const rF = [1.03, 1.06, 1.015, 0.94], rZ = [0, 0.02 * DD, 0.036 * DD, 0.022 * DD], rimR = [];
  for (let k = 0; k < 4; k++) {
    const ring = [];
    for (let j = 0; j < SM; j++) { const a = j / SM * TAU; ring.push(m.v(ax + OR * rF[k] * SO(1, a) * cos(a), ay + OR * rF[k] * sin(a), SL + rZ[k], 0.45 + k * 0.012)); }
    rimR.push(ring);
  }
  for (let j = 0; j < SM; j++) { const j2 = (j + 1) % SM; m.quad(shR[SN][j], shR[SN][j2], rimR[0][j2], rimR[0][j]); }
  for (let k = 0; k < 3; k++) for (let j = 0; j < SM; j++) { const j2 = (j + 1) % SM; m.quad(rimR[k][j], rimR[k][j2], rimR[k + 1][j2], rimR[k + 1][j]); }

  // --- interior: the lip's underside dives back into shadow behind the body, which fills the opening
  const inR = [];
  for (let j = 0; j < SM; j++) { const a = j / SM * TAU; inR.push(m.v(ax + OR * 0.84 * SO(1, a) * cos(a), ay + OR * 0.84 * sin(a), SL - 0.12 * DD, 0.51)); }
  for (let j = 0; j < SM; j++) { const j2 = (j + 1) % SM; m.quad(rimR[3][j2], rimR[3][j], inR[j], inR[j2]); }
  const iCap = m.v(ax, ay, SL - 0.2 * DD, 0.53);
  for (let j = 0; j < SM; j++) m.tri(inR[j], inR[(j + 1) % SM], iCap);

  // --- soft parts: body, eyes, arms and funnel, shared with Endoceras (nautiloidSoft in swimmers.js).
  // Stage E of ordovician-life.md: ten arms of 2 to 3 D (the pairs differ; here the fourth is 4.2 D), 0.12 to 0.14 D
  // thick at the root and 0.02 D at the tip, on a ring of 0.6 D; a slender head, widest 0.95 D, collar 0.6 D; eye
  // 0.28 D, hole 0.07 D
  m.eyes = nautiloidSoft(m, 2 * OR, [ax, ay, SL], 17.3, {
    inner: 0.52, body: [0.55, 0.62], eye: 0.70, ball: 0.65, dent: 0.74, tent: [0.77, 0.94], funnel: 0.97,
  }, 0.12, lo, { hood: 0, arms: 10, armLen: [2, 3], longPair: 3, longLen: 4.2, armThick: [0.105, 0.15], armTip: 0.02, ring: 0.6, headW: 0.95, collar: 0.6, eye: 0.28, eyeHole: 0.07,
    // (step 3, after its critic: the skin fills the opening of this shell, whose outline is SO; the roots of
    // the arms widen into one crown; twelve sides to an arm)
    lip: (a) => SO(1, a), fit: 0.455, fold: 0.03, root: 0.6, rootLen: 0.6, rootIn: 0.2, armSides: 12 });

  return m;
}

// ---------------------------------------------------------------- shaders
// How many there are (world.js), and the seed of the one with the rank r among them (m: a whole number from 0
// to 6, of chance): orJet reads the rank back from it
const OR_N = 200;
const orSeed = (r, m) => (m + (r + 0.5) / OR_N) / 7.31;
// where the two eyes of the mesh are (the ball's middle, its axis): the fragment shader paints the iris there
const OR_EYES = meshOrthocone(0).eyes, orV3 = (v) => `vec3f(${v.map((q) => q.toFixed(5)).join(', ')})`;
const S_ORTHO = /*wgsl*/`
// Instance: a = its path (where it begins in SEA_P, how many points it has, the metres from one to the next) and
// the point of it at which its group is at time 0. b.x = seed of the animal, b.y = pace of its group in m/s
// (above 0: the way round is the path's), b.z = its size in metres (the shell is 0.55 of it), b.w = how many
// metres ahead of that point it swims (the animals of a group one behind the other: world.js).
// How many jets a second: one in 2.0 to 6.4 s, and every tenth animal hangs longer between two, 6.9 to 9.3 s. No two
// of them jet at the same rate, or they would go on in step for ever: the seed of an animal holds its rank among the
// ${OR_N} of them (orSeed), and the rate goes by the rank, in steps of 8/4096: two next to each other in it are more
// than a whole jet apart after the longest round
fn orJet(s: f32) -> f32 {
  let r = floor(seaH(s, 7.31) * ${OR_N}.); let d = floor(r / 10.); let e = r - 10. * d;
  return select(640. + 8. * (r - d - step(4.5, e)), 440. + 8. * d, abs(e - 4.) < .5) / 4096.;
}
// What one animal is doing at the time t: orMove here, and again in JavaScript below (change one, change the
// other). All numbers are estimates. It is the cycle of the Ordovician's orthocone, counted the way seaTurns
// does it and laid on a path of SEA_WAYS: one jet, one cycle. Everything comes from one cycle angle th, so
// nothing can jump when the cycle starts again: its own time runs twice as fast as the clock just after the jet
// and less than half as fast before the next, so it shoots ahead and glides out and never slides back. Its place
// beside the path is its own and wanders a little on two slow clocks; the room of the path draws it in.
// p the tip of its shell, T the way it travels (tip first), vr its speed against its pace, bp the cycle angle
// (0 at the jet), mo how far the head is pulled in and the arms are closed (1 at the jet), fin.x how far the
// shell tip stands up between jets (radians), fin.y how far it has sunk, bd the metres it has swum
// (it jets by the clock: on the inside of a bend of its path a jet takes it less far than on the outside).
// (kl, amp, rb: what tools/motion.mjs asks of every kind)
struct OrMove { p: vec3f, T: vec3f, kl: f32, vr: f32, bp: f32, amp: f32, mo: f32, fin: vec2f, rb: f32, bd: f32 }
fn orMove(a: vec4f, b: vec4f, t: f32) -> OrMove {
  var m: OrMove;
  let s = b.x; let v0 = abs(b.y); let dr = sign(b.y); let kj = orJet(s);
  let jc = seaTurns(t, kj, 2048.) + seaH(s, 3.7); let th = TAU * (jc - .12);
  let dth = (.8 * sin(th) + .125 * sin(2. * th)) / (TAU * kj);
  let w1 = TAU * (seaTurns(t, 196. / 4096., 4096.) + seaH(s, 30.1)); let w2 = TAU * (seaTurns(t, 157. / 4096., 4096.) + seaH(s, 20.3));
  let pt = seaPathG(i32(a.x), a.y, a.z, v0, dr, a.w, v0 * dth + b.w, t);
  let Tp = normalize(pt.d) * dr; let N = normalize(cross(vec3f(0., 1., 0.), Tp)); let U = cross(Tp, N);
  let sd0 = (seaH(s, 47.3) - .5) * 1.2 + .08 * sin(w1); let up0 = (seaH(s, 83.1) - .5) * .56 + .06 * cos(w2);
  m.p = pt.p + N * (pt.r.x * sd0) + U * (pt.r.x * up0);
  m.T = Tp;
  let ch = .5 + .5 * cos(th);
  m.kl = 0.; m.vr = 1. + .8 * cos(th) + .25 * cos(2. * th); m.bp = TAU * fract(jc - .12); m.amp = 1.;
  m.mo = ch * ch * ch;
  m.fin = vec2f((.30 + .75 * seaH(s, 68.1)) * (1. - ch * ch), .04 * (.5 - .5 * cos(th)));
  m.rb = 0.; m.bd = v0 * (t + dth);
  return m;
}
@vertex fn vsOrtho(i: VI) -> VO {
  var o: VO;
  let m = orMove(i.a, i.b, g.cam.w); let t = g.cam.w; let s = i.b.x; let sz = i.b.z;
  // shell tip first: the body's axis points against the travel
  let Ax = 0. - m.T;
  let S = normalize(cross(vec3f(0., 1., 0.), Ax)); let Up = cross(Ax, S);
  var l = i.p; var n = i.n.xyz;
  let aux = i.n.w;
  // one jet, one cycle: in the first quarter the head pulls about 0.08 D into the shell, the arms close to a
  // bundle a little over half as wide and stream out behind the travel, the funnel tightens; over the rest the
  // head comes out and the arms open slowly to their rest spread
  let pl = m.mo;
  l.z -= step(.54, aux) * .012 * pl;
  let tF = step(.76, aux) * step(aux, .95);
  let tL = sat((aux - .76) / .18);
  let cl = 1. - .45 * tL * pl * tF;
  // No two hold their arms alike: how wide the fan stands open, which arms reach out and which hang together, how
  // long each is, and the side they all trail to. Slow waves round the crown, so that an arm is never torn
  let ang = atan2(l.y, l.x); let hv = TAU * vec2f(seaH(s, 61.7), seaH(s, 72.9)); let ax = tF * tL;
  let fan = mix(1., .5 + .6 * seaH(s, 53.1) + .25 * sin(2. * ang + hv.x) + .18 * sin(3. * ang + hv.y), ax);
  l = vec3f(l.xy * (cl * fan) + vec2f(cos(hv.x), sin(hv.x)) * (.045 * ax * tL), l.z + (l.z - .69) * ax * (.2 * sin(2. * ang + hv.y) + .12 * sin(3. * ang + hv.x)));
  // every arm by itself: a slow wave from root to tip in the arm's own plane, toward and away from the axis, with
  // its phase from the arm's angle round the axis, and a little sideways. The root stays still. (A turn of the
  // wave in 4 to 6 s, counted by seaTurns; the sideways part by the same clock, so that neither jumps)
  let wv = TAU * seaTurns(t, (717. + floor(seaH(s, 9.17) * 327.)) / 4096., 1024.) + ang * 2. + s * 40. - tL * 4.;
  let bnd = tF * tL * tL * (1. - .7 * pl);
  l += vec3f(cos(ang), sin(ang), 0.) * (.030 * sin(wv) * bnd);
  l += vec3f(0. - sin(ang), cos(ang), 0.) * (.012 * sin(wv + 1.7 + ang) * bnd);
  // funnel tightens with the jet
  l.y -= step(.95, aux) * .006 * pl;
  // posture: between jets the shell tip stands up, each animal by its own angle; during a jet the animal levels
  // out. It sinks a little as it slows
  let pt = m.fin.x;
  let cb = cos(pt); let sb = sin(pt);
  let zc = l.z - .30;
  l = vec3f(l.x, l.y * cb - zc * sb, l.y * sb + zc * cb + .30);
  n = vec3f(n.x, n.y * cb - n.z * sb, n.y * sb + n.z * cb);
  let w = dodge(m.p, .4 * sz + 2. * g.fwd.w, 0., 0.) + (S * l.x + Up * (l.y - m.fin.y) + Ax * l.z) * sz;
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = S * n.x + Up * n.y + Ax * n.z; o.op = i.p; o.sd = s; o.lt = i.n.w;
  return o;
}
@fragment fn fsOrtho(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let ns = normalize(i.n) * select(-1., 1., ff);
  let sd = i.sd; let lt = i.lt;
  let z = i.op.z; let x = i.op.x; let y = i.op.y;
  let h1 = hs(sd * 7.); let h2 = hs(sd * 23.);
  let tg = textureSample(tD, sR, vec2f(z * 25. + x * 15., y * 25.) + sd) * .5
    + textureSample(tD, sR, vec2f(z * 51. - x * 31., y * 47.) + sd + .37) * .5;
  let fine = ss(.006, .002, fwidth(z) + fwidth(x) + fwidth(y));
  // regions
  let shell = step(lt, .45);
  let rim = step(.45, lt) * step(lt, .49);
  let inner = step(.49, lt) * step(lt, .54);
  let body = step(.54, lt) * step(lt, .63);
  let ball = step(.63, lt) * step(lt, .68);
  let eyeS = step(.69, lt) * step(lt, .73);
  let eyeH = step(.73, lt) * step(lt, .76);
  let tent = step(.76, lt) * step(lt, .95);
  let funnel = step(.95, lt);
  let tV = sat((lt - .76) / .18);
  // the animal's own space, in D, and the fine noise of its skin
  let qD = i.op / .15;
  let dvs = y / max(length(vec2f(x, y)), .001);
  let fnz = fbm(qD * 7. + vec3f(sd * 13.), 2);
  // growth lines along the shell (relief, not painted): a smooth shell has them fine and faint. Closer together
  // towards the tip, where the shell grew when it was small, no two the same height, and plain to see only in
  // patches (cl1 below: where the shell is a shade darker)
  let cl1 = fbm(qD * 1.3 + vec3f(sd * 17.), 3); let cl2 = fbm(qD * 5.1 + vec3f(sd * 29.), 2);
  let gf = 240. * pow(max(z, .001), .8) * 6.2832;
  let gk = hs(floor(gf / 6.2832) * 3.1 + sd * 5.);
  let gb = (.5 - .5 * cos(gf)) * (.15 + .85 * gk * gk) * ss(1.8, .6, fwidth(gf)) * shell * (.25 + .75 * ss(.62, .38, cl1));
  // fine relief: the grain of the shell, and of the skin (strongest on the top of the head, almost none on the arms)
  let fn2 = vn(qD * 31. + vec3f(sd * 7.));
  let rh = (.0006 * gb + .0022 * (tg.a - .5) * fine + .0012 * (cl2 - .5)) * shell
    + (.0022 * (fnz - .5) + .0009 * (fn2 - .5) * fine) * (body * (.45 + .55 * sat(dvs)) + .4 * eyeS)
    + (.0006 * (fnz - .5) + .0005 * (fn2 - .5) * fine) * tent;
  let n = skinRelief(ns, i.wp, rh);
  // shell: one plain horn tone, a little paler below (no colour is known for a shell of this region and none is
  // shown). Never one flat tone, though: uneven at three sizes, as every surface is that has lived in the sea:
  // broad cloudy patches, the growth lines a shade darker in their furrows, a fine grain; every animal its own
  var alb = mix(vec3f(.40, .34, .24), vec3f(.47, .41, .30), .5 + .3 * h2);
  alb = mix(alb * vec3f(.90, .89, .88), alb * vec3f(1.10, 1.09, 1.05), shell * (.5 - .5 * dvs));
  alb *= (.66 + .68 * cl1) * mix(vec3f(1.07, 1., .90), vec3f(.93, 1., 1.07), cl2);
  alb *= .95 + .08 * gb;
  alb *= .86 + .3 * h1;
  alb *= .88 + .24 * tg.g;
  // rim: the lip in the shell's own tone
  alb = mix(alb, mix(vec3f(.50, .46, .38), vec3f(.56, .52, .44), h2), rim);
  // inner shell: dark
  alb = mix(alb, mix(vec3f(.12, .10, .08), vec3f(.18, .15, .10), h2) * (1. + .05 * tg.b), inner);
  // head and socket skin: the living tone at three sizes (a grey brown: no colour is known)
  let bton = skinTone(mix(vec3f(.27, .20, .17), vec3f(.24, .20, .16), h2), qD, dvs, tV * tent, sd);
  alb = mix(alb, bton, body + eyeS);
  // arms: the same skin, paler to the tips, each arm a little its own
  let tSd = hs(floor(atan2(y, x) * 6.) + sd * 100.);
  alb = mix(alb, mix(bton, vec3f(.36, .32, .27) * (.70 + .60 * cl2) * (1. - .12 * dvs), tV) * (.90 + .20 * tSd), tent);
  // the eye: the ball's iris and pupil from its own normal in the animal's space (the place and the axis of the
  // ball are those of nautiloidSoft for this mesh, as in the Ordovician)
  let eo = vec3f(x, y, z) - select(${orV3(OR_EYES[0].c)}, ${orV3(OR_EYES[1].c)}, x > 0.);
  alb = mix(alb, eyeIris(normalize(eo), select(${orV3(OR_EYES[0].n)}, ${orV3(OR_EYES[1].n)}, x > 0.), sd, .42) * .7, ball);
  // the shadowed gap round the ball
  alb = mix(alb, vec3f(.04, .03, .02), eyeH);
  // darker in every crease: the arm roots, under the lip, the fold round the eye
  alb *= 1. - .32 * tent * (1. - tV) - .30 * body * ss(.575, .553, lt) - .30 * eyeS * ss(.021, .014, length(eo));
  // funnel: dark muscular tube
  alb = mix(alb, mix(vec3f(.38, .28, .22), vec3f(.34, .25, .20), h2), funnel);
  // light: the shell is matte with a breath of sheen (rule L4: nothing shines under water), the soft parts get the
  // living light, and the ball alone is glossy with one small sharp highlight
  let soft = body + eyeS + eyeH + tent + funnel;
  let thin = tent * sat(2. * tV - 1.) * .8 + funnel * .6;
  var c = skinWet(alb, n, ns, i.wp, .03 * shell + .02 * rim, .05 * shell + .02 * rim);
  c = mix(c, skinLive(alb, n, ns, i.wp, thin, fnz, .7 * ball), sat(soft + ball));
  // the mouth: one plain dark hollow in the middle of the collar
  let mouth = sat(1. - tent - funnel) * ss(.682, .692, z) * ss(.016, .009, length(vec2f(x, y)));
  c = mix(c, vec3f(.030, .022, .015), mouth);
  return fin(fog(c, i.wp, zone(i.wp)));
}
`;

// ---------------------------------------------------------------- what it does, in JavaScript
// orJet and orMove of the shader once more. Change one, change the other. orMove: the animal at i of the list a,
// at the scene time GK[60], into GK (see GK in swimmers.js): GK[0..2] the tip of its shell, GK[3..5] the way it
// travels, GK[10] how far its arms are closed, GK[11] how far the shell tip stands up, GK[12] how far it has
// sunk. Its clocks from GK[16] on
const orJet = (s) => { const r = seaHN(s, 7.31, OR_N), d = floor(r / 10); e = r - 10 * d; return (e === 4 ? 440 + 8 * d : 640 + 8 * (r - d - (e > 4 ? 1 : 0))) / 4096; };
const orMove = (a, i) => {
  const t = GK[60], s = a[i + 4], pn = a[i + 1], v0 = abs(a[i + 5]), dr = a[i + 5] < 0 ? -1 : 1, kj = orJet(s);
  const jc = t * kj + seaH(s, 3.7), th = TAU * (jc - 0.12), dth = (0.8 * sin(th) + 0.125 * sin(2 * th)) / (TAU * kj);
  const c1 = t * 196 / 4096 + seaH(s, 30.1), c2 = t * 157 / 4096 + seaH(s, 20.3);
  const pts = seaAtG(a, i, v0 * dth + a[i + 7]), rm = SK[10];
  const tl = dr / sqrt(SK[3] * SK[3] + SK[4] * SK[4] + SK[5] * SK[5]), tx = SK[3] * tl, ty = SK[4] * tl, tz = SK[5] * tl, nl = sqrt(tx * tx + tz * tz), nx = tz / nl, nz = -tx / nl;
  const ux = ty * nz, uy = tz * nx - tx * nz, uz = -ty * nx;
  const side = rm * ((seaH(s, 47.3) - 0.5) * 1.2 + 0.08 * sin(TAU * c1)), up = rm * ((seaH(s, 83.1) - 0.5) * 0.56 + 0.06 * cos(TAU * c2));
  GK[0] = SK[0] + nx * side + ux * up; GK[1] = SK[1] + uy * up; GK[2] = SK[2] + nz * side + uz * up;
  GK[3] = tx; GK[4] = ty; GK[5] = tz;
  const ch = 0.5 + 0.5 * cos(th);
  GK[6] = 0; GK[7] = 1 + 0.8 * cos(th) + 0.25 * cos(2 * th); GK[8] = TAU * seaFr(jc - 0.12); GK[9] = 1; GK[10] = ch * ch * ch;
  GK[11] = (0.30 + 0.75 * seaH(s, 68.1)) * (1 - ch * ch); GK[12] = 0.04 * (0.5 - 0.5 * cos(th)); GK[13] = 0; GK[14] = v0 * (t + dth);
  GK[16] = jc - 0.12; GK[17] = pts; GK[18] = pts / pn; GK[19] = t; GK[20] = c1; GK[21] = c2;
};
// For the checks. tools/motion.mjs (see there for what each part means): every animal, the twin above, what the
// path and the jet are, what the pose is worth, and what the plan asks its paths to keep
const orQa = {
  fn: 'orMove', js: seaQaJs(orMove),
  clocks: ['a cycle of the jet ends', 'the next point of the path', 'a round of the path ends', 'a second of the scene time ends', 'a turn of its wandering to the sides ends', 'a turn of its wandering up and down ends'],
  plain: () => true,
  len: (a, i) => a[i + 1] * a[i + 2], cruise: (a, i) => abs(a[i + 5]), stride: (a, i) => abs(a[i + 5]) / orJet(a[i + 4]),
  // nothing beats: the pose is the head that pulls in and the arms that close (taken as a jaw of 0.3 that turns by
  // 15 degrees) and the shell that tips up by at most 60 degrees about a point 0.7 from the arm tips
  tail: 0, tailDeg: 0, jaw: 0.3, jawDeg: 15, fin: 0.7,
  keep: { length: [60, 160], depth: [1.5, 26], far: 60, beat: 0.15 },
};

// ---------------------------------------------------------------- zoo
// One orthocone: a line from the tip of its shell to its head, as vsOrtho draws it (its place, the way it
// travels, its posture and its sinking, turned about the point z = 0.30 of the mesh). The zoo's list is the
// kind's own, so the hint and the turntable see single animals; the engine asks it too for the choice between
// the near and the far mesh. Runs every frame, allocates nothing
const zooOrthocone = (a, i) => {
  GK[60] = F[TIME]; orMove(a, i);
  const z = a[i + 6], cb = cos(GK[11]), sb = sin(GK[11]), snk = GK[12];
  const axx = -GK[3], axy = -GK[4], axz = -GK[5], sl = sqrt(axx * axx + axz * axz), sx = axz / sl, sz = -axx / sl;
  const ux = axy * sz, uy = axz * sx - axx * sz, uz = -axy * sx;
  ZP[0] = GK[0] + (ux * (0.3 * sb - snk) + axx * 0.3 * (1 - cb)) * z;
  ZP[1] = GK[1] + (uy * (0.3 * sb - snk) + axy * 0.3 * (1 - cb)) * z;
  ZP[2] = GK[2] + (uz * (0.3 * sb - snk) + axz * 0.3 * (1 - cb)) * z;
  ZP[3] = (axx * cb - ux * sb) * z; ZP[4] = (axy * cb - uy * sb) * z; ZP[5] = (axz * cb - uz * sb) * z; ZP[7] = 0.09 * z;
};
