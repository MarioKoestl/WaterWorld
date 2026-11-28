// ============================================================================
// ordovician: what surfaces and leaves look like
// ============================================================================
// See today's look.js for what the engine reads from LOOK and what a piece can use.
// Materials: 0 terrain, 1 loose stone, 2 lamp shells, 3 moss animals, 4 horn coral, 5 the slender sea lily, 6 the
// feathery one. The floor is pale lime mud where it is flat, and grey limestone where ledges show through. The
// ground map (gm.a) says how much limestone a place has. Shell debris is scattered on the mud as lighter patches.
// LOOK.move is this era's own: one current for the whole sea moves what stands and sways.
const LOOK = {
  mats: /*wgsl*/`
  let gm = textureSample(tM, sC, i.wp.xz / 384. + .5);
  // the slope of the foot field (gm.r, written by makeWorld): the mud drawn up round what stands (stage H4)
  let gmx = textureSample(tM, sC, i.wp.xz / 384. + .5 + vec2f(.002, 0.)).r;
  let gmz = textureSample(tM, sC, i.wp.xz / 384. + .5 + vec2f(0., .002)).r;
  let big = textureSample(tD, sR, i.op.xz * .012 + i.op.y * .02).a;
  let big2 = textureSample(tD, sR, i.op.zx * .03 + i.op.y * .04 + .37).a;
  let nz = textureSample(tD, sR, vec2f(i.wp.x * .28 + i.wp.z * .12, i.wp.z * .26 - i.wp.x * .15)).a * .55
         + textureSample(tD, sR, vec2f(i.wp.x * .78 - i.wp.z * .38, i.wp.z * .74 + i.wp.x * .44) + .37).a * .45;
  // the marks of stage H2, sampled here because a texture sample may not sit in a branch: where the ripple
  // patches lie, the burrowers' pits, the furrows between them
  let rpat = textureSample(tD, sR, i.wp.xz * .045 + .71).a;
  let bur = textureSample(tD, sR, i.wp.xz * .8 + .13).a;
  let fur = textureSample(tD, sR, i.wp.zx * .5 + .43).a;
  // stage J: the warp of the ripple phase, and the mask that picks which of the two sets rules
  let wA = textureSample(tD, sR, i.wp.xz * .085 + .19).a;
  let wB = textureSample(tD, sR, i.wp.xz * .44 + .63).a;
  let wSel = textureSample(tD, sR, i.wp.xz * .032 + .29).a;
  let ca = caus(i.wp, dist);
  var hgt = A.h * .4 + B.h * .4 + C.h * .2;
  var bump = .6; var gloss = .04; var alb = vec3f(0.); var sgro = 0.; var flu = 0.; var vao = 1.;
  var emi = vec3f(0.); var rip = 0.;
  if (mat <= 1) {
    // how much limestone (from the ground map and from the steepness of the face)
    let steep = 1. - n0.y;
    let rock = ss(.08, .45, gm.a + steep * .5);
    // pale lime mud, held well below white (stage H1), with large slow patches a little darker or lighter (H3)
    var mud = mix(MUD0, MUD1, sat(big * 1.3 - .15 + (B.c - .5) * .4)) * .76;
    mud *= .92 + .14 * C.c;
    mud *= .93 + .14 * ss(.3, .7, big2);
    // grey limestone
    var lm = mix(vec3f(.22, .22, .20), vec3f(.32, .32, .28), sat(A.c * 1.5 - .25));
    let bd = hs(floor(i.op.y * .5 + A.h * .4 + big * 2.5));
    lm *= mix(.78, 1.12, bd);
    // the fine lines between beds, fading with distance
    let st = i.op.y * .5 + A.h * .4 + big * 2.5 + big2 * 1.2;
    let lines = ss(.12, .0, fract(st)) * (1. - abs(n0.y)) * ss(50., 25., dist) * rock;
    alb = mix(mud, lm, rock);
    alb *= 1. - .35 * lines;
    // Ripple marks (H2, hand size), stage J: one current for the whole sea (FLOW), the crests across it and
    // RIPK apart. The phase is ONE smooth field: a constant times the way along the current, plus a warp of
    // noise alone. Before this the direction and the spacing were read from noise at every place and then
    // multiplied by the place itself, so far out a small change of the noise turned the phase by many crests
    // and they followed its contour lines: rings round its hills, stairs along its slopes. Never multiply a
    // noise with the place. The winding comes from the warp, worth about one crest spacing.
    let rp = ss(.55, .66, rpat) * (1. - rock) * ss(.93, .97, n0.y);
    let warp = (wA - .5) * 10. + (wB - .5) * 5.6;
    // a second set, turned 15 degrees and a sixth wider, and a broad smooth mask that says which of the two
    // rules where: in the seam between them the crests fork and end
    let FD2 = vec2f(FLOW.x * .966 - FLOW.y * .259, FLOW.x * .259 + FLOW.y * .966);
    let ph1 = RIPK * dot(i.wp.xz, FLOW) + warp;
    let ph2 = RIPK / 1.16 * dot(i.wp.xz, FD2) + warp * .8 + 2.1;
    // the profile is not a sine: the side up-current is gentle and the one down-current steep, as a current
    // builds them. How high and how sharp varies from patch to patch
    let rsharp = .22 + .34 * ss(.30, .70, big2);
    // the two sets are laid over each other, not their phases blended: blending phases bends the crests into
    // a hard crease where the mask turns, while laying the heights over each other lets them simply fork and die
    let rprof = mix(sin(ph1 - rsharp * sin(ph1)), sin(ph2 - rsharp * sin(ph2)), ss(.40, .60, wSel));
    let rmask = rp * ss(26., 8., dist);
    rip = rprof * rmask * 1.4 * (.75 + .62 * ss(.35, .75, big));
    // tone follows the relief (H3): crests paler, troughs darker and greyer
    alb *= 1. + .10 * rprof * rmask;
    alb = mix(alb, vec3f(dot(alb, vec3f(.33, .34, .33))) * .86, sat(0. - rprof) * rmask * .38);
    // pits of burrowers with a low rim, alone and in clusters, and short crooked furrows (H2, finger size),
    // on the smooth mud between the ripple patches; gone before 10 m
    let nearf = ss(10., 4., dist) * (1. - rock) * (1. - rp);
    let clus = .35 + .65 * ss(.42, .6, nz);
    let pit = ss(.75, .83, bur) * clus * nearf;
    let rim = ss(.67, .74, bur) * (1. - ss(.75, .81, bur)) * nearf;
    let furrow = ss(.030, .010, abs(fur - .58)) * ss(.45, .62, nz) * nearf;
    alb *= 1. - .45 * sat(pit + furrow * .8) + .12 * rim;
    sgro -= pit * 1.2;
    // shell debris: lighter patches on the mud (H3: paler and coarser than the mud round them)
    let shells = ss(.55, .72, big2 * .6 + C.c * .5) * (1. - rock);
    alb = mix(alb, MUD1 * 1.12, shells * .25);
    // grain (H2): pale specks of broken shell and darker grains within 3 m, more in troughs and pits (H3)
    let tr = sat(sat(0. - rprof) * rmask + pit);
    let gnear = ss(5., 1.5, dist) * (1. - rock);
    let spk = ss(.74, .88, F.c) * gnear * (.5 + .9 * tr + 1.5 * shells);
    let dgr = ss(.26, .12, F.c) * gnear * (.4 + .8 * tr);
    alb = mix(alb, MUD1 * 1.3, sat(spk) * .65);
    alb = mix(alb, MUD0 * .55, sat(dgr) * .45);
    // storm beds: a broader, slightly darker patch where the nz noise is high and the floor is flat
    let storm = ss(.62, .78, nz) * ss(.85, .95, n0.y) * (1. - rock) * .2;
    alb = mix(alb, MUD0 * .88, storm);
    // what stands has pressed and gathered the mud round its foot (H4): a soft darker ring, and the slope of
    // the drawn-up mud tilts the light
    let ft = sat(gm.r * 1.6) * (1. - rock);
    alb *= 1. - .22 * ft;
    rip += dot(vec2f(gmx - gm.r, gmz - gm.r), vec2f(.8, .35)) * -10. * (1. - rock);
    alb *= (.5 + .82 * hgt) * mix(1., .7 + .6 * F.h, fk);
    // loose stones are dusty: a little lighter
    alb *= select(1., 1.15, mat == 1);
    // the mud is no longer polished smooth (H2): its fine relief shows in the shading
    bump = mix(.45, .65, rock);
    hgt = mix(.4 + .55 * hgt, hgt, rock);
  } else if (mat == 2) {
    // brachiopod shell: cream to grey-brown
    let lp = i.op - sd * 37.;
    let ao = abs(i.ao);
    var sh = mix(vec3f(.42, .40, .36), vec3f(.52, .48, .42), sd);
    let gl = sin(ao * 80. + B.c * 6.) * .5 + .5;
    sh *= .92 + .12 * gl * ao;
    let rib = select(0., sin(atan2(lp.z, lp.x) * 14.) * ao * .4, sd > .5);
    sh *= 1. + rib * .1;
    let inner = select(0., 1., i.ao < 0.);
    sh *= 1. - .3 * inner;
    alb = sh * (.85 + .2 * ao + .1 * C.c) * (.9 + .2 * A.c);
    hgt = .7 + .3 * rib; bump = .35; gloss = .05;
  } else if (mat == 3) {
    // bryozoan: stony twigs with pinprick pores
    var by = mix(vec3f(.32, .30, .27), vec3f(.40, .38, .34), sd);
    by *= .82 + .22 * i.ao;
    by *= 1. - .15 * ss(.45, .55, A.c) * i.ao;
    alb = by * (.9 + .2 * B.c);
    hgt = .65 + .35 * A.h; bump = .55; gloss = .04;
  } else if (mat == 4) {
    // horn coral: ringed stone, tentacles and cup interior
    let lp = i.op - sd * 37.;
    let isTent = select(0., 1., i.ao < 0.);
    let ao = abs(i.ao);
    var hc = mix(vec3f(.36, .33, .28), vec3f(.48, .44, .38), sd);
    let rng = sin(lp.z * 1500.) * .5 + .5;
    hc *= .88 + .18 * rng;
    hc *= .9 + .15 * ao + .15 * B.c;
    let cup = vec3f(.25, .24, .22) * (.85 + .3 * A.c);
    let tent = vec3f(.52, .48, .42) * (.85 + .3 * C.c);
    alb = mix(hc, mix(cup, tent, ss(-.6, -.3, i.ao)), isTent);
    hgt = mix(.7 + .3 * rng, .5, isTent); bump = mix(.6, .2, isTent); gloss = mix(.04, .08, isTent);
  } else {
    // Sea lilies (5 the slender kind, 6 the feathery one): tissue over a skeleton, not stone. Plain pale warm
    // tones, each kind a family of its own, each animal its own shade from the seed of its instance; no source
    // names a colour. Tone at three sizes, and darker creases (section S of qa/ordovician.md).
    let lp = i.op - sd * 37.;
    let ao = i.ao;
    let feath = select(0., 1., mat == 6);
    let und = ss(-.4, -.75, ao);
    let stalk = ss(.1, .14, ao) * (1. - ss(.44, .48, ao));
    let cup = ss(.45, .48, ao) * (1. - ss(.53, .57, ao));
    let arm = ss(.55, .59, ao);
    let pin = ss(.9, .93, ao);
    let hf = 1. - ss(.03, .12, ao);
    var cr = mix(vec3f(.5, .44, .36), vec3f(.6, .525, .425), sd);
    cr = mix(cr, mix(vec3f(.56, .46, .345), vec3f(.66, .55, .41), sd), feath);
    cr *= .94 + .12 * ss(.3, .7, A.c);
    cr *= .95 + .1 * B.c;
    cr *= .96 + .08 * C.c;
    // the columnals: the stalk is a stack of fine discs, about 2.6 mm apart (an estimate), with a slow wander so
    // that they are not a ruler. The groove between two of them is darker, and it tilts the light along the stalk
    // (they are 2.6 mm apart, so they are gone before half a metre: a sine that fine turns to moire bands along
    // the stalk as soon as one period is near a pixel)
    let cq = lp.y * 2400. + (B.h - .5) * 1.4;
    let cfd = stalk * ss(.55, .12, dist);
    // (the slope of one disc: it bulges by about a twentieth of a millimetre over 2.6 mm, so .14, not more. At .4
    // the stalk came out banded black and white like a snake)
    // (mostly in the tone, little in the light: a stalk stands upright under a sun 70 degrees high, so it catches
    // the sun at a grazing angle and the smallest tilt of the normal swings it from dark to bright)
    cr *= 1. - .1 * sat(-cos(cq)) * cfd;
    sgro += sin(cq) * .07 * cfd;
    // The stem is bare plates of calcite and reads paler than the soft arms. It needs to be: standing upright
    // under this sun it catches about a third of what the mud catches, and a stem as dark as the arms is a black
    // thread against the mud.
    cr = mix(cr, cr * 1.45, stalk);
    // the arms deeper and a little warmer than the stem, the cup paler, the inside of the crown darker
    cr = mix(cr, cr * vec3f(1.05, .95, .87), arm * .8);
    cr = mix(cr, cr * 1.3, cup);
    cr *= 1. - .2 * pin * ss(.35, .75, C.h);
    // deeper inside the fan than at the tips of the arms, and the plates of the arms as a fine relief, so that an
    // arm is not one smooth rod of one tone
    cr *= 1. - .24 * arm * (1. - ss(.6, .88, ao));
    cr *= 1. - .14 * arm * ss(.35, .8, C.h);
    // the foot is half in the mud and dusted with it
    cr = mix(cr, cr * vec3f(.72, .74, .7), hf * .75);
    cr *= .93 + .14 * ss(.25, .75, A.h);
    // the stone or the dead shell the foot grips: grey, so that it is plainly not the animal
    let stn = mix(vec3f(.19, .185, .165), vec3f(.3, .285, .25), ss(.35, .65, A.c)) * (.86 + .28 * B.c) * (.8 + .4 * ss(.25, .8, C.h));
    alb = mix(cr, stn, und);
    hgt = .5 + .5 * (A.h * .5 + B.h * .3 + C.h * .2);
    // a low bump: a stalk is 3 mm thick, and a relief as strong as a stone's turns it into dark and pale patches
    bump = mix(mix(.22, .36, arm + pin), .55, und);
    vao = .72 + .28 * ss(.25, .72, B.h);
    gloss = mix(.075, .035, und);
  }
`,
  // Stage J1: one current for the whole sea (FLOW in air.js). What stands and sways bends with it and sways along
  // it, little across it. The phase runs along the current, so a slow wave travels through the meadow and
  // neighbours move nearly together; the seed of the instance keeps them from being exactly in step. Above aux .5
  // (the crown of a sea lily) a part gives a little more than the stalk does.
  move: /*wgsl*/`
fn standSway(p: vec3f, a: vec4f, m: vec4f, aux: f32, t: f32) -> vec2f {
  let h = max(p.y, 0.);
  let ph = dot(a.xz, FLOW) * .55 + m.y * .7;
  let s = .3 + sin(t * .45 - ph) + .4 * sin(t * .83 - ph * 1.7 + 1.3);
  let c = .5 * sin(t * .61 - ph * .8 + 2.2);
  let amt = -m.w * .1 * h * h * (1. + .45 * sat((aux - .5) * 4.));
  return amt * (FLOW * s + vec2f(-FLOW.y, FLOW.x) * c);
}
`,
  pal: /*wgsl*/`
fn pal(h: f32) -> vec3f { return vec3f(.8, .9, .85); }
`,
  types: /*wgsl*/`
    default { col = vec3f(.30, .28, .22); pr = vec4f(0., .8, 0., 0.); shp = vec2f(.3, .06); wav = 0.; fls = .5; }
`,
};
