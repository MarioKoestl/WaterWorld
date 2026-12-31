// ============================================================================
// carboniferous: Essexella, the sea anemone of the mud
// ============================================================================
// Essexella asherae (step 3 of docs/briefs/carboniferous-plan.md). Every measure is in
// docs/research/carboniferous/essexella.md with its source: Plotnick, Young and Hagadorn 2023 (the text, their figures,
// and their reconstruction, fig. 11). A barrel 1.4 to 1.7 times as high as wide, widest at a third of its height, its
// rim 0.75 and its foot 0.8 of that; raised diamond-shaped warts in alternating rows, small and round at the top; one
// ring of short blunt tentacles; a mouth disc with a smooth ring; the lower part and the foot under the mud.
// Pulled in it is an egg-shaped dome, 0.8 as high and 1.1 as wide, with an open top a third of its width (it had no
// muscle to close it). Estimates: 24 tentacles, how far they are spread, the disc as high as the rim (deeper in, the
// animal read as an empty pot), how deep it sits, every colour, how fast it pulls in and opens.
//
// The mesh holds no shape, only where on the body a point is: x how far round (0 to 1), y which part and how far
// along it, z which tentacle. The vertex shader makes the body from that (esAt), open or pulled in or anything
// between, so one mesh does for every animal at every moment. Parts (floor of y): 0 the wall, from under the mud up to the rim;
// 1 the inside, from the rim to the mouth; 2 a tentacle.
const ES_T = 24;
function meshEssexella(lo) {
  const m = new Mesh(), grid = (part, n, k, f = (v) => v) => {
    const R = []; for (let j = 0; j <= k; j++) { const r = []; for (let i = 0; i <= n; i++) r.push(m.v(i / n, part + 0.999 * f(j / k), 0)); R.push(r); }
    for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) m.quad(R[j][i], R[j + 1][i], R[j + 1][i + 1], R[j][i + 1]);
  };
  grid(0, lo ? 11 : 84, lo ? 5 : 38); grid(1, lo ? 11 : 84, lo ? 2 : 13);
  const S = lo ? 3 : 8, K = lo ? 2 : 8;
  for (let t = 0; t < ES_T; t++) {
    const R = [];
    for (let j = 0; j <= K; j++) { const r = []; for (let i = 0; i < S; i++) r.push(m.v(i / S, 2 + 0.999 * sin(j / K * PI / 2), t)); R.push(r); }
    for (let j = 0; j < K; j++) for (let i = 0; i < S; i++) m.quad(R[j][i], R[j + 1][i], R[j + 1][(i + 1) % S], R[j][(i + 1) % S]);
  }
  return m.build();
}
// Its shade on the ground: a disc round it, in rings, laid over the ground as something
// see-through (x how far round, y how far out)
function meshEssexFoot() {
  const m = new Mesh(), R = [], n = 22, k = 5;
  for (let j = 0; j <= k; j++) { const r = []; for (let i = 0; i <= n; i++) r.push(m.v(i / n, j / k, 0)); R.push(r); }
  for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) m.quad(R[j][i], R[j + 1][i], R[j + 1][i + 1], R[j][i + 1]);
  return m.build();
}

