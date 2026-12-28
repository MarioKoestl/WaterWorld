// ============================================================================
// silurian: water and light
// ============================================================================
// Late afternoon in a still, milky lagoon (docs/briefs/era-silurian.md, "Atmosphere"). Two waters: milky turquoise
// in the lagoon with about 20 m of sight, clear and blue outside the reef with about 50 m. A low golden sun from one
// side, and a surface that is never more than 6 m away and in the lagoon fills half the picture. How the water
// looked is not known from rock. See today's air.js for what the engine reads from AIR and LIGHT.
// (This file is the air.js of the other eras. It has another name because it has to be read after floor.js: the
// surface, the specks and the current below ask the floor of this world, and the build reads the files of an era in
// the order of their names.)

// The current of the lagoon, in JavaScript, for what is placed at load time and for the zoo. It runs along the
// lagoon and a little towards the reef, where the water leaves through the channels (an estimate, as all of the
// current is). FLOWA is the yaw about +y that carries model +x into the current. Keep the two numbers equal to
// FLOW below.
const FLOWJ = [0.2588, -0.9659];
const FLOWA = atan2(-FLOWJ[1], FLOWJ[0]);
// The current comes in gusts, as in the Ordovician, only gentler: fronts of faster water travel down it, one set
// 21 m apart that passes in 27 s, a shorter set of 11 m across them, and a slow swell of 94 s under both. gustJ
// says how strong the current is at a place and a time: 0.2 in a lull, 1 on average, up to 1.8 in a gust. It is
// the twin of gust() in AIR below, gustSJ the twin of gustS(): change one, change the other.
const gustJ = (x, z, t) => {
  const u = x * FLOWJ[0] + z * FLOWJ[1], v = -x * FLOWJ[1] + z * FLOWJ[0];
  const a = sin(t * 0.23 - u * 0.30 + 0.6 * sin(v * 0.11 + t * 0.04));
  const b = sin(t * 0.41 - u * 0.55 + v * 0.17 + 1.7);
  const c = sin(t * 0.067 + u * 0.02);
  return max(1 + 0.4 * a + 0.22 * b + 0.18 * c, 0.1);
};
// The surge: how many seconds of travel something that drifts with the water is ahead of the mean current: the
// integral of the gust's excess over time, every term on its own with its inner wobble held still, so it is a sum
// of cosines and bounded (4.96 s at most, 30 cm at the speed of the specks)
const gustSJ = (x, z, t) => {
  const u = x * FLOWJ[0] + z * FLOWJ[1], v = -x * FLOWJ[1] + z * FLOWJ[0];
  return -1.739130 * cos(t * 0.23 - u * 0.30 + 0.6 * sin(v * 0.11 + t * 0.04))
    - 0.536585 * cos(t * 0.41 - u * 0.55 + v * 0.17 + 1.7)
    - 2.686567 * cos(t * 0.067 + u * 0.02);
};
// the horizontal part of DRIFT below, for what the surge carries in JavaScript: keep it equal to it
const DRIFTJ = [0.0155, -0.058];
// The to and fro of the waves: how far the water is carried across the reef at a place and a time, in metres
// (towards the sea is +x). A swell of 7 s that comes in sets: 4 cm in the lagoon and deep down the fore reef, up to
// 38 cm over the reef crest and in the channels. The twin of surf() in LIGHT below. That the water moved like this
// is our conclusion from how waves move over a reef today, not from a source.
const surfJ = (x, z, t) => {
  const q = x - sgReefX(z), amp = 0.04 + 0.34 * sstep(-14, -3, q) * sstep(24, 7, q);
  return amp * (0.75 + 0.25 * sin(t * 0.11 + z * 0.05)) * sin(t * 0.9 - z * 0.12 + 0.5 * sin(t * 0.13 + 1.3));
};
const AIR = /*wgsl*/`
// The first water, outside the reef: clear and blue. Scatter (SIG) and absorption (KD) per metre, red swallowed
// first: at 50 m a sixth of the blue is left
const SIG = vec3f(.060, .037, .033);
const KD = vec3f(.075, .027, .016);
const WCOL = vec3f(.04, .22, .66);
// The second water, the lagoon (the constants that end in Z; z in the shaders is its share at a place): milky with
// fine lime mud, which scatters all colours nearly alike. At 20 m a sixth is left
const SIGZ = vec3f(.100, .084, .088);
const KDZ = vec3f(.034, .021, .026);
const KDF = vec3f(.046, .020, .022);
const PCOL = vec3f(.17, .50, .52);
// the sunlight under the surface: low and golden
const SUNC = vec3f(3.3, 2.0, .85);
// the light from all around: blue outside, pale turquoise in the milk of the lagoon; and the little left in the dark
const AMB = vec3f(.15, .42, .64);
const AMBZ = vec3f(.16, .36, .40);
const AMB0 = vec3f(.004, .012, .016);
// What the shafts of light add to the colour of the water. The milk of the lagoon scatters so much of the sun that
// its shafts are everywhere: a part of the brightness of its haze is theirs (PCOL is that much darker for it), in
// a warmer tone than the water: a pale gold. Where the reef, a wall of a channel or a block stands in the sun, its
// shadow is cut out of that glow
const RAYC = vec3f(.05, .06, .02);
const RAYCZ = vec3f(.118, -.11, -.05);
// The shafts themselves: how much of the sun comes through the surface at a place (the engine asks with the place
// where a ray of the sun came through, and the time). The low swell gathers the light into soft beams some metres
// apart that wander slowly: narrow, with dim water between them (on the mean a sixth of the sun, in the middle
// of a beam three times all of it), so that they are shafts and not banks of fog. They slant as the
// sun does, 46 degrees off the vertical. (Plain arithmetic, no texture: AIR is part of shaders that have none.
// Nothing in it is finer than 3 m, so that the 34 steps of the engine's march do not turn it into grain, and
// nothing faster than a turn in 50 s.)
fn rayPat(q: vec2f, t: f32) -> f32 {
  let a = sin(q.x * 1.9 + q.y * .6 + 1.4 * sin(q.y * .37 + t * .06) + t * .13);
  let b = sin(q.y * 1.55 - q.x * .85 + 1.2 * sin(q.x * .29 - t * .05) + 2.3);
  let c = sin(q.x * .23 + q.y * .31 + t * .04 + 4.1);
  return .04 + 3. * ss(.1, 1., a) * ss(0., 1., b) * (.6 + .4 * c);
}
// Drifting specks of fine lime mud. The current of the lagoon runs at 6 cm/s on the mean, which the gust takes
// from 1 cm/s in a lull to 11 cm/s; DRIFT lies along FLOW and sinks 4 mm/s besides (DRIFTJ above is its
// horizontal part). SNOWB: the box of them round the camera is 16 m, and most of it lies over the surface or under
// the floor, so what is in the water is thick. SNOWS: a speck is drawn stretched along what it travels in a sixth
// of a second. SNOWW: how far it wanders on its own. Estimates for the eye, not from a source
const SNOWC = vec3f(1., .95, .84);
const DRIFT = vec3f(.0155, -.004, -.058);
const SNOWZ = vec2f(.0012, .016);
const SNOWB = 16.;
const SNOWS = .16;
const SNOWW = .12;
// the one current of the lagoon: the drifting specks follow it, and the ripple marks of the mud lie across it
// (look.js), TAU / RIPK = 12 cm apart
const FLOW = vec2f(.2588, -.9659);
const RIPK = 52.;
// the gust and the surge of what drifts with it: the twins of gustJ and gustSJ above, keep the two pairs equal
fn gust(p: vec2f, t: f32) -> f32 {
  let u = dot(p, FLOW); let v = dot(p, vec2f(0. - FLOW.y, FLOW.x));
  let a = sin(t * .23 - u * .30 + .6 * sin(v * .11 + t * .04));
  let b = sin(t * .41 - u * .55 + v * .17 + 1.7);
  let c = sin(t * .067 + u * .02);
  return max(1. + .4 * a + .22 * b + .18 * c, .1);
}
fn gustS(p: vec2f, t: f32) -> f32 {
  let u = dot(p, FLOW); let v = dot(p, vec2f(0. - FLOW.y, FLOW.x));
  return -1.739130 * cos(t * .23 - u * .30 + .6 * sin(v * .11 + t * .04))
       - .536585 * cos(t * .41 - u * .55 + v * .17 + 1.7)
       - 2.686567 * cos(t * .067 + u * .02);
}
// how far the haze takes its brightness from the skylight
const SKYD = 40.;
const SKYO = .8;
// the lime mud of the lagoon, white and cream, and the stone: the reef in ochre, rust and grey-green, the bare rock
// of the shore pale
const MUD0 = vec3f(.45, .43, .365);
const MUD1 = vec3f(.63, .60, .51);
const REEF0 = vec3f(.36, .255, .105);
const REEF1 = vec3f(.30, .135, .07);
const REEF2 = vec3f(.17, .225, .15);
const SHOREC = vec3f(.37, .35, .31);
`;
// LIGHT: the functions of the light (and the floor of this world in WGSL, SG_WGSL of floor.js, for all of them and
// for every shader of an animal).
//   caus, caus2   the net of light the ripples throw on everything
//   snowLit       the specks light up in it
//   snowSize      three kinds of specks: dust, flakes and a few shreds
//   snowThin      thick in the lagoon, few outside the reef, and up to just under the surface
//   snowDrift     they go with the gusts of the current and with the to and fro of the waves
//   surf          that to and fro (the twin of surfJ above)
//   above         the surface seen from below: the sky and the land through the window overhead, round it the
//                 mirror image of the floor
//   veil          nothing
const LIGHT = SG_WGSL + /*wgsl*/`
// The net of light: fine and sharp in a metre of water, wider and softer the deeper it falls (a coarser level of
// the water texture), nearly gone at the foot of the fore reef. It is thrown along the sun (cuv)
// (the water texture is 1.2 on the mean, with dark lines and bright knots up to 3.5: the power makes a net of it.
// What comes back is about 1 on the mean)
fn sgNet(q: vec2f, dp: f32) -> f32 {
  let lod = min(dp * .12, 3.5);
  let a = textureSampleLevel(tW, sR, q / 2.7, lod).r;
  let b = textureSampleLevel(tW, sR, q.yx / 6.3 + .37, lod + 1.5).r;
  return min(pow(a * .8, 1.8) * (.5 + .45 * b), 9.);
}
fn caus(p: vec3f, d: f32) -> vec3f {
  let q = cuv(p); let dp = max(0. - p.y, 0.);
  let o = vec2f(.012, .007) / (1. + dp);
  let c = vec3f(sgNet(q + o, dp), sgNet(q, dp), sgNet(q - o, dp));
  return mix(.13 + c * mix(.26, .14, ss(6., 22., dp)), vec3f(.33), ss(30., 70., d));
}
fn caus2(p: vec3f, d: f32) -> f32 {
  let dp = max(0. - p.y, 0.);
  return mix(.13 + sgNet(cuv(p), dp) * mix(.26, .14, ss(6., 22., dp)), .33, ss(30., 70., d));
}
// a speck in a shaft of light is lit, one between two shafts is dim
fn snowLit(p: vec3f) -> f32 { return (.15 + .55 * sgNet(cuv(p), max(0. - p.y, 0.))) * (.45 + .55 * min(rayPat(cuv(p), g.cam.w), 2.)); }
// Three kinds: five in six are a dust of lime mud of a millimetre or two, then flakes of 4 to 9 mm, and a few
// shreds up to 1.6 cm: none as large as the smallest animal of this sea. a.w is the fourth random number
fn snowSize(a: vec4f) -> f32 {
  if (a.w < .84) { return SNOWZ.x + .0016 * a.w / .84; }
  if (a.w < .975) { return .004 + .005 * (a.w - .84) / .135; }
  return .01 + SNOWZ.y * .375 * (a.w - .975) / .025;
}
// How much of a speck there is at a place: all of them in the milk of the lagoon, one in five in the clear water
// outside the reef (each has its own line across the reef where it goes), and none over the water. The surface is
// so near here that they reach up to a hand's breadth under it
fn snowThin(a: vec4f, p: vec3f) -> f32 {
  let lag = ss(7., -5., p.x - sgReefX(p.z));
  let own = fract(a.x * 91.7 + a.y * 37.3 + a.z * 13.1);
  return ss(0., .06, mix(.2, 1.06, lag) - own) * ss(-.03, -.25, p.y);
}
fn surf(p: vec2f, t: f32) -> f32 {
  let q = p.x - sgReefX(p.y);
  let amp = .04 + .34 * ss(-14., -3., q) * ss(24., 7., q);
  return amp * (.75 + .25 * sin(t * .11 + p.y * .05)) * sin(t * .9 - p.y * .12 + .5 * sin(t * .13 + 1.3));
}
// The specks go with the water: down the current by the surge of the gust (a bounded shift, a speck has no
// memory), and across the reef with the waves. The dust is dragged by the water that stands on the mud and moves a
// third as much in the lowest hand's breadth; the flakes and shreds lie there in a lull and hop off in a gust
fn snowDrift(a: vec4f, p: vec3f, t: f32) -> vec3f {
  let hg = p.y - sgFloor(p.xz);
  var s = gustS(p.xz, t);
  var sf = surf(p.xz, t);
  var up = 0.;
  if (a.w < .84) {
    let k = .3 + .7 * ss(0., .4, hg);
    s *= k; sf *= k;
  } else {
    let near = ss(.2, .02, hg);
    let hop = max(0., sin(t * 2.7 + a.x * 50. + a.z * 31.));
    s *= 1. + .1 * near;
    up = near * hop * hop * .03 * sat(gust(p.xz, t) - .8);
  }
  return vec3f(DRIFT.x * s + sf, up, DRIFT.z * s);
}
// ---- the surface from below
// The sun as it stands in the air. Under water the light is bent towards the vertical: g.sun is where it comes from
// down here, 46 degrees off the vertical, and up there the sun stands 18 degrees over the horizon
fn sgSunAir() -> vec3f { let h = g.sun.xz * 1.33; return vec3f(h.x, sqrt(max(1. - dot(h, h), 0.)), h.y); }
// the sky of a late afternoon: deep blue overhead, pale and warm towards the horizon, gold round the sun, and thin
// streaks of high cloud that the low sun lights
fn sgSky(rd: vec3f) -> vec3f {
  let sd = max(dot(rd, sgSunAir()), 0.);
  var c = mix(vec3f(1.15, .78, .46), vec3f(.20, .42, .95), pow(sat(rd.y), .6));
  let cu = rd.xz / max(rd.y, .1);
  let cl = textureSampleLevel(tD, sR, cu * vec2f(.05, .16) + .2, 1.).a * .6 + textureSampleLevel(tD, sR, cu * vec2f(.13, .41) + .6, 1.).a * .4;
  c = mix(c, vec3f(1.5, 1.2, .9), ss(.5, .74, cl) * .3 * sat(rd.y * 2.5));
  return c + vec3f(1.3, .85, .35) * pow(sd, 6.) * .9 + vec3f(1.6, 1.3, .9) * (pow(sd, 90.) * 3. + pow(sd, 1500.) * 60.);
}
// The ground of the shore as it stands over the water: the floor of the formula, and on the rock of the headlands
// lumps and ledges of half a metre (the density gives the drawn rock its own, which no formula knows: these are
// others of the same sizes, from the detail texture). rk: how much of the place is rock
fn sgTop(q: vec2f, rk: f32) -> f32 {
  let a = textureSampleLevel(tD, sR, q * .17 + .11, 1.);
  let b = textureSampleLevel(tD, sR, q * .53 + .57, 1.);
  return sgFloor(q) + rk * ((a.a - .5) * 1.1 + (b.b - .5) * .4);
}
// The land seen through the surface. The ray that leaves the water at wp and goes on through the air along rd is
// followed over the shore until it meets the ground: the mud flats and the headlands of rock, lit by the low sun.
// Returns its colour, and in a whether there is land at all
fn sgLand(wp: vec3f, rd: vec3f) -> vec4f {
  let hl = length(rd.xz);
  if (hl < .05) { return vec4f(0.); }
  let dir = rd.xz / hl; let sl = rd.y / hl;
  // nothing stands higher than 3.4 m and nothing further out than 7 m from the waterline of the flats: a ray that
  // is over that before it gets there sees the sky
  let aw = wp.x - sgShoreX(wp.z) - 7.;
  var u = 0.;
  if (aw > 0.) {
    if (dir.x > -.02) { return vec4f(0.); }
    u = aw / (0. - dir.x);
    if (u * sl > 3.4) { return vec4f(0.); }
  }
  var hit = 0.; var up = u;
  for (var i = 0; i < 24; i++) {
    let q = wp.xz + dir * u;
    let dh = u * sl - sgTop(q, sgRock(q));
    if (dh < .004) { hit = 1.; break; }
    up = u;
    u += clamp(dh / (sl + 1.6), .04, 5.);
    if (u * sl > 3.4) { break; }
  }
  if (hit < .5) { return vec4f(0.); }
  // the place between the last step over the ground and the first one in it
  for (var i = 0; i < 10; i++) {
    let m = (up + u) * .5; let q = wp.xz + dir * m;
    if (m * sl - sgTop(q, sgRock(q)) < 0.) { u = m; } else { up = m; }
  }
  let q = wp.xz + dir * u;
  let rk = sgRock(q);
  let h = sgTop(q, rk);
  let n = normalize(vec3f(h - sgTop(q + vec2f(.1, 0.), rk), .1, h - sgTop(q + vec2f(0., .1), rk)));
  // (the window squeezes the land towards its rim, so its pattern is kept broad: fine grain would only flicker)
  let nz = textureSampleLevel(tD, sR, q * .11, 1.).a; let nf = textureSampleLevel(tD, sR, q * .31 + .3, 2.);
  // Pale bare rock, rough, its hollows darker and its knobs worn paler; the beds it lies in show only as a faint
  // change of tone with the height (drawn as lines they ran round every lump like the rings of a shell). Flats of
  // pale mud. Both darker where they are wet, just over the water
  let bed = h * 2.1 + nz * 1.6 + nf.a * .5;
  let lump = textureSampleLevel(tD, sR, q * .17 + .11, 1.).a;
  var rock = SHOREC * (.62 + .5 * nf.a) * mix(.93, 1.07, fract(floor(bed) * .618 + .3));
  rock *= .62 + .7 * ss(.3, .72, lump);
  rock *= .75 + .5 * ss(.25, .7, nf.b);
  var alb = mix(mix(MUD0, MUD1, nz) * .8, rock, rk);
  alb *= .5 + .5 * ss(.02, .3, h);
  let c = alb * (vec3f(2.9, 1.9, .9) * sat(dot(n, sgSunAir())) * 1.3 + vec3f(.30, .40, .56) * (.45 + .55 * n.y));
  return vec4f(c, 1.);
}
// The shafts of light along a line of sight under water, as the engine's march of them finds them in the open
// water (W_RAYS in shaders.js; five steps in place of its 34): for what the mirror shows, which that march never
// sees. Without them a shaft would end where it meets the surface, and its mirror image would be missing
fn sgShaft(ro: vec3f, rd: vec3f, tm: f32, z: f32) -> vec3f {
  let k = kd(z); let s = sg(z); let dt = min(tm, 20.) / 5.;
  var acc = vec3f(0.);
  for (var i = 0; i < 5; i++) {
    let t = (f32(i) + .5) * dt; let p = ro + rd * t;
    acc += exp(k * (p.y / g.sun.y) - s * t) * (.012 + rayPat(cuv(p), g.cam.w) * 6.);
  }
  let mu = max(dot(rd, g.sun.xyz), 0.);
  return acc * dt * s * mix(WCOL + RAYC, PCOL + RAYCZ, g.sun.w) * SUNC * mix(.2 + 2. * mu * mu * mu, .8, g.sun.w) * g.mis.y * (1. - .55 * g.sun.w);
}
// The surface as a mirror: what is seen in it is the floor. The mirrored line of sight is followed down, step by
// step, to the ground of the formula (the mud or the stone of the reef, lit as the floor is), through the haze of
// the water and its shafts of light. Where it meets no ground within 70 m, the mirror shows the water alone
fn sgMirror(wp: vec3f, R: vec3f, z: f32) -> vec3f {
  let dn = max(0. - R.y, .02); let hl = length(R.xz);
  var t = 0.; var tp = 0.; var hit = 0.;
  for (var i = 0; i < 14; i++) {
    let gap = 0. - dn * t - sgFloor(wp.xz + R.xz * t);
    if (gap < .01) { hit = 1.; break; }
    tp = t;
    t += clamp(gap / (dn + 1.2 * hl), .12, 9.);
    if (t > 70.) { break; }
  }
  var c = vec3f(0.);
  // (a line of sight that skims the floor runs out of steps before it meets it. It is nearly there: what it has
  // reached counts as the floor. Told apart, the two made a comb of stripes where the mirror meets the haze)
  if (t <= 70.) {
    if (hit > .5) {
      for (var i = 0; i < 4; i++) {
        let m = (tp + t) * .5;
        if (0. - dn * m - sgFloor(wp.xz + R.xz * m) < 0.) { t = m; } else { tp = m; }
      }
    }
    let hp = vec3f(wp.x + R.x * t, 0. - dn * t, wp.z + R.z * t);
    let rk = sgRock(hp.xz);
    let nz = textureSampleLevel(tD, sR, hp.xz * .09, 0.).a; let nf = textureSampleLevel(tD, sR, hp.xz * .47 + .3, 1.);
    // (the stone of the reef, or the pale rock of the shore, as look.js has them; rough enough to be known again)
    var rc = mix(mix(REEF0, REEF2, ss(.4, .7, nz) * .5) * 1.1, SHOREC, ss(-18., -23., hp.x));
    rc *= (.7 + .6 * nf.a) * (.78 + .44 * ss(.3, .7, nf.b));
    rc = mix(rc, MUD1 * .85, .25 * ss(.5, .75, nf.b));
    let alb = mix(mix(MUD0, MUD1, nz) * .78, rc, rk);
    let E = sunE(hp.y, z) * shadow1(hp + vec3f(0., .35, 0.)) * g.sun.y;
    c = alb * (E * (.1 + caus(hp, t) * 2.5) + amb(hp, vec3f(0., 1., 0.), 1., z)) * exp(-sg(z) * t);
  } else { t = 70.; }
  return c + fogIn(wp, R, t, z, g.sun.xyz) + sgShaft(wp, R, t, z) * .8;
}
// What the plane over the world shows: the surface from below. Nearly flat, with small ripples. Straight overhead a
// round window (as wide as water bends light: 97 degrees) with the sky, the sun low in it, and at its rim the land;
// outside the window the water mirrors what is under it
fn above(wp: vec3f, z: f32) -> vec3f {
  let v = wp - g.cam.xyz; let d = length(v); let V = v / d;
  // How long the piece of surface under one pixel is along the line of sight, in metres. A ripple shorter than two
  // such pieces would only flicker (seen from a metre under the surface that is all of them beyond 60 m): each
  // wave fades out before it gets there, and the swell of the water texture is read at the level that fits
  let fp = d * d * .0009 / max(0. - g.cam.y, .25);
  // The slope of the surface: a broad swell from the water texture, and on it ripples of 0.5 to 4 m as plain
  // waves, each running its own way, bent a little by the swell so that they are not a ruler
  let w = textureSampleLevel(tW, sR, wp.xz / 9.1, clamp(log2(max(fp, .001) / .02), 0., 4.)).ba * ss(1.6, .5, fp);
  let p = wp.xz + w * 1.4; let t = g.cam.w;
  var s = w * .5;
  s += vec2f(.94, .34) * (cos(dot(p, vec2f(.94, .34)) * 1.6 + t * 1.1) * .5 * ss(2., .8, fp));
  s += vec2f(-.5, .87) * (cos(dot(p, vec2f(-.5, .87)) * 2.7 - t * 1.5 + 1.3) * .35 * ss(1.2, .5, fp));
  s += vec2f(.26, -.97) * (cos(dot(p, vec2f(.26, -.97)) * 4.9 + t * 2.1 + 2.9) * .25 * ss(.65, .26, fp));
  s += vec2f(.77, .64) * (cos(dot(p, vec2f(.77, .64)) * 8.3 - t * 2.8 + .7) * .18 * ss(.38, .15, fp));
  s += vec2f(-.87, -.5) * (cos(dot(p, vec2f(-.87, -.5)) * 13.7 + t * 3.6 + 4.2) * .12 * ss(.23, .09, fp));
  s *= .055;
  let n = normalize(vec3f(0. - s.x, -1., 0. - s.y));
  let ci = sat(dot(V, 0. - n));
  let k = 1. - 1.769 * (1. - ci * ci);
  let win = ss(0., .03, k);
  let fr = pow(1. - sqrt(max(k, 0.)), 5.);
  var refl = vec3f(0.);
  if (win < .999 || fr > .02) {
    // (a facet that leans one way mirrors deeper water than one that leans the other: the ripples show in the
    // mirror even where it has nothing but water to show)
    refl = sgMirror(wp, reflect(V, n), z) * (1. + (s.x * .6 + s.y * .8) * 2.4);
  }
  var c = refl;
  if (win > .001) {
    // (what is seen through the window is bent by the same ripples, twice as much as their slope alone would)
    let rd = normalize(refract(V, normalize(vec3f(0. - s.x * 2., -1., 0. - s.y * 2.)), 1.33) + vec3f(0., 1e-4, 0.));
    let L = sgLand(wp, rd);
    c = mix(refl, mix(sgSky(rd), L.rgb, L.a) * (1. - fr) + refl * fr, win);
  }
  return c;
}
fn veil(c: vec3f, wp: vec3f) -> vec3f { return c; }
`;
