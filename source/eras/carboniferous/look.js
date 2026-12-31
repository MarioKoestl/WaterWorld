// ============================================================================
// carboniferous: what surfaces and leaves look like
// ============================================================================
// See today's look.js for what the engine reads from LOOK and what a piece can use.
// Materials: 0 terrain (1 is the engine's loose rock: there is none in this bay). The wood and the leaves have shaders
// of their own (wood.js, leaves.js).
// The floor is soft grey-brown mud: darker with fine rotted leaves in the channels and under the shore, paler where
// the river drops its silt. The ground map (world.js) says how much of a place is channel (gm.a) and how much the
// river's water (gm.b), how thick the litter of leaves lies (gm.g), and how much something that stands there keeps
// the light from the mud (gm.r).
const LOOK = {
  mats: /*wgsl*/`
  let gm = textureSample(tM, sC, i.wp.xz / 384. + .5);
  let P = i.wp.xz;
  // The tones and the relief of the mud at four sizes: patches of some metres, lumps of a foot, crumbs, and grain for
  // what is near. The height is the soft mottling of the detail texture (t1 to t4: its b is the engine's rock, with
  // cracks, and is not used for the shape), read from coarser levels for the large ones, so that the lumps are round
  // and smeared as mud is; its slope is taken from two more samples beside each. (All sampled here, because a texture
  // sample may not sit in a branch. The turned axes keep one tile from lying on the next)
  let big = tri(i.op, on, .021).c;
  let u1 = cbU1(P); let u2 = cbU2(P); let u3 = cbU3(P); let u4 = cbU4(P);
  let t1 = textureSampleBias(tD, sR, u1, 3.);
  let t2 = textureSampleBias(tD, sR, u2, 3.);
  let t3 = textureSampleBias(tD, sR, u3, .6);
  let t4 = textureSample(tD, sR, u4).a;
  let e1 = vec2f(.016, 0.); let e2 = vec2f(0., .016);
  let g1 = vec2f(textureSampleBias(tD, sR, u1 + e1, 3.).a, textureSampleBias(tD, sR, u1 + e2, 3.).a) - t1.a;
  let g2 = vec2f(textureSampleBias(tD, sR, u2 + e1, 3.).a, textureSampleBias(tD, sR, u2 + e2, 3.).a) - t2.a;
  let g3 = vec2f(textureSampleBias(tD, sR, u3 + e1 * .5, .6).a, textureSampleBias(tD, sR, u3 + e2 * .5, .6).a) - t3.a;
  let g4 = vec2f(textureSample(tD, sR, u4 + e1 * .3).a, textureSample(tD, sR, u4 + e2 * .3).a) - t4;
  let sl = vec2f(g1.x * .13 - g1.y * .07, g1.x * .06 + g1.y * .12) * 34. + vec2f(g2.x * .47 + g2.y * .27, g2.y * .44 - g2.x * .23) * 13.
    + vec2f(g3.x * 1.9 - g3.y * .9, g3.x * .8 + g3.y * 1.8) * (5. * ss(15., 5., dist))
    + vec2f(g4.x * 5.9 + g4.y * 3.1, g4.y * 5.7 - g4.x * 3.3) * (1.6 * ss(5., 1.5, dist));
  let ca = caus(i.wp, dist);
  var hgt = .42 + (t2.a - .5) * .9 + (t3.a - .5) * .6;
  var bump = 0.; var gloss = .06; var alb = vec3f(0.); var sgro = 0.; var flu = 0.; var vao = 1.;
  var emi = vec3f(0.); var rip = 0.;
  if (mat <= 1) {
    nprt -= vec3f(sl.x, 0., sl.y);
    let a = i.wp.x - cbShoreX(i.wp.z);
    // (the tone of the mud is in water.js: the mud on the wood is the same)
    let blk = cbBlk(P, gm);
    alb = cbMudC(P, big, t1, t2.a, t3.a, t4, gm, ss(9., 2., dist));
    // The litter of leaves (gm.g, world.js): thick under the forest, washed together in drifts, a few out in the bay
    let lit = sat(gm.g * (.35 + 1.5 * ss(.34, .62, t1.a * .6 + t2.a * .4)));
    if (dist < 11.) {
      let nl = ss(11., 7., dist); let Lf = cbPaint(P, lit * .85, max(.0010 * dist, .0004));
      // (each leaf has some mud on it, and more of it in patches)
      // (it lies over a part of a leaf, with an uneven edge: a leaf is there or it is under the mud)
      let cv = .04 + .92 * ss(-.03, .03, .30 + .20 * ss(.44, .60, t2.b * .5 + t2.a * .5) - (t3.a * .55 + t4 * .45));
      alb *= 1. - .45 * Lf.e * nl * (1. - cv);
      alb = mix(alb, mix(Lf.c, alb, cv), Lf.m * nl);
      nprt += vec3f(Lf.n.x, 0., Lf.n.y) * (Lf.m * nl * (1. - cv) * .8);
    }
    alb = mix(alb, alb * .45 + vec3f(.10, .062, .032) * .5, ss(7., 11., dist) * lit * .6);
    // what stands or lies in the mud takes the light from around away at its foot (gm.r)
    vao *= 1. - .55 * gm.r;
    // (at 8 m a crumb is smaller than a pixel: from there on there is only their mean tone)
    let nr = ss(8.5, 4.5, dist); let many = sat(ss(.36, .56, t1.a) * ss(.58, .42, t2.a) * 1.2 + blk * .45);
    alb *= 1. - .12 * many * (1. - nr) * ss(20., 14., dist);
    if (dist < 8.5) {
      // Crumbs of rotted leaves, washed together by the tide: flat dark scraps of 4 to 14 mm, thick in the hollows
      // between the lumps in some patches, and in the channels, single ones everywhere (since step 7 more of them: the open mud was a soft
      // cloud without them). A cell of 28 mm each
      let q = P / .028; let c0 = floor(q - .5);
      var scr = 0.;
      for (var k = 0; k < 4; k++) {
        let c = c0 + vec2f(f32(k & 1), f32(k >> 1));
        let h1 = fract(sin(dot(c, vec2f(127.1, 311.7))) * 43758.5453); let h2 = fract(h1 * 57.31); let h3 = fract(h1 * 113.7);
        if (h3 < many * .70 + .24) {
          let e = q - c - .5 - (vec2f(h1, h2) - .5) * .7; let an = h2 * 6.28;
          let r = vec2f(e.x * cos(an) + e.y * sin(an), e.y * cos(an) - e.x * sin(an));
          scr = max(scr, ss(1., .7, length(r / vec2f(.1 + .34 * h1 * h1, .05 + .14 * fract(h1 * 23.7) * h1)) + 1.3 * (t3.a - .5) + .9 * (t4 - .5)) * (.35 + .5 * fract(h1 * 9.1)));
        }
      }
      alb = mix(alb, vec3f(.055, .038, .024), scr * nr * .8);
      // and shreds of leaf and stalk, 2 to 6 cm long, some on all of the mud and more where the crumbs are:
      // half sunk in, black or a paler brown, their upper edge towards the sun lit. A cell of 0.13 m each
      let q2 = P / .13; let c2 = floor(q2 - .5);
      for (var k = 0; k < 4; k++) {
        let c = c2 + vec2f(f32(k & 1), f32(k >> 1));
        let h1 = fract(sin(dot(c, vec2f(419.2, 371.9))) * 43758.5453); let h2 = fract(h1 * 57.31); let h3 = fract(h1 * 113.7);
        if (h3 < .22 + many * .42) {
          let e = q2 - c - .5 - (vec2f(h1, h2) - .5) * .6; let an = h2 * 6.28;
          let r = vec2f(e.x * cos(an) + e.y * sin(an), e.y * cos(an) - e.x * sin(an));
          let l = .09 + .15 * fract(h1 * 9.1); let w = mix(.018, .06, fract(h1 * 23.7) * fract(h1 * 23.7)) * sqrt(max(1. - r.x * r.x / (l * l), .002)) * (.7 + .6 * t3.a);
          let b = r.y - r.x * r.x * (h3 - .25) * 3.;
          let m = ss(l, l * .8, abs(r.x) + .02 * (t4 - .5)) * ss(w, w * .6, abs(b) + (t4 - .5) * .02) * ss(.3, .48, t3.a + .1);
          alb = mix(alb, mix(vec3f(.05, .036, .024), vec3f(.17, .115, .06), fract(h1 * 31.3) * fract(h1 * 7.7)), m * nr * .9);
          nprt += vec3f(0. - sin(an), 0., cos(an)) * (clamp(b / w, -1., 1.) * m * nr * .5);
        }
      }
      // Holes where gas has come up out of the mud (the bubbles of world.js): small, of 4 to 16 mm, half slumped
      // in again, a few together in some patches. A cell of 0.21 m each
      let u = P / .21; let cu = floor(u);
      let g1 = fract(sin(dot(cu, vec2f(269.5, 183.3))) * 43758.5453); let g2 = fract(g1 * 57.31);
      let e = u - cu - .5 - (vec2f(g1, g2) - .5) * .5;
      let rr = length(e * vec2f(1., 1.35)) / (.02 + .06 * fract(g1 * 31.7) * fract(g1 * 31.7)) + (t3.a - .5) * 1.4;
      let on1 = step(fract(g1 * 113.7), .55 * ss(.5, .64, t1.b)) * ss(8., 4., dist) * ss(1., 3., a);
      alb *= 1. - .55 * ss(1., .35, rr) * on1;
      nprt += vec3f(e.x, 0., e.y) / max(length(e), .001) * (on1 * ss(.3, .8, rr) * ss(1.6, 1., rr) * -.5);
      hgt -= .3 * ss(.9, .3, rr) * on1;
    }
    // what is wet and smooth shines a little
    gloss = .05 + .05 * ss(.5, .3, t2.b);
  }
`,
  pal: /*wgsl*/`
fn pal(h: f32) -> vec3f { return vec3f(.9, .9, .8); }
`,
  types: /*wgsl*/`
    default { col = vec3f(.12, .10, .05); pr = vec4f(0., .8, 0., 0.); shp = vec2f(.3, .06); wav = 0.; fls = .5; }
`,
};