const S_ESSEX = /*wgsl*/`
// An instance: x y z of the place on the mud, a zero, then its seed, the height of its column in metres, and the two
// scene times ERA.tick() writes when the diver has come too close: since when it is pulling in, and when that was last
// so. (JavaScript says when, the shader how: esShut there is the twin of the line for r here)
struct EsV { @builtin(position) cp: vec4f, @location(0) wp: vec3f, @location(1) n: vec3f, @location(2) op: vec3f, @location(3) @interpolate(flat) a0: vec4f, @location(4) @interpolate(flat) b0: vec4f };
struct EsE { c: f32, ph: f32, out: f32, R: f32, sway: vec2f, sd: f32 }
fn esH(s: f32, k: f32) -> f32 { return fract(s * k); }
// how far one is pulled in at the time t, 0 open and 1 shut: on its own clock (every 45 to 100 s, quickly in and slowly
// out again, some of the times only half), and when it was disturbed
fn esShut(b: vec4f, t: f32) -> f32 {
  let k = (41. + floor(esH(b.x, 57.1) * 50.)) / 4096.; let tH = floor(t); let x = fract(fract(tH * k) + (t - tH) * k + esH(b.x, 131.3));
  let n = round(t * k + esH(b.x, 131.3) - x); let q = fract(.618034 * n + 3.1 * b.x); let T = x / k; let hold = 3. + 7. * fract(q * 7.3);
  let own = (.35 + .65 * q) * ss(0., 1.3, T) * (1. - ss(hold, hold + 7. + 6. * q, T));
  let r = clamp(min((t - b.z) / .8, 1. - (t - b.w - 12. - 16. * esH(b.x, 83.1)) / (7. + 5. * esH(b.x, 29.9))), 0., 1.);
  return 1. - (1. - own) * (1. - r * r * (3. - 2. * r));
}
fn esPose(a: vec4f, b: vec4f, t: f32) -> EsE {
  var e: EsE; let s = b.x;
  // (some never open wholly, so they stand lower and wider than others)
  e.c = max(esShut(b, t), .20 * ss(.45, 1., esH(s, 251.3))); e.sd = s; e.out = mix(.52, .74, esH(s, 211.7)); e.R = .5 / mix(1.34, 1.72, esH(s, 17.9));
  // the water leans it a little, the way the tide goes, and the gusts rock it
  e.sway = FLOW * (tide(t) * (.055 + .05 * gust(a.xz, t))) + (vec2f(esH(s, 71.3), esH(s, 97.7)) - .5) * .52;
  e.ph = s * TAU * 7.;
  return e;
}
// the radius of the wall at v (0 its foot, 1 its rim) and how high that is, both in heights of the column: open, and pulled in
fn esWall(v: f32, e: EsE) -> vec2f {
  let lo = max(.33 - v, 0.) / .33; let hi = max(v - .33, 0.) / .67; let q = (v - .30) / .745;
  let ro = e.R * (1. - .2 * lo * lo - .25 * hi * hi * (1.55 - .55 * hi)); let rc = e.R * 1.1 * select(sqrt(max(1. - q * q, 0.)), 1. - .12 * lo * lo, v < .30);
  // (it does not shrink evenly: it bulges as it goes down)
  return vec2f(mix(ro, rc, e.c) + e.R * .10 * e.c * (1. - e.c) * 4. * ss(0., .5, v) * (1. - v), mix(v, v * .8 - .10, e.c) - (1. - e.out));
}
// the raised warts at the angle a and the height v: how high, 0 to 1. Twelve stand round it, as low upright cushions, each
// row set between those of the next; towards the top they get smaller and round. (Uneven in size and height, and on
// some animals hardly raised at all)
fn esWart(a: f32, v: f32, e: EsE) -> f32 {
  let top = ss(.45, .95, v); let U = a * 12. + .5 * sin(e.ph) + .26 * sin(v * 7. + e.ph + a * TAU * 2.); let V = v * (3.2 + 1.9 * v * v) + .22 * sin(a * TAU * 3. + e.ph) + .13 * sin(a * TAU * 5. + e.ph * 3. + v * 6.);
  let p = U + V; let q = U - V; let cp = floor(p); let cq = floor(q); let f = vec2f(p - cp, q - cq) - .5;
  // (its number, the same at both ends of the round: 12 steps on are the same wart)
  let id = cp + cq; let w = id - 24. * floor(id / 24.); let h = fract(sin(w * 12.99 + (cp - cq) * 78.23 + e.ph) * 43758.5453);
  // (a soft upright cushion, between an oval and a diamond, with skin between it and the next)
  let d = abs(vec2f(f.x + f.y, f.x - f.y)) * mix(.98, 1.45, top) * (.94 + .35 * h); let c = max(1. - d.x * sqrt(d.x) - d.y * sqrt(d.y), 0.);
  return c * c * (.45 + .55 * h) * (.45 + .55 * esH(e.sd, 41.7)) * ss(.03, .16, v) * ss(.985, .88, v);
}
// the middle line of a tentacle from its root on: L long, leaning over at the angle lean, turned aside by tw, bent by the water sw
fn esLine(u: f32, L: f32, lean: f32, tw: f32, o: vec2f, sw: vec2f) -> vec3f {
  let k0 = sat((u - .24) / .38); let ph = lean * (.35 + .85 * u) * (k0 * k0 * (3. - 2. * k0)); let x = L * u * sin(ph); let up = L * u * cos(ph); let c = cos(tw * u); let s = sin(tw * u); let f = sw * (u * abs(u));
  return vec3f((o.x * c - o.y * s) * x + f.x, up - .3 * length(f), (o.x * s + o.y * c) * x + f.y);
}
// a point of the body in space (from the place on the mud, in heights of its column, y up) from where on it the point is
fn esAt(p: vec3f, e: EsE, w: f32) -> vec3f {
  let part = floor(p.y); let u = (p.y - part) / .999; let an = p.x * TAU; let c = e.c;
  let rim = esWall(1., e); var r = 0.; var y = 0.; var side = vec2f(cos(an), sin(an));
  // (no two have the same outline, and none is quite round: it bulges on one side here and on another there, as a sack
  // full of water does. hgt: how far up the wall)
  let hgt = select(1., u, part < .5);
  let odd = 1. + .05 * sin(2. * an + e.ph) + .03 * sin(3. * an + e.ph * 1.7) + .015 * sin(5. * an + e.ph * 2.3) + (.10 * sin(an + e.ph * 1.3 + 3.4 * hgt) + .05 * sin(2. * an - 5.1 * hgt + e.ph * 2.1)) * mix(1., .35, hgt * hgt);
  // (its rim is not level and not one line: it rises and dips, and drawn in it puckers)
  let wob = (.014 * sin(3. * an + e.ph * 1.9) + .010 * sin(5. * an + e.ph * 2.3)) * (1. - .35 * c); let puck = 1. + c * (.030 * sin(7. * an + e.ph * 3.) + .018 * sin(12. * an + e.ph * 5.));
  if (part < .5) {
    let v = mix((1. - e.out) - .14, 1., u); let W = esWall(v, e);
    // (the mud lies up against it, here more and there less; and the wall gives: soft folds run round it, deeper the more
    // it is drawn together; under the rim it swells once more, as a soft collar)
    let bank = .5 + .5 * sin(an * 1. + e.ph * 2.7) * cos(an * 2. + e.ph); let fold = sin(v * 34. + 1.6 * sin(2. * an + e.ph) + e.ph) * ss(.05, .3, W.y) * ss(.98, .80, v);
    // (under the ground that bank runs on outward, so on a slope too it goes over into the ground without a step)
    let bh = .030 + .045 * bank; let skirt = exp(0. - max(W.y, 0.) / bh) + .4 * min(max(0. - W.y, 0.), .08) / bh;
    r = (W.x + (.022 + .040 * bank) * skirt + w * .019 * mix(1., .6, v) * esWart(p.x, v, e) + e.R * ((.018 + .055 * c) * fold + .10 * (1. - c) * exp(0. - (v - .93) * (v - .93) / .0028))) * odd * mix(1., puck, ss(.72, 1., v)); y = W.y + wob * ss(.72, 1., v);
  } else if (part < 1.5) {
    // the rim rolls over; then the mouth disc, a soft cushion as high as the rim, with its smooth ring and the slit in a
    // dip in the middle; pulled in, a dark hole (cd: the disc goes down only when it is well drawn in)
    let k = 1. - u; let roll = sin(min(u / .16, 1.) * 1.5707963); let din = mix(1., .80, roll) * mix(1., k / .84, step(.16, u));
    let ring = (din - .24) / .085; let mo = length(vec2f(din * side.x * 1.0, din * side.y * 2.6)) / .15;
    let cd = ss(.24, .85, c);
    r = (rim.x + e.R * .0174 * (1. - c)) * mix(din, mix(1., .62, u) * mix(1., .0, ss(.8, 1., u)), cd) * odd * mix(1., puck, ss(.6, .0, u));
    y = rim.y + wob * ss(.5, .0, u) + mix(.022 * sin(min(u / .16, 1.) * 3.1415927) + ss(.10, .55, u) * (.026 + .012 * sin(2. * an + e.ph * 1.3)) + .022 * exp(0. - ring * ring) - .085 * ss(1.15, .3, mo), .016 * sin(min(u / .16, 1.) * 3.1415927) - .34 * u, cd);
  } else {
    // a tentacle: it stands on the rim, leaning outward at an angle of its own, thick at the root, blunt at the tip
    let i = p.z; let h1 = fract(sin(i * 12.9 + e.ph) * 43758.5453); let h2 = fract(h1 * 57.31); let h3 = fract(h1 * 191.7);
    let at = (i + .5 + (h1 - .5) * .5) / ${ES_T}. * TAU; let o = vec2f(cos(at), sin(at)); let tc = ss(.06, .66, c + (h2 - .5) * .10);
    let L = (.045 + mix(.12, .27, h2 * (.55 + .45 * h3))) * (1. - .93 * tc); let lean = mix(mix(.05, 1.75, h3), -.45 - 1.05 * h1, tc) + .10 * sin(g.cam.w * (.5 + .4 * h1) + h2 * TAU);
    // (its root is down in the rim. Its middle line is a bow: it leaves the rim upright and bends further out along its length)
    let rb = rim.x * mix(.80 + .11 * h2, .58, tc); let sw = FLOW * (tide(g.cam.w) * .34 + .22 * sin(g.cam.w * (.9 + .5 * h3) + i * 2.4)) * (L * .55); let tw = (h2 - .5) * (1.5 + 2.2 * tc);
    // (and which way it runs there, from two points of that line beside each other: so it is round all along)
    let m0 = esLine(u - .02, L, lean, tw, o, sw); let m1 = esLine(u + .02, L, lean, tw, o, sw); let mid = vec3f(o.x * rb, rim.y - .060 + wob - .075 * tc, o.y * rb) + esLine(u, L, lean, tw, o, sw);
    let T = normalize(m1 - m0); let S = normalize(cross(T, vec3f(0. - o.y, .01, o.x))); let B = cross(T, S);
    let th = mix(.0280, .0165, u) * (.86 + .28 * h3) * (1. + .65 * exp(0. - u * 4.)) * sqrt(max(1. - pow(max(u - .80, 0.) / .20, 2.), 0.)) * (1. - .55 * tc);
    let q = mid + (S * cos(an) + B * sin(an)) * th; let ly = max(q.y + e.out * .3, 0.);
    return q + vec3f(e.sway.x, 0., e.sway.y) * (ly * ly * (1. - .7 * c));
  }
  let ly = max(y + e.out * .3, 0.);
  return vec3f(side.x * r, y, side.y * r) + vec3f(e.sway.x, 0., e.sway.y) * (ly * ly * (1. - .7 * c));
}
// how wide it is where it comes out of the mud
fn esFoot(e: EsE) -> f32 { return esWall(mix(1. - e.out, (1.1 - e.out) / .8, e.c), e).x; }
@vertex fn vsEssex(i: VI) -> EsV {
  var o: EsV; let e = esPose(i.a, i.b, g.cam.w); let H = i.b.y; let part = floor(i.p.y);
  o.op = i.p; o.a0 = i.a; o.b0 = i.b;
  {
    let p = esAt(i.p, e, 1.); o.wp = i.a.xyz + p * H;
    // (its normal from two neighbours on the smooth body; the relief of the warts comes with the picture)
    if (part > 1.5) {
      let q = vec3f(i.p.x + .02, i.p.yz); let c1 = esAt(i.p + vec3f(.5, 0., 0.), e, 0.); o.n = normalize(p - c1 + vec3f(0., select(0., .004, i.p.y > 2.9), 0.));
    } else {
      let du = select(.012, -.012, fract(i.p.y) > .9); let p0 = esAt(i.p, e, 0.); let a1 = esAt(i.p + vec3f(.012, 0., 0.), e, 0.) - p0; let a2 = (esAt(i.p + vec3f(0., du, 0.), e, 0.) - p0) * sign(du);
      let n = cross(a2, a1); o.n = select(vec3f(0., 1., 0.), normalize(n), dot(n, n) > 1e-14);
    }
  }
  o.cp = g.vp * vec4f(o.wp, 1.);
  return o;
}
@fragment fn fsEssex(i: EsV) -> @location(0) vec4f {
  let part = floor(i.op.y + .0005); let u = sat((i.op.y - part) / .999); let s = i.b0.x; let z = zone(i.wp); let dist = length(i.wp - g.cam.xyz);
  let mud0 = cbMud(i.wp.xz); let fw = length(fwidth(i.wp));
  let H = i.b0.y; let e = esPose(i.a0, i.b0, g.cam.w); let c = e.c; let q = (i.wp - i.a0.xyz) / H;
  let ns = normalize(i.n); let h1 = esH(s, 311.9); let h2 = esH(s, 173.7);
  // its colour (not known: an estimate): pale and dull, cream to grey-brown, some with more red in it
  let base = mix(mix(vec3f(.325, .262, .182), vec3f(.215, .195, .150), h1), vec3f(.285, .172, .122), .8 * ss(.62, .92, h2)); let h4 = esH(s, 97.7);
  let disc = base * mix(vec3f(.86, .60, .44), vec3f(.60, .64, .52), ss(.35, .75, h4));
  let t1 = vn(vec3f(q * 7.) + s * 50.); let t2 = vn(q * 23. + s * 31.); let t3 = vn(q * 85.); let near = 1. - ss(.0006, .0025, fw);
  var alb = base * (.66 + .46 * t1 + .28 * t2) * mix(1., .85 + .3 * t3, near); var N = ns; var occ = 1.; var thin = 0.;
  if (part < .5) {
    let v = mix((1. - e.out) - .14, 1., u); let da = .004; let dv = .010; let w0 = esWart(i.op.x, v, e); let show = 1. - ss(.0015, .006, fw);
    let wa = (esWart(i.op.x + da, v, e) - w0) / (da * TAU * e.R); let wv = (esWart(i.op.x, v + dv, e) - w0) / dv; let an = i.op.x * TAU;
    // (the relief: warts, and the fine wrinkles a firm skin has)
    let G = (vec3f(0. - sin(an), 0., cos(an)) * wa + vec3f(0., 1., 0.) * wv) * (.026 * mix(1., .6, v) * show * 1.1);
    let wr = cbVn(q * vec3f(46., 30., 46.) + s * 9.).yzw * .16 + cbVn(q * 120.).yzw * .10 * near;
    N = cbLean(ns, G + wr);
    alb *= mix(mix(.90, 1.12, w0), .96, 1. - show); occ = mix(1., mix(.86, 1., ss(0., .30, w0)), show); thin = .10 + .30 * ss(.72, 1., v) + .10 * w0;
    // (darker and browner low down, paler towards the rim; the folds hold shade)
    alb *= mix(vec3f(.74, .70, .66), vec3f(1.14, 1.12, 1.08), ss(.25, .95, v)); alb = mix(alb, base * 1.30, .5 * ss(.88, 1., v));
    occ *= mix(1., .80 + .20 * sin(v * 34. + 1.6 * sin(2. * an + e.ph) + e.ph), (.25 + .55 * c) * ss(.98, .80, v));
  } else if (part < 1.5) {
    let din = 1. - u;
    // the disc is a little darker than the rim, its ring pale, the mouth dark; pulled in, one looks into a dark hollow
    let an = i.op.x * TAU; let ray = .5 + .5 * sin(an * 24. + 2. * t1); alb = mix(alb * 1.15, disc * (.70 + .5 * t2 + .22 * ray * ss(.75, .4, u)), ss(.03, .22, u)); let ring = (din - .20) / .07; alb = mix(alb, base * vec3f(1.25, 1.02, .86), .6 * exp(0. - ring * ring));
    occ = mix(mix(1., .30, ss(.84, .97, u)), mix(1., .06, ss(.04, .5, u)), c); thin = .35 * (1. - ss(.05, .4, u)) + .08;
    N = cbLean(ns, cbVn(q * vec3f(40., 40., 40.) + s * 5.).yzw * .12);
  } else {
    alb = mix(disc * 1.15, mix(base * 1.30, vec3f(.42, .35, .26), .5), ss(.10, .7, u)) * (.76 + .30 * t2 + .16 * t3); occ = mix(.60, 1., ss(.12, .45, u)); thin = mix(.45, 1.25, u);
  }
  // what the mud leaves on it: it is buried in it, and crumbs and a film of it cling to the lower warts
  let hg = (i.wp.y - cbFloor(i.wp.xz)) / H; let un = t2 * .5 + t1 * .3 + t3 * .2; let film = max(ss(.40, .0, hg + (un - .5) * .55) * .9, ss(.13, .04, hg + (un - .5) * .10)) * step(part, .5);
  // (at its foot it is the mud itself that lies against it, lit and shaded as the ground is there: no line round it. The
  // lowest two millimetres are under the see-through disc of its shade, which darkens them already)
  let lie = ss(.13, .0, hg + (t2 - .5) * .10) * step(part, .5); alb = mix(alb, mud0 * mix(.86 + .28 * t3, 1., lie), max(film, lie)); thin *= 1. - film; occ = mix(occ * mix(.76, 1., ss(.02, .26, hg)), select(.70, 1., hg * H < .0022 + .0010 * dist), lie); let fl0 = cbFloor(i.wp.xz); let fn0 = normalize(vec3f(fl0 - cbFloor(i.wp.xz + vec2f(.05, 0.)), .05, fl0 - cbFloor(i.wp.xz + vec2f(0., .05)))); N = normalize(mix(N, fn0, .92 * lie));
  // the light: that of all things here, and what comes through the thin parts from behind
  var col = cbLit(i.wp, N, normalize(mix(ns, fn0, .92 * lie)), alb, occ, .10 * (1. - film) * (1. - lie));
  let L = g.sun.xyz; let E = sunE(i.wp.y, z) * shadow9(i.wp + ns * .02); let V = normalize(g.cam.xyz - i.wp);
  col += E * alb * (thin * occ * (.16 + .55 * sat(0. - dot(ns, L)) + .5 * pow(sat(0. - dot(V, L)), 3.))) * vec3f(1.05, .92, .74);
  return fin(fog(col, i.wp, z));
}
// Its shade on the ground, laid over the ground with a soft edge, so there is no plate and no line: all round its foot,
// and away from the sun as long as it is high
@vertex fn vsEssexFoot(i: VI) -> EsV {
  var o: EsV; let e = esPose(i.a, i.b, g.cam.w); let H = i.b.y; let foot = esFoot(e); let an = i.p.x * TAU; let d = vec2f(cos(an), sin(an)); let u = i.p.y;
  let k = max(dot(d, 0. - normalize(g.sun.xz)), 0.); let r = mix(foot * .92, foot + .30 + 1.05 * e.out * k * k, u * sqrt(u)); let P = i.a.xz + d * (r * H); let dist = distance(i.a.xyz, g.cam.xyz);
  o.a0 = i.a; o.b0 = i.b; o.op = vec3f(d * r, 0.);
  o.wp = vec3f(P.x, cbFloor(P) + .0022 + .0010 * dist, P.y); o.n = vec3f(0., 1., 0.);
  o.cp = g.vp * vec4f(o.wp, 1.); if (dist > 9.) { o.cp = vec4f(0., 0., -1., 1.); }
  return o;
}
@fragment fn fsEssexFoot(i: EsV) -> @location(0) vec4f {
  let e = esPose(i.a0, i.b0, g.cam.w); let q = i.op.xy; let r = length(q); let foot = esFoot(e); let dist = length(i.wp - g.cam.xyz);
  let sh = 0. - normalize(g.sun.xz); let al = dot(q, sh); let sd = abs(q.x * sh.y - q.y * sh.x); let hh = al * g.sun.y / length(g.sun.xz); let top = esWall(1., e);
  let hv = clamp(hh + 1. - e.out, 0., 1.); let rr = esWall(hv, e).x; let shd = ss(.022, .06, r - foot) * ss(.03 + .16 * al, -.02 - .12 * al, sd - rr * .92) * ss(top.y + .22, top.y - .12, hh) * ss(0., .12, al);
  let edge = r - foot; let ao = exp(0. - max(edge - .05, 0.) / .10) * ss(.30, .12, edge);
  let fade = ss(9., 7., dist) * exp(-.12 * dist); let dark = (1. - (1. - .60 * shd) * (1. - .27 * ao)) * fade;
  return vec4f(0., 0., 0., dark);
}
`;
const ESSEX = kind({ id: 'essexella', mesh: () => meshEssexella(), lod: () => meshEssexella(1), lodFrom: 1.4, far: 11.5, wide: 0.3, wgsl: S_ESSEX, vs: 'vsEssex', fs: 'fsEssex' });
const ESFOOT = kind({ glass: 1, mesh: () => meshEssexFoot(), vs: 'vsEssexFoot', fs: 'fsEssexFoot' });

