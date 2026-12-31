// ============================================================================
// carboniferous: wood: the shaders of the fallen tree, its branches and the stumps
// ============================================================================
// The meshes are in scaletree.js and stumps.js (the build reads the files in the order of their names, so all pieces of
// both are in CBP here). What is taken from a source and what is an estimate is said there and in
// docs/research/carboniferous/scaletree.md. One shader for all of it: the bark is worked out from where a point lies on
// its piece, so the spirals of the leaf cushions run along every branch, and the mud the thing lies in is the mud of the
// floor (cbMud in water.js), so there is no line where the two meet.
const cbW3 = (v) => 'vec4f(' + v.map((x) => { const s = x.toFixed(4); return s; }).join(', ') + ')';
// the table: for each piece its three points, with them the radius at its foot, the radius at its end, and how far
// from the foot of the tree it begins; then how many cushions stand round it (below 0: a root), which axis it is
// measured from, its length (below 0: nothing goes on at its end)
const CBW_WGSL = `const CBW = array<vec4f, ${CBP.length * 4}>(${CBP.map((p) => [[...p.a, p.r0], [...p.b, p.r1], [...p.c, p.s0], [p.root ? -1 : p.n, p.ref, p.end === 'fork' ? p.L : -p.L, p.trunk ? 1 : 0]].map(cbW3).join(', ')).join(', ')});\n`;
// What all wood of this era shares: the mud on it, the bare bark, the light
const S_WOOD = /*wgsl*/`
// The light on a thing of this era: the engine's own for what stands (fs in W_SOLID), so that wood and the mud it
// lies in are lit alike. N: the normal with its relief, n0 without it, occ: how much of the light from around gets
// there, gl: how much it shines (nothing under water shines much)
fn cbLit(wp: vec3f, N: vec3f, n0: vec3f, alb: vec3f, occ: f32, gl: f32) -> vec3f {
  let dist = length(wp - g.cam.xyz); let L = g.sun.xyz; let V = normalize(g.cam.xyz - wp); let z = zone(wp);
  let v1 = vol(wp + vec3f(0., .8, 0.)); let ca = caus(wp, dist);
  let E = sunE(wp.y, z) * shadow9(wp + n0 * .03);
  let ndl = sat(dot(N, L));
  // (and what the sunlit mud throws back up: it shows the form of what lies in the shade)
  let am = (amb(wp, N, v1.g, z) + side(wp, N, .8, z) + MUD1 * sunE(wp.y, z) * ((.5 - .5 * N.y) * (.45 - .35 * dot(N, L)))) * occ;
  let dl = E * (ndl * (.4 + .6 * occ)) * (.10 + mix(vec3f(.33), ca, ss(.1, .45, dot(n0, L))) * 2.5);
  return alb * (dl + am) + E * (.25 + ca) * (pow(sat(dot(N, normalize(V + L))), 14.) * gl * ndl * occ);
}
// The normal of a surface with a relief on it. G: how steep the relief is, as a direction in space (its gradient). (Not
// from the differences between neighbouring pixels: those are the same in blocks of two by two, and every groove
// gets steps)
fn cbLean(ns: vec3f, G: vec3f) -> vec3f { return normalize(ns - (G - ns * dot(G, ns))); }
// The bare bark of the lower trunk, of stumps and of the upper side of roots: it has split lengthwise as the trunk grew
// thicker, into lens-shaped clefts of every size that lie past each other, with the ridges between them running
// together and apart. an, s: the place on the bark, round it (an angle) and along it (metres), nc: how many columns of
// clefts stand round it, wob: how far they are pushed aside there, in columns. Returns how deep in a cleft it is, 0 to 1
fn cbCleft(an: f32, s: f32, nc: f32, len: f32, wob: f32, fw: f32) -> f32 {
  let U = an / TAU * nc + wob; let c = floor(U); let id = c - nc * floor(c / nc);
  let h = fract(sin(id * 127.1 + nc) * 43758.5453); let V = s / len + h * 7.; let j = floor(V);
  let k = fract(sin(id * 311.7 + j * 74.7 + nc) * 43758.5453); let k2 = fract(k * 57.31); let k3 = fract(k * 191.7); let k4 = fract(k * 811.3);
  let v = (fract(V) - .5 - (k2 - .5) * .4) / (.20 + .30 * k3); let u = U - c - .5 - (k - .5) * .30 - (k2 - .5) * .5 * v;
  let w = (.07 + .30 * k4 * k4) * max(1. - v * v, 0.);
  return ss(0. - fw, .10 + .16 * k4 + fw, w - abs(u)) * step(.14, k) * step(abs(v), 1.) * (.35 + .65 * k3);
}
// two sizes of them and the small cracks between. wo: a slow noise that bends them
fn cbBark(an: f32, s: f32, r0: f32, wo: f32, fw: f32, near: f32) -> vec2f {
  let n = max(floor(TAU * r0 / .085), 5.); let f = fw / .085;
  let c1 = cbCleft(an, s, n, .46, wo, f); let c2 = cbCleft(an, s + .2, n * 2. + 1., .21, wo * 2. + .3, f * 2.) * .6;
  var c3 = 0.; if (near > 0.) { c3 = cbCleft(an, s, n * 5. + 2., .07, wo * 5., f * 5.) * .35 * near; }
  return vec2f(0. - .034 * c1 - .023 * c2 - .010 * c3, max(c1, max(c2, c3)));
}
// the engine's noise vn(), and how steep it is there (yzw)
fn cbVn(p: vec3f) -> vec4f {
  let i = floor(p); let f = fract(p); let u = f * f * (3. - 2. * f); let du = 6. * f * (1. - f);
  let a = h31(i); let b = h31(i + vec3f(1., 0., 0.)); let c = h31(i + vec3f(0., 1., 0.)); let d = h31(i + vec3f(1., 1., 0.));
  let e = h31(i + vec3f(0., 0., 1.)); let h = h31(i + vec3f(1., 0., 1.)); let k = h31(i + vec3f(0., 1., 1.)); let l = h31(i + vec3f(1., 1., 1.));
  let x0 = mix(a, b, u.x); let x1 = mix(c, d, u.x); let x2 = mix(e, h, u.x); let x3 = mix(k, l, u.x); let y0 = mix(x0, x1, u.y); let y1 = mix(x2, x3, u.y);
  return vec4f(mix(y0, y1, u.z), du * vec3f(mix(mix(b - a, d - c, u.y), mix(h - e, l - k, u.y), u.z), mix(x1 - x0, x3 - x2, u.z), y1 - y0));
}
// The wrinkles and lumps of all wood, from the place in space: they run on over every joint. How high, and how steep
fn cbWrk(q: vec3f, near: f32) -> vec4f {
  var r = cbVn(q * 5.3) * vec4f(.026, vec3f(.026 * 5.3)) + cbVn(q * 13. + 4.) * vec4f(.016, vec3f(.016 * 13.));
  if (near > 0.) { r += (cbVn(q * 31. + 8.) * vec4f(.0075, vec3f(.0075 * 31.)) + cbVn(q * 90.) * vec4f(.0042, vec3f(.0042 * 90.) * .8)) * near; }
  return r;
}
// The cushions of the leaves, and what is left of them. a, b: the place, counted along the two crossing sets of their
// spirals. gap: how far the older trunk has pulled them apart, soft: how much of one a pixel is, k: how much the one
// set is steeper than the other. Returns how high the place is, in widths of a cushion, how much it is on a
// cushion, the scar, the three marks in it
fn cbCush(a: f32, b: f32, gap: f32, soft: f32, deepK: f32) -> vec4f {
  let fa = fract(a) - .5; let fb = fract(b) - .5; let cx = fa + fb; let cy = fa - fb;     // -1 to 1 across it and along it
  // (it tapers to a point above and below, its sides drawn in towards the tips)
  let half = (1. - .34 * gap) * pow(max(1. - abs(cy) / (1. - .10 * gap), 0.), 1.2);
  let cus = ss(-.02 - soft, .42 + soft, half - abs(cx));
  let sc = length(vec2f(cx / .30, (cy - .16) / .13));                            // the scar of the leaf, a little above the middle
  let scar = ss(1.15, .8, sc); let rimS = ss(.7, 1., sc) * ss(1.5, 1.1, sc);
  let pits = max(max(ss(.07, .02, length(vec2f(cx, (cy - .16) * .5))), ss(.06, .02, length(vec2f(abs(cx) - .16, (cy - .16) * .5)))), ss(.07, .02, length(vec2f(cx, (cy - .36) * .5)))) * deepK;
  let keel = ss(.10, 0., abs(cx)) * ss(.05, -.10, cy) * ss(-.95, -.5, cy);
  return vec4f(.34 * cus + .06 * keel * cus - .04 * scar + .04 * rimS * cus - .05 * pits, cus * (1. + .3 * keel), scar, pits);
}
// How much mud covers a place on something that lies in it: all of it at the ground, up to a ragged line some
// centimetres higher, and further up a soft blanket on what looks up, in ragged patches, the bark bare between them.
// hg: its height over the mud, ny: how far it looks up, n: an uneven number (0 to 1)
fn cbSilt(hg: f32, ny: f32, n: f32, rise: f32) -> vec2f {
  let bank = ss(rise * (.25 + 2.2 * n * n), 0. - rise * .3, hg);
  return vec2f(bank, ss(.62, 1.02, ny * .85 + (n - .5) * 1.1));
}
`;
const S_TREE = S_WOOD + CBW_WGSL + /*wgsl*/`
// An instance: x y z of its foot, a zero (how far it strays), then how far it is turned about the upright, how far tilted
// up along its z, its size, its seed. The tree itself lies where its mesh is (all 0, size 1). A stump (seed 1 or more)
// has the ground at y = 0 of its mesh: from half a metre out its roots keep to the real ground, whatever its slope
@vertex fn vsTree(i: VI) -> VO {
  var o: VO;
  let cy = cos(i.b.x); let sy = sin(i.b.x);
  var p = i.p * i.b.z; var n = normalize(vec3f(i.n.x, i.n.y, i.n.z - i.n.y * i.b.y));
  p.y += p.z * i.b.y;
  var w = i.a.xyz + vec3f(p.x * cy + p.z * sy, p.y, p.z * cy - p.x * sy);
  if (i.b.w >= 1.) {
    // (further out they wind and heave a little, each stump's in its own way)
    let l = length(p.xz); let k = ss(.8, 2.2, l) * i.b.z; let q = i.b.w * 7.;
    w += vec3f(sin(l * 3.1 + q + atan2(p.z, p.x) * 3.) * .07, .035 * sin(l * 5.3 + q * 1.7 + atan2(p.z, p.x) * 5.) + .012 * sin(l * 13. + q), cos(l * 2.7 + q * 1.3) * .07) * k;
    w.y += mix(i.a.y, cbFloor(w.xz), ss(.35, 1.2, l)) - i.a.y;
    // (what is over the water lies flat on it, hidden behind the skin of the surface)
    w.y = min(w.y, .03);
  }
  o.lt = i.n.w * 127. + 127.;
  // (the small roots are limp: the tide leans them over, further out more, and they swing in it a little)
  let li = sat((o.lt - 232.) / 12.) * step(o.lt, 244.5); let t = g.cam.w;
  if (li > 0.) {
    let q = dot(w.xz, vec2f(2.3, 3.1)); let e = li * li * .045 * ss(.0, .12, w.y - cbFloor(w.xz));
    w += vec3f(FLOW.x * tide(t) + .30 * sin(t * .83 + q), -.10 * abs(tide(t)), FLOW.y * tide(t) + .30 * sin(t * .67 + q * 1.7)) * e;
  }
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = vec3f(n.x * cy + n.z * sy, n.y, n.z * cy - n.x * sy); o.op = i.p; o.sd = i.b.x;
  return o;
}
// A small root, from close by: soft, not bark. Its skin is wrinkled along it and dirty in rings, paler where it breaks out
// of the root, dark and rotten towards the tip, mud on what looks up; it is thin enough that a little light comes through
fn cbLimpAt(i: VO, ns: vec3f, mud: vec3f) -> vec4f {
  let li = sat((i.lt - 232.) / 12.); let z = zone(i.wp); let V = normalize(g.cam.xyz - i.wp); let q = i.op;
  let b1 = vn(q * 23.); let b2 = vn(q * vec3f(210., 90., 210.)); let b3 = vn(q * 520.);
  var c = mix(vec3f(.205, .150, .088), vec3f(.098, .068, .042), ss(0., .85, li + .5 * (b1 - .5))) * (.55 + .45 * b1 + .35 * b2 + .20 * b3);
  c = mix(c, c * .5, ss(.62, .8, b2 * .6 + b1 * .4));
  let mk = ss(.35, .95, ns.y + (b1 - .5) * .9) * .7; let alb = mix(c, mud, mk);
  let N = normalize(ns + (vec3f(b2, b3, fract(b2 * 7.)) - .5) * .55); let edge = 1. - abs(dot(ns, V));
  let col = cbLit(i.wp, N, ns, alb, .80 + .2 * b3, .03 * (1. - mk)) + (c + .015) * vec3f(1.5, 1.2, .75) * (amb(i.wp, vec3f(0.) - ns, .9, z) + sunE(i.wp.y, z) * .10) * ((.25 + .55 * edge * edge) * (1. - .6 * mk));
  return fin(fog(col, i.wp, z));
}
// (It is the dearest shader of the era: a stump can fill the picture. So what a place does not need is not worked out:
// clefts, cushions and fibres each only where they show, and the skin seen from behind, of which only a strip shows inside
// a torn rim, is plain dark wood)
@fragment fn fsTree(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let id = i32(i.lt + .5); let n1 = normalize(i.n); let ns = select(n1, n1 * select(-1., 1., dot(n1, g.cam.xyz - i.wp) > 0.), id == 245); let inside = f32(id > 246); let leaf = f32(id == 245); let deep = sat((254. - i.lt) / 6.);
  let dist = length(i.wp - g.cam.xyz); let fw = length(fwidth(i.op));
  // (hg: the mud of a steep side is that of the ground carried on up it, not one tone pulled long)
  let hg = i.wp.y - cbFloor(i.wp.xz); let mud0 = cbMud(i.wp.xz + vec2f(.8, .6) * hg);
  if (id > 231 && id < 245) { return cbLimpAt(i, n1, mud0); }
  if (!ff && id < 232) {
    let zb = zone(i.wp); let ab = vec3f(.090, .064, .041) * (.5 + vn(i.op * vec3f(34., 3.2, 34.)));
    return fin(fog(ab * (amb(i.wp, vec3f(0.) - n1, .6, zb) + sunE(i.wp.y, zb) * .05), i.wp, zb));
  }
  // where this is on its piece: u along it (0 to 1), s in metres from the foot of the tree, an the angle round it, rr
  // how far from the middle line, r how far the smooth skin is
  let k = min(id, ${CBP.length - 1}) * 4; let A = CBW[k]; let B = CBW[k + 1]; let C = CBW[k + 2]; let D = CBW[k + 3];
  let ch = C.xyz - A.xyz; var u = dot(i.op - A.xyz, ch) / dot(ch, ch);
  for (var j = 0; j < 2; j++) {
    let v = 1. - u; let q = A.xyz * (v * v) + B.xyz * (2. * u * v) + C.xyz * (u * u); let d1 = (B.xyz - A.xyz) * (2. * v) + (C.xyz - B.xyz) * (2. * u);
    u += dot(i.op - q, d1) / dot(d1, d1);
  }
  // (the splinters of a break, the small roots and the withered leaves lie off the ends of their piece, or on none)
  u = clamp(u, -.5, 1.5); let v = 1. - u; let q0 = A.xyz * (v * v) + B.xyz * (2. * u * v) + C.xyz * (u * u); let T = normalize((B.xyz - A.xyz) * v + (C.xyz - B.xyz) * u);
  let ax = vec3f(f32(D.y < .5), f32(abs(D.y - 1.) < .5), f32(D.y > 1.5)); let e1 = normalize(cross(T, ax)); let e2 = cross(T, e1);
  let d = i.op - q0; let an = atan2(dot(d, e2), dot(d, e1)); let r = mix(A.w, B.w, clamp(u, 0., 1.)); let rr = length(d); let Ln = abs(D.z); let s = C.w + u * Ln;
  let rp = min(rr, r); let pole = vec3f(cos(an) * rp, sin(an) * rp, s + C.w * 3.);
  let near = 1. - ss(.0015, .006, fw); let root = f32(D.x < 0.); let trunk = D.w * (1. - inside);
  // (fork: where pieces meet. The clefts and cushions of each fade out there, and the wrinkles of all wood carry on)
  let mr = root * step(C.w, .01); let fork = max(ss(mix(mix(2.1, 3.6, mr), .75, D.w), mix(mix(.6, 1.8, mr), .1, D.w), u * Ln / A.w), ss(1.9, .5, (1. - u) * Ln / A.w) * step(0., D.z));
  let et = e2 * cos(an) - e1 * sin(an); let es = max(fw * .8, .0012); let ea = es / max(rp, .02);
  let t2 = vn(i.op * 1.9 + 9.); let t3 = vn(i.op * 6. + 2.); var gr = .5; if (near > 0.) { gr = mix(.5, vn(pole * vec3f(60., 60., 7.)), near); }
  let wk = cbWrk(i.op, near); let w0 = wk.x; let gW = wk.yzw;
  // where the cushions of the leaves are still there: from about 6 m up, first in patches; on no root and no stump
  var keep = (1. - root) * (1. - inside);
  if (D.w > 0.) {
    if (s < 3.) { keep = 0.; }
    if (keep > 0.) { let pk = vn(pole * vec3f(2.6, 2.6, .8) + 21.) * .7 + vn(pole * vec3f(7., 7., 2.2) + 4.) * .3; keep *= ss(-.16, .16, pk - .5 + (s - 7.) * mix(.11, .032, ss(7., 9., s))); }
  }
  // the clefts
  // (hd: the underside of the foot, between the roots: no clefts there, but clods of the mud it stood in)
  let hd = D.w * ss(.0, .16, dot(A.xyz - i.op, T)); let ck = (1. - fork) * (1. - hd) * mix(1., .45 * sat(A.w * 5.), root);
  var bk = vec3f(0., 0., .55 * t3 + .45 * gr); var gB = vec3f(0.);
  if (ck * (1. - keep) * (1. - inside) * (1. - leaf) > .004) {
    let sa = s + C.w * 3.; let wo = 1.1 * vn(pole * vec3f(2.2, 2.2, 2.6)) + .35 * vn(pole * vec3f(6., 6., 8.));
    let b0 = cbBark(an, sa, A.w, wo, fw, near); let bu = cbBark(an + ea, sa, A.w, wo, fw, near).x - b0.x; let bv = cbBark(an, sa + es, A.w, wo, fw, near).x - b0.x;
    bk.x = b0.x * ck; bk.y = b0.y * ck; gB = (et * bu + T * bv) * (ck / es);
  }
  // ---- the cushions of the leaves (not on roots, and on the lower trunk they have fallen off, in ragged patches first).
  // They stand in two crossing sets of spirals, one steeper than the other, so their rows climb round the trunk. On the
  // older trunk they are pulled apart (gap), on the branches they touch
  // (along a branch that gets thinner they get smaller with it: Vv is the sum of their lengths)
  var cus = .5; var scar = 0.; var pits = 0.; var gC = vec3f(0.); var hc = .5;
  if (keep > 0.) {
  let n = max(D.x, 1.); let mm = floor(n * .24); let U = an / TAU * n; let wd = TAU * r / n; let el = mix(3.6, 3.0, ss(.2, .05, A.w)); let dV = n / (TAU * el * r);
  let Vv = n / (TAU * el) * Ln / (B.w - A.w) * log(r / A.w) + U * mm / n; let a = U + Vv; let b = U - Vv;
  let gap = ss(14., 7., s) * D.w; let soft = fw / wd * 2.; let deepK = ss(.0022, .0007, fw);
  let k0 = cbCush(a, b, gap, soft, deepK); let du = es * n / (TAU * max(rp, .02)); let dw = du * mm / n;
  let ku = cbCush(a + du + dw, b + du - dw, gap, soft, deepK).x - k0.x; let kv = cbCush(a + dV * es, b - dV * es, gap, soft, deepK).x - k0.x;
  // (one number for each cushion: some stand high, some are worn down or gone)
  let ct = floor(a) + floor(b); let wr = floor(ct / (2. * n)); hc = hs(floor(a) - floor(b) - 2. * mm * wr + 3.1 * (ct - 2. * n * wr)); let hc2 = fract(hc * 57.31);
  let worn = mix(1., .25, ss(.50, .72, vn(i.op * 2.3 + 40.) * .6 + vn(i.op * 7. + 11.) * .4)) * (.45 + .55 * hc2) * step(.05, hc); let blur = 1. - ss(.25, .9, soft);
  cus = mix(.5, k0.y * mix(.55, 1., worn), blur * (1. - fork)); scar = k0.z * deepK * worn * (1. - fork); pits = k0.w * (1. - fork);
  gC = (et * ku + T * kv) * (wd * worn * blur * (1. - fork) / es);
  }
  // ---- the round scars of the small roots, in spirals
  let rq = vec2f(an / TAU * 9. + s * 11., s * 16.); let rc = fract(rq) - .5; let rs = length(vec2f(rc.x * TAU * r / 9., rc.y / 16.));
  let dots = ss(.0070, .0045, rs) * root * near * step(.25, hs(dot(floor(rq), vec2f(1.7, 9.2)))) * (1. - fork);
  // ---- how steep the skin is
  var G = mix(gB + gW * mix(mix(.75, 1.25, root), 1.1, fork), gC + gW * .55, keep) + (et * rc.x + T * rc.y) * (.8 * ss(.0085, .0065, rs) * ss(.002, .0045, rs) * step(.5, dots + .5) * root * near * (1. - fork));
  // the wall inside a break, and the hole in the trunk: fibres along the trunk, rotten
  let hol = trunk * ss(.05, .11, r - rr) * ss(.9, 2., s); let ins = max(inside, hol);
  // (a break does not know which piece it belongs to: its fibres run upright, as they do in a stump)
  var rot = vec3f(0.);
  if (ins > 0.) {
  let F1 = select(e1, vec3f(1., 0., 0.), inside > .5); let F2 = select(T, vec3f(0., 1., 0.), inside > .5); let F3 = select(e2, vec3f(0., 0., 1.), inside > .5);
  let fq = vec3f(dot(i.op, F1), dot(i.op, F2), dot(i.op, F3)); let f1 = cbVn(fq * vec3f(34., 3.2, 34.)); let f2 = cbVn(fq * vec3f(140., 12., 140.)); let gq = f1.yzw * vec3f(34., 3.2, 34.) * .020 + f2.yzw * vec3f(140., 12., 140.) * (.004 * near);
  G = mix(G, F1 * gq.x + F2 * gq.y + F3 * gq.z, ins);
  rot = mix(vec3f(.080, .056, .035), vec3f(.20, .140, .085), f1.x * .7 + .3 * f2.x) * mix(1., .45, deep * inside) * (.55 + .75 * f1.x);
  }
  G *= 1. - leaf;
  // ---- colour: wet bark, every place a little different; the furrows dark, what stands out worn paler
  let hi = ss(.020, .038, w0);
  let old = vec3f(.120, .092, .064) * (.45 + .75 * t2 + .35 * bk.z) * mix(1., .34, bk.y) * mix(.78, 1.14, hi);
  let yng = mix(vec3f(.060, .048, .032), vec3f(.150, .120, .080) * (.6 + .8 * hc), cus) * (.55 + .60 * t2 + .35 * t3) * (1. - .45 * scar) * (1. - .5 * pits) * mix(.8, 1.12, hi);
  var alb = mix(old, yng, keep);
  alb = mix(alb, alb * vec3f(1.12, .90, .72), ss(.45, .75, t3) * .5);                                   // redder in places
  alb = mix(alb, vec3f(.135, .104, .072) * (.6 + .6 * vn(i.op * 5.)), root * .6) * (1. - .5 * dots * ss(.0045, .002, rs)) * (1. + .35 * root * near * (1. - fork) * ss(.0085, .0065, rs) * ss(.003, .005, rs) * step(.25, hs(dot(floor(rq), vec2f(1.7, 9.2)))));
  if (hd > 0.) { alb = mix(alb, mud0 * (.55 + .5 * vn(i.op * 14.)), hd * (.35 + .5 * vn(i.op * 6. + 4.))); }
  alb = mix(alb, rot, ins);
  // (the withered leaves on the tips)
  alb = mix(alb, mix(vec3f(.15, .11, .058), vec3f(.30, .235, .115), hs(floor(i.op.x * 40.) + floor(i.op.z * 40.) * 7.)), leaf);
  // ---- the mud: it lies on what looks up, thickest in the furrows and between the cushions, and at the ground the bark
  // goes under in it without a line
  let un = ss(.22, .78, vn(i.wp * vec3f(1.9, 1.9, 1.9) + 3.) * .5 + vn(i.wp * 5.3) * .38 + vn(i.wp * 17.) * .12);
  let si = cbSilt(hg, ns.y, un, .13 * ss(.02, .2, r) + .03);
  let film = si.y * mix(.85, 1., bk.y * (1. - root)) * mix(.5, 1., ss(.04, .16, r)) * mix(1., .55, ins) * (1. - .8 * leaf);
  let mk = max(si.x, film * .93); 
  // (as dark on the whole as the ground beside it is with its litter)
  let lit = textureSampleLevel(tM, sC, i.wp.xz / 384. + .5, 0.).g; let mud = mix(mud0, vec3f(.105, .070, .040), .35 * lit) * (.62 + .30 * t3 + .24 * vn(i.wp * 41.));
  alb = mix(alb, mud, mk);
  // (under the mud only its large lumps are left of it)
  G = mix(G, gW * .45 + G * .30, mk) * ss(16., 10., dist); let cy = cos(i.sd); let sy = sin(i.sd);
  let N0 = cbLean(ns, vec3f(G.x * cy + G.z * sy, G.y, G.z * cy - G.x * sy)); let N = normalize(mix(N0, vec3f(0., 1., 0.), si.x * ss(.25, .02, hg) * .9));
  // what little light reaches the underside, the furrows, the inside
  let occ = mix(1., .42, max(bk.y * (1. - keep), (1. - cus) * keep * .55) * (1. - mk) * (1. - leaf)) * mix(1., mix(.45 + .4 * ss(.26, .05, r - rr), mix(.9, .10, sqrt(deep)), inside), ins)
    // (the folds of the mesh, where the skin lies deeper than its smooth line; the foot of everything, where it goes in)
    * mix(1., mix(1., .38, ss(.02, .20, 1. - rr / r)), (1. - ins) * (1. - fork) * (1. - leaf)) * mix(1., mix(.45, 1., ss(0., .07, hg)), 1. - si.x)
    * mix(1., .32 + .68 * ss(0., .5, hg), ss(.25, -.6, ns.y)) * mix(.88, .96, si.x);
  return fin(fog(cbLit(i.wp, N, ns, alb, occ, .035 * (1. - mk) * (1. - ins)), i.wp, zone(i.wp)));
}
`;
// (each mesh is made once: world.js asks for the skin to lay leaves on it)
const cbOnce = (f) => { let r; return () => r || (r = f()); };
const TREE = kind({ id: 'scaletree', shadow: 1, mesh: cbOnce(meshTree), wgsl: S_TREE, vs: 'vsTree', fs: 'fsTree' });
const STUMPS = CB_ST.map((V, v) => kind({ id: 'scaletree', shadow: 1, mesh: cbOnce(() => meshStump(v)), lod: () => meshStump(v, 1), lodFrom: 7, far: 19, wide: max(V.reach * 1.35, V.tall ? 4.2 : 0), vs: 'vsTree', fs: 'fsTree' }));
const BOUGH1 = kind({ id: 'scaletree', shadow: 1, mesh: cbOnce(() => meshBough(0)), vs: 'vsTree', fs: 'fsTree' });
const BOUGH2 = kind({ id: 'scaletree', shadow: 1, mesh: cbOnce(() => meshBough(1)), vs: 'vsTree', fs: 'fsTree' });
