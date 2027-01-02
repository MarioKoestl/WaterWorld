// ============================================================================
// permian: the fusulinids, the grains of the sand
// ============================================================================
// The sand of this reef is shells of single cells, each like a grain of rice: blunt spindles of 6 to 11 mm, 2.5 to 3.6 times as long as wide, with
// a furrow from end to end for each inner wall, 28 to 32 all round (docs/research/permian/fusulinid.md; the colour is ours, no source gives one;
// that there are smaller and rounder ones among them, as the young of every kind are, is ours too).
// They lie in a heap that is made once, at load: a tile of FU_T metres, into which the shells are dropped one after the other (fuHeap). Each comes
// to rest on those that lie there already, tilted over them, and none runs through another. The tile repeats over all the sand, and is there twice:
//   as bodies   FUSU: round a small player, each shell of the tile once, wherever its repeat is that is nearest to the eye. How near one has to be
//               for a shell to be there differs from one to the next (FU_R: 16 to 59 cm), so they thin out and end at no line. FUSW: for those
//               seen from furthest off, their next three repeats as well, in a simpler mesh
//   as a picture of the same heap from above (ERA.skin): the way it faces, its tone and its height, for the ground further off (look.js)
// The bodies rise out of their own picture as one comes near, so nothing pops up, and far off the card itself makes the grain finer and finer.
// How deep the heap is buried in the grit of broken shell changes from place to place (fuLev): here it lies thick, there only its tops look out.
// era.js draws no bodies while the player is high over the ground (fuTick).
const FU_T = 0.6, FU_R = [0.16, 0.43], FU_FAR = 0.43, FU_H = 0.0068, FU_N = 2048;
const PM_GRAIN = /*wgsl*/`
@group(0) @binding(10) var tFu: texture_2d<f32>;
const FUT = ${FU_T};
const FUH = .010;
// how high the grit stands in the heap at a place, and how far a shell of the tone t has risen there (0: only its picture.
// Each at a distance of its own, so there is no line where bodies turn into picture)
fn fuLev(p: vec2f) -> f32 {
  return mix(.0050, .0019, ss(-.75, .35, sin(.83 * p.x + .47 * p.y + 1. + .9 * sin(.6 * p.y)) * sin(.71 * p.y - .58 * p.x + .4) + .45 * sin(2.3 * p.x - 1.3 * p.y + 2.) + .30 * sin(7.1 * p.x + 4.3 * p.y) * sin(6.2 * p.y - 3.7 * p.x + 1.)));
}
fn fuRank(t: f32) -> f32 { return fract(floor(t * 255.) * 5. / 255. + .3); }
fn fuUp(p: vec2f, t: f32) -> f32 { let k = 1. - fuRank(t); let r = ${FU_R[0]} + ${FU_R[1]} * k * k; return ss(r, r - .05, distance(p, g.cam.xz)); }
// how much of the sun comes past the shells round it to a place in the heap, h metres high in it: three steps towards the sun through the picture
fn fuSun(p: vec2f, h: f32, lv: f32) -> f32 {
  let s = g.sun.xz / g.sun.y; var o = 1.;
  for (var i = 1; i < 4; i++) { let e = .0011 * f32(i); let t = textureSampleLevel(tFu, sR, (p + s * e) / FUT, lv).a * FUH; o = min(o, 1. - ss(.0002, .0014, t - h - e)); }
  return o;
}
// the tones of the shells, chalk to cream to grey, one in six tan: t from 0 to 1
fn fuTone(t: f32) -> vec3f { return mix(mix(vec3f(.62, .555, .445), vec3f(.48, .455, .41), ss(.42, .62, t)), vec3f(.43, .345, .235), ss(.80, .92, t)); }
`;

