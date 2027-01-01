// ============================================================================
// permian: what surfaces and leaves look like
// ============================================================================
// See today's look.js for what the engine reads from LOOK and what a piece can use.
// Materials: 0 terrain (1 is the engine's loose rock: there is none yet).
// The floor is pale grain sand on the flat, reef stone in cream and pale grey, and the fine dark mud that has settled on the slope.
// Which is where, the shader asks the formula of the floor itself (pmOut, pmRock in floor.js): the edge between sand and stone is
// then as sharp as the eye is near.
const LOOK = {
  mats: /*wgsl*/`
  let P = i.wp.xz;
  // The mottling of the detail texture (its a) at four sizes, seen from above, for the sand and the mud: patches of some metres, lumps of a
  // foot, crumbs, and grain for what is near; the slope of each from two more samples beside it. (All sampled here, because a
  // texture sample may not sit in a branch. The turned axes keep one tile from lying on the next)
  let u1 = vec2f(P.x * .11 + P.y * .05, P.y * .10 - P.x * .06) + .31; let u2 = vec2f(P.x * .43 - P.y * .21, P.y * .40 + P.x * .25) + .77;
  let u3 = vec2f(P.x * 1.9 + P.y * .8, P.y * 1.8 - P.x * .9) + .13; let u4 = vec2f(P.x * 6.3 - P.y * 3.1, P.y * 6.1 + P.x * 3.3) + .53;
  let e1 = vec2f(.016, 0.); let e2 = vec2f(0., .016);
  let t1 = textureSampleBias(tD, sR, u1, 3.).a; let t2 = textureSampleBias(tD, sR, u2, 3.).a; let t3 = textureSampleBias(tD, sR, u3, .6).a; let t4 = textureSample(tD, sR, u4).a; let t5 = textureSample(tD, sR, vec2f(P.x * 13.7 + P.y * 9.1, P.y * 14.3 - P.x * 8.3));
  let g1 = vec2f(textureSampleBias(tD, sR, u1 + e1, 3.).a, textureSampleBias(tD, sR, u1 + e2, 3.).a) - t1;
  let g2 = vec2f(textureSampleBias(tD, sR, u2 + e1, 3.).a, textureSampleBias(tD, sR, u2 + e2, 3.).a) - t2;
  let g3 = vec2f(textureSampleBias(tD, sR, u3 + e1 * .5, .6).a, textureSampleBias(tD, sR, u3 + e2 * .5, .6).a) - t3;
  let g4 = vec2f(textureSample(tD, sR, u4 + e1 * .3).a, textureSample(tD, sR, u4 + e2 * .3).a) - t4;
  // the same from three sides, for the stone: two broad patterns that pick its tone
  let big = tri(i.op, on, .021).c; let big2 = tri(i.op + 41., on, .057).c;
  // (on a steep face away from the sun the net of light would run down in streaks: it fades there)
  let ca = mix(vec3f(.33), caus(i.wp, dist), ss(.2, .55, dot(n0, g.sun.xyz)));
  var hgt = .6; var bump = 0.; var gloss = .03; var alb = vec3f(0.); var sgro = 0.; var flu = 0.; var vao = 1.;
  var emi = vec3f(0.); var rip = 0.;
  if (mat <= 1) {
    let q = pmOut(P);
    // How much of the place is stone. The edge is ragged at three sizes: sand lies in the hollows of the stone and stone comes through the sand
    let R = pmRock(P); let rk = ss(.32, .62, R + ((B.h - .5) * .55 + (C.h - .5) * .35) * ss(.0, .2, R) + (1. - n0.y) * .6);
    let deep = ss(6., 12., q);
    // --- sand: pale grains, in broad patches of tone, uneven like a floor that waves have worked and nothing has smoothed
    var sand = mix(SAND0, SAND1, sat(.5 + (t1 - .5) * 1.2 + (t2 - .5) * .5));
    sand *= .88 + .24 * ss(.25, .75, t3);
    let gn = ss(6., 1.5, dist);
    sand *= 1. + (t4 - .5) * .26 * gn;
    // the grains themselves, 2 to 8 mm: each a little paler or darker, dark between them
    let gr = ss(2.6, .5, dist); sand *= 1. + ((t5.b - .52) * .7 + (t5.a - .5) * 1.5) * gr;
    // single darker and paler grains, crumbs of shell and stone, near the eye
    sand = mix(sand, ROCK2 * 1.1, ss(.70, .82, F.c) * .2 * gn); sand = mix(sand, SAND1 * 1.18, ss(.30, .18, F.c) * .3 * gn);
    // within a metre and a half the grains are told apart: round, 2 to 4 mm, each with a tone of its own
    var fn3 = vec2f(0.);
    if (dist < 1.7) {
      let w = P / .0034; let c0 = floor(w - .5); var b1 = 9.; var h0 = 0.; var bv = vec2f(0.);
      for (var a = 0; a < 4; a++) {
        let c = c0 + vec2f(f32(a & 1), f32(a >> 1)); let h1 = pmHash(vec3i(vec2i(c), 7)); let e = w - c - .5 - (vec2f(h1, fract(h1 * 157.31)) - .5) * .7; let l = dot(e, e);
        if (l < b1) { b1 = l; h0 = fract(h1 * 71.9); bv = e; }
      }
      let k = ss(1.7, .5, dist); sand *= 1. + ((h0 - .5) * .8 - ss(.16, .55, b1) * .2 + .04) * k; fn3 = bv * (.9 * k);
    }
    // flecks: bits of shell and stone, flat, half sunk in, 3 to 8 mm and here and there 1 to 2 cm: one to a cell of 4.5 cm and one
    // to a cell of 13 cm, each wholly in its cell; the edge towards the sun is lit
    var fn2 = vec2f(0.);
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
    // the mud of the slope: fine, grey, darker the deeper
    let mud = MUDC * (.8 + .4 * t1) * (.88 + .24 * t3) * mix(1.15, .8, ss(8., 30., q));
    let soft = mix(sand, mud, deep);
    let sl = vec2f(g1.x * .11 - g1.y * .06, g1.x * .05 + g1.y * .10) * 30. + vec2f(g2.x * .43 + g2.y * .25, g2.y * .40 - g2.x * .21) * 17.
      + vec2f(g3.x * 1.9 - g3.y * .9, g3.x * .8 + g3.y * 1.8) * (6.5 * ss(18., 5., dist)) + vec2f(g4.x * 6.3 + g4.y * 3.3, g4.y * 6.1 - g4.x * 3.1) * (2.6 * ss(7., 1.5, dist)) - (fn2 + fn3) * (1. - deep) - (t5.rg - .5) * (.6 * gr);
    nprt -= vec3f(sl.x, 0., sl.y) * (1. - rk);
    // --- stone: cream in large patches, pale grey in others, darker and browner where it is old, each uneven at three sizes.
    // Hollows are darker and dirtier, tops paler
    let hh = A.h * .42 + B.h * .36 + C.h * .22;
    var rc = mix(ROCK0, ROCK1, ss(.36, .64, big + (B.c - .5) * .5));
    rc = mix(rc, ROCK2, ss(.50, .72, big2 + (A.c - .5) * .7) * .55);
    rc *= (.80 + .40 * A.c) * (.86 + .28 * B.c) * (.90 + .20 * C.c);
    rc *= mix(.66, 1.12, ss(.34, .62, hh * .5 + (A.c * .3 + B.c * .4 + C.c * .3) * .5));
    // fine: the pits and the crust of the stone, near the eye
    rc *= mix(1., .62 + .72 * F.h, fk);
    // Within two metres the stone is not a smooth face: it is full of pores. Two sizes, 1 to 2 cm and 3 to 7 mm, as points in space
    // that the surface cuts through, in patches; and the grain of the lime, about a millimetre
    if (dist < 2.4 && rk > .02) {
      let nr = ss(2.4, 1.2, dist); var pn = vec3f(0.); var pit = 0.;
      for (var k = 0; k < 2; k++) {
        let cs = select(.0095, .031, k == 0); let w = i.wp / cs + 3.7 * f32(k); let c0 = floor(w - .5); let many = select(.42, .26, k == 0) + 1.1 * (C.c - .5);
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
      rc *= 1. - .5 * pit * nr; nprt += pn * (nr * rk);
      let lv = max(log2(max(dist * .0009 * 21. * 1024., 1.)), 0.); let wt = abs(on) / (abs(on.x) + abs(on.y) + abs(on.z));
      let gx = textureSampleLevel(tD, sR, i.wp.zy * 21., lv); let gy = textureSampleLevel(tD, sR, i.wp.xz * 21., lv); let gz = textureSampleLevel(tD, sR, i.wp.xy * 21., lv);
      let g = gx * wt.x + gy * wt.y + gz * wt.z;
      rc *= 1. + ((g.a - .5) * .9 + (g.b - .5) * .6) * nr;
      nprt += (vec3f(0., gx.g - .5, gx.r - .5) * wt.x + vec3f(gy.r - .5, 0., gy.g - .5) * wt.y + vec3f(gz.r - .5, gz.g - .5, 0.) * wt.z) * (1.1 * nr * rk);
    }
    // a dusting of sand on what faces up, on the slope of mud
    rc = mix(rc, soft * .95, ss(.78, .97, n0.y) * ss(.50, .30, hh) * .75);
    rc *= mix(1., .72, ss(4., 26., q));
    alb = mix(soft, rc, rk);
    // (the engine lays the relief on at four sizes; here the small ones count for more: it is a crust, not hewn stone)
    bump = .62 * rk;
    nprt += (C.n * (.42 * ss(26., 8., dist)) + F.n * (.5 * fk)) * rk;
    hgt = mix(.62, .22 + .72 * hh, rk);
    gloss = .03;
  }
`,
  pal: /*wgsl*/`
fn pal(h: f32) -> vec3f { return vec3f(.9, .9, .8); }
`,
  types: /*wgsl*/`
    default { col = vec3f(.12, .10, .05); pr = vec4f(0., .8, 0., 0.); shp = vec2f(.3, .06); wav = 0.; fls = .5; }
`,
};
