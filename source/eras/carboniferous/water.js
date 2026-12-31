// ============================================================================
// carboniferous: water and light
// ============================================================================
// Warm, brown and close (docs/briefs/era-carboniferous.md, "Atmosphere"). Two waters: tea brown to olive in the bay
// with about 12 m of sight, and thicker and browner at the mouth of the river with about 8 m. The sun stands over
// the forest, half way up the sky, and comes down in golden-green shafts between the crowns. The surface is never
// more than 8 m away, nearly flat, and in it, round and pale, the window with the dark trees of the shore. How the
// water looked is not known from rock. See today's air.js for what the engine reads from AIR and LIGHT.
// (This file is the air.js of the other eras. It has another name because it has to be read after floor.js: the
// surface and the specks below ask the floor of this world, and the build reads the files of an era in the order of
// their names.)

// The tide, in JavaScript, for what is placed at load time and for the zoo. It takes the place of a steady current:
// the water of the bay goes out, slows, stands and comes in again, in five minutes (a real tide takes twelve hours;
// here one stays minutes and is to see it turn). FLOWJ: which way it goes out, along the channels; keep it equal to
// FLOW below. tideJ: how strong it is at a time, 1 at full ebb, -1 at full flood, 0 while the water stands. Its
// top is flat, so it runs evenly for two minutes and turns within half a one. tideSJ: how far it has carried
// something, in seconds at full strength: its integral, which stays within 58 s. The twins of tide() and tideS() in
// AIR: change one, change the other
const FLOWJ = [0.9659, -0.2588];
const TIDEW = 0.021, TIDEP = 0.6;
// where the rafts of leaves lie on the surface: the twin of cbRaft in AIR, change one, change the other
const cbRaftJ = (x, z) => {
  const a = sin(x * 0.73 + 1.4 * sin(z * 0.41 + 0.5)) + sin(z * 0.87 + 1.3 * sin(x * 0.37 + 2) + 1);
  const b = sin(x * 2.9 + 1.7 * sin(z * 1.9)) * sin(z * 3.3 + 1.2 * sin(x * 2.3 + 1)) + 0.5 * sin(x * 7.1 + 2 * sin(z * 4.3)) * sin(z * 6.7 + 0.6);
  return sstep(1.42, 1.72, a + 0.34 * b + 0.22 * sstep(-6, -24, x) - 0.12 * sstep(0, 18, x));
};
const tideJ = (t) => { const a = t * TIDEW + TIDEP; return 1.15 * (sin(a) + 0.16 * sin(3 * a)); };
const tideSJ = (t) => { const a = t * TIDEW + TIDEP; return -1.15 / TIDEW * (cos(a) + 0.16 / 3 * cos(3 * a)); };
// The tide comes in gusts: fronts of faster water, one set 21 m apart that passes in 27 s, a shorter set of 11 m
// across them, and a slow swell of 94 s under both. gustJ: how strong they make the stream at a place and a time, 1
// in the mean, 0.2 to 1.8. The fronts travel the way the water goes, so they turn with it: each is the sum of
// one that runs out and one that runs in, weighed by the tide (its plain sine), and while the water stands they
// stand as well. The speed of the water at a place is that of the tide times that of the gust.
// gustSJ is the integral of the gust's excess over the time (6 s at most). The twins of gust() and gustS() in AIR
const gustJ = (x, z, t) => {
  const u = x * FLOWJ[0] + z * FLOWJ[1], v = -x * FLOWJ[1] + z * FLOWJ[0], s = sin(t * TIDEW + TIDEP);
  const a = u * 0.30 - 0.6 * sin(v * 0.11), b = u * 0.55 - v * 0.17 - 1.7;
  return max(1 + 0.4 * (sin(t * 0.23) * cos(a) - s * cos(t * 0.23) * sin(a)) + 0.22 * (sin(t * 0.41) * cos(b) - s * cos(t * 0.41) * sin(b)) + 0.18 * sin(t * 0.067 + u * 0.02), 0.1);
};
const gustSJ = (x, z, t) => {
  const u = x * FLOWJ[0] + z * FLOWJ[1], v = -x * FLOWJ[1] + z * FLOWJ[0];
  const a = u * 0.30 - 0.6 * sin(v * 0.11), b = u * 0.55 - v * 0.17 - 1.7;
  const S = (w) => 0.5 * (cos((TIDEW + w) * t + TIDEP) / (TIDEW + w) + cos((TIDEW - w) * t + TIDEP) / (TIDEW - w));
  return 0.4 * (-cos(t * 0.23) / 0.23 * cos(a) + S(0.23) * sin(a)) + 0.22 * (-cos(t * 0.41) / 0.41 * cos(b) + S(0.41) * sin(b)) - 2.686567 * cos(t * 0.067 + u * 0.02);
};
// the horizontal part of DRIFT below: how fast the water goes at full ebb, in metres a second. Keep it equal to it
const DRIFTJ = [0.0531, -0.0142];
const AIR = /*wgsl*/`
// The first water, the bay: brown to olive with fine mud and with what the leaves of the forest have steeped in it
// (like tea, it swallows blue first and lets red through). Scatter (SIG) and absorption (KD) per metre: at 12 m a
// sixth of the light is left
const SIG = vec3f(.142, .148, .185);
const KD = vec3f(.072, .086, .16);
const WCOL = vec3f(.108, .080, .044);
// The second water, the mouth of the river (the constants that end in Z; z in the shaders is its share at a place):
// thick with the mud the river brings. At 8 m a sixth is left
const SIGZ = vec3f(.215, .235, .30);
const KDZ = vec3f(.11, .145, .27);
const KDF = vec3f(.10, .13, .24);
const PCOL = vec3f(.136, .088, .042);
// the sunlight under the surface
const SUNC = vec3f(3.1, 2.2, 1.08);
// the light from all around: what the pale sky and the green of the crowns leave of it, and the little in the dark
const AMB = vec3f(.32, .34, .23);
const AMBZ = vec3f(.28, .235, .13);
const AMB0 = vec3f(.012, .011, .006);
// What the shafts of light add to the colour of the water: they are golden-green, as light is that has come between
// leaves, in the brown of the water round them
const RAYC = vec3f(.115, .225, .175);
const RAYCZ = vec3f(.08, .115, .065);
// how much of a shaft's light an eye gets that looks away from the sun, and how much more one that looks into it
const RAYPH = vec2f(.4, .95);
// The gaps between the crowns: how much of the sun they let through at a place of the surface (the place where the
// ray of the sun came through it), broad and slow: the crowns move. 1 in a gap, 0 in full shade. Out in the bay
// no crown reaches the sun any more, only what floats dims it: there it is never less than 0.6
// The rafts of leaves that float on it take away most of what is left: their shadows go over the mud with the tide,
// and a shaft ends at a raft
fn cbCrown(q: vec2f, t: f32) -> f32 {
  let a = sin(q.x * .53 + q.y * .23 + 1.2 * sin(q.y * .17 + t * .021) + .9);
  let b = sin(q.y * .47 - q.x * .26 + 1.1 * sin(q.x * .13 - t * .017) + 2.2);
  return mix(ss(-.55, .75, a) * ss(-.65, .65, b), 1., .6 * ss(-16., 16., q.x));
}
fn cbGap(q: vec2f, t: f32) -> f32 {
  let g = cbCrown(q, t); if (g <= 0.) { return 0.; }
  return g * (1. - .8 * cbRaft(cbFloat(q, t)));
}
// (the same for the shafts, which ask it some dozen times for every place of the picture: with the broad shape of the
// rafts and without their ragged edge)
fn cbGapS(q: vec2f, t: f32) -> f32 {
  let g = cbCrown(q, t); if (g <= 0.) { return 0.; } let r = cbFloat(q, t);
  let a = sin(r.x * .73 + 1.4 * sin(r.y * .41 + .5)) + sin(r.y * .87 + 1.3 * sin(r.x * .37 + 2.) + 1.);
  return g * (1. - .8 * ss(1.30, 1.84, a + .22 * ss(-6., -24., r.x) - .12 * ss(0., 18., r.x)));
}
// Leaves that float drift together into rafts, half a metre to four metres long, and go to and fro with the tide.
// cbFloat: the place of the surface as it lies in the skin of the water, which the tide carries along (a little
// faster than the water below). cbRaft: how thick the leaves lie there, 0 to 1: more of them under the forest
fn cbFloat(q: vec2f, t: f32) -> vec2f { return q - FLOW * (.06 * tideS(t)); }
fn cbRaft(r: vec2f) -> f32 {
  let a = sin(r.x * .73 + 1.4 * sin(r.y * .41 + .5)) + sin(r.y * .87 + 1.3 * sin(r.x * .37 + 2.) + 1.);
  if (a < .69) { return 0.; }   // (the rest cannot lift it to the edge of a raft)
  let b = sin(r.x * 2.9 + 1.7 * sin(r.y * 1.9)) * sin(r.y * 3.3 + 1.2 * sin(r.x * 2.3 + 1.)) + .5 * sin(r.x * 7.1 + 2. * sin(r.y * 4.3)) * sin(r.y * 6.7 + .6);
  return ss(1.42, 1.72, a + .34 * b + .22 * ss(-6., -24., r.x) - .12 * ss(0., 18., r.x));
}
// The shafts themselves: how much of the sun comes through the surface at a place. Near the eye they are beams a
// hand to half a metre wide, in the gaps between the crowns, with dim water between them. d is how far from the eye
// the place is: the engine's march of the shafts takes longer steps the further out it is (0.35 m at 4 m, 0.65 m at
// 8 m, 1.2 m at 12 m), and narrow beams fall through long steps and show as a comb of stripes at the horizon. So
// from 5 m on the beams run into the broad light of their gap, and beyond 11 m that runs into its mean. Within
// some metres of the eye there is less of it: a beam one stands in is not a beam but a yellow fog, and the foot of a
// near one, looked at along the beam, is a green stain on the mud
// (Plain arithmetic, no texture: AIR is part of shaders that have none)
fn rayPat(q: vec2f, t: f32, d: f32) -> f32 {
  if (d > 19.) { return .078; }
  let gap = cbGapS(q, t);
  let far = ss(5., 11., d);
  var n = 0.;
  if (far < 1. && gap > 0.) {
    let a = sin(q.x * 3.4 + q.y * 1.3 + 1.5 * sin(q.y * .83 + t * .05) + t * .07 + .4);
    let b = sin(q.y * 2.7 - q.x * 1.6 + 1.3 * sin(q.x * .61 - t * .04) + 2.9);
    let c = sin(q.x * 1.31 - q.y * .97 + t * .04);
    let e = sin(q.x * .87 + q.y * 1.13 - t * .03 + 1.1);
    n = 3.6 * ss(-.15 + .4 * e, 1., a) * ss(-.25 - .3 * e, 1., b) * (.6 + .6 * c * c) * (.15 + .85 * ss(1.4, 5.5, d));
  }
  return .015 + mix(mix(n, .42, far) * gap, .15, ss(10., 19., d)) * .42;
}
// Drifting specks of mud and plant dust. DRIFT: how the water goes at full ebb (5.5 cm/s, along FLOW), and how fast
// a speck sinks. snowGo: where the tide has carried them by a time, in place of an even drift. SNOWB: the
// box of them round the camera. SNOWS: a speck is drawn stretched along what it travels in a sixth of a second.
// SNOWW: how far it wanders on its own. Estimates for the eye, not from a source
const SNOWC = vec3f(1., .84, .52);
const DRIFT = vec3f(.0531, -.003, -.0142);
const SNOWZ = vec2f(.0013, .012);
const SNOWB = 13.;
const SNOWS = .16;
const SNOWW = .06;
const FLOW = vec2f(.9659, -.2588);
// the tide and its gusts: the twins of tideJ, tideSJ, gustJ and gustSJ above, keep the pairs equal
const TIDEW = .021;
const TIDEP = .6;
fn tide(t: f32) -> f32 { let a = t * TIDEW + TIDEP; return 1.15 * (sin(a) + .16 * sin(3. * a)); }
fn tideS(t: f32) -> f32 { let a = t * TIDEW + TIDEP; return -1.15 / TIDEW * (cos(a) + .16 / 3. * cos(3. * a)); }
fn gust(p: vec2f, t: f32) -> f32 {
  let u = dot(p, FLOW); let v = dot(p, vec2f(0. - FLOW.y, FLOW.x)); let s = sin(t * TIDEW + TIDEP);
  let a = u * .30 - .6 * sin(v * .11); let b = u * .55 - v * .17 - 1.7;
  return max(1. + .4 * (sin(t * .23) * cos(a) - s * cos(t * .23) * sin(a)) + .22 * (sin(t * .41) * cos(b) - s * cos(t * .41) * sin(b)) + .18 * sin(t * .067 + u * .02), .1);
}
fn gustW(w: f32, t: f32) -> f32 { return .5 * (cos((TIDEW + w) * t + TIDEP) / (TIDEW + w) + cos((TIDEW - w) * t + TIDEP) / (TIDEW - w)); }
fn gustS(p: vec2f, t: f32) -> f32 {
  let u = dot(p, FLOW); let v = dot(p, vec2f(0. - FLOW.y, FLOW.x));
  let a = u * .30 - .6 * sin(v * .11); let b = u * .55 - v * .17 - 1.7;
  return .4 * (gustW(.23, t) * sin(a) - cos(t * .23) / .23 * cos(a)) + .22 * (gustW(.41, t) * sin(b) - cos(t * .41) / .41 * cos(b)) - 2.686567 * cos(t * .067 + u * .02);
}
fn snowGo(t: f32) -> vec3f { return vec3f(DRIFT.x * tideS(t), DRIFT.y * t, DRIFT.z * tideS(t)); }
// how far the haze takes its brightness from the skylight
const SKYD = 18.;
const SKYO = .8;
// the mud: grey-brown, from the darkest to the palest; what the river brings; the black peat under the shore
const MUD0 = vec3f(.135, .112, .083);
const MUD1 = vec3f(.265, .225, .165);
const SILT = vec3f(.34, .285, .20);
const PEAT = vec3f(.075, .056, .038);
`;
// LIGHT: the functions of the light (and the floor of this world in WGSL, CB_WGSL of floor.js, for all of them and
// for every shader of an animal).
//   caus, caus2   the light on everything: patches of sun between the shadows of the crowns, and a faint net of the
//                 ripples in shallow water
//   snowLit       the specks light up in it
//   snowSize      three kinds of specks: a dust of mud, flakes, and fibres of plants
//   snowLong      the fibres are long and turn over slowly
//   snowThin      thick everywhere, thickest over the mud, and up to just under the surface
//   snowDrift     they go with the gusts of the tide
//   above         the surface seen from below: the sky and the forest through the window overhead, round it the
//                 mirror image of the floor
//   veil          nothing
const LIGHT = CB_WGSL + /*wgsl*/`
// The sun on things under water, thrown along the sun (cuv). It comes between the crowns of the forest (cbGap, the
// same gaps the shafts come through), and each gap is ragged with leaves: a mask from the detail texture, moving a
// little as the crowns do. What it lets through is soft: the crowns are high up and the water is cloudy, so the
// edges of the patches blur with the depth. The ripples add a faint net in the shallows, gone at 4 m
fn cbSun(q: vec2f, dp: f32) -> f32 {
  let t = g.cam.w; let lod = 1.5 + min(dp * .45, 3.);
  let w = vec2f(sin(t * .31 + q.y * .2), cos(t * .27 + q.x * .2)) * .06;
  let l = textureSampleLevel(tD, sR, (q + w) * .19, lod).a * .62 + textureSampleLevel(tD, sR, (q - w).yx * .57 + .3, lod).a * .38;
  let leaf = ss(.40, .56, l + .035);
  let net = textureSampleLevel(tW, sR, q / 3.1, 1. + dp * .5).r;
  let open = ss(-18., 14., q.x);
  return cbGap(q, t) * mix(leaf * 1.5, .55 + .7 * leaf, open) * mix(.62 + .32 * net, 1., ss(.5, 4.5, dp));
}
fn caus(p: vec3f, d: f32) -> vec3f {
  let c = cbSun(cuv(p), max(0. - p.y, 0.));
  return mix(vec3f(.02) + vec3f(.36, .37, .33) * c, vec3f(.27), ss(16., 34., d));
}
fn caus2(p: vec3f, d: f32) -> f32 { return mix(.02 + .365 * cbSun(cuv(p), max(0. - p.y, 0.)), .27, ss(16., 34., d)); }
// a speck in a shaft of light is lit, one between two shafts is dim
fn snowLit(p: vec3f) -> f32 { return .5 + 2.2 * min(rayPat(cuv(p), g.cam.w, distance(p, g.cam.xyz)), 1.6); }
// Three kinds: three in four are a dust of mud and black plant crumbs of a millimetre or two, then flakes of 3 to 7
// mm, and one in twelve is a fibre: thin, and 0.9 to 3 cm long. a.w is the fourth random number
fn snowSize(a: vec4f) -> f32 {
  if (a.w < .76) { return SNOWZ.x + .0016 * a.w / .76; }
  if (a.w < .92) { return .003 + .004 * (a.w - .76) / .16; }
  return .0014 + .0009 * (a.w - .92) / .08;
}
fn snowLong(a: vec4f, t: f32) -> vec3f {
  if (a.w < .92) { return vec3f(0.); }
  let k = .009 + .021 * fract(a.w * 791.);
  return k * normalize(vec3f(sin(a.x * 44. + t * .23), .7 * sin(a.y * 57. + t * .17), cos(a.z * 61. + t * .19)));
}
// How much of a speck there is at a place: three in five in the water of the bay, all of them in that of the river
// and in the lowest metre over the mud, and none over the water. The surface is so near here that they reach up to
// a hand's breadth under it
fn snowThin(a: vec4f, p: vec3f) -> f32 {
  let own = fract(a.x * 91.7 + a.y * 37.3 + a.z * 13.1);
  let hg = p.y - cbFloor(p.xz);
  return ss(0., .08, .62 + .45 * max(g.sun.w, ss(1.4, .2, hg)) - own) * ss(-.03, -.2, p.y) * ss(-.02, .02, hg);
}
// The specks go with the water: along the tide by the surge of its gusts (a bounded shift, a speck has no memory).
// The dust is dragged by the water that stands on the mud and moves a third as much in the lowest hand's breadth;
// the flakes and fibres there lie still in a lull and hop off when the stream is strong
fn snowDrift(a: vec4f, p: vec3f, t: f32) -> vec3f {
  let hg = p.y - cbFloor(p.xz); let st = tide(t);
  var s = gustS(p.xz, t) * st;
  var up = 0.;
  if (a.w < .76) { s *= .3 + .7 * ss(0., .4, hg); }
  else {
    let near = ss(.2, .02, hg); let hop = max(0., sin(t * 2.1 + a.x * 50. + a.z * 31.));
    up = near * hop * hop * .03 * sat(gust(p.xz, t) * abs(st) - .8);
  }
  return vec3f(DRIFT.x * s, up, DRIFT.z * s);
}
// ---- the mud and what lies on it: the floor (look.js), the bank against the fallen tree and the mud on all wood
// (wood.js) have to be the same mud, so its tone is worked out here for all of them. P: the place; big, t1 to t4: the
// mottling of the detail texture at five sizes; gm: the ground map there; nr: 1 near the eye, 0 further off
fn cbMudC(P: vec2f, big: f32, t1: vec4f, t2: f32, t3: f32, t4: f32, gm: vec4f, nr: f32) -> vec3f {
  // Soft mud, uneven at three sizes. A thin film of pale silt lies on it in patches and is gone in others
  var mud = mix(MUD0, MUD1, ss(.22, .78, big * .55 + t1.a * .45 + (t2 - .5) * .5));
  mud *= (.74 + .52 * t3) * (1. + (t4 - .5) * .9 * nr);
  // greyer in some places, warmer brown in others
  mud *= mix(vec3f(1.07, 1., .88), vec3f(.95, 1., 1.06), ss(.35, .65, t1.b * .5 + big * .5));
  // the silt of the river's fan; the finest and blackest mud in the beds of the channels; peat under the shore
  mud = mix(mud, SILT * (.8 + .4 * t2) * (.9 + .2 * t3), gm.b * .65 * ss(.3, .62, t1.a + .12));
  return mix(mud, PEAT * (.75 + .5 * t2) * (.8 + .4 * t3), cbBlk(P, gm) * (.55 + .45 * ss(.35, .6, t1.a)));
}
// how black the mud is with rotted leaves: in the channels and under the shore
fn cbBlk(P: vec2f, gm: vec4f) -> f32 { return max(gm.a * .75, ss(9., 0., P.x - cbShoreX(P.y)) * .8); }
// where the five sizes of it are read
fn cbU1(P: vec2f) -> vec2f { return vec2f(P.x * .13 + P.y * .06, P.y * .12 - P.x * .07) + .31; }
fn cbU2(P: vec2f) -> vec2f { return vec2f(P.x * .47 - P.y * .23, P.y * .44 + P.x * .27) + .77; }
fn cbU3(P: vec2f) -> vec2f { return vec2f(P.x * 1.9 + P.y * .8, P.y * 1.8 - P.x * .9) + .13; }
fn cbU4(P: vec2f) -> vec2f { return vec2f(P.x * 5.9 - P.y * 3.3, P.y * 5.7 + P.x * 3.1) + .53; }
// the mud at a place, for what lies in it or has it on its back (in a fragment shader, outside every branch)
fn cbMud(P: vec2f) -> vec3f {
  return cbMudC(P, textureSample(tD, sR, P * .021).a, textureSampleBias(tD, sR, cbU1(P), 3.), textureSampleBias(tD, sR, cbU2(P), 3.).a,
    textureSampleBias(tD, sR, cbU3(P), .6).a, textureSample(tD, sR, cbU4(P)).a, textureSampleLevel(tM, sC, P / 384. + .5, 0.), ss(9., 2., distance(P, g.cam.xz)));
}
// The colours of dead leaves in water, from one random number: most are the brown of peat, some rust, some a pale
// ochre, a few still olive. An estimate: no source gives them (leaves/colour in docs/research/carboniferous/leaves.md)
fn cbLeafC(h: f32) -> vec3f {
  let k = fract(h * 71.3);
  var c = mix(vec3f(.060, .038, .022), vec3f(.125, .072, .034), k);
  c = mix(c, mix(vec3f(.20, .098, .036), vec3f(.27, .16, .07), k), step(.55, h));
  c = mix(c, mix(vec3f(.34, .25, .13), vec3f(.28, .225, .10), k), step(.82, h));
  return mix(c, vec3f(.135, .135, .052) * (.7 + .6 * k), step(.94, h));
}
// The outline of a leaflet of a seed fern (Macroneuropteris): half its width at a place along it (0 at its foot, 1 at
// its tip): round at the foot, long even sides, a blunt tip
// (without a pow(): the painted leaves ask it for every pixel of the ground, up to sixteen times)
fn cbLeafW(v: f32) -> f32 {
  let a = max(1. - v * 1.9, 0.); let b = max(v - .5263, 0.) * 2.111; let s = sqrt(max(1. - a * a * a * (.8 + .2 * a) - b * b * (.7 + .3 * b), 0.));
  return s * (.648 + .352 * s);
}
// Dead leaves as a picture on what they lie on: the litter of the floor, of the bark, and the rafts on the surface. A
// leaf in every cell of four grids, one over the other, as far as dens (0 to 1) says. (Each lies wholly in its cell, so a
// place asks one cell of each grid and not its neighbours too: the grids lie at angles to each other and hide that.) c its colour, m how much of the
// place it covers, n which way its surface leans, e the shade it throws, t how much light comes through all of them. px:
// how wide a pixel is there
struct CbLf { c: vec3f, m: f32, n: vec2f, e: f32, t: f32 };
fn cbPaint(P: vec2f, dens: f32, px: f32) -> CbLf {
  var o: CbLf; o.c = vec3f(0.); o.m = 0.; o.n = vec2f(0.); o.e = 0.; o.t = 1.; let su = g.sun.xz / g.sun.y * .007;
  if (dens < .0191) { return o; }   // (no cell holds a leaf then)
  // (where a pixel is as wide as half a leaf, three layers of them do for four)
  let nj = select(4, 3, px > .0055); let more = select(1.05, 1.22, px > .0055);
  for (var j = 0; j < nj; j++) {
    let fj = f32(j); let cs = .071 + .031 * fj; let ro = 1.1 * fj + .4;
    let q = vec2f(P.x * cos(ro) - P.y * sin(ro), P.x * sin(ro) + P.y * cos(ro)) / cs + fj * 17.3; let c = floor(q);
    {
      let h1 = fract(sin(dot(c, vec2f(127.1, 311.7)) + fj * 9.7) * 43758.5453); let h2 = fract(h1 * 57.31); let h3 = fract(h1 * 113.7); let h4 = fract(h1 * 391.1);
      if (h3 > dens * more - .02) { continue; }
      let f0 = q - c - .5; let e = (f0 - (vec2f(h1, h2) - .5) * .10) * cs;
      let blade = step(.76, h2);
      let L = cs * mix(.60 + .30 * h1, .90, blade); let ex = .57 * L + .012 + px; if (dot(e, e) > ex * ex) { continue; }
      let W = L * mix(.105 + .035 * h4, .022, blade);
      let an = h4 * TAU; let r = vec2f(e.x * cos(an) + e.y * sin(an), e.y * cos(an) - e.x * sin(an));
      // (a leaf is five times as long as it is wide: most of the circle round it is mud. .25 L (h1 - .5): how far its ends bend
      // to the side)
      if (abs(r.y) > W + abs(h1 - .5) * .26 * L + .010 + px) { continue; }
      let v = r.x / L + .5; let y = r.y - (h1 - .5) * .5 * r.x * r.x / L * 2.;
      let w = W * mix(cbLeafW(clamp(v, 0., 1.)), mix(sqrt(clamp(1. - v, 0., 1.)), 1. - v, .42) * (.35 + .65 * ss(0., .2, v)), blade) * (1. - .45 * step(.55, h2) * ss(.10, .03, abs(v - .2 - .6 * h1)) * step(0., y * (h4 - .5))) * step(0., v) * step(v, 1.);
      let d = w - abs(y); let m = ss(0. - px * .5, px * .7, d);
      if (m <= 0.) {
        // (its shade on the mud beside it, away from the sun)
        let f = e + su; let rx = f.x * cos(an) + f.y * sin(an); let ry = f.y * cos(an) - f.x * sin(an) - (h1 - .5) * rx * rx / L; let vv = rx / L + .5;
        o.e = max(o.e, ss(.5, .44, max(abs(f0.x), abs(f0.y))) * ss(-.004, .005, W * cbLeafW(clamp(vv, 0., 1.)) * step(0., vv) * step(vv, 1.) - abs(ry)) * (1. - .6 * blade)); continue;
      }
      let s = clamp(y / max(w, .0008), -1., 1.);
      // (a midrib, the veins that fan out from it, a darker rim; half of them have mud on them)
      let rib = ss(.0016 + px, .0002, abs(y)) * (1. - blade); let vein = sin((v * L - .012 * sqrt(abs(y) / .008)) * 3100.) * ss(.0008, .0003, px) * (1. - blade);
      var cl = cbLeafC(fract(h1 * 23.7)) * (.80 + .4 * h3 / max(dens, .1)) * (1. - .28 * s * s) * (1. + .10 * vein) * (1. - .35 * rib);
      o.c = mix(o.c, cl, m); o.m = max(o.m, m); o.e *= 1. - m; o.t *= 1. - .62 * m;
      let bow = s * (h2 - .3) * .9 - rib * sign(y) * .4;
      o.n = mix(o.n, vec2f(cos(an) * (h4 - .5) * .25 - sin(an) * bow, sin(an) * (h4 - .5) * .25 + cos(an) * bow), m);
    }
  }
  return o;
}
// ---- the surface from below
// The sun as it stands in the air: in the direction the light comes from under water (g.sun), as much lower as a
// flat surface bends it: 27 degrees over the horizon
fn cbSunAir() -> vec3f { let h = normalize(g.sun.xz); return vec3f(h.x * .89, .456, h.y * .89); }
// the sky over a hot wet forest: pale, nearly white low down, a thin milky green-blue overhead, and a broad glow
// round the sun. No clouds one could name, only a haze that is a little uneven
fn cbSky(rd: vec3f) -> vec3f {
  let sd = max(dot(rd, cbSunAir()), 0.);
  let u = textureSampleLevel(tD, sR, rd.xz * .11 + .4, 3.).a;
  var c = mix(vec3f(.74, .69, .50), vec3f(.47, .53, .43), sqrt(sat(rd.y))) * (.8 + .4 * u);
  c = mix(c, vec3f(1.25, 1.02, .58), sd * sd * .6);
  return c + vec3f(2.4, 1.8, .9) * pow(sd, 24.) * .6 + vec3f(3., 2.5, 1.5) * pow(sd, 700.) * 9.;
}
// The forest of the shore, seen through the surface: a backdrop, dark against the sky (the land itself comes at the
// very end of the era; the plan, "What the plan leaves out"). Six rows of trees one behind the other, each further
// one paler in the wet air, a dark growth at their feet; and over the water near the shore the leaves that hang out
// from above. cbTree draws them. wp: where the line of sight leaves the water, rd: how it goes on. Returns its colour
// times how much of the sky it covers, and that. sf: how wide its edges are blurred, per metre of way
//
// cbTree: the three shapes of the coal forest, as silhouettes (docs/research/carboniferous/leaves.md has the sources):
//   0 a scale tree: a bare pole of 15 to 28 m, forking at the top again and again into two, tufts of blades at the tips
//   1 a tree fern: 5 to 9 m, a trunk that is thicker at the foot, a crown of arching fronds 2 to 3 m long
//   2 a giant horsetail, at the waterline: a straight stem in sections, thin branches in whorls round every joint
// x, y: the place from the foot of the tree, H: its height, h1 and h2: two numbers of its own, s: the blur, n: a noise
fn cbTree(kind: i32, x0: f32, y: f32, H: f32, h1: f32, h2: f32, s: f32, n: f32) -> f32 {
  let x = x0 + (h1 - .5) * .06 * y + sin(y * .3 + h2 * 9.) * .08; let ax = abs(x);
  if (kind == 2) {
    let r = .07 + .05 * h2; let v = y / H; if (v > 1.02) { return 0.; }
    var c = ss(r + s, r - s, ax) * ss(1.02, 1., v);
    let st = .42; let R = (.25 + 1.1 * sin(3.14 * min(v * 1.05, 1.)) * ss(.12, .35, v)) * (.7 + .5 * h1); let u = ax / R;
    let f = fract((y - ax * (.75 + .3 * h2)) / st) - .5;
    c = max(c, ss(.13 + s / st, .13 - s / st, abs(f)) * ss(1., .75, u + (n - .5) * .5) * .85);
    return c;
  }
  if (kind == 1) {
    let r = .13 + .06 * h2 + .30 * exp(y * -.8);
    var c = ss(r + s, r - s, ax) * ss(H + .1, H - .1, y);
    let L = 2. + h2; if (ax > L || y > H + 1.6 || y < H - 2.8) { return c; }
    // each frond a bow: up and out from the top of the trunk, then hanging; leaflets on both sides of it
    for (var j = 0; j < 6; j++) {
      let fj = f32(j); let sg = select(-1., 1., (j & 1) == 0); let k = fract(h1 * (7.3 + fj * 3.1)); let xx = x * sg;
      if (xx < -.05) { continue; }
      let a = .15 + .42 * fj / 2. * .8 + .25 * k; let yc = H + a * xx * 1.5 - (.22 + .20 * k) * xx * xx - .05;
      let u = xx / (L * (.75 + .25 * k)); let w = .34 * sqrt(max(u, 0.)) * (1. - u) + .03;
      c = max(c, ss(w + s, w - s, abs(y - yc) + (n - .5) * .3) * ss(1., .97, u));
    }
    return c;
  }
  let yf = H * .76; let r = (.15 + .2 * h2) * (1. - .45 * y / H) + .4 * exp(y * -1.1);
  if (y < yf - 1.) { return ss(r + s, r - s, ax); }
  var c = ss(r + s, r - s, ax) * ss(yf + .1, yf - .1, y);
  var p = vec2f(x, y - yf); var L = H * .115; var w = r * .62; var d = 9.;
  for (var j = 0; j < 4; j++) {
    let th = .50 - .07 * f32(j) + .16 * (fract(h1 * (3.7 + 2.3 * f32(j))) - .5);
    p.x = abs(p.x + .05 * L * f32(j)); p = vec2f(p.x * cos(th) - p.y * sin(th), p.x * sin(th) + p.y * cos(th));
    d = min(d, length(vec2f(p.x, max(abs(p.y - L * .5) - L * .5, 0.))) - w); p.y -= L; L *= .70; w *= .64;
  }
  c = max(c, ss(s, 0. - s, d));
  let e = length(vec2f(p.x, p.y * .8 + .1)) / (H * .036);
  return max(c, ss(1. + s, .5 - s, e + (n - .5) * 2.4) * .92);
}
fn cbForest(wp: vec3f, rd: vec3f, sf: f32) -> vec4f {
  var C = vec3f(0.); var A = 0.;
  let hz = vec3f(.52, .52, .38);
  // what hangs over the water: a layer of leaves 11 m up, thick over the shore, gone 9 m out
  if (rd.y > .23) {
    let q = wp.xz + rd.xz * (11. / rd.y);
    let m = ss(-18., -33., q.x) * ss(.22, .5, rd.y);
    if (m > 0.) {
      let n = textureSampleLevel(tD, sR, q * .055, 2.).a * .5 + textureSampleLevel(tD, sR, q.yx * .19 + .2, 1.5).a * .32 + textureSampleLevel(tD, sR, q * .63 + .6, 1.5).a * .18;
      A = ss(.60, .44, n + .22 * (1. - m));
      C = mix(vec3f(.045, .052, .022), vec3f(.12, .135, .05), ss(.42, .55, n)) * A;
    }
  }
  if (rd.x > -.03) { return vec4f(C, A); }
  for (var i = 0; i < 6; i++) {
    if (A > .97) { break; }
    let fi = f32(i);
    let t = (-29.6 - fi * (2.4 + 1.5 * fi) - wp.x) / rd.x;
    if (t < 0.) { continue; }
    let y = rd.y * t;
    if (y > 29.) { continue; }
    let z = wp.z + rd.z * t; let s = .02 + sf * t; let cw = 3.1 + fi * .9;
    let nt = textureSampleLevel(tD, sR, vec2f(z * .085 + fi * .37, y * .1 + fi * .21), 1.5);
    let n = nt.a * .6 + textureSampleLevel(tD, sR, vec2f(z * .29 - fi * .17, y * .33), 1.5).a * .4;
    // (the growth at their feet)
    var c = ss(s, 0. - s, y - (.6 + fi * .5 + 3.4 * (n - .3)));
    let id = floor(z / cw);
    for (var k = -1; k <= 1; k++) {
      let h1 = hs(id + f32(k) + fi * 31.7 + .5); let h2 = fract(h1 * 57.31); let h3 = fract(h1 * 191.7);
      // (at the waterline mostly horsetails, behind them scale trees with tree ferns between)
      let kind = select(select(0, 1, h3 > .62), select(select(1, 0, h3 > .88), 2, h3 < .6), i == 0);
      let zc = (id + f32(k) + .5 + (h1 - .5) * .8) * cw; let hh = fract(h1 * 23.9);
      let H = select(select(15. + 13. * hh, 5. + 4. * hh, kind == 1), 4. + 5. * hh, kind == 2);
      // (what of it reaches this far to the side at this height: of a scale tree below its crown only the pole)
      if (y > H + 2. + s || abs(z - zc) > s + select(select(1.5 + .03 * y, 9., y > H * .7), 4., kind > 0)) { continue; }
      // (a crown that reaches past the next tree is not asked for there: it thins out before that, and is not cut off)
      let uz = z / cw - id - f32(k); c = max(c, cbTree(kind, z - zc, y, H, h2, hh, s, n) * ss(-1., -.7, uz) * ss(2., 1.7, uz));
    }
    // (overhead a row ends at 29 m, blurred as it is there: it fades out below that, or it ends in a straight edge)
    c *= ss(29., 23., y);
    let far = 1. - exp(t * -.017);
    C += (1. - A) * c * mix(vec3f(.038, .044, .02) * (.7 + .6 * nt.a), hz, far * .8);
    A += (1. - A) * c;
  }
  return vec4f(C, A);
}
// The shafts of light along a line of sight under water, as the engine's march of them finds them in the open water
// (W_RAYS in shaders.js), for what the mirror shows, which that march never sees. Without the mirrored
// shafts a shaft would end where it meets the surface. As sharp and as bright as the shafts themselves they would
// turn every one into a large angle, so they are blurred (5 m added to the distance) and near the eye 0.6 times as bright. (Far out they are as
// bright, or the water over the horizon would be darker than that under it, with a straight edge between the two.)
// d: how far from the eye the surface is. Each step stands for the same share of the light that comes back to the surface,
// as in the engine's march, so eight of them do near the eye what sixteen even ones did (with eight even ones a narrow shaft
// fell between two of them and its mirror image was a ladder). Beyond 6 m rayPat has no narrow beams, four are enough;
// beyond 14 m it is one even light, and the sum of it is a formula. ro lies in the surface (its height is 0)
fn cbShaft(ro: vec3f, rd: vec3f, d: f32, tm: f32, z: f32) -> vec3f {
  let a = sg(z) - kd(z) * (rd.y / g.sun.y); let far = 1. - exp(a * (0. - min(tm, 12.)));
  let mist = sat(1. - (vol(ro + rd * min(tm * .4, 2.5)).r - .5) * 3.4);
  var acc = far / a * .48;
  if (d <= 14.) {
    let n = select(8, 4, d > 6.); let w = far.y / (a.y * f32(n)); acc = vec3f(0.);
    for (var i = 0; i < n; i++) {
      let t = 0. - log(1. - (f32(i) + .5) * w * a.y) / a.y; let p = ro + rd * t;
      acc += exp((a.y - a) * t) * (.012 + rayPat(cuv(p), g.cam.w, d + t + 5.) * 6.);
    }
    acc *= w;
  }
  acc *= 1. + 1.2 * mist * mist;
  let mu = max(dot(rd, g.sun.xyz), 0.);
  return acc * mix(.6, 1., ss(2.5, 8., d)) * sg(z) * mix(WCOL + RAYC, PCOL + RAYCZ, g.sun.w) * SUNC * mix(RAYPH.x + RAYPH.y * mu * mu * mu, .8, g.sun.w) * g.mis.y * (1. - .55 * g.sun.w);
}
// The surface as a mirror: the floor under it, seen through the brown water on the way down. The floor is gentle, so
// the place where the mirrored line of sight meets it is found in three steps, each from the height of the last: the first
// ones with its broad slope alone (cbFloorB), the last one, near the eye, with all of it. It
// is shown in one calm tone of mud: a mirror at a flat angle stretches every pattern into streaks, and a floor
// that is told apart up there reads as a stain on the water.
// The trunks that stand in the water (CB_PL in stumps.js) go on in it upside down: each is a pole that the mirrored line of sight
// passes or meets, at tp; pc: how much of it. Rp: that line, thrown about by the whole slope of the ripples, which break the poles up
const CB_PL = array<vec4f, ${CB_PL.length}>(${CB_PL.map((p) => 'vec4f(' + p.slice(0, 4).map((v) => cbF(+v.toFixed(3))).join(', ') + ')').join(', ')});
const CB_PLZ = array<f32, ${CB_PL.length}>(${CB_PL.map((p) => cbF(+p[4].toFixed(3))).join(', ')});
fn cbMirror(wp: vec3f, R: vec3f, Rp: vec3f, d: f32, z: f32) -> vec3f {
  let dn = max(0. - R.y, .04);
  var t = clamp((0. - cbFloorB(wp.xz)) / dn, 0., 26.);
  t = mix(t, clamp((0. - cbFloorB(wp.xz + R.xz * t)) / dn, 0., 26.), .8);
  if (d < 11.) { t = mix(t, clamp((0. - cbFloor(wp.xz + R.xz * t)) / dn, 0., 26.), .8 * ss(11., 8., d)); }
  var pc = 0.; var tp = t; var bk = 0.;
  if (d < 15. && wp.x < 2.) {
    for (var i = 0; i < ${CB_PL.length}; i++) {
      let P = CB_PL[i]; let m = P.xy - wp.xz; let q = Rp.xz - vec2f(P.w, CB_PLZ[i]) * Rp.y; let l2 = max(dot(q, q), .0001); let tt = dot(m, q) / l2;
      if (tt <= 0. || tt > min(tp, 9.)) { continue; }
      let e = (m.x * q.y - m.y * q.x) / sqrt(l2); let s = .008 + .004 * d + .020 * tt; let rw = P.z * (1.09 + ss(0., .5, tt) * (.05 * sin(tt * 4.1 + f32(i) * 2.3) + .03 * sin(tt * 9.7 + e * 3.))); let cv = ss(rw + s, rw - s, abs(e)) * ss(9., 5., tt) * ss(t, t * .7, tt);
      if (cv > pc) { pc = cv; tp = tt; bk = e / P.z * 6. + f32(i) * 3.; }
    }
    pc *= ss(15., 11., d); t = mix(t, min(t, tp), pc);
    // (its bark, as dim stripes along it)
    bk = .45 + 1.1 * textureSampleLevel(tD, sR, vec2f(bk * .19, tp * .06), 0.).a;
  }
  let hp = wp + R * t;
  let E = sunE(hp.y, z) * g.sun.y * cbGap(cuv(hp), g.cam.w);
  let c = mix(mix(MUD0, MUD1, .45) * (E * .8 + amb(hp, vec3f(0., 1., 0.), .9, z)), vec3f(.066, .049, .032) * bk * (amb(hp, vec3f(0. - R.x, 0., 0. - R.z), .8, z) + E * .12), pc) * exp(-sg(z) * t);
  return c + fogIn(wp, R, t, z, g.sun.xyz) * (.58 + .42 * vol(wp + R * min(t, 5.)).g) + cbShaft(wp, R, d, t, z);
}
// What the plane over the world shows: the surface from below. Nearly flat, with small ripples. Straight overhead a
// round window (as wide as water bends light: 97 degrees) with the sky and the forest; outside the window the water
// mirrors what is under it
fn above(wp: vec3f, z: f32) -> vec3f {
  let v = wp - g.cam.xyz; let d = length(v); let V = v / d;
  // How long the piece of surface under one pixel is along the line of sight, in metres. A ripple shorter than two
  // such pieces would only flicker: each wave fades out before it gets there, and the swell of the water texture is
  // read at the level that fits
  let fp = d * d * .0009 / max(0. - g.cam.y, .25);
  let w = textureSampleLevel(tW, sR, wp.xz / 8.3, clamp(log2(max(fp, .001) / .02), 0., 4.)).ba * ss(1.6, .5, fp);
  let p = wp.xz + w * 1.4; let t = g.cam.w;
  var s = w * .6;
  s += vec2f(.80, .60) * (cos(dot(p, vec2f(.80, .60)) * 1.9 + t * 1.2) * .4 * ss(1.7, .7, fp));
  s += vec2f(-.42, .91) * (cos(dot(p, vec2f(-.42, .91)) * 3.3 - t * 1.6 + 1.3) * .33 * ss(1., .4, fp));
  s += vec2f(.98, -.2) * (cos(dot(p, vec2f(.98, -.2)) * 5.9 + t * 2.3 + 2.9) * .22 * ss(.55, .22, fp));
  s += vec2f(-.71, -.70) * (cos(dot(p, vec2f(-.71, -.70)) * 10.7 - t * 3.2 + .7) * .15 * ss(.3, .12, fp));
  s *= .042;
  let n = normalize(vec3f(0. - s.x, -1., 0. - s.y));
  let ci = sat(dot(V, 0. - n));
  let k = 1. - 1.769 * (1. - ci * ci);
  let win = ss(0., .01, k);
  let fr = pow(1. - sqrt(max(k, 0.)), 5.);
  // The leaves that float, in two layers, and in the middle of a raft on a felt of crumbs that lets hardly any light
  // through, with ragged holes in it. A single leaf glows a warm brown against the sky, where several lie on each other
  // it is dark. A few single ones lie between the rafts. (leaves.js hangs leaves of triangles from the near ones)
  let fl = cbFloat(wp.xz, t); let rf = cbRaft(fl); var lf = vec3f(0.); var lm = 0.;
  if (d < 16. && (rf > 0. || d < 11.)) {
    // (far out, and where one looks along the surface, a leaf is smaller than a pixel: there is only their mean, av)
    let px = d * d * .0005 / max(0. - g.cam.y, .25); let av = max(ss(8., 12., d), ss(.013, .030, px));
    var L: CbLf; L.c = vec3f(.115, .074, .038); L.m = .80 * rf; L.t = 1. - .60 * rf; var L2: CbLf; L2.c = L.c; L2.m = .7 * rf; L2.t = 1. - .5 * rf;
    if (av < 1.) {
      let P1 = cbPaint(fl, .035 * ss(11., 9., d) + 1.05 * rf, max(px, .0006)); let P2 = cbPaint(fl.yx * 1.13 + 5.3, .8 * rf, max(px, .0006));
      L.c = mix(P1.c, L.c, av); L.m = mix(P1.m, L.m, av); L.t = mix(P1.t, L.t, av); L2.c = mix(P2.c, L2.c, av); L2.m = mix(P2.m, L2.m, av); L2.t = mix(P2.t, L2.t, av);
    }
    let ra = textureSampleLevel(tD, sR, fl * .83, 1.).a * .55 + textureSampleLevel(tD, sR, fl.yx * 2.9 + .3, 1.).a * .45;
    let felt = ss(.46, .54, ra + .30 * (rf - .75)) * ss(.35, .6, rf);
    let E = SUNC * cbGap(wp.xz + 40., t) * .45 + AMB * 1.6; let co = mix(mix(vec3f(.12, .078, .042), L2.c, L2.m), L.c, L.m); let thru = L.t * L2.t * (1. - .7 * felt);
    lf = mix(co, vec3f(.07, .046, .026), felt * (1. - max(L.m, L2.m))) * vec3f(1.35, 1.15, .85) * E * (.20 + 1.25 * thru * thru) * (.55 + .9 * ra) + vec3f(.006, .005, .003);
    lm = mix(max(max(L.m, L2.m), felt), rf * .8, ss(6., 13., d)) * ss(16., 10., d);
    if (lm > .995) { return lf; }
  }
  var c = vec3f(0.);
  if (win < .999 || fr > .02) {
    // (a facet that leans one way mirrors deeper water than one that leans the other: the ripples show in the
    // mirror even where it has nothing but water to show)
    // (the mirrored line of sight itself is thrown about by a third of the slope, or a mirrored shaft is torn)
    c = cbMirror(wp, reflect(V, normalize(vec3f(0. - s.x * .33, -1., 0. - s.y * .33))), reflect(V, normalize(vec3f(0. - s.x * .8, -1., 0. - s.y * .8))), d, z) * (1. + (s.x * .6 + s.y * .8) * 3.6);
  }
  if (win > .001) {
    // (at its very rim the line of sight leaves the water flat along the surface)
    var rd = refract(V, normalize(vec3f(0. - s.x * .8, -1., 0. - s.y * .8)), 1.33);
    rd = normalize(select(vec3f(V.x, .004, V.z), vec3f(rd.x, max(rd.y, .004), rd.z), dot(rd, rd) > .5));
    // (brown water blurs what one sees through it: the edges in the window soften with the way to it)
    let F = cbForest(wp, rd, .009 + .004 * d);
    c = mix(c, (cbSky(rd) * (1. - F.a) + F.rgb) * (1. - fr) + c * fr, win);
  }
  return mix(c, lf, lm);
}
fn veil(c: vec3f, wp: vec3f) -> vec3f { return c; }
`;
