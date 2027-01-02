// ============================================================================
// permian: what surfaces and leaves look like
// ============================================================================
// See today's look.js for what the engine reads from LOOK and what a piece can use.
// Materials: 0 terrain, 2 the lobes that grow on the reef, 3 the stones that have broken off it (1 is the engine's loose rock: there is none).
// The floor is pale grain sand on the flat, reef stone in cream and pale grey, and the fine dark mud that has settled on the slope.
// Which is where, the shader asks the formula of the floor itself (pmOut, pmRock in floor.js): the edge between sand and stone is
// then as sharp as the eye is near.

// The skin of the reef (PM_SKIN, part of LIGHT): crusts that have grown over it and over each other, flat patches with lobed rims. They are
// balls in space that the surface cuts through, one to a cell of cs metres, pressed flat along the surface (n). Where several lie over a place the one with
// the highest number (id) is on top. d: how far out on it the place is (1 at its rim), m: how many metres it is to its rim, o: the way there, along the
// surface, g: how many metres it is to the rim of one that lies higher (9: none near), s: how much that one stands between the place and the sun (0 to
// 1). id below 0: no crust lies here
const PM_SKIN = /*wgsl*/`
struct PmC { d: f32, id: f32, m: f32, g: f32, s: f32, o: vec3f };
// (only numbers are carried round the loop, and what belongs to the two cells that count is worked out again after it: with the vectors kept in it, it took
// half as long again)
fn pmCell(w: vec3f, c: vec3f, h: f32) -> vec3f { return w - c - .5 - (vec3f(fract(h * 157.31), fract(h * 313.7), fract(h * 71.9)) - .5) * .5; }
fn pmCrust(p: vec3f, n: vec3f, cs: f32, sd: i32) -> PmC {
  // (the two nearest of those it does not lie on are kept: one of them is the one above it, if there is one)
  let w = p / cs; let c0 = floor(w - .5); var id = -1.; var i0 = 0; var m1 = 9.; var h1 = 0.; var i1 = 0; var m2 = 9.; var h2 = 0.; var i2 = 0;
  for (var a = 0; a < 8; a++) {
    let c = c0 + vec3f(f32(a & 1), f32((a >> 1) & 1), f32(a >> 2)); let h = pmHash(vec3i(c) + vec3i(sd, 0, 0)); let e = pmCell(w, c, h); let k = dot(e, n);
    let m = sqrt(max(dot(e, e) - .75 * k * k, 0.)) - .28 - .46 * fract(h * 313.7); let un = m < 0.; let t = un && h > id; id = select(id, h, t); i0 = select(i0, a, t);
    let f = !un && m < m1; let s = !un && !f && m < m2; m2 = select(select(m2, m, s), m1, f); h2 = select(select(h2, h, s), h1, f); i2 = select(select(i2, a, s), i1, f); m1 = select(m1, m, f); h1 = select(h1, h, f); i1 = select(i1, a, f);
  }
  var r: PmC; r.id = id; r.d = 1.; r.m = 9.; r.g = 9.; r.o = vec3f(0.); r.s = .5;
  if (id > 0.) { let e = pmCell(w, c0 + vec3f(f32(i0 & 1), f32((i0 >> 1) & 1), f32(i0 >> 2)), id); let k = dot(e, n); let d = sqrt(max(dot(e, e) - .75 * k * k, 0.)); let u = .28 + .46 * fract(id * 313.7); r.d = d / u; r.m = (u - d) * cs; r.o = normalize(e - n * k + vec3f(1e-5)); }
  let up = h1 > id; if (up || h2 > id) {
    r.g = select(m2, m1, up) * cs; let j = select(i2, i1, up); let e = pmCell(w, c0 + vec3f(f32(j & 1), f32((j >> 1) & 1), f32(j >> 2)), select(h2, h1, up)); let su = g.sun.xyz - n * dot(g.sun.xyz, n);
    r.s = ss(-.35, .55, -dot(normalize(e - n * dot(e, n) + vec3f(1e-5)), su));
  }
  return r;
}
// The relief of the detail texture on stone that is looked at from close by, thrown on it from seven sides in place of three: along the axes, along the middle
// between two of them and along the middle between all three. From three sides only, a face that lies between two of them has every fold of it drawn out to one
// and a half to two times its length, all the same way: in low light those were long dark streaks down the steep faces. k: how much of it at three sizes
const PMD = array<vec3f, 7>(vec3f(1., 0., 0.), vec3f(0., 1., 0.), vec3f(0., 0., 1.), vec3f(.7071, .7071, 0.), vec3f(.7071, 0., .7071), vec3f(0., .7071, .7071), vec3f(.5774));
const PMT = array<vec3f, 7>(vec3f(0., 0., 1.), vec3f(1., 0., 0.), vec3f(1., 0., 0.), vec3f(-.7071, .7071, 0.), vec3f(-.7071, 0., .7071), vec3f(0., -.7071, .7071), vec3f(.7071, -.7071, 0.));
const PMB = array<vec3f, 7>(vec3f(0., 1., 0.), vec3f(0., 0., 1.), vec3f(0., 1., 0.), vec3f(0., 0., 1.), vec3f(0., 1., 0.), vec3f(1., 0., 0.), vec3f(.4082, .4082, -.8165));
fn pmRel(p: vec3f, n: vec3f, dx: vec3f, dy: vec3f, k: vec3f) -> vec3f {
  let s = select(vec3f(-1.), vec3f(1.), n >= vec3f(0.)); let a = abs(n); var r = vec3f(0.); var wt = 1e-4;
  for (var j = 0; j < 7; j++) {
    let d = PMD[j]; var w = sat((dot(a, d) - .84) * 6.25); if (w <= 0.) { continue; } w *= w; wt += w;
    // (the sides that lie between the axes are mirrored into the eighth of space the stone faces; along an axis nothing is turned, or there would be a seam)
    let f = select(vec3f(1.), s, d > vec3f(0.)); let t = PMT[j] * f; let b = PMB[j] * f; let u = vec2f(dot(p, t), dot(p, b)); let ux = vec2f(dot(dx, t), dot(dx, b)); let uy = vec2f(dot(dy, t), dot(dy, b));
    let q = (textureSampleGrad(tD, sR, u * .43, ux * .43, uy * .43).rg * 2. - 1.) * k.x + (textureSampleGrad(tD, sR, u * 1.9, ux * 1.9, uy * 1.9).rg * 2. - 1.) * k.y + (textureSampleGrad(tD, sR, u * 6.7, ux * 6.7, uy * 6.7).rg * 2. - 1.) * k.z;
    r += (t * q.x + b * q.y) * w;
  }
  return r / wt;
}
`;
const LOOK = {
  // material 2 is a part of the reef that stands on it: it is patterned in the space of the world, like the ground, so the pattern of the stone runs on
  // through it and where the two cut through each other there is no seam. Its second number says how open its place is
  vert: /*wgsl*/`
  if (i.c.x > 1.5 && i.c.x < 2.5) { o.op = w; o.on = o.n; o.q = vec4f(0., 0., 0., 1.); }`,
  mats: /*wgsl*/`
  let P = i.wp.xz; let dPx = dpdx(P); let dPy = dpdy(P); let dpx3 = dpdx(i.op); let dpy3 = dpdy(i.op);
  // (gs: how well the side the textures are thrown from fits the way the triangle itself faces. At the crest of a step a point still faces up where
  // the stone already falls away, and what is thrown on it from above would run down it in stripes)
  let gf = normalize(cross(dpx3, dpy3) + vec3f(1e-12)); var gw = pow(abs(on), vec3f(4.)); gw /= gw.x + gw.y + gw.z; let gs = ss(.3, .62, dot(gw, abs(gf)));
  // the same from three sides, for the stone: two broad patterns that pick its tone
  let big = mix(.5, tri(i.op, on, .021).c, gs); let big2 = mix(.5, tri(i.op + 41., on, .057).c, gs);
  // (on a steep face away from the sun the net of light would run down in streaks: it fades there)
  let ca = mix(vec3f(.33), caus(i.wp, dist), ss(.2, .55, dot(n0, g.sun.xyz)));
  var hgt = .6; var bump = 0.; var gloss = .03; var alb = vec3f(0.); var sgro = 0.; var flu = 0.; var vao = 1.;
  var emi = vec3f(0.); var rip = 0.;
  // (the far side of a wall, a lobe or a stone is never seen: it is not worked out)
  if (!ff) { alb = ROCK2 * .2; } else if (mat <= 3) {
    let a0 = A; let b0 = B; let d0 = C; let f0 = F; let A = TP(mix(.5, a0.h, gs), mix(.5, a0.c, gs), a0.n * gs); let B = TP(mix(.5, b0.h, gs), mix(.5, b0.c, gs), b0.n * gs); let C = TP(mix(.5, d0.h, gs), mix(.5, d0.c, gs), d0.n * gs); let F = TP(mix(.5, f0.h, gs), mix(.5, f0.c, gs), f0.n * gs);
    // (own: made of the reef's stone, but not ground: no sand on it. 2 grows on the reef, 3 has broken off it. Its instance says how open the
    // place is where it stands: 2 with its second number, 3 with its third, 1 to 1.2)
    let own = mat >= 2; let q = pmOut(P); let open = select(i.ao, i.ao * select(sat((i.m.z - 1.) * 5.), sd, mat == 2), own);
    // How much of the place is stone. The edge is ragged at three sizes: sand lies in the hollows of the stone and stone comes through the sand
    let R = pmRock(P); let rk = select(ss(.32, .62, R + ((B.h - .5) * .55 + (C.h - .5) * .35) * ss(.0, .2, R) + (1. - n0.y) * .6 + ss(.86, .70, n0.y) * .7), 1., own);
    let deep = ss(6., 12., q);
    // (du: how much sand dusts a stone that faces up. Where there is none, and on a wall, a third of what this shader costs is not asked)
    let hh = A.h * .42 + B.h * .36 + C.h * .22; let du = ss(.78, .97, n0.y) * ss(.50, .30, hh) * .75 * ss(.04, .25, abs(dot(n0, g.cam.xyz - i.wp)) / dist) * ss(.3, .6, abs(gf.y));
    var soft = MUDC; if (rk < .999 || du > .002) {
      // The mottling of the detail texture (its a) at four sizes, seen from above, for the sand and the mud: patches of some metres, lumps of a
      // foot, crumbs, and grain for what is near; the slope of each from two more samples beside it. (The turned axes keep one tile from lying on
      // the next)
      let m1 = mat2x2f(.11, -.06, .05, .10); let m2 = mat2x2f(.43, .25, -.21, .40); let m3 = mat2x2f(1.9, -.9, .8, 1.8); let m4 = mat2x2f(6.3, 3.3, -3.1, 6.1); let m5 = mat2x2f(13.7, -8.3, 9.1, 14.3);
      let u1 = m1 * P + .31; let u2 = m2 * P + .77; let u3 = m3 * P + .13; let u4 = m4 * P + .53; let e1 = vec2f(.016, 0.); let e2 = vec2f(0., .016);
      let x1 = m1 * dPx * 8.; let y1 = m1 * dPy * 8.; let x2 = m2 * dPx * 8.; let y2 = m2 * dPy * 8.; let x3 = m3 * dPx * 1.5; let y3 = m3 * dPy * 1.5; let x4 = m4 * dPx; let y4 = m4 * dPy;
      let t1 = textureSampleGrad(tD, sR, u1, x1, y1).a; let t2 = textureSampleGrad(tD, sR, u2, x2, y2).a; let t3 = textureSampleGrad(tD, sR, u3, x3, y3).a; let t4 = textureSampleGrad(tD, sR, u4, x4, y4).a; let t5 = textureSampleGrad(tD, sR, m5 * P, m5 * dPx, m5 * dPy);
      let g1 = vec2f(textureSampleGrad(tD, sR, u1 + e1, x1, y1).a, textureSampleGrad(tD, sR, u1 + e2, x1, y1).a) - t1;
      let g2 = vec2f(textureSampleGrad(tD, sR, u2 + e1, x2, y2).a, textureSampleGrad(tD, sR, u2 + e2, x2, y2).a) - t2;
      let g3 = vec2f(textureSampleGrad(tD, sR, u3 + e1 * .5, x3, y3).a, textureSampleGrad(tD, sR, u3 + e2 * .5, x3, y3).a) - t3;
      let g4 = vec2f(textureSampleGrad(tD, sR, u4 + e1 * .3, x4, y4).a, textureSampleGrad(tD, sR, u4 + e2 * .3, x4, y4).a) - t4;
      // the heap of shells, turned and at another size as well, so that its repeat does not show from above; and how high it is round here
      var sand = mix(SAND0, SAND1, sat(.5 + (t1 - .5) * 1.2 + (t2 - .5) * .5)); var fn3 = vec2f(0.); var fn2 = vec2f(0.); let close = ss(.55, .12, dist); let gr = ss(2.6, .5, dist);
      // (down on the mud there is no sand)
      if (deep < .999) {
      let mf = mat2x2f(.79, .61, -.61, .79) * (.81 / (FUT * 1.13)); let s0 = textureSampleGrad(tFu, sR, P / FUT, dPx * (.81 / FUT), dPy * (.81 / FUT)); let s1 = textureSampleGrad(tFu, sR, mf * P / .81, mf * dPx, mf * dPy); let fuH = textureSampleGrad(tFu, sR, P / FUT, dPx * (16. / FUT), dPy * (16. / FUT)).a * FUH;
      let fuS = mix(s0, s1, ss(1.2, 2.4, dist) * ss(.42, .58, textureSampleGrad(tD, sR, P * .23, dPx * .92, dPy * .92).a));
      // --- sand: pale grains, in broad patches of tone, uneven like a floor that waves have worked and nothing has smoothed
      sand *= .88 + .24 * ss(.25, .75, t3);
      let gn = ss(6., 1.5, dist);
      sand *= 1. + (t4 - .5) * .26 * gn;
      // the grains themselves, 2 to 8 mm: each a little paler or darker, dark between them
      sand *= 1. + ((t5.b - .52) * .7 + (t5.a - .5) * 1.5) * gr;
      // single darker and paler grains, crumbs of shell and stone, near the eye
      sand = mix(sand, ROCK2 * 1.1, ss(.70, .82, F.c) * .2 * gn); sand = mix(sand, SAND1 * 1.18, ss(.30, .18, F.c) * .3 * gn);
      // the heap of shells from above (fusulinid.js): each its tone, the light on it, the gaps between them dark. Where the grit stands higher than a shell it is
      // hidden. Far off it is only speckle, and then its tone alone. Under the shells themselves (rise) nothing is left of the picture but the grit
      let lev = fuLev(P); let S = fuS; let hi = S.a * FUH;
      let k = ss(16., 2., dist) * ss(.9, .6, deep); let rise = select(0., fuUp(P, S.b) * ss(.75, .65, g.cam.y - i.wp.y), R < .22); let on_ = ss(lev - .0004, lev + .0006, hi) * (1. - ss(.3, .7, rise));
      if (k > 0.) {
        let sn = S.rg * 2. - 1.; let lv = max(log2(dist * .0008 / FUT * 2048.), 0.);
        let sc = mix(fuTone(S.b) * (.80 + .32 * fract(S.b * 11.3)) * mix(.20, .96, ss(lev - .0005, lev + .0050, hi)) * mix(1., .45 + .55 * fuSun(P, hi, lv), ss(1.6, .8, dist)), vec3f(.47, .425, .35) * (.52 + .62 * t5.a + .5 * (fract(t5.b * 7.) - .2)), ss(.55, 1.25, dist) * .82); var gc = sand * .66;
        if (dist < .9) {
          // the grit: bits of broken shell a third of a millimetre to one and a half across, in three layers, each with corners, tilted its own way
          let nr = ss(.9, .25, dist); var b = -.35; var gt = .5; var bn = vec2f(0.);
          for (var a = 0; a < 12; a++) {
            let ly = a >> 2; let w = P / select(select(.0019, .0012, ly == 1), .0007, ly == 0) + .37 * f32(ly); let c = floor(w - .5) + vec2f(f32(a & 1), f32((a >> 1) & 1)); let h1 = pmHash(vec3i(vec2i(c), 7 + ly)); let h2 = fract(h1 * 157.31); let h3 = fract(h1 * 313.7);
            if ((ly == 1 && h1 > .6) || (ly == 2 && h1 > .3)) { continue; } let e = w - c - .5 - (vec2f(h2, h3) - .5) * .56; let an = h1 * 91.; let u = vec2f(e.x * cos(an) + e.y * sin(an), e.y * cos(an) - e.x * sin(an)) / (.36 + .30 * h3); let uu = vec2f(u.x * .85, u.y * (1.1 + .7 * h2));
            let f = max(max(abs(uu.x + .15 * uu.y) * (.9 + .5 * h3), abs(uu.x * .5 + uu.y * .87)), abs(uu.x * .5 - uu.y * .87) * (.8 + .6 * h2)) * 1.1; if (f > 1.) { continue; }
            let m = min((1. - f) * 3., 1.) * (.3 + .3 * h2) + .3 * f32(ly) + (h3 - .5) * .5 * uu.x; if (m > b) { b = m; gt = fract(h1 * 53.); bn = (vec2f(h2, h3) - .5) * 1.1 + e * ss(.6, 1., f); }
          }
          gc = mix(gc, sand * (.70 + .22 * gt) * mix(.42, .95, ss(-.3, .75, b)) * (.86 + .28 * t5.b), nr); fn3 = bn * (-.85 * nr * (1. - on_));
        }
        // (the shade of the shells on the grit: what is deep under the tops round it gets less light, and no sun where one stands in its way)
        gc *= mix(1., .45, ss(lev - .0012, lev + .0012, textureSampleLevel(tFu, sR, P / FUT, 2.6).a * FUH) * ss(1., .5, dist));
        gc *= mix(1., mix(.45, 1., fuSun(P, lev - .0002, lv)) * mix(.55, 1., ss(.0040, .0005, fuH - lev)), ss(1.4, .7, dist));
        fn3 = fn3 + sn * (on_ * -1.3 * ss(1.5, .6, dist)); sand = mix(sand, mix(gc, sc, on_), k); fn3 *= k;
      }
      // flecks: bits of shell and stone, flat, half sunk in, 3 to 8 mm and here and there 1 to 2 cm: one to a cell of 4.5 cm and one
      // to a cell of 13 cm, each wholly in its cell; the edge towards the sun is lit
      if (dist < 9.) {
        for (var k = 0; k < 2; k++) {
          let cs = select(.13, .045, k == 0); let w = P * mat2x2f(.8, .6, -.6, .8) / cs + f32(k) * 7.3; let c = floor(w);
          let h1 = pmHash(vec3i(vec2i(c), k)); let h2 = fract(h1 * 57.31); let h3 = fract(h1 * 113.7); let an = h2 * 6.28;
          if (h3 > .30 + .5 * t2) { continue; }
          let e = w - c - .5 - (vec2f(h1, h2) - .5) * .5; let r = vec2f(e.x * cos(an) + e.y * sin(an), e.y * cos(an) - e.x * sin(an)) / vec2f(.07 + .11 * h1, .05 + .06 * h2);
          let l = length(r) + (t4 - .5) * .9; let px = dist * .0012 / cs / .08;
          let m = ss(1. + px, 1. - px - .25, l) * ss(select(9., 5., k == 0), select(5., 2.5, k == 0), dist);
          sand = mix(sand, mix(ROCK2 * .9, SAND1 * 1.25, ss(.35, .75, fract(h1 * 31.3))) * (.85 + .3 * t3), m * .85);
          fn2 += vec2f(cos(an), sin(an)) * (r.x * m * .35);
        }
      }
      }
      // the mud of the slope: fine, grey, darker the deeper
      let mud = MUDC * (.8 + .4 * t1) * (.88 + .24 * t3) * mix(1.15, .8, ss(8., 30., q));
      soft = mix(sand, mud, deep);
      // the gravel the sea lilies stand on: coarse shell sand, and in it the discs of their stems, 4 to 10 mm wide with a hole in the middle, each lying its own way
      let gv = pmGrav(P, q) * ss(.30, .50, t3 * .4 + t2 * .4 + .12 * pmGrav(P, q)); var gvn = vec2f(0.);
      if (gv > 0.) {
        var gc = vec3f(.335, .285, .225) * (.62 + .5 * t3 + .35 * t4) * (1. + ((t5.b - .52) * .8 + (t5.a - .5) * 1.5) * ss(5., .6, dist)); let nr = ss(3.6, 1.4, dist);
        if (nr > 0.) {
          // (three sizes lie over each other, and near the eye a fourth of broken bits between them. hb: how high the top of what lies here is, and what is low lies in the shade)
          var b = 0.; var tn = 0.; var hl = 0.; var rd = 0.; let su = normalize(g.sun.xz); var sh = 0.; let nn = select(12, 16, dist < 1.1); let fz = ss(1.1, .6, dist);
          for (var a = 0; a < nn; a++) {
            let ly = a >> 2; let cs = select(select(.0108, .0076, ly == 1), select(.0054, .0030, ly == 3), ly > 1); let w = mat2x2f(.8, .6, -.6, .8) * P / cs + 3.7 * f32(ly) + .18 * sin(P.yx * 71. + f32(ly) * 2.); let c = floor(w - .5) + vec2f(f32(a & 1), f32((a >> 1) & 1)); let h1 = pmHash(vec3i(vec2i(c), 31 + ly)); if (h1 > .78) { continue; }
            let h2 = fract(h1 * 157.31); let h3 = fract(h1 * 313.7); let h4 = fract(h1 * 71.9); let bit_ = ly == 3; let e = w - c - .5 - (vec2f(h2, h3) - .5) * .62; let an = h1 * 91.; let u = vec2f(e.x * cos(an) + e.y * sin(an), (e.y * cos(an) - e.x * sin(an)) * (1. + 1.7 * h2 * h2)); let r = .22 + .24 * h3;
            let l = select(length(u), max(abs(u.x) * (.7 + .5 * h4), max(abs(u.x * .5 + u.y * .87), abs(u.x * .5 - u.y * .87)) * 1.1), bit_) / r;
            // (the shadow of a disc falls on what lies lower, away from the sun)
            let m = (.95 - f32(ly) * .2) * (.62 + .38 * fract(h1 * 53.)); if (l > 1.) { let l2 = length(e + su * .13) / r; if (m > b) { sh = max(sh, ss(1.15, .8, l2)); } continue; }
            if (m > b) { b = m; tn = h4; rd = l; sh = 0.; hl = select(ss(.27, .15, l) * step(.35, h2), 0., bit_); gvn = (vec2f(h2, h3) - .5) * select(.9, 1.6, bit_) + e / r * (ss(.70, .98, l) * 1.5 - ss(.42, .24, l) * .8 * step(.35, h2)); if (bit_) { sh = 1. - fz; } } }
          let on_ = step(.001, b); let fl = gc * .50 * (.7 + .6 * t5.a); gc = mix(gc, mix(fl, mix(mix(vec3f(.47, .41, .32), vec3f(.34, .285, .225), ss(.3, .6, tn)), vec3f(.235, .20, .17), ss(.78, .86, tn)) * (.62 + .22 * b + .24 * t4) * (1. + (t5.b - .5) * .9 * ss(1.2, .5, dist)) * (1. - .72 * hl) * mix(1., .62, ss(.80, 1., rd)), on_) * (1. - .66 * sh), nr); gvn *= nr * on_; }
        soft = mix(soft, gc, gv); gvn *= gv;
      }
      let sl = vec2f(g1.x * .11 - g1.y * .06, g1.x * .05 + g1.y * .10) * 30. + vec2f(g2.x * .43 + g2.y * .25, g2.y * .40 - g2.x * .21) * 17.
        + vec2f(g3.x * 1.9 - g3.y * .9, g3.x * .8 + g3.y * 1.8) * (6.5 * ss(18., 5., dist) * (1. - .6 * close)) + vec2f(g4.x * 6.3 + g4.y * 3.3, g4.y * 6.1 - g4.x * 3.1) * (2.6 * ss(7., 1.5, dist) * (1. - .85 * close)) - (fn2 + fn3) * (1. - deep) - gvn * .9 - (t5.rg - .5) * (.6 * gr * (1. - .8 * close));
      nprt -= vec3f(sl.x, 0., sl.y) * (1. - rk);
    }
    // --- stone: the skin of the reef. Crusts of two sizes, a foot and a hand wide, each with a tone of its own: cream, pale grey, tan, each
    // uneven at three sizes; where none lies, the old rock, browner and full of pores. Hollows are darker and dirtier, tops paler
    let wb = (B.h - .5) * .75 + (C.h - .5) * .4; let nk = ss(16., 5., dist); let fn2k = ss(10., 1.5, dist);
    // (the space they lie in is bent by waves, so that their rims run in lobes and no two are of one outline)
    let wn = B.n * .035 + C.n * .012; let wm = C.n * .016;
    // (cv: how far crusts have covered the place. They lie in patches, each of its own thickness, and run out into the bare stone)
    let cv = ss(.38, .60, big2 * .55 + A.c * .45 + (B.c - .5) * .7 + (C.h - .5) * .35);
    let o1 = i.op + wn + .07 * sin(i.op.yzx * 7.1 + 1.7 * sin(i.op.zxy * 3.9)) + .022 * sin(i.op.zxy * 21. + 2. * sin(i.op.yzx * 13.)); let o2 = i.op + wm + .030 * sin(i.op.zxy * 17. + 1.9 * sin(i.op.yzx * 8.3)) + .009 * sin(i.op.yzx * 53. + 2. * sin(i.op.zxy * 31.));
    var k1: PmC; var k2: PmC; k1.id = -1.; k2.id = -1.; k1.g = 9.; k2.g = 9.; let nf = ss(15., 9., dist);
    // (where no crust lies none is asked for, and those a hand wide fade out from 9 m on: at 15 m one is as large as a fingernail on the screen)
    if (rk > .01 && cv > .004) { k1 = pmCrust(o1, on, .42, 0); if (nf > 0.) { k2 = pmCrust(o2 + 3.3, on, .15, 500); } }
    let t01 = fract(k1.id * 41.7); let t02 = fract(k2.id * 57.3); let c1 = k1.id > 0.; let c2 = k2.id > .52;
    let bare = mix(ROCK2, ROCK1 * .8, ss(.35, .7, C.c * .5 + B.h * .5) * .7) * (.8 + .4 * F.c); var rc = bare; let all = mix(ROCK0, ROCK1, .35 + .4 * big2);
    if (c1) { rc = mix(mix(ROCK0, ROCK1, ss(.34, .5, t01)), mix(ROCK2, ROCK0, .55), ss(.72, .8, t01)) * (.88 + .24 * fract(k1.id * 97.1)); rc = mix(rc, all, .55 * ss(.72, 1., k1.d)); }
    if (c2) { rc = mix(rc, mix(ROCK0, mix(ROCK1, ROCK2, ss(.6, .7, t02)), ss(.34, .44, t02)) * (.86 + .3 * fract(k2.id * 31.7)), (.40 + .30 * nk) * nf * (1. - .7 * ss(.75, 1., k2.d))); }
    // (some of these crusts are moss animals: rose, ochre or brown, with low knobs as even as on a die)
    let m2 = c2 && fract(k2.id * 61.7) > .50; let m1 = c1 && fract(k1.id * 61.7) > .66; let mt = select(fract(k1.id * 331.), fract(k2.id * 331.), m2); let mos = select(select(0., .62 * ss(1., .9, k1.d), m1), .70 * nf * ss(1., .86, k2.d), m2);
    if (mos > 0.) { rc = mix(rc, mix(mix(vec3f(.43, .285, .235), vec3f(.47, .355, .21), ss(.35, .4, mt)), vec3f(.30, .225, .175), ss(.70, .75, mt)) * (.85 + .3 * fract(mt * 17.)), mos); }
    rc = mix(bare, rc, cv);
    rc *= (.84 + .32 * A.c) * (.88 + .24 * B.c) * (.90 + .20 * C.c);
    rc *= mix(.74, 1.1, ss(.34, .62, hh * .5 + (A.c * .3 + B.c * .4 + C.c * .3) * .5));
    // (a rim stands up a finger's width: it catches the light on one side, is a little paler where it grows, and dark under its edge. Fine
    // bands run round inside it, one for each time it grew.
    // What lies under the edge is in its shade: here broad, there hardly to be seen, for a rim is thick in one place and thin in the next)
    let th1 = ss(.36, .66, B.c + (C.h - .5) * .5); let th2 = ss(.40, .68, C.c + (B.h - .5) * .6); let e1 = select(0., ss(.70, .95, k1.d), c1) * th1 * cv; let e2 = select(0., ss(.62, .94, k2.d), c2) * th2 * cv * nf;
    rc *= (1. + .14 * e1) * (1. + .12 * e2 * nk) * (1. - (.06 + .50 * k1.s) * cv * th1 * ss(.006 + .030 * th1, .0, k1.g)) * (1. - (.06 + .46 * k2.s) * cv * th2 * ss(.003 + .011 * th2, .0, k2.g) * nk * nf);
    // (from close by its edge is a step with a round top, 4 to 9 mm of it, and it throws a narrow shadow on the side away from the sun)
    let nq = ss(3.2, 1.2, dist); let r1 = select(0., ss(.004 + .008 * th1, .0, k1.m), c1) * nq * cv * ss(.05, .5, th1); let r2 = select(0., ss(.002 + .006 * th2, .0, k2.m), c2) * nq * cv * ss(.05, .5, th2);
    rc *= (1. - (.04 + .58 * k1.s) * nq * cv * ss(.05, .5, th1) * ss(.002 + .006 * th1, .0, k1.g)) * (1. - (.04 + .54 * k2.s) * nq * cv * ss(.05, .5, th2) * ss(.001 + .004 * th2, .0, select(9., k2.g, k2.id > .2)));
    var rn = k1.o * (e1 * 1.2 + r1 * 1.7) + k2.o * (e2 * 1.05 * nk + r2 * 1.6);
    let bd = ss(7., 2., dist); if (c1) { rn += k1.o * (sin(k1.d * 46. + wb * 9.) * .16 * bd * ss(.3, .7, fract(k1.id * 13.3))); } if (c2) { rn += k2.o * (sin(k2.d * 30. + wb * 7.) * .2 * bd * ss(.4, .8, fract(k2.id * 23.9))); }
    // fine: the pits and the crust of the stone, near the eye
    rc *= mix(1., .74 + .5 * F.h, fn2k);
    // what grows on it or has been worn into it, one thing to a crust: small warts of one to two centimetres, pores of 3 to 7 mm, or neither
    if (dist < 5. && rk > .02) {
      let wq = select(fract(k1.id * 19.7), fract(k2.id * 83.1), c2); let nr = ss(5., 2.4, dist); let old = !(c1 || c2);
      if ((wq > .66 && !old) || (mos > .2 && dist < 1.6)) {
        let fine = mos > .2; let w = i.op / select(.026, .0066, fine) + (B.n + C.n) * .12; let c0 = floor(w - .5); var b = 0.; var bn = vec3f(0.);
        for (var a = 0; a < 8; a++) {
          let c = c0 + vec3f(f32(a & 1), f32((a >> 1) & 1), f32(a >> 2)); let h1 = pmHash(vec3i(c) + vec3i(0, 77, 0)); let h2 = fract(h1 * 157.31); let h3 = fract(h1 * 313.7); let h4 = fract(h1 * 71.9);
          let e = w - c - .5 - (vec3f(h2, h3, h4) - .5) * .5; let r = select(.10 + .46 * h1 * h1, .30 + .14 * h1, fine); if (h4 + C.c > 1.15 && !fine) { continue; } let m = (1. - dot(e, e) / (r * r) + (F.h - .5) * .5) * (.45 + .55 * h2); if (m > b) { b = m; bn = (e - on * dot(e, on)) / r; }
        }
        let u = select(nr * ss(.66, .76, wq), ss(1.6, .7, dist) * .8 * cv, fine); rn += bn * (1.0 * ss(0., .4, b) * u); rc *= 1. + (.26 * ss(.1, .8, b) - .10) * u;
      }
    }
    // Within two metres and a half: pores in two sizes, 1 to 2 cm and 3 to 7 mm, as points in space
    // that the surface cuts through, in patches; and the grain of the lime, about a millimetre
    if (dist < 2.4 && rk > .02) {
      let nr = ss(2.4, 1.2, dist); var pn = vec3f(0.); var pit = 0.; let po = mix(1., select(.3, .9, !(c1 || c2)), cv) + .5 * ss(.35, .2, select(fract(k1.id * 19.7), fract(k2.id * 83.1), c2));
      for (var k = 0; k < 2; k++) {
        let cs = select(.0095, .031, k == 0); let w = i.op / cs + 3.7 * f32(k); let c0 = floor(w - .5); let many = (select(.55, .36, k == 0) + 1.2 * (C.c - .5)) * (.35 + .65 * po);
        for (var a = 0; a < 8; a++) {
          let c = c0 + vec3f(f32(a & 1), f32((a >> 1) & 1), f32(a >> 2)); let h1 = pmHash(vec3i(c) + vec3i(0, 0, k * 911));
          if (h1 > many) { continue; }
          let h2 = fract(h1 * 157.31); let h3 = fract(h1 * 313.7); let h4 = fract(h1 * 71.9);
          let e = w - c - .5 - (vec3f(h2, h3, h4) - .5) * .5; let r = .13 + .27 * h4 * h4; let l = length(e * (.75 + .5 * vec3f(h3, h4, h2))) / r + (F.c - .5) * 1.3 + (C.c - .5) * .8;
          let m = ss(1.1, .7, l) * select(ss(1.1, .5, dist), 1., k == 0);
          // (a hole: its wall leans in towards its middle, so the side away from the sun is lit and the other is dark)
          pit = max(pit, m * ss(.95, .2, l)); let dv = e - on * dot(e, on); pn -= dv / r * (m * 1.9);
        }
      }
      rc *= 1. - .6 * pit * nr; rn += pn * nr;
      let lv = max(log2(max(dist * .0009 * 21. * 1024., 1.)), 0.); let wt = abs(gf) / (abs(gf.x) + abs(gf.y) + abs(gf.z));
      let gx = textureSampleLevel(tD, sR, i.op.zy * 21., lv); let gy = textureSampleLevel(tD, sR, i.op.xz * 21., lv); let gz = textureSampleLevel(tD, sR, i.op.xy * 21., lv);
      let g = gx * wt.x + gy * wt.y + gz * wt.z;
      rc *= 1. + ((g.a - .5) * .9 + (g.b - .5) * .6) * nr;
      rn += (vec3f(0., gx.g - .5, gx.r - .5) * wt.x + vec3f(gy.r - .5, 0., gy.g - .5) * wt.y + vec3f(gz.r - .5, gz.g - .5, 0.) * wt.z) * (1.5 * nr);
    }
    nprt += rn * rk;
    // (the creases of the body and its holes: dark, and the dirt of years in them)
    let cz = 1. - open; rc = mix(rc, ROCK2 * .55, .75 * ss(.15, .8, cz)) * mix(1., .6, cz);
    // a dusting of sand on what faces up, on the slope of mud
    rc = mix(rc, soft * .95, du);
    rc *= mix(1., .72, ss(4., 26., q));
    alb = mix(soft * mix(.5, 1., open), rc, rk); vao = mix(.55, 1., open);
    // (the engine lays the relief on at four sizes; here the small ones count for more: it is a crust, not hewn stone)
    bump = (.40 + .25 * (1. - cv)) * rk;
    {
      let kb = vec3f(.65, .45 * ss(60., 12., dist), .5 * fk) * bump; let kl = vec3f(.5 * (1. - cv), (.22 + .5 * (1. - cv)) * ss(26., 8., dist) + .16 * nq, (.3 + .3 * (1. - cv)) * fn2k + .18 * nq) * rk; let nw = ss(10., 6., dist);
      nprt += B.n * kl.x + C.n * kl.y + F.n * kl.z;
      // (near the eye: thrown from seven sides, in place of this and of the engine's. Where the sun only grazes the stone a fold would be black and white, and where one looks along it only the sides of the folds that face the eye are seen: it is flatter there)
      if (nw > 0. && rk > .01) { let low = mix(.42, 1., ss(.05, .55, abs(dot(n0, g.sun.xyz)))) * mix(.25, 1., ss(.10, .55, abs(dot(n0, g.cam.xyz - i.wp)) / dist)); nprt += (pmRel(i.op, on, dpx3, dpy3, (kb + kl) * vec3f(.72, .9, 1.)) * low - b0.n * (kb.x + kl.x * gs) - d0.n * (kb.y + kl.y * gs) - f0.n * (kb.z + kl.z * gs)) * nw; }
    }
    hgt = mix(.62, .36 + .5 * hh, rk);
    gloss = .03;
    // (light that comes back from the pale floor and the pale stone all round: the shaded sides of a white reef are not black)
    emi = alb * BACK * exp(.055 * min(i.wp.y + 5., 0.)) * mix(.30, 1., open) * (1.15 - .35 * n0.y) * ss(.1, .5, hgt);
  }
`,
  pal: /*wgsl*/`
fn pal(h: f32) -> vec3f { return vec3f(.9, .9, .8); }
`,
  types: /*wgsl*/`
    default { col = vec3f(.12, .10, .05); pr = vec4f(0., .8, 0., 0.); shp = vec2f(.3, .06); wav = 0.; fls = .5; }
`,
};
