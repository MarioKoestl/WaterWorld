// ============================================================================
// ordovician: what surfaces and leaves look like
// ============================================================================
// See today's look.js for what the engine reads from LOOK and what a piece can use.
// Materials: 0 terrain, 1 loose stone, 2 lamp shells, 3 moss animals, 4 horn coral, 5 the slender sea lily, 6 the
// feathery one. Materials 2, 3 and 4 were rebuilt on 2026-11-28 with the kinds themselves (sections S2 to S4 of
// docs/briefs/qa/ordovician.md): each of them reads off the aux of the vertex which part of the animal a place is
// and, where it means something, how far it lies along it. The bands are written at the top of the kind's own
// file, standing_brachiopod.js, standing_bryozoan.js and standing_horncoral.js.
// The floor is pale lime mud where it is flat, and grey limestone where ledges show through. The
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
    // the finest grain as relief, not as tone: the shells, the colonies and the coral all carry it within a metre
    nprt += F.n * (.45 * ss(1.3, .15, dist));
    // Lamp shells (section S4 of qa/ordovician.md). The aux says which kind this is and how far the shell had
    // grown at the place: the rings of equal aux ARE the growth lines, the rays across them the radial ones.
    // 0.10 to 0.54 the outside of a Rafinesquina, 0.56 to 1.00 that of a Platystrophia, 0.02 to 0.07 a crust of
    // moss animals, -0.08 to -0.18 the edge of the shell, below -0.30 the inside of a dead valve.
    let lp = i.op - sd * 37.;
    let ao = i.ao;
    let pl = select(0., 1., ao > .55 || ao < -.62);
    let onCrs = (1. - ss(.055, .085, ao)) * ss(.005, .02, ao);
    let ins = ss(-.24, -.3, ao);
    let edg = ss(-.055, -.08, ao) * (1. - ins);
    // how far the shell had grown here: 0 at the beak, 1 at the margin
    let tg = sat(select(select((ao - .1) / .44, (ao - .56) / .44, pl > .5),
                        select((-ao - .3) / .25, (-ao - .7) / .25, pl > .5), ins > .5));
    // the angle round the beak, which is the origin of the mesh: the radial lines fan out from it
    let fan = atan2(lp.x, abs(lp.z) + .0004);
    // calcite in cream and grey-brown, each shell a little different in tone (S4), and tone at three sizes
    var sh = mix(vec3f(.255, .24, .21), vec3f(.35, .325, .275), sd);
    sh *= .93 + .14 * ss(.3, .7, A.c);
    sh *= .95 + .1 * B.c;
    sh *= .96 + .09 * C.c;
    // the growth lines: closer together the older the shell is. The two halts are in the mesh, these are the fine
    // ones between them
    let gq = (tg * .55 + tg * tg * .45) * 150. + (B.h - .5) * 7. + (A.h - .5) * 4.;
    let gn = ss(2.4, .4, dist);
    // some of the lines are stronger than their neighbours, as the shell grew faster and slower
    let gs = .55 + .9 * ss(.38, .62, B.c);
    sh *= 1. - .15 * gs * sat(0. - cos(gq)) * gn;
    // and the shell is banded along its growth, broadly and unevenly: one colour word must not describe it
    sh *= .88 + .2 * ss(.3, .7, A.c) * (.5 + .5 * sin(tg * 6.5 + (B.c - .5) * 7.));
    // Rafinesquina has fine lines fanning out from the hinge, about a millimetre apart at the margin, and the
    // growth lines run round them. Platystrophia carries its 14 ribs in the mesh instead, so nothing is drawn on
    // top of them
    let fq = fan * 78. + (A.h - .5) * 1.6 + (C.h - .5) * 2.2;
    let fin = (1. - pl) * ss(1.4, .25, dist) * ss(.08, .32, tg);
    sh *= 1. - .07 * sat(0. - cos(fq)) * fin;
    // the beak and the hinge are the oldest part and worn, the margin the newest and palest
    sh *= .9 + .18 * tg;
    // the inside of a dead valve is in its own shade and darker, with the muscle scars as two dull patches, and
    // the edge of the shell shows its layers and is palest of all
    sh = mix(sh, sh * vec3f(.44, .45, .43) * (.85 + .3 * ss(.35, .65, B.c)), ins * .95);
    sh = mix(sh, sh * 1.42, edg * .9);
    // a crust of moss animals over a stretch of a dead shell
    sh = mix(sh, mix(vec3f(.4, .385, .33), vec3f(.49, .46, .39), ss(.35, .7, A.c)) * (.9 + .25 * C.h), onCrs);
    // the lines are form, not paint: the growth lines rise along the shell's own radius out of the beak, the
    // radial ones across it, and each tilts the light its own way (nprt, the engine's hook in shaders.js)
    let rdir = normalize(vec3f(lp.x, 0., lp.z) + vec3f(1e-5, 0., 0.));
    let adir = vec3f(0. - rdir.z, 0., rdir.x);
    nprt += rdir * (sin(gq) * .17 * gs * gn * (1. - ins)) + adir * (sin(fq) * .06 * fin);
    alb = sh;
    hgt = .4 + .3 * sat(cos(gq) * .5 + .5) * gn + .3 * (A.h * .5 + B.h * .3 + C.h * .2) - .3 * ins;
    bump = mix(mix(.17, .5, onCrs), .22, ins);
    vao = .8 + .2 * ss(.3, .75, B.h);
    gloss = mix(.055, .02, ins);
  } else if (mat == 3) {
    nprt += F.n * (.7 * ss(1.6, .15, dist)) + C.n * (.3 * ss(3.5, .4, dist));
    // Moss animals (S2): four growth forms, one surface. A colony is a skin of tissue over a stony skeleton, so
    // plain pale warm tones, each colony its own from its seed. aux: 0.10 at the foot to 1.00 at the growing tips,
    // 0.02 to 0.07 the worn base and the underside, below -0.25 the broken core of a snapped twig.
    let ao = i.ao;
    let core = ss(-.2, -.3, ao);
    let wrn = (1. - ss(.055, .085, ao)) * (1. - core);
    let tip = ss(.7, .99, ao);
    var by = mix(vec3f(.27, .255, .215), vec3f(.37, .345, .285), sd);
    by *= .93 + .16 * ss(.3, .7, A.c);
    by *= .93 + .14 * B.c;
    by *= .95 + .1 * C.c;
    // a face that stands upright catches about a third of what the flat mud catches, so a frond whose blade stands
    // on edge is a black slab unless it is paler than the mud to start with
    by *= mix(2.15, 1., sat(abs(on.y) * 1.7));
    // and the colony is darker where it is old and low, paler where it is growing
    by *= .76 + .4 * ss(.1, .9, ao);
    by *= 1. + .07 * sign(on.z) * (1. - abs(on.y));
    // and a colony is not the mud it stands on: warmer, and darker in every hollow of its surface
    by *= vec3f(1.06, .99, .9);
    by *= .82 + .3 * ss(.35, .75, C.h);
    // the low bumps a few millimetres apart that every form of this animal carries, and the pores as the finest
    // grain, which is only there within half a metre
    let mon = ss(.36, .74, C.h);
    let por = ss(.52, .86, F.c);
    by *= 1. - .3 * (1. - mon) * ss(3.5, .3, dist);
    by *= 1. - .1 * por * ss(.9, .12, dist);
    // the growing tips are new and pale, the old base is worn and dusted with mud, the broken core is dark
    by = mix(by, by * vec3f(1.15, 1.1, 1.03), tip * .8);
    by = mix(by, by * vec3f(.66, .68, .66), wrn * .85);
    by = mix(by, by * .34, core);
    alb = by;
    hgt = .4 + .34 * C.h + .26 * A.h - .3 * core;
    // along a twig the bumps tilt the light as well, which is what makes a round twig read as a knobbly one
    sgro += (C.h - .5) * .28 * ss(2.2, .3, dist);
    bump = mix(.3, .16, core);
    vao = .76 + .24 * ss(.3, .75, B.h);
    gloss = .035;
  } else if (mat == 4) {
    nprt += F.n * (.5 * ss(1.3, .15, dist));
    // Horn coral (S3). aux: 0.10 to 1.00 the outside of the horn from the tip to the lip, 0.02 to 0.07 a crust of
    // moss animals, -0.05 to -0.09 the lip, -0.16 to -0.30 the hollow of the calice, -0.35 to -0.46 the fleshy
    // disc, -0.53 to -0.60 the mouth and its gullet, below -0.66 the tentacles.
    let ao = i.ao;
    let q = 0. - ao;
    let onCrs = (1. - ss(.055, .085, ao)) * ss(.005, .02, ao);
    let onLip = ss(.035, .055, q) * (1. - ss(.115, .14, q));
    let onCup = ss(.115, .14, q) * (1. - ss(.31, .34, q));
    let onDsc = ss(.31, .34, q) * (1. - ss(.48, .515, q));
    let onMth = ss(.48, .515, q) * (1. - ss(.6, .64, q));
    let onTnt = ss(.6, .64, q);
    let soft = ss(.3, .34, q);
    let tt = sat((q - .66) / .33);
    let tg = sat((ao - .1) / .88);
    // the horn: stone, the rings themselves in the mesh. Pale grey-brown, each one a little different, darker and
    // muddier towards the tip, which lies in the mud
    var hc = mix(vec3f(.25, .23, .195), vec3f(.35, .32, .265), sd);
    hc *= .92 + .16 * ss(.3, .7, A.c);
    hc *= .95 + .1 * B.c;
    hc *= .95 + .11 * C.c;
    hc *= mix(.74, 1.06, ss(.04, .42, tg));
    hc *= 1. - .14 * (1. - ss(.45, .8, F.c)) * ss(1.2, .2, dist);
    // the lip is the youngest edge of the stone and reads palest
    var c4 = mix(hc, hc * 1.26, onLip);
    // the hollow of the calice: deep shade, and the thin walls in it as the mesh's own ridges
    c4 = mix(c4, hc * vec3f(.4, .41, .4), onCup);
    // the furrows between the lengthwise ridges of the wall, deepest towards the opening
    c4 *= 1. - .14 * (1. - ss(.35, .75, C.h)) * (1. - soft) * ss(2.5, .3, dist);
    // the fleshy disc, the raised lips of the slit mouth and the dark gullet behind them, and the tentacles,
    // paler towards their tips: tissue, not stone, so a warmer and plainer tone with no pattern in it
    let fl = mix(vec3f(.315, .225, .17), vec3f(.4, .295, .215), sd) * (.88 + .24 * ss(.35, .7, B.c));
    c4 = mix(c4, fl * (.72 + .34 * ss(.4, .75, C.h)) * vec3f(1.06, .94, .88), onDsc);
    c4 = mix(c4, fl * mix(.95, .22, ss(.52, .58, q)), onMth);
    c4 = mix(c4, fl * (.84 + .22 * tt) * (.86 + .26 * ss(.35, .7, C.c)), onTnt);
    alb = c4;
    hgt = mix(.45 + .3 * A.h + .25 * C.h, .55 + .3 * B.h, soft) - .25 * onCup;
    bump = mix(.34, .14, soft);
    vao = mix(.78 + .22 * ss(.3, .75, B.h), .85, soft) * (1. - .3 * onCup);
    gloss = mix(.035, .1, soft);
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
  // Stage J1: one current for the whole sea (FLOW in air.js). Stage K2: it comes in gusts (gust() in air.js), and
  // this is the one clock of all of it, the drifting specks included. The lean down the current is the strength of
  // the gust at the foot of the thing, read a little earlier the higher up the place is, so that the top follows
  // the foot (a front travels at about 1 m/s and the crown of a sea lily is most of a second behind its holdfast),
  // and every instance is a little out of step with its neighbours (m.y, its seed). It is the square of the
  // strength: in a lull a sea lily stands nearly upright, in a gust it bows deep and comes back up. Across the
  // current only a small quick flutter, and it grows with the gust. Nothing bends at its foot (h * h) and nothing
  // moves in y, so no part of anything is ever pushed into the mud. Above aux .5 (the crown of a sea lily) a part
  // gives half again as much as the stalk, and more while the gust lasts: the arms stream and the crown is blown
  // over (stage L5, with a third of the stalk's built curve left in the mesh, so the bending one sees is the gust).
  // The moss animals are short and stiff and have no sway at all (their last instance number is 0, world.js), so
  // they never reach this.
  move: /*wgsl*/`
fn standSway(p: vec3f, a: vec4f, m: vec4f, aux: f32, t: f32) -> vec2f {
  let h = max(p.y, 0.);
  let gf = gust(a.xz, t - h * 1.1 - m.y * .7);
  let bow = gf * gf * .36;
  let ph = dot(a.xz, FLOW) * .55 + m.y * 6.;
  // L5: the quick flutter across the current doubles while the gust lasts
  let fl = (sin(t * 2.3 - ph) + .5 * sin(t * 3.7 - ph * 1.6 + 1.1)) * .12 * gf * (1. + sat(gf - .9));
  // The horn corals (material 4) lie on the mud and their stone does not move at all. Only their tentacles do
  // (aux below -0.64): they are soft and 1 to 2 cm long, each one waves by its own place round the ring of them,
  // and how high up the animal they are means nothing. With the gust they lie over down the current and come back
  // up in the lull between two fronts.
  if (m.x > 3.5 && m.x < 4.5) {
    if (aux > -.64) { return vec2f(0.); }
    let tt = sat((0. - aux - .66) / .33);
    let tp = p.x * 140. + p.z * 97. + m.y * 6.;
    let w = sin(t * 1.9 - tp) + .5 * sin(t * 3.1 - tp * .7 + 1.1);
    return (0. - m.w) * .0055 * tt * tt * (FLOW * (bow * 1.5) + vec2f(0. - FLOW.y, FLOW.x) * w * (.3 + .4 * gf));
  }
  // L5: the crown (aux above .5, and the further out along an arm the higher) gives more than the stalk, and more
  // again while the gust lasts: in a strong one the bowl is blown over like an umbrella and the arms stream
  // The crown rides on the end of the stalk: it does not bend on its own as the stalk does, so the square of the
  // height is read a little lower for it (hh). Without that the arms, which sit higher than the cup, were carried
  // half a metre further than it in a strong gust and the crown pulled apart like rubber.
  let cr = sat((aux - .5) * 2.);
  let hh = h * (1. - .23 * cr);
  let amt = -m.w * 1.07 * hh * hh * (1. + (.2 + .25 * sat(gf - .8)) * cr);
  return amt * (FLOW * bow + vec2f(0. - FLOW.y, FLOW.x) * fl);
}
`,
  pal: /*wgsl*/`
fn pal(h: f32) -> vec3f { return vec3f(.8, .9, .85); }
`,
  types: /*wgsl*/`
    default { col = vec3f(.30, .28, .22); pr = vec4f(0., .8, 0., 0.); shp = vec2f(.3, .06); wav = 0.; fls = .5; }
`,
};
