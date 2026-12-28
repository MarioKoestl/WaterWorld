// ============================================================================
// silurian: what surfaces and leaves look like
// ============================================================================
// See today's look.js for what the engine reads from LOOK and what a piece can use.
// Materials: 0 terrain, 1 loose stone. Step 1 of docs/briefs/silurian-plan.md is the place alone: what lives here
// gets its materials with its kind, from 2 on.
// The floor is white and cream lime mud in the lagoon, coarser and paler where it is the sand that the reef sheds;
// the stone of the reef is ochre, rust and grey-green, the bare rock of the shore pale. The ground map says how
// much of a place is rock (gm.a, from sgRock of floor.js) and where a stone has pressed the mud (gm.r).
// LOOK.move is this era's own: what stands and sways goes with the gusts of the current and with the to and fro of
// the waves (water.js).
const LOOK = {
  mats: /*wgsl*/`
  let gm = textureSample(tM, sC, i.wp.xz / 384. + .5);
  // the slope of the foot field (gm.r, written by makeWorld): the mud drawn up round what lies on it
  let gmx = textureSample(tM, sC, i.wp.xz / 384. + .5 + vec2f(.002, 0.)).r;
  let gmz = textureSample(tM, sC, i.wp.xz / 384. + .5 + vec2f(0., .002)).r;
  // (the two broad patterns that pick the tone of stone and mud are laid on from three sides, as the engine lays
  // its own: seen from above alone they ran down every steep face as streaks)
  let big = tri(i.op, on, .012).c;
  let big2 = tri(i.op + 41., on, .03).c;
  let nz = textureSample(tD, sR, vec2f(i.wp.x * .28 + i.wp.z * .12, i.wp.z * .26 - i.wp.x * .15)).a * .55
         + textureSample(tD, sR, vec2f(i.wp.x * .78 - i.wp.z * .38, i.wp.z * .74 + i.wp.x * .44) + .37).a * .45;
  // where the ripple patches lie, the warp of their phase, and the mask that picks which of the two sets rules
  // (sampled here because a texture sample may not sit in a branch)
  let rpat = textureSample(tD, sR, i.wp.xz * .045 + .71).a;
  let wA = textureSample(tD, sR, i.wp.xz * .085 + .19).a;
  let wB = textureSample(tD, sR, i.wp.xz * .44 + .63).a;
  let wSel = textureSample(tD, sR, i.wp.xz * .032 + .29).a;
  // (on a steep face the net of light, which is thrown along the sun, would run down it in streaks: it fades there)
  let ca = mix(vec3f(.39), caus(i.wp, dist), ss(.3, .75, n0.y));
  var hgt = A.h * .4 + B.h * .4 + C.h * .2;
  var bump = .6; var gloss = .04; var alb = vec3f(0.); var sgro = 0.; var flu = 0.; var vao = 1.;
  var emi = vec3f(0.); var rip = 0.;
  {
    // how much rock: from the ground map and from the steepness of the face; a loose stone is all rock
    let steep = 1. - n0.y;
    let rock = select(ss(.08, .45, gm.a + steep * .5), 1., mat == 1);
    // how far this is from the middle of the reef ridge (below 0: on the lagoon's side), and how much of the rock
    // here is the bare rock of the shore
    let rq = i.wp.x - sgReefX(i.wp.z);
    let shr = ss(-18., -23., i.wp.x);
    // Lime mud, white and cream, held below white, with large slow patches a little darker or lighter. Towards
    // the reef and in the channels it is the sand the reef sheds: coarser and paler. In the hollows of the lagoon
    // the finest mud gathers: a little greyer
    var mud = mix(MUD0, MUD1, sat(big * 1.3 - .15 + (B.c - .5) * .4));
    mud *= .92 + .14 * C.c;
    mud *= .93 + .14 * ss(.3, .7, big2);
    let sand = ss(-14., -6.5, rq);
    mud = mix(mud, MUD1 * vec3f(1.07, 1.03, .95) * (.92 + .16 * C.c), sand * .55);
    mud = mix(mud, vec3f(dot(mud, vec3f(.33, .34, .33))) * .9, ss(-4.5, -5.7, i.wp.y) * (1. - sand) * .45);
    // Reef stone: ochre and rust in large patches, grey-green in others, each uneven at three sizes; a pale crust
    // of lime on what faces up
    var rc = mix(REEF0, REEF1, ss(.3, .7, big + (B.c - .5) * .5) * .8);
    rc = mix(rc, REEF2, ss(.42, .72, big2 + (A.c - .5) * .6) * .75);
    rc *= .78 + .44 * A.c;
    rc *= .9 + .2 * B.c;
    rc = mix(rc, MUD1 * .8, ss(.6, .95, n0.y) * ss(.45, .75, C.c) * .3);
    // the rock of the shore: pale, in beds, with the fine lines between them
    let st = i.op.y * 2.6 + A.h * .5 + big * 2.;
    var lm = SHOREC * mix(.8, 1.12, hs(floor(st))) * (.84 + .32 * A.c);
    lm *= 1. - .3 * ss(.14, .0, fract(st)) * (1. - abs(n0.y)) * ss(30., 10., dist);
    rc = mix(rc, lm, shr);
    // a loose stone has lain here long: lime mud has settled on what faces up, and its underside is dark
    if (mat == 1) {
      rc = mix(rc, MUD1 * .9, ss(.15, .8, n0.y) * .55 * ss(-16., -7., i.wp.y));
      vao = mix(.45, 1., ss(-.55, .35, n0.y));
    }
    alb = mix(mud, rc, rock);
    // Ripple marks, a hand wide: one current for the whole lagoon (FLOW), the crests across it and TAU / RIPK
    // apart. The phase is ONE smooth field, a constant times the way along the current plus a warp of noise alone
    // (never multiply a noise with the place: the crests then follow its contour lines). A second set, turned 15
    // degrees and a sixth wider, is laid over the first where a broad mask says so: there the crests fork and end
    let rp = ss(.46, .6, rpat) * (1. - rock) * ss(.93, .97, n0.y);
    let warp = (wA - .5) * 10. + (wB - .5) * 5.6;
    let FD2 = vec2f(FLOW.x * .966 - FLOW.y * .259, FLOW.x * .259 + FLOW.y * .966);
    let ph1 = RIPK * dot(i.wp.xz, FLOW) + warp;
    let ph2 = RIPK / 1.16 * dot(i.wp.xz, FD2) + warp * .8 + 2.1;
    // not a sine: the side up-current is gentle and the one down-current steep, as a current builds them
    let rsharp = .22 + .34 * ss(.30, .70, big2);
    let rprof = mix(sin(ph1 - rsharp * sin(ph1)), sin(ph2 - rsharp * sin(ph2)), ss(.40, .60, wSel));
    let rmask = rp * ss(10., 3.5, dist);
    rip = rprof * rmask * 1.3 * (.75 + .62 * ss(.35, .75, big));
    // tone follows the relief: crests paler, troughs darker and greyer
    alb *= 1. + .09 * rprof * rmask;
    alb = mix(alb, vec3f(dot(alb, vec3f(.33, .34, .33))) * .86, sat(0. - rprof) * rmask * .36);
    // grain within 3 m: pale specks of broken lime and darker grains, more in the troughs and in the sand
    let tr = sat(0. - rprof) * rmask;
    let gnear = ss(5., 1.5, dist) * (1. - rock);
    let spk = ss(.74, .88, F.c) * gnear * (.5 + .9 * tr + 1.2 * sand);
    let dgr = ss(.26, .12, F.c) * gnear * (.4 + .8 * tr);
    alb = mix(alb, MUD1 * 1.25, sat(spk) * .6);
    alb = mix(alb, MUD0 * .6, sat(dgr) * .4);
    // broader, slightly darker patches on the flat mud
    alb = mix(alb, MUD0 * .9, ss(.62, .78, nz) * ss(.85, .95, n0.y) * (1. - rock) * .2);
    // what lies on the mud has pressed and gathered it round its foot: a soft darker ring, and the slope of the
    // drawn-up mud tilts the light
    let ft = sat(gm.r * 1.6) * select(1., 0., mat == 1) * ss(.55, .85, n0.y);
    alb *= 1. - mix(.2, .34, rock) * ft;
    rip += dot(vec2f(gmx - gm.r, gmz - gm.r), vec2f(.8, .35)) * -10. * (1. - rock);
    alb *= (.5 + .82 * hgt) * mix(1., .7 + .6 * F.h, fk);
    // the fine relief of the mud shows in the shading; stone is rougher and a little wetter to the eye
    bump = mix(.2, 1.3, rock);
    hgt = mix(.4 + .55 * hgt, hgt, rock);
    gloss = mix(.035, .03, rock);
  }
`,
  // What stands and sways (nothing yet: the sea lilies and the soft parts of the corals come with step 2). The lean
  // down the current is the square of the gust at the foot of the thing, read a little earlier the higher up the
  // place is, so that the top follows the foot, and every instance is a little out of step with its neighbours
  // (m.y, its seed); across the current only a small quick flutter. On top of that the to and fro of the waves,
  // across the reef. Nothing bends at its foot (h * h) and nothing moves in y
  move: /*wgsl*/`
fn standSway(p: vec3f, a: vec4f, m: vec4f, aux: f32, t: f32) -> vec2f {
  let h = max(p.y, 0.);
  let gf = gust(a.xz, t - h * 1.1 - m.y * .7);
  let bow = gf * gf * .2;
  let ph = dot(a.xz, FLOW) * .55 + m.y * 6.;
  let fl = (sin(t * 2.3 - ph) + .5 * sin(t * 3.7 - ph * 1.6 + 1.1)) * .1 * gf;
  let amt = (0. - m.w) * h * h;
  return amt * (FLOW * bow + vec2f(0. - FLOW.y, FLOW.x) * fl) + vec2f(amt * surf(a.xz, t - h * .6 - m.y * .4) * 2.5, 0.);
}
`,
  pal: /*wgsl*/`
fn pal(h: f32) -> vec3f { return vec3f(.9, .9, .8); }
`,
  types: /*wgsl*/`
    default { col = vec3f(.30, .28, .22); pr = vec4f(0., .8, 0., 0.); shp = vec2f(.3, .06); wav = 0.; fls = .5; }
`,
};