// a shell: a spindle along z, one unit from its middle to its end, one unit thick from the axis out
function meshFusu(N, S) {
  const m = new Mesh(), L = [];
  for (let i = 0; i <= S; i++) { const t = -cos(PI * i / S), r = sqrt(max(1 - t * t, 0)), g = []; for (let s = 0; s < N; s++) { const a = TAU * s / N; g.push(m.v(r * cos(a), r * sin(a), t, 1)); } L.push(g); }
  for (let i = 0; i < S; i++) for (let s = 0; s < N; s++) { const e = (s + 1) % N; m.quad(L[i][s], L[i][e], L[i + 1][e], L[i + 1][s]); }
  return m.build();
}
// An instance: where it lies in the tile and how high in the heap (a.xyz), the way it points (a.w), half its length, half its width, how
// steeply it is tilted, its own number (b). One in eight is broken: what lies beyond a place on it is gone, and one sees the turns of its walls
const FU_CUT = /*wgsl*/`fn fuCut(sd: f32) -> f32 { return select(2., .05 + .6 * fract(sd * 151.3), fract(sd * 61.7) < .13); }`;
const fuCut = (sd) => (sd * 61.7 % 1 < 0.13 ? 0.05 + 0.6 * (sd * 151.3 % 1) : 2);
const S_FUSU = FU_CUT + /*wgsl*/`
struct FuO { @builtin(position) cp: vec4f, @location(0) wp: vec3f, @location(1) n: vec3f, @location(2) op: vec3f, @location(3) @interpolate(flat) f: vec3f, @location(4) hi: f32 };
@vertex fn vsFusu(i: VI) -> FuO {
  var o: FuO; o.cp = vec4f(2., 2., 2., 1.); let c = g.cam.xz; var p = i.a.xz + FUT * round((c - i.a.xz) / FUT);
  // (a height of 0.1, 0.2 or 0.3 more: the next repeat, along x, along z or both)
  let far = i32(i.a.y * 10. + .01); let hy = i.a.y - .1 * f32(far); if ((far & 1) == 1) { p.x -= FUT * select(-1., 1., p.x > c.x); } if ((far & 2) == 2) { p.y -= FUT * select(-1., 1., p.y > c.y); }
  let up = fuUp(p, fract(i.b.w * 29.3)); let lev = fuLev(p); if (up <= 0. || dot(p - c, g.fwd.xz) < -.03 || hy + i.b.y < lev - .0004) { return o; }
  if (pmRock(p) > .22 || pmOut(p) > 5.) { return o; }
  let y = pmFloor(p); let e = .03; let sx = (pmFloor(p + vec2f(e, 0.)) - y) / e; let sz = (pmFloor(p + vec2f(0., e)) - y) / e;
  // its own three axes on the slope of the sand
  let d = vec2f(cos(i.a.w), sin(i.a.w)); let f = normalize(vec3f(d.x, sx * d.x + sz * d.y + i.b.z, d.y)); let r = normalize(cross(vec3f(0. - sx, 1., 0. - sz), f)); let u = cross(f, r);
  // (blunter or sharper, and a little bent and uneven, each in its own way)
  let sd = i.b.w; var q = i.p; let cu = fuCut(sd) + .05 * sin(3. * atan2(q.y, q.x) + sd * 50.); if (q.z > cu) { q.z = cu; } let bl = pow(max(1. - q.z * q.z, 1e-4), .22 * fract(sd * 7.7) - .04) * (1. + .07 * sin(q.z * 5. + sd * 40.) + .05 * q.z * sin(sd * 90.)); let by = .10 * (q.z * q.z - .4) * sin(sd * 70.);
  let w = vec3f(p.x, y + hy - lev - (1. - up) * .006, p.y) + r * ((q.x * bl + by) * i.b.y) + u * (q.y * bl * i.b.y) + f * (q.z * i.b.x);
  o.wp = w; o.n = r * (i.p.x / i.b.y) + u * (i.p.y / i.b.y) + f * (i.p.z * 1.15 / i.b.x); if (i.p.z > cu + .02) { o.n = f / i.b.y; } o.op = q; o.hi = w.y - y + lev + (1. - up) * .006;
  // (the shade of the reef, asked once for a shell: its map is coarser than a shell is long)
  o.f = vec3f(sd, shadow4(vec3f(p.x, y + .05, p.y)), lev); o.cp = g.vp * vec4f(w, 1.); return o;
}
@fragment fn fsFusu(i: FuO) -> @location(0) vec4f {
  let n0 = normalize(i.n); let dist = length(i.wp - g.cam.xyz); let t = i.f.x; let u = i.op.z; let v = atan2(i.op.y, i.op.x) / 3.14159;
  // three sizes of wear: blotches, pits, and the chalk of the shell itself
  let w1 = textureSampleLevel(tD, sR, vec2f(u * .05 + t * 7., v * .04 + t * 3.), 1.); let w2 = textureSampleLevel(tD, sR, vec2f(u * .17 + t * 5., v * .13 + t * 9.), 1.); let w3 = textureSampleLevel(tD, sR, i.wp.xz * 31. + i.wp.y * 17., 1.);
  // the furrows: from end to end, closer and a little twisted at the ends; each of another depth, worn away in places and quite gone on a shell or two
  let fk = ss(.30, .08, dist); let n = 14. + floor(2.9 * fract(t * 17.3)); let ph = (v + .10 * u * abs(u) * (fract(t * 7.7) + .3) + (w1.b - .5) * .05) * n * 3.14159; let s = sin(ph);
  let wear = (1. - select(0., 1., u > fuCut(t) - .02)) * ss(.20, .55, w1.a + .25 * (fract(t * 31.) - .3) + .25 * (w2.b - .5)) * fk; let own = .45 + .55 * fract(sin(floor(ph / 3.14159) * 12.99 + t * 80.) * 43.7); let fu = pow(abs(s), .6);
  let pit = ss(.64, .80, w2.b) * ss(.2, .6, w1.b) * fk; let tip = ss(.72, 1., abs(u));
  var alb = fuTone(fract(t * 29.3)) * (.84 + .32 * fract(t * 53.1)); alb = mix(alb, alb * vec3f(.72, .66, .56), ss(.50, .72, w1.b + .25 * tip)); alb *= (1. - .36 * (1. - fu) * wear * own) * (1. - .5 * pit) * (.92 + .36 * w2.a) * (.94 + .24 * w3.a);
  // (where it is broken: the turns of its walls, one in the other, pale with dark room between them)
  let cu = fuCut(t); let br = select(0., 1., u > cu - .07 && cu < 1.); let rr = length(i.op.xy) / sqrt(max(1. - cu * cu, .1)); let ring = ss(.25, .6, abs(fract(rr * 5. + v * .5 + w2.b * .5) - .5) * 2.); alb *= mix(1., .35 + .65 * ring, br * ss(.97, .85, rr));
  let tg = normalize(cross(n0, normalize(vec3f(n0.y, n0.z, n0.x) + .01))); let N = normalize(n0 + tg * (cos(ph) * sign(s) * (1. - fu * .6) * .62 * wear * own) + (vec3f(w2.r, w2.g, w2.b) - .5) * (.75 * fk) + (vec3f(w3.r, w3.g, w3.b) - .5) * .45);
  let L = g.sun.xyz; let z = zone(i.wp); let hi = i.hi; let dp = hi - i.f.z;
  // (dark down between the shells, and where a shell goes into the grit)
  let occ = mix(.22, 1., ss(-.0006, .0042, dp + .0012 * n0.y)) * (.62 + .38 * ss(-.9, .3, n0.y));
  let v1 = vol(i.wp + vec3f(0., 1.5, 0.)); let E = sunE(i.wp.y, z) * i.f.y * fuSun(i.wp.xz, hi, 1.); let ndl = sat(dot(N, L));
  let c = alb * (E * ndl * (.10 + caus(i.wp, dist) * 2.5) * mix(.6, 1., occ) + amb(i.wp, N, v1.g, z) * occ * .9 + BACK * .5 * occ);
  return fin(fog(c, i.wp, z));
}
`;