// ---------------------------------------------------------------- where they stand
// The beds: x, z, how far they reach (m), and 1 for one that lies on the bank of a channel (in view of the fourth test
// pose). On the open mud, away from the beds of the channels, from the river (they are the more
// common the further from the shore: essexella.md) and from the ways of the swarms, where the test poses and the flight
// come past. How large a bed was and how thick is an estimate
const ES_BEDS = [
  [-1.4, -7.6, 1.8], [-5.0, -3.9, 1.8], [-9.4, 4.9, 1.8, 1], [-1.2, 8.6, 2.9], [5.5, 9.5, 2.8], [11.5, 7, 2.8], [14.6, -4.2, 3.0],
  [13.6, -9, 2.4], [9.3, -3.4, 2.6], [17.4, 1, 2.6], [-3.5, -22.5, 2.6], [1.8, 16, 2.6], [-2.6, 20, 2.4], [6.5, -23, 2.6],
];
// how thick they stand at a place, 0 to 1: thick in the middle of a bed, its edge ragged
const esBedAt = (x, z) => {
  let k = 0;
  for (const [a, b, r] of ES_BEDS) { const d = hypot(x - a, z - b) / r + 0.22 * sin(2.1 * x + 1.3 * z + a) * sin(1.7 * z - 0.9 * x + b); k = max(k, 1 - sstep(0.45, 1.05, d)); }
  return k;
};
// ---------------------------------------------------------------- what the diver does to them
// All that are near pull in as the diver comes, and open again 12 to 28 s later, also while the diver keeps still beside
// them. Each has a reach of its own, so it runs through a bed. ERA.tick() calls this once per frame: it writes the
// time into the instances of those that are disturbed (S_ESSEX, esShut: the same formula, change both). A diver that
// was somewhere else a moment ago (a test pose, a tool) disturbs none. Nothing is allocated
const ESW = new Float64Array(4);
const esTick = () => {
  const t = F[TIME], x = F[CX], y = F[CY], z = F[CZ], dt = t - ESW[3], dx = x - ESW[0], dy = y - ESW[1], dz = z - ESW[2], v = sqrt(dx * dx + dy * dy + dz * dz);
  ESW[0] = x; ESW[1] = y; ESW[2] = z; ESW[3] = t;
  if (!(dt > 0) || v < 0.1 * dt || v > 12 * dt) return;
  const d = ESSEX.data, n = d.length, r2 = F[PS] > 0.5 ? 1.9 : F[PS] > 0.05 ? 0.16 : 0.02;
  for (let o = 0; o < n; o += 8) {
    const a = d[o] - x, b = d[o + 2] - z, c = d[o + 1] - y, q = a * a + b * b + c * c;
    if (q > r2) continue;
    const s = d[o + 4], h1 = s * 83.1 % 1, h2 = s * 29.9 % 1, h3 = s * 193.7 % 1;
    if (q > r2 * (0.35 + 0.65 * h3)) continue;
    const up = (t - d[o + 6]) / 0.8, dn = 1 - (t - d[o + 7] - 12 - 16 * h1) / (7 + 5 * h2); let u = up < dn ? up : dn; u = u < 0 ? 0 : u > 1 ? 1 : u;
    d[o + 6] = t - u * 0.8; d[o + 7] = t;
  }
};
