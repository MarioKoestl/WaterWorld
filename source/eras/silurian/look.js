// ============================================================================
// silurian: what surfaces and leaves look like
// ============================================================================
// See today's look.js for what the engine reads from LOOK and what a piece can use.
// Materials: 0 terrain, 1 loose stone, 2 stromatoporoids, 3 honeycomb corals, 4 chain corals, 5 sea lilies (step 2
// of docs/briefs/silurian-plan.md). Each of them reads off the aux of the vertex which part of the thing a place
// is; the bands are written at the top of the kind's own file (standing_*.js).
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
  // where the fields of ripple marks lie, the warp of their phase at three sizes (3 m, 0.6 m, 0.2 m), and for
  // each of the three sets of marks a mask that is long along its crests and short across them: where it is low
  // the crests of that set end (sampled here because a texture sample may not sit in a branch)
  let rpat = textureSample(tD, sR, i.wp.xz * .045 + .71).a;
  let wA = textureSample(tD, sR, i.wp.xz * .085 + .19).a;
  let wB = textureSample(tD, sR, i.wp.xz * .44 + .63).a;
  let wC = textureSample(tD, sR, i.wp.xz * 1.3 + .41).a;
  let RD1 = FLOW;
  let RD2 = vec2f(FLOW.x * .899 - FLOW.y * .438, FLOW.x * .438 + FLOW.y * .899);
  let RD3 = vec2f(FLOW.x * .946 + FLOW.y * .326, FLOW.y * .946 - FLOW.x * .326);
  let rm1 = textureSample(tD, sR, vec2f(dot(i.wp.xz, RD1) * .62, dot(i.wp.xz, vec2f(0. - RD1.y, RD1.x)) * .19) + .13).a;
  let rm2 = textureSample(tD, sR, vec2f(dot(i.wp.xz, RD2) * .50, dot(i.wp.xz, vec2f(0. - RD2.y, RD2.x)) * .27) + .57).a;
  let rm3 = textureSample(tD, sR, vec2f(dot(i.wp.xz, RD3) * .83, dot(i.wp.xz, vec2f(0. - RD3.y, RD3.x)) * .36) + .83).a;
  // (on a steep face the net of light, which is thrown along the sun, would run down it in streaks: it fades there)
  let ca = mix(vec3f(.39), caus(i.wp, dist), ss(.3, .75, n0.y));
  var hgt = A.h * .4 + B.h * .4 + C.h * .2;
  var bump = .6; var gloss = .04; var alb = vec3f(0.); var sgro = 0.; var flu = 0.; var vao = 1.;
  var emi = vec3f(0.); var rip = 0.;
  if (mat <= 1) {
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
    // Where the reef builders cover the rock (gm.g, from makeWorld), what shows between them is not bare stone:
    // it is the old crust of the same builders, dead and grown over. Knobbly, buff and grey, dark in its pits
    // (step 2b of the plan: the ridge is the builders, not rock with builders on it). It is drawn as their heads:
    // low domes a hand to a foot across, as points in space that the ground cuts through, each in the pale tone
    // of one of the dead, dark where two meet, with lime mud in the hollows between and a dusting on the tops
    let cv = gm.g * select(1., 0., mat == 1);
    var mdn = vec3f(0.); var mdh = .6; var mdi = .5; var mdb = .7;
    if (cv > .02 && dist < 45.) {
      let q = i.wp / .15;
      let c0 = floor(q - .5);
      var best = 9.; var bc = vec3f(0.);
      for (var a = 0; a < 8; a++) {
        let c = c0 + vec3f(f32(a & 1), f32((a >> 1) & 1), f32(a >> 2));
        let h1 = fract(sin(dot(c, vec3f(127.1, 311.7, 74.7))) * 43758.5453);
        let ctr = c + .5 + (vec3f(h1, fract(h1 * 57.31 + .37), fract(h1 * 113.7 + .71)) - .5) * .8;
        let d = distance(q, ctr) / (.5 + .36 * fract(h1 * 9.7));
        if (d < best) { best = d; bc = ctr; mdi = h1; }
      }
      mdb = best;
      let u = sat(best);
      mdh = 1. - u * u;
      let dv = (q - bc) / max(distance(q, bc), .001);
      mdn = (dv - n0 * dot(dv, n0)) * (u * u * 1.5 * ss(1.3, .9, best));
    }
    // (where the ground is the body of the reef, its bosses are in the mesh: there the drawn heads are fainter,
    // and their rims are no dark net)
    let bdy = ss(.999, .96, i.ao);
    var crust = mix(vec3f(.27, .265, .29), vec3f(.35, .3, .19), step(.45, mdi));
    crust = mix(crust, vec3f(.33, .26, .24), step(.86, mdi));
    crust = mix(crust, vec3f(.3, .275, .235) * (.82 + .36 * A.c), bdy * .6);
    crust *= (mix(.78, .92, bdy) + mix(.44, .16, bdy) * fract(mdi * 7.3)) * (.86 + .28 * C.c);
    crust *= mix(mix(.5, .86, bdy), 1., ss(0., .4, mdh));
    crust = mix(crust, MUD1 * .84, ss(.55, .98, mdh) * ss(.35, .7, B.c) * .35);
    crust = mix(crust, MUD1 * (.72 + .2 * C.c), ss(.92, 1.2, mdb) * ss(.3, .8, n0.y) * .7);
    rc = mix(rc, crust, cv * .92);
    nprt += mdn * (cv * mix(.95, .4, bdy) * ss(45., 25., dist));
    vao *= mix(1., .55 + .45 * ss(0., .5, mdh), cv * mix(1., .5, bdy));
    // The body of the reef (reef_body.js; step 2c of the plan): the ground itself says how open a place is. A
    // crease between two bosses, the tuck under a shelf and the ground round the foot of a head are darker and
    // dirtier (rule L7), softly: what stands on the body seems to grow out of it and nothing hangs in the water.
    // (i.ao is 1 on all ground that the engine made)
    let cav = (1. - i.ao) * select(1., 0., mat == 1);
    rc = mix(rc, vec3f(.12, .105, .09), cav * .55) * (1. - .45 * cav);
    vao *= 1. - .6 * cav;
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
    // Ripple marks, a hand wide, as a weak current leaves them on lime mud: nothing ruled (step 4b of the plan:
    // one set of even crests read as the slats of a blind). Three sets, each with a way of its own (the current,
    // 26 degrees to one side of it, 19 to the other) and crests 12, 16 and 9 cm apart. Each lives only in its own
    // patches, some crests long: there a crest runs out after 0.3 to 2 m, and where two sets meet the crests
    // fork. The phase of a set is a constant times the way along its direction plus a warp of noise alone, at
    // three sizes, so that the crests wander and stand closer here and wider there (never multiply a noise with
    // the place: the crests then follow its contour lines). Between the fields the mud is bare.
    // The marks are low: 12 cm from crest to crest and under a centimetre high, a slope of a fifth on the mean.
    // The light is tilted by the slope of each set along its own way (nprt), not along one fixed line
    let rp = ss(.44, .62, rpat) * (1. - rock) * ss(.93, .97, n0.y);
    let ph1 = RIPK * dot(i.wp.xz, RD1) + (wA - .5) * 10. + (wB - .5) * 9. + (wC - .5) * 3.;
    let ph2 = RIPK / 1.35 * dot(i.wp.xz, RD2) + (wA - .5) * 8. - (wB - .5) * 7. + 2.1;
    let ph3 = RIPK * 1.3 * dot(i.wp.xz, RD3) + (wB - .5) * 8. + (wC - .5) * 4. + 4.4;
    // not a sine: the side up-current is gentle and the one down-current steep, as a current builds them
    let rsharp = .22 + .34 * ss(.30, .70, big2);
    let rw1 = ss(.40, .56, rm1); let rw2 = ss(.47, .62, rm2) * (1. - .6 * rw1); let rw3 = ss(.50, .64, rm3) * (1. - .5 * rw2);
    let rws = 1. / max(rw1 + rw2 + rw3, 1.);
    let a1 = ph1 - rsharp * sin(ph1); let a2 = ph2 - rsharp * sin(ph2); let a3 = ph3 - rsharp * sin(ph3);
    let rprof = (rw1 * sin(a1) + rw2 * sin(a2) + rw3 * sin(a3)) * rws;
    let rslo = (RD1 * (rw1 * cos(a1) * (1. - rsharp * cos(ph1))) + RD2 * (rw2 * cos(a2) * (1. - rsharp * cos(ph2)) * .8) + RD3 * (rw3 * cos(a3) * (1. - rsharp * cos(ph3)) * 1.1)) * rws;
    let rmask = rp * ss(10., 3.5, dist);
    nprt -= vec3f(rslo.x, 0., rslo.y) * (rmask * .22 * (.7 + .6 * ss(.35, .75, big)));
    // tone follows the relief: crests a little paler, troughs a little darker and greyer
    alb *= 1. + .05 * rprof * rmask;
    alb = mix(alb, vec3f(dot(alb, vec3f(.33, .34, .33))) * .9, sat(0. - rprof) * rmask * .22);
    // flecks: the bare mud is uneven too, in tone and in its fine relief, at the size of a hand and of a finger
    alb *= 1. + ((wC - .5) * .16 + (wB - .5) * .10) * (1. - rock);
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
    bump = mix(mix(.2 + .06 * (1. - rmask), 1.3, rock), .4, cv * rock);
    hgt = mix(.4 + .55 * hgt, hgt, rock);
    gloss = mix(.035, .03, rock);
  } else if (mat == 2) {
    // Stromatoporoids (standing_stromatoporoid.js has the sources and the aux bands). A thin matte film of tissue
    // over stone: dull ochre-brown to grey-brown, darker than the mud, each dome its own shade and uneven at three
    // sizes; a hollow, a crease and the foot of a growth ledge darker and dirtier, with lime mud settled where
    // they face up; tops and the edges of the ledges worn paler. No colour of it is known: these are plain tones
    // (rule L5).
    // The knobs (mamelons) are relief here, in true size: blunt cones up to 7 mm across and about 7 mm apart,
    // strong on one dome and faint on the next. They are points in space that the surface cuts through, so they
    // are as round on a steep flank as on the top. The film between them has a fine grain of its own
    let lp = i.op - sd * 37.;
    let ao = i.ao;
    let brk = ss(-.2, -.3, ao);
    let skt = (1. - ss(.08, .1, ao)) * (1. - brk);
    let liv = 1. - max(brk, skt);
    let open = sat((ao - .1) / .9);
    let mk = (.4 + .6 * ss(.15, .7, fract(sd * 7.31))) * liv;
    let near = ss(2.4, .8, dist);
    var mh = 0.; var mg = vec3f(0.);
    if (near * mk > .003) {
      let q = lp / .007;
      let c0 = floor(q - .5);
      var best = 9.; var bc = vec3f(0.); var bid = 0.;
      for (var a = 0; a < 8; a++) {
        let c = c0 + vec3f(f32(a & 1), f32((a >> 1) & 1), f32(a >> 2));
        let h1 = fract(sin(dot(c, vec3f(127.1, 311.7, 74.7)) + sd * 53.) * 43758.5453);
        let ctr = c + .5 + (vec3f(h1, fract(h1 * 57.31 + .37), fract(h1 * 113.7 + .71)) - .5) * .6;
        let d = distance(q, ctr);
        if (d < best) { best = d; bc = ctr; bid = h1; }
      }
      let u = best / (.42 + .1 * bid);
      let cone = sat(1. - u);
      mh = cone * cone * (3. - 2. * cone);
      let dv = (q - bc) / max(best, .001);
      let dt = dv - on * dot(dv, on);
      mg = dt * (ss(0., .3, u) * ss(1.05, .55, u));
    }
    nprt += mg * (.55 * mk * near);
    var sc = mix(vec3f(.165, .16, .185), vec3f(.25, .24, .265), fract(sd * 3.7));
    sc = mix(sc, vec3f(.205, .22, .21), .6 * ss(.4, .9, fract(sd * 11.3)));
    sc *= .74 + .52 * ss(.3, .7, A.c);
    sc *= mix(.72, 1.22, ss(.3, .7, B.c + (C.c - .5) * .5));
    sc *= .86 + .28 * C.c;
    sc *= .9 + .2 * F.c * ss(1.5, .3, dist);
    sc *= mix(.48, 1.2, ss(.1, .9, open));
    sc = mix(sc, vec3f(dot(sc, vec3f(.33, .34, .33))) * .95, (1. - ss(.2, .7, open)) * .4);
    // the knobs: the film darker and in shade in the gaps between them. And its grain, about a millimetre
    sc *= 1. - .2 * mk * near * (1. - ss(0., .5, mh));
    var gr = .5;
    if (dist < .7) {
      let gq = lp * 1300.;   // (a millimetre)
      let gi = floor(gq);
      let gf = gq - gi;
      let gw = gf * gf * (3. - 2. * gf);
      var acc = 0.;
      for (var a = 0; a < 8; a++) {
        let o = vec3f(f32(a & 1), f32((a >> 1) & 1), f32(a >> 2));
        let w3 = mix(1. - gw, gw, o);
        acc += fract(sin(dot(gi + o, vec3f(127.1, 311.7, 74.7))) * 43758.5453) * w3.x * w3.y * w3.z;
      }
      gr = acc;
    }
    sc *= 1. + (gr - .5) * .22 * ss(.7, .15, dist) * liv;
    let silt = (1. - ss(.15, .45, open)) * ss(.45, .9, on.y) * ss(.3, .7, B.h);
    sc = mix(sc, MUD1 * .7, silt * .55);
    sc = mix(sc, MUD1 * .8, ss(.6, .96, on.y) * ss(.35, .7, B.c + (C.c - .5) * .4) * .38 * liv);
    // the dead base: bare stone, greyer, with its growth lines as fine ridges
    let gl = sin(lp.y * 1500. + (B.h - .5) * 5.);
    var db = vec3f(.4, .385, .36) * (.78 + .44 * A.c) * (.88 + .24 * C.c);
    db *= 1. - .12 * sat(0. - gl) * ss(1.2, .3, dist);
    sgro += gl * .14 * skt * ss(1.2, .3, dist);
    // a broken face: the stone inside is paler, its layers differ a little in tone, and it is rough
    var bf = vec3f(.5, .475, .42) * (.84 + .32 * B.c) * (.9 + .2 * C.c);
    bf *= mix(.78, 1.06, ss(-.56, -.44, ao));
    alb = mix(mix(sc, db, skt), bf, brk);
    hgt = mix(.4 + .2 * C.h + .14 * A.h + .14 * F.h + .14 * mh * mk * near, .5 + .4 * C.h, brk);
    bump = mix(.1, .45, max(skt, brk));
    vao = mix(.45, 1., ss(.05, .7, open)) * mix(1., .85, brk) * (1. - .25 * mk * near * (1. - mh));
    gloss = .03;
  } else if (mat == 3) {
    // The honeycomb coral (standing_favosites.js has the sources and the aux bands). The cells are relief here,
    // in true size: walls that stand up and cups that sink, 1 to 2.4 mm across, every fifth one large and round
    // among small ones with corners (Stel 1978). They are cells in space that the surface cuts through, so they
    // are as even on a steep flank as on the top. In life every cup is filled by its polyp, drawn in: a low
    // cushion, darker than the wall, with its mouth as a dimple; round it the cup is in shade. Dull honey to
    // olive-buff; no colour of it is known (rule L5)
    let lp = i.op - sd * 37.;
    let ao = i.ao;
    let brk = ss(-.2, -.3, ao);
    let und = (1. - ss(.05, .06, ao)) * (1. - brk);
    let liv = ss(.09, .1, ao);
    let dead = (1. - liv) * (1. - und) * (1. - brk);
    let open = mix(sat((ao - .1) / .9), sat((ao - .06) / .03), dead);
    let near = ss(.6, .25, dist) * (liv + dead);
    var wall = .3; var bowl = .5; var mouth = 0.; var cid = .5; var wg = vec3f(0.);
    if (near > .003) {
      let q = lp / .0015;
      let c0 = floor(q);
      var f1 = 9.; var f2 = 9.; var p1 = vec3f(0.); var p2 = vec3f(0.);
      for (var a = 0; a < 27; a++) {
        let c = c0 + vec3f(f32(a % 3), f32((a / 3) % 3), f32(a / 9)) - 1.;
        let h1 = fract(sin(dot(c, vec3f(127.1, 311.7, 74.7)) + sd * 53.) * 43758.5453);
        let ctr = c + .5 + (vec3f(h1, fract(h1 * 57.31 + .37), fract(h1 * 113.7 + .71)) - .5) * .55;
        let d = distance(q, ctr) - .16 * step(.8, fract(h1 * 31.7));
        if (d < f1) { f2 = f1; p2 = p1; f1 = d; p1 = ctr; cid = h1; } else if (d < f2) { f2 = d; p2 = ctr; }
      }
      // two cells that lie one behind the other under the surface are one cup, not a smear of wall
      let pd = p2 - p1;
      let sup = ss(.6, .85, abs(dot(pd / max(length(pd), .001), on)));
      let e = mix(f2 - f1, .5, sup);
      wall = ss(.24, .07, e);
      bowl = ss(.1, .5, e);
      let v1 = q - p1; let v2 = q - p2;
      let u1 = v1 / max(length(v1), .001); let u2 = v2 / max(length(v2), .001);
      let gd = u2 - u1;
      wg = (gd - on * dot(gd, on)) * (ss(.03, .12, e) * ss(.45, .14, e) * (1. - sup));
      // the polyp in its cup, seen from a hand's breadth: its mouth
      let dt = v1 - on * dot(v1, on);
      mouth = ss(.16, .04, length(dt)) * ss(.35, .12, dist) * bowl;
    }
    let cell = near;
    // from a metre the cups are too fine to see: what is left of them is a grain of a few millimetres
    let gfar = ss(.25, .6, dist) * ss(4.5, 1.8, dist) * (liv + dead);
    let GSC = 360.;
    var gr = .5;
    if (gfar > .003) {
      let gq = lp * GSC;
      let gi = floor(gq);
      let gf = gq - gi;
      let gw = gf * gf * (3. - 2. * gf);
      var acc = 0.;
      for (var a = 0; a < 8; a++) {
        let o = vec3f(f32(a & 1), f32((a >> 1) & 1), f32(a >> 2));
        let w3 = mix(1. - gw, gw, o);
        acc += fract(sin(dot(gi + o, vec3f(127.1, 311.7, 74.7))) * 43758.5453) * w3.x * w3.y * w3.z;
      }
      gr = acc;
    }
    // the living tissue: each head its own shade, uneven at three sizes, a crease darker, a top paler
    var tc = mix(vec3f(.33, .25, .115), vec3f(.28, .245, .13), fract(sd * 3.7));
    tc = mix(tc, vec3f(.36, .295, .16), .5 * ss(.6, .95, fract(sd * 11.3)));
    tc *= .76 + .48 * ss(.3, .7, A.c);
    tc *= mix(.78, 1.2, ss(.3, .7, B.c + (C.c - .5) * .5));
    tc *= .88 + .24 * C.c;
    tc *= mix(.55, 1.15, ss(.1, .9, open));
    var lc = tc * mix(1., mix(mix(.72, .82, cid) + .1 * bowl, 1.12, wall), cell);
    lc *= 1. + (ss(.28, .72, gr) - .5) * .36 * gfar;
    let dust = ss(.6, .96, on.y) * ss(.35, .7, B.c + (C.c - .5) * .4) * .36;
    lc = mix(lc, MUD1 * .82, dust * (1. - .5 * cell));
    lc *= 1. - .4 * mouth;
    // a dead surface: the stone bare and grey, the cups empty and dark, lime mud in those that face up
    var dc = vec3f(.44, .42, .37) * (.76 + .48 * A.c) * (.86 + .28 * C.c) * mix(.7, 1.1, open);
    dc *= mix(1., mix(mix(.78, .5, bowl), 1.1, wall), cell);
    dc *= 1. + (ss(.28, .72, gr) - .5) * .36 * gfar;
    let silt = ss(.45, .75, B.h + (cid - .5) * .5) * ss(.3, .8, on.y);
    dc = mix(dc, MUD1 * .78, silt * mix(.35, (1. - wall) * .85, cell));
    // the bare underside: stone with fine growth bands
    var uc = vec3f(.31, .29, .245) * (.76 + .48 * A.c) * (.86 + .28 * C.c) * mix(.75, 1.1, ss(.02, .045, ao));
    // a broken face: the tubes from the side, running out from the middle of the head, 1 to 1.5 mm wide, with
    // their floors across them
    let rl = length(lp);
    let e1 = normalize(cross(on, vec3f(.36, .48, .8)));
    let ba = atan2(dot(lp, cross(on, e1)), dot(lp, e1));
    let nn = max(rl, .004) * 6.283 / .0013;
    let lg = log2(nn);
    let n0f = exp2(floor(lg)); let fo = ss(.7, 1., fract(lg));
    let wob = (C.c - .5) * .7;
    let tube = mix(sin(ba * n0f + wob * 3.), sin(ba * n0f * 2. + wob * 6.), fo);
    let flo = sin(rl * 6.283 / .0007 + floor(ba * n0f / 3.1416) * 2.4);
    let bn = ss(.9, .25, dist) * brk * ss(.006, .02, rl);
    var bf = vec3f(.5, .47, .4) * (.82 + .36 * B.c) * (.9 + .2 * C.c) * mix(.86, 1.05, ss(-.56, -.44, ao));
    bf *= 1. - .42 * ss(.35, .95, 0. - tube) * bn;
    bf *= 1. - .05 * ss(.5, 1., flo) * ss(.12, .05, dist) * brk;
    nprt += wg * cell + cross(on, normalize(lp + vec3f(.001))) * (tube * .3 * bn);
    alb = mix(mix(mix(lc, dc, dead), uc, und), bf, brk);
    hgt = mix(.42 + .2 * C.h + .14 * A.h + .1 * F.h + mix(.08, mix(-.1, .16, wall), cell), .5 + .4 * C.h, max(brk, und));
    bump = mix(.08, .3, max(und, brk));
    vao = mix(.5, 1., ss(.05, .7, open)) * mix(1., mix(.6, 1., max(wall, bowl * .6)), cell * (.6 + .4 * dead)) * mix(1., .85, brk);
    gloss = .015 * liv;
  } else if (mat == 4) {
    // The chain coral (standing_halysites.js has the sources and the aux bands). Near, every tube is in the mesh.
    // Here the furrow between two tubes gets darker and dirtier and the back of a tube paler, fine growth lines
    // run round it, and its mouth has a pale rim and a hollow, in life with the polyp drawn into it. Dusty
    // rose-brown to grey-mauve where the animal lives, at the top; the stone below greyer, with lime mud in the
    // furrows; pale lime mud in the open spaces. No colour of it is known (rule L5)
    let lp = i.op - sd * 37.;
    let ao = i.ao;
    let far = ss(-.6, -.7, ao);
    let brk = ss(-.2, -.3, ao) * (1. - far);
    let mud = ss(.09, .085, ao) * step(0., ao);
    let dd = ss(.34, .3, ao) * ss(.09, .095, ao);
    // (a tube is 2.3 mm wide: from a metre off that is two pixels and less, and furrows and backs ran across the
    // walls as stripes that changed with every frame. There they fade into one tone, their mouths and the light on
    // them too: tf)
    let tf = ss(.5, 1.05, dist) * (1. - far) * (1. - brk);
    let cup = ss(.085, .09, ao) * mix(ss(.52, .5, ao), ss(.14, .135, ao), dd) * (1. - .8 * tf);
    let rdg = mix(mix(sat((ao - .55) / .4), sat((ao - .15) / .13), dd), .62, tf);
    let dpt = mix(sat((.5 - ao) / .1), sat((.135 - ao) / .035), dd) * cup;
    let hf = ss(.004, .022, lp.y) * (1. - dd);
    var tc = mix(vec3f(.3, .17, .16), vec3f(.26, .17, .2), fract(sd * 3.7));
    tc = mix(tc, vec3f(.31, .2, .18), .5 * ss(.6, .95, fract(sd * 11.3)));
    tc *= (.8 + .4 * ss(.3, .7, A.c)) * (.86 + .28 * B.c);
    let stn = vec3f(.3, .285, .255) * (.8 + .4 * B.c) * (.9 + .2 * C.c);
    let gl = sin(lp.y * 13963.) * ss(.3, .1, dist);
    var wc = mix(stn * mix(.6, 1., ss(0., .02, lp.y)), tc, hf * .85);
    wc *= mix(.55, 1.1, ss(0., .8, rdg));
    wc = mix(wc, MUD1 * .72, (1. - ss(0., .5, rdg)) * (1. - hf) * .6);
    wc *= 1. - .06 * gl;
    // the mouth of a tube
    let cc = mix(mix(stn * 1.15, tc * 1.25, 1. - dd), mix(stn * .32, tc * .5, 1. - dd), ss(.45, .95, dpt));
    wc = mix(wc, cc, cup);
    // the mud in the open spaces, with a few pale grains
    var mc = mix(MUD0, MUD1, C.c) * mix(.55, .95, ss(.03, .075, ao)) * (.85 + .3 * B.c);
    // from afar the net is drawn: cells of 9.5 mm in the plan, walls pale, floors dark
    let q = lp.xz / .0095;
    let c0 = floor(q);
    var f1 = 9.; var f2 = 9.;
    for (var a = 0; a < 9; a++) {
      let c = c0 + vec2f(f32(a % 3), f32(a / 3)) - 1.;
      let h1 = fract(sin(dot(c, vec2f(127.1, 311.7)) + sd * 53.) * 43758.5453);
      let d = distance(q, c + .5 + (vec2f(h1, fract(h1 * 57.31 + .37)) - .5) * .7);
      if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) { f2 = d; }
    }
    let net = ss(.3, .1, f2 - f1);
    let fc = mix(mix(MUD0, MUD1, .5) * .5, tc * 1.1, mix(.42, net, ss(9., 4., dist)));
    let bc = vec3f(.4, .37, .32) * (.8 + .4 * C.c) * mix(.6, 1., net);
    alb = mix(mix(mix(wc, mc, mud), fc, far), bc, brk);
    sgro += gl * .1 * (1. - cup) * (1. - mud) * (1. - far) * (1. - brk);
    hgt = mix(mix(.3 + .35 * rdg * (1. - cup) + .2 * cup * (1. - dpt), .3 + .3 * C.h, mud), .5, max(far, brk));
    bump = mix(.06, .25, max(mud, brk));
    nprt += (vec3f(0., .7, 0.) - on * .85) * (tf * (1. - mud));
    vao = mix(mix(mix(.6, 1., rdg) * mix(.7, 1., ss(0., .02, lp.y)) * mix(1., .55, dpt), mix(.45, .85, ss(.03, .075, ao)), mud), .8, far);
    gloss = .03;
   } else if (mat == 5) {
    // The sea lily (standing_crinoid.js has the sources and the aux bands). Stalk, cup and plates are stone the
    // animal grew inside its skin: bone to cream, dirtier towards the foot; the stalk a stack of discs,
    // alternately wider and narrower, 0.8 mm each; the cup of plates with sunken seams; the arms of short joints.
    // Arms and pinnules a dull red-brown, paler at the tips. No colour of it is known (rule L5)
    let lp = i.op - sd * 37.;
    let ao = i.ao;
    let ends = ss(-.8, -.85, ao);
    let prt = ss(-.2, -.3, ao) * (1. - ends);
    let pos = step(0., ao);
    let root = (1. - ss(.09, .11, ao)) * pos;
    let stk = ss(.09, .11, ao) * (1. - ss(.445, .455, ao));
    let cup = ss(.445, .455, ao) * (1. - ss(.55, .56, ao));
    let arm = ss(.55, .56, ao) * (1. - ss(.88, .895, ao));
    let pin = ss(.88, .895, ao);
    let nr = ss(.8, .25, dist);
    var bone = mix(vec3f(.46, .42, .34), vec3f(.4, .37, .32), fract(sd * 3.7));
    bone *= (.84 + .32 * B.c) * (.9 + .2 * C.c);
    // the stalk: its discs as rings, every second one standing out, and the dirt of the ground on its foot
    let up = sat((ao - .12) / .32);
    // (discs of 0.85 mm with a sharp dark joint between two, every second one paler; from further off than an
    // arm's length they run into one tone)
    let dy = lp.y / .00085;
    let df = fract(dy);
    let jt = ss(.36, .5, abs(df - .5));
    let dn = ss(.45, .14, dist);
    var sc = bone * mix(.5, 1., ss(0., .3, up));
    sc *= 1. - (.3 * jt - .09 * step(.5, fract(floor(dy) * .5)) * (1. - jt)) * dn;
    sc *= .95 + .1 * ss(.35, .65, fract(lp.y / .0131 + sd * 9.));
    sgro += (step(.5, df) * 2. - 1.) * jt * .45 * dn * stk;
    // the cup: plates of about 5 mm with sunken seams
    let q = lp / .0052;
    let c0 = floor(q - .5);
    var f1 = 9.; var f2 = 9.; var pid = 0.;
    for (var a = 0; a < 8; a++) {
      let c = c0 + vec3f(f32(a & 1), f32((a >> 1) & 1), f32(a >> 2));
      let h1 = fract(sin(dot(c, vec3f(127.1, 311.7, 74.7)) + sd * 53.) * 43758.5453);
      let d = distance(q, c + .5 + (vec3f(h1, fract(h1 * 57.31 + .37), fract(h1 * 113.7 + .71)) - .5) * .6);
      if (d < f1) { f2 = f1; f1 = d; pid = h1; } else if (d < f2) { f2 = d; }
    }
    let seam = ss(.16, .03, f2 - f1) * nr;
    var cc = bone * (.9 + .2 * pid) * (1. - .4 * seam);
    // a partition plate: smooth, darker where it stands in the shade of the arms at its foot
    let pu = sat((0. - ao - .4) / .2);
    var pc = bone * mix(.62, 1.08, pu);
    // the arms and the pinnules
    var ac = mix(vec3f(.33, .19, .135), vec3f(.29, .205, .17), fract(sd * 5.3)) * (.85 + .3 * B.c);
    let at = sat((ao - .57) / .3);
    ac *= mix(.8, 1.15, at);
    ac *= 1. - .32 * ss(.3, 1., sin(ao * 880.)) * nr * arm;
    let pt = sat((ao - .9) / .1);
    let pn = ac * mix(.8, 1.5, pt) * mix(vec3f(1.), vec3f(1.05, 1.05, .95), pt);
    let rc2 = bone * mix(.42, .7, ss(.02, .075, ao)) * (.8 + .4 * C.c);
    alb = rc2 * root + sc * stk + cc * cup + ac * arm + pn * pin + pc * prt + vec3f(.07, .06, .05) * ends;
    hgt = .5 + .2 * (C.h - .5) - .25 * seam * cup;
    bump = .08;
    vao = mix(1., mix(.6, 1., pu), prt) * mix(1., .25, ends) * mix(1., mix(.75, 1., pt), pin);
    gloss = .02 * (arm + pin) + .03;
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
  // a sea lily (material 5): its arms and pinnules give way more than its cup, the tips most. A gust presses
  // them downstream, and a ripple runs out along every arm
  let soft = ss(.57, 1., aux) * step(4.5, m.x) * step(m.x, 5.5) * a.w;
  let arms = FLOW * (soft * (gf * gf * .011 + sin(t * 1.9 - ph * 1.3 - aux * 7.) * .0022 * (.4 + gf)));
  return amt * (FLOW * bow + vec2f(0. - FLOW.y, FLOW.x) * fl) + vec2f(amt * surf(a.xz, t - h * .6 - m.y * .4) * 2.5, 0.) + arms;
}
`,
  pal: /*wgsl*/`
fn pal(h: f32) -> vec3f { return vec3f(.9, .9, .8); }
`,
  types: /*wgsl*/`
    default { col = vec3f(.30, .28, .22); pr = vec4f(0., .8, 0., 0.); shp = vec2f(.3, .06); wav = 0.; fls = .5; }
`,
};