// The heap of one tile. Returns the instances of the shells that can be seen in it, and keeps the picture of it from above for ERA.skin: four
// bytes to a point: the way the surface faces (x, z), the tone, the height (255: 10 mm)
let FU_PIC = null;
const fuHeap = () => {
  const B = 100, cs = FU_T / B, K = Array.from({ length: B * B }, () => []), X = [], Y = [], Z = [], A = [], C = [], D = [], LN = [], WD = [], M = [], SD = [], need = new Float64Array(5), SS5 = [-0.8, -0.4, 0, 0.4, 0.8], wrap = (d) => d - FU_T * round(d / FU_T);
  for (let n = 0; n < 70000; n++) {
    // one falls (the small ones last: they fill the gaps): where, which way it points, how large it is
    const x = rnd() * FU_T, z = rnd() * FU_T, a = rnd() * TAU, young = rnd() < (n < 46000 ? 0.12 : 0.9), l = young ? rr(0.0011, 0.003) : rr(0.003, 0.0055), w = l * (young ? rr(0.36, 0.48) : rr(0.28, 0.4)), ca = cos(a), sa = sin(a), bx = (x / cs) | 0, bz = (z / cs) | 0;
    // how high its axis has to be at five places along it, over the floor and over every shell it touches
    for (let k = 0; k < 5; k++) need[k] = w * sqrt(1 - SS5[k] * SS5[k]) * 0.9;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) for (const o of K[(bx + i + B) % B + B * ((bz + j + B) % B)]) {
      const dx = wrap(x - X[o]), dz = wrap(z - Z[o]), lo = LN[o], R = l + lo; if (dx * dx + dz * dz > R * R) continue;
      for (let k = 0; k < 5; k++) {
        const s = SS5[k] * l, ex = dx + ca * s, ez = dz + sa * s, t = clamp((ex * C[o] + ez * D[o]) / lo, -0.95, 0.95), qx = ex - t * lo * C[o], qz = ez - t * lo * D[o], r = w * sqrt(1 - SS5[k] * SS5[k]) + WD[o] * sqrt(1 - t * t), h = r * r - qx * qx - qz * qz;
        if (h > 0) { const y = Y[o] + M[o] * t * lo + sqrt(h); if (y > need[k]) need[k] = y; }
      }
    }
    // it comes to rest on two of them, one to each side of its middle (or on its middle and the next it tips onto)
    let y = need[2], m = 0, two = false;
    for (let i = 0; i < 2; i++) for (let k = 3; k < 5; k++) { const t = SS5[i] / (SS5[i] - SS5[k]), h = need[i] + (need[k] - need[i]) * t; if (h > y) { y = h; m = (need[k] - need[i]) / (SS5[k] - SS5[i]) / l; two = true; } }
    if (!two) { let p = -9, q = 9; for (let k = 3; k < 5; k++) p = max(p, (need[k] - y) / SS5[k] / l); for (let k = 0; k < 2; k++) q = min(q, (need[k] - y) / SS5[k] / l); m = abs(p) < abs(q) ? p : q; }
    if (y > FU_H || abs(m) > 1) continue;
    K[bx + B * bz].push(X.length); X.push(x); Y.push(y); Z.push(z); A.push(a); C.push(ca); D.push(sa); LN.push(l); WD.push(w); M.push(m); SD.push(rnd());
  }
  // the picture: which shell is the highest at each point
  const n = X.length, px = FU_T / FU_N, H = new Float32Array(FU_N * FU_N), I = new Int32Array(FU_N * FU_N).fill(-1), seen = new Int32Array(n), area = new Int32Array(n), W1 = FU_N - 1;
  for (let o = 0; o < n; o++) {
    const l = LN[o], w = WD[o], hx = sqrt(C[o] * C[o] * l * l + D[o] * D[o] * w * w), hz = sqrt(D[o] * D[o] * l * l + C[o] * C[o] * w * w), i0 = floor((X[o] - hx) / px), i1 = Math.ceil((X[o] + hx) / px), j0 = floor((Z[o] - hz) / px), j1 = Math.ceil((Z[o] + hz) / px);
    const cu = fuCut(SD[o]);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = (i + 0.5) * px - X[o], dz = (j + 0.5) * px - Z[o], s = (dx * C[o] + dz * D[o]) / l, v = (dz * C[o] - dx * D[o]) / w, e = 1 - s * s - v * v; if (e <= 0 || s > cu) continue;
      area[o]++; const h = Y[o] + M[o] * s * l + w * sqrt(e), k = (i & W1) + FU_N * (j & W1); if (h > H[k]) { H[k] = h; if (I[k] >= 0) seen[I[k]]--; I[k] = o; seen[o]++; }
    }
  }
  const P = FU_PIC = new Uint8Array(FU_N * FU_N * 4);
  for (let j = 0, k = 0; j < FU_N; j++) for (let i = 0; i < FU_N; i++, k++) {
    const gx = (H[((i + 1) & W1) + FU_N * j] - H[((i - 1) & W1) + FU_N * j]) / (2 * px), gz = (H[i + FU_N * ((j + 1) & W1)] - H[i + FU_N * ((j - 1) & W1)]) / (2 * px), l = 1 / sqrt(1 + gx * gx + gz * gz), e = k * 4;
    P[e] = 127.5 - 127 * gx * l; P[e + 1] = 127.5 - 127 * gz * l; P[e + 2] = I[k] < 0 ? 110 : 255 * (SD[I[k]] * 29.3 % 1); P[e + 3] = min(255, H[k] * 25500);
  }
  const out = []; for (let o = 0; o < n; o++) if (seen[o] > 0.05 * area[o]) out.push(X[o], Y[o], Z[o], A[o], LN[o], WD[o], M[o], SD[o]);
  return new Float32Array(out);
};
// those of them that are seen from furthest off, for their next three repeats
const fuFar = (d) => { const o = []; for (let k = 1; k < 4; k++) for (let i = 0; i < d.length; i += 8) if ((floor((d[i + 7] * 29.3 % 1) * 255) * 5 / 255 + 0.3) % 1 < FU_FAR) o.push(d[i], d[i + 1] + 0.1 * k, d[i + 2], d[i + 3], d[i + 4], d[i + 5], d[i + 6], d[i + 7]); return new Float32Array(o); };
// where the repeat of a shell lies that is nearest to the eye, for the engine, which sorts them by distance and leaves out those outside the picture (the
// ground round the eye taken as a plane: FU_G, worked out once in a frame)
const FU_G = new Float64Array(3);
const fuWhere = (d, o) => { ZP[0] = d[o] + FU_T * round((F[CX] - d[o]) / FU_T); ZP[2] = d[o + 2] + FU_T * round((F[CZ] - d[o + 2]) / FU_T); ZP[1] = FU_G[0] + FU_G[1] * (ZP[0] - F[CX]) + FU_G[2] * (ZP[2] - F[CZ]); };
// how many are handed to the card in this frame: none for one who is more than 0.7 m over the floor. (The height of the floor is read from a table
// of every half metre, made once: asked of pmFloor itself, each frame would leave a few numbers behind in the memory)
let FU_ALL = 0, FU_ALLW = 0;
const FU_X0 = -44, FU_Z0 = -42, FU_NX = 128, FU_NZ = 168, FU_GY = new Float32Array(FU_NX * FU_NZ);
const fuStart = () => { FU_ALL = FUSU.data.length / 8; FU_ALLW = FUSW.data.length / 8; for (let j = 0; j < FU_NZ; j++) for (let i = 0; i < FU_NX; i++) FU_GY[i + FU_NX * j] = pmFloor(FU_X0 + 0.5 * i, FU_Z0 + 0.5 * j); };
const fuTick = () => {
  const x = (F[CX] - FU_X0) * 2, z = (F[CZ] - FU_Z0) * 2, i = x | 0, j = z | 0; FUSU.n = FUSW.n = 0; if (x < 0 || z < 0 || i > FU_NX - 2 || j > FU_NZ - 2) return;
  const k = i + FU_NX * j, u = x - i, v = z - j, a = FU_GY[k], b = FU_GY[k + 1], c = FU_GY[k + FU_NX], d = FU_GY[k + FU_NX + 1];
  FU_G[0] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; FU_G[1] = 2 * (b - a + (a - b - c + d) * v); FU_G[2] = 2 * (c - a + (a - b - c + d) * u);
  if (F[CY] - FU_G[0] < 0.7) { FUSU.n = FU_ALL; FUSW.n = FU_ALLW; }
};
