// ============================================================================
// silurian: what the animals of this era share
// ============================================================================
// Step 3 of docs/briefs/silurian-plan.md: the first animals that swim. The pieces their meshes are made of, the
// one table of paths for the era (SEA_WAYS), the clocks that count the time (seaTurns), the shader code they share
// (S_SEA: the paths, giving way to the viewer, the light on a skin) and what their zoo places share. Each animal
// has a file of its own: swimmers_<name>.js.
// Each mesh is modelled around the origin, nose at +z, y up, and is one unit long: the instance says how large the
// animal is in the world. aux, the fourth number of a vertex, tells the shaders which part of the animal a vertex
// belongs to.

// ---------------------------------------------------------------- pieces the meshes are made of
// a ball at c: r is its radius, or its three half axes
function ball(m, c, r, aux, N = 8, R = 5) {
  const [rx, ry, rz] = r.length ? r : [r, r, r], rings = [];
  for (let k = 1; k < R; k++) { const a = k / R * PI, ring = []; for (let s = 0; s < N; s++) { const b = s / N * TAU; ring.push(m.v(c[0] + rx * sin(a) * cos(b), c[1] + ry * cos(a), c[2] + rz * sin(a) * sin(b), aux)); } rings.push(ring); }
  for (let k = 0; k < rings.length - 1; k++) for (let s = 0; s < N; s++) { const s2 = (s + 1) % N; m.quad(rings[k][s], rings[k][s2], rings[k + 1][s2], rings[k + 1][s]); }
  const top = m.v(c[0], c[1] + ry, c[2], aux), bot = m.v(c[0], c[1] - ry, c[2], aux), last = rings[rings.length - 1];
  for (let s = 0; s < N; s++) { const s2 = (s + 1) % N; m.tri(rings[0][s2], rings[0][s], top); m.tri(last[s], last[s2], bot); }
}
// a smooth line through the points P (Catmull-Rom), as n + 1 points
const curve = (P, n) => Array.from({ length: n + 1 }, (_, j) => {
  const s = j / n * (P.length - 1), i = min(floor(s), P.length - 2), u = s - i, k = (o) => P[clamp(i + o, 0, P.length - 1)];
  return [0, 1, 2].map((q) => 0.5 * (2 * k(0)[q] + (k(1)[q] - k(-1)[q]) * u + (2 * k(-1)[q] - 5 * k(0)[q] + 4 * k(1)[q] - k(2)[q]) * u * u + (3 * k(0)[q] - k(-1)[q] - 3 * k(1)[q] + k(2)[q]) * u * u * u));
});

// ---------------------------------------------------------------- the soft parts of a shelled cephalopod
// nautiloidSoft of the Ordovician (its swimmers.js, stages E and F of ordovician-life.md). Changed here after the
// critic of step 3: the skin takes the outline of the shell's opening (P.lip, P.fit, P.fold), the lid of an eye is
// built on the skin, and the roots of the arms may widen into each other (P.root, P.rootLen). Body,
// eyes, arms and a funnel as ONE skin out of the shell's opening. What no fossil shows is a parameter (P). All
// measures in D, the diameter of the shell's opening. The shell stays the kind's own. o = [x, y, z]: the centre
// of the opening at the lip. sd: this kind's seed. A: the aux values the kind's shaders read:
// { inner, body: [lo, hi], eye, ball, dent, tent: [lo, hi], funnel, and hood: [lo, hi] only if P.hood is on }.
// The skin runs from 0.3 D inside the shell to the arm roots: it meets the lip at 0.88 D, swells to P.headW and
// narrows to P.collar, where the roots are fused into one fleshy collar round the sunk, dark mouth. Each eye is a
// smooth ball of P.eye sunk in a socket with a fold of skin round it, a low brow over it and a swelling behind it
// (its iris and pupil are the kind's fragment shader, eyeIris). The arms are round smooth tapering tubes, each
// with its own direction, bend and droop, pointing forward 20 to 40 degrees off the axis. The funnel is an open
// tapering tube on the underside, between the lowest pair of arms, pointing forward and a little down.
function nautiloidSoft(m, D, o, sd, A, ov = 0, lo = 0, P = {}) {
  // lo: the simpler build for a far mesh (stage C5): fewer stations and sides in the arms and the body, no eyes.
  // P, all measures in D: hood 1 or 0; arms (an even count stands in mirrored pairs, the left the mirror of the
  // right in place, length and thickness, the pose each side's own; an odd count stands free round the ring);
  // armLen [min, max]; longPair, longLen (one pair that is longer than the others: which, counted from the top, and
  // how long); armThick [at the root: min, max]; armTip (thickness at the tip); ring (the circle of the
  // roots, across); headW (the head at its widest); collar (the fleshy collar of the roots, across); eye (the
  // mound, across); eyeHole (the dark hole in it)
  const Q = { hood: 1, arms: 35, armLen: [1, 2.5], armThick: [0.08, 0.10], armTip: 0.02, ring: 0.7, headW: 1.0, collar: 0.68, eye: 0.25, eyeHole: 0.06, fit: 0.44, fold: 0.02, root: 0.32, rootLen: 0.32, rootIn: 0.06, ...P };
  const hn = (x) => { const v = sin(x * 127.1 + 311.7 + sd) * 43758.5453; return v - floor(v); };
  const sn = (x) => { const i = floor(x), f = x - i, u = f * f * (3 - 2 * f); return hn(i) * (1 - u) + hn(i + 1) * u; };
  const [ox, oy, zo] = o;
  const BN = lo ? 10 : 22, BM = lo ? 16 : 64, tLip = 0.3 / 1.3;
  const wMax = Q.headW / 2, wEnd = Q.collar / 2, sm = (v) => v * v * (3 - 2 * v);
  // the body meets the inside of the lip all round (qa 5a): no gap, only the shadow the lip's thickness throws.
  // Out of the shell it swells to its widest at two fifths of the head and narrows to the collar
  const bodyR = (t) => {
    if (t <= tLip) return D * (Q.fit - 0.02 * pow(1 - t / tLip, 2));
    const u = (t - tLip) / (1 - tLip), uM = 0.42;
    return D * (u < uM ? mix(Q.fit, wMax, sm(u / uM)) : mix(wMax, wEnd, sm((u - uM) / (1 - uM))));
  };
  // the hood's length profile: rising gently from the lip, long, sloping down toward the front, rounded at the end
  const hoodP = (v) => v <= 0 || v >= 1 ? 0 : pow(clamp(v / 0.35, 0, 1), 1.4) * (1 - 0.35 * v) * pow(clamp((1 - v) / 0.15, 0, 1), 0.6);
  // --- the skin: BN stations from 0.3 D inside the shell to the arm roots
  const skin = (t, a) => {
    const z = zo + (-0.3 + 1.3 * t) * D, out = max(0, (t - tLip) / (1 - tLip));
    const v = (z - zo) / (0.8 * D), hp = Q.hood ? hoodP(v) : 0;
    const ez = exp(-pow((z - zo - 0.35 * D) / (0.14 * D), 2));
    const ca = cos(a), sa = sin(a), near = max(0, 1 - out * 3);
    // the underside shorter and flatter than the top: the head gets an outline of its own. Not an egg (stage
    // F3): a groove on the underside where the funnel lies, and a narrowing just before the collar. In the
    // opening the skin has the outline of the shell (Q.lip, or the oval ov), so that it fills it all round
    let r = bodyR(t) * (1 + 0.018 * sn(a * 2.3 + t * 4.1)) * (1 - 0.09 * max(0, -sa) * min(1, out * 4)) * (Q.lip ? 1 : 1 + ov * cos(2 * a) * near);
    const fg = exp(-pow((z - zo - 0.55 * D) / (0.22 * D), 2));
    r -= D * 0.045 * pow(max(-sa, 0), 8) * fg * out;
    r *= 1 - 0.05 * exp(-pow((out - 0.86) / 0.12, 2));
    // the mantle's edge: a soft fold where the body leaves the lip (critic, stage F round 1)
    r += D * Q.fold * exp(-pow((out - 0.08) / 0.05, 2));
    // the hood (only if asked for): a step of 0.04 to 0.06 D proud of the body, lumpy on top, shadowed under it
    const q = clamp((sa - 0.36) / 0.26, 0, 1), hm = q * q * (3 - 2 * q);
    const lump = 1 + 0.14 * sn(a * 5.7 + z / D * 7.9) + 0.07 * sn(a * 11.3 + z / D * 15.1);
    const stp = D * 0.05 * hm * hp;
    const dy = D * (0.09 + 0.03 * sn(z / D * 5.1 + 2.7)) * hm * hp * lump;
    // the skin swells where the eye grows out of it, a low brow lies over each eye (without a hood), and a
    // broader swelling sits behind each eye (stage F3)
    const bz2 = exp(-pow((z - zo - 0.52 * D) / (0.16 * D), 2));
    let sw = 0, br = 0, bw = 0;
    for (const sx of [-1, 1]) {
      sw = max(sw, pow(max(ca * 0.95 * sx + sa * 0.31, 0), 18));
      br = max(br, pow(max(ca * 0.80 * sx + sa * 0.60, 0), 22));
      bw = max(bw, pow(max(ca * 0.93 * sx + sa * 0.28, 0), 9));
    }
    r += D * (0.04 * sw * (1 - hm) * (0.5 + 2 * Q.eye) + (Q.hood ? 0 : 0.11 * Q.eye) * br) * ez + D * 0.10 * Q.eye * bw * bz2;
    let aux = A.body[0] + out * (A.body[1] - A.body[0]);
    // the hood's change of tone sits on the step in the form, no border line
    if (hm > 0.02 && hp > 0.1) aux = mix(aux, A.hood[0] + out * (A.hood[1] - A.hood[0]), hm);
    return [ox + (r + stp) * ca * (Q.lip ? mix(1, Q.lip(a), near) : 1), oy + (r + stp) * sa + dy, z, aux];
  };
  const rings = [];
  for (let k = 0; k <= BN; k++) { const ring = []; for (let j = 0; j < BM; j++) ring.push(m.v(...skin(k / BN, j / BM * TAU))); rings.push(ring); }
  for (let k = 0; k < BN; k++) for (let j = 0; j < BM; j++) { const j2 = (j + 1) % BM; m.quad(rings[k][j], rings[k][j2], rings[k + 1][j2], rings[k + 1][j]); }
  const back = m.v(ox, oy, zo - 0.31 * D, A.inner);
  for (let j = 0; j < BM; j++) m.tri(rings[0][(j + 1) % BM], rings[0][j], back);
  // --- the arms' places first, the collar needs them (stage F3)
  const cr = D * Q.ring / 2, AD = [];
  if (Q.arms % 2) for (let j = 0; j < Q.arms; j++) {
    AD.push([j / Q.arms * TAU + (hn(j * 7.13 + 0.5) - 0.5) * 0.1, mix(Q.armLen[0], Q.armLen[1], hn(j * 11.3 + 3.7)), mix(Q.armThick[0], Q.armThick[1], hn(j * 5.17 + 2.3)), j]);
  } else for (let pr = 0; pr < Q.arms / 2; pr++) {
    // mirrored pairs (stage E): place, length and thickness shared, the angles a little uneven, the pose each
    // side's own. The jitter stays small so neighbouring roots never pass through each other
    const aR = PI / 2 - (pr + 0.5) * TAU / Q.arms + (hn(pr * 7.13 + 0.5) - 0.5) * 0.1;
    const ln = pr === Q.longPair ? Q.longLen : mix(Q.armLen[0], Q.armLen[1], hn(pr * 11.3 + 3.7)), tk = mix(Q.armThick[0], Q.armThick[1], hn(pr * 5.17 + 2.3));
    AD.push([aR, ln, tk, pr * 2], [PI - aR, ln, tk, pr * 2 + 1]);
  }
  // --- the front: the fleshy collar the arms grow out of. It swells round each root and dips into a hollow
  // between neighbours (stage F3: fused, no seam), and the mouth area inside it is sunk and dark
  const zR = zo + D, dR = [rings[BN]];
  const rootBulge = (a2) => { let b = 0; for (const q2 of AD) b = max(b, pow(max(cos(a2 - q2[0]), 0), 26)); return 0.26 * b - 0.07; };
  for (const [f, dz, au, fl] of [[0.85, 0.055, A.body[1], 1], [0.675, 0.075, A.body[1], 0.6], [0.45, 0.045, A.body[1], 0.2], [0.175, -0.015, A.dent, 0]]) {
    const ring = [];
    for (let j = 0; j < BM; j++) {
      const a = j / BM * TAU, rb = 1 + fl * rootBulge(a);
      ring.push(m.v(ox + wEnd * D * f * rb * (1 + 0.06 * sn(a * 4.3 + f * 17)) * cos(a), oy + wEnd * D * f * rb * (1 + 0.05 * sn(a * 3.4 + f * 11)) * sin(a), zR + D * (dz + 0.015 * sn(a * 2.7 + f * 23)), au));
    }
    dR.push(ring);
  }
  for (let k = 0; k < 4; k++) for (let j = 0; j < BM; j++) { const j2 = (j + 1) % BM; m.quad(dR[k][j], dR[k][j2], dR[k + 1][j2], dR[k + 1][j]); }
  const nose = m.v(ox, oy, zR - D * 0.05, A.dent);
  for (let j = 0; j < BM; j++) m.tri(dR[4][j], dR[4][(j + 1) % BM], nose);
  // --- the eyes (stage F2): a smooth ball sunk in a socket with a fold of skin round it, one on each side, a
  // little different. With P.hood (the Nautilus) the old pinhole stays: a mound with a dark dent
  const eyes = [];
  if (!lo) for (const sx of [-1, 1]) {
    const nx = 0.95 * sx, ny = 0.31, nz = 0.10 + 0.04 * hn(sx * 3 + 11);
    const nl = hypot(nx, ny, nz), wx = nx / nl, wy = ny / nl, wz = nz / nl;
    const el = hypot(wx, wy), e1x = wy / el, e1y = -wx / el;
    const e2x = -wz * e1y, e2y = wz * e1x, e2z = wx * e1y - wy * e1x;
    const rS = bodyR(0.5) + 0.02 * D, zE = zo + 0.35 * D;
    const cx = ox + wx * rS, cy = oy + wy * rS;
    const mnd = Q.eye / 0.25, hol = Q.eyeHole / 0.06, rE = Q.eye / 2, ES = 28;
    if (Q.hood) {
      const prof = [[0.125 * mnd, 0.004 * mnd, A.eye], [0.108 * mnd, 0.026 * mnd, A.eye], [0.062 * mnd, 0.046 * mnd, A.eye], [0.030 * hol, 0.040 * mnd, A.dent], [0.012 * hol, 0.002 * mnd, A.dent]];
      const eR = [];
      for (let k = 0; k < prof.length; k++) {
        const [rho, hh, au] = prof[k], ring = [];
        for (let j = 0; j < ES; j++) {
          const a = j / ES * TAU, c1 = cos(a) * (1 + 0.015 * sn(a * 1.7 + sx * 5 + k)), s1 = sin(a);
          ring.push(m.v(cx + (e1x * c1 + e2x * s1) * rho * D + wx * hh * D, cy + (e1y * c1 + e2y * s1) * rho * D + wy * hh * D, zE + e2z * s1 * rho * D + wz * hh * D, au));
        }
        eR.push(ring);
      }
      for (let k = 0; k < eR.length - 1; k++) for (let j = 0; j < ES; j++) { const j2 = (j + 1) % ES; m.quad(eR[k][j], eR[k][j2], eR[k + 1][j2], eR[k + 1][j]); }
      const pit = m.v(cx + wx * 0.002 * D, cy + wy * 0.002 * D, zE + wz * 0.002 * D, A.dent);
      for (let j = 0; j < ES; j++) m.tri(eR[prof.length - 1][j], eR[prof.length - 1][(j + 1) % ES], pit);
    } else {
      // The lid: a low mound that rises out of the skin and closes round the ball. It is built ON the skin (every
      // point of it stands on the skin under it, so its foot lies in the skin all round and nothing floats or
      // cuts through), highest a little outside its edge, the edge a smooth ring just clear of the ball. The
      // ball: smooth, sunk so that only its cap stands through the lid. The kind's fragment shader paints iris
      // and pupil on it from its centre (eyeIris): the centre and the axis are handed back (step 3 of the
      // Silurian, after its critic: the Ordovician's socket was a flat disc, and the swelling of the skin cut it)
      const a0 = atan2(0.31, 0.95 * sx), tE = (0.35 + 0.3) / 1.3, rB = rE * 0.62 * D, lidR = 0.80 * rB;
      const on = (du, dv, hh) => { const a = a0 - du / rS, p = skin(tE + dv / (1.3 * D), a); return [p[0] + cos(a) * hh, p[1] + sin(a) * hh, p[2]]; };
      const prof = [[2.05, -0.004, A.eye], [1.75, 0.006, A.eye], [1.48, 0.015, A.eye], [1.24, 0.020, A.eye], [1.08, 0.018, A.eye], [1, 0.012, A.eye], [0.9, -0.004, A.dent]];
      const eR = [];
      for (const [f, hh, au] of prof) {
        const ring = [];
        for (let j = 0; j < ES; j++) { const b = j / ES * TAU, wob = 1 + (f > 1.05 ? 0.05 * sn(b * 1.7 + sx * 5 + f * 3) : 0); ring.push(m.v(...on(lidR * f * wob * cos(b), lidR * f * wob * sin(b), hh * D * (f > 1.05 ? 1 + 0.25 * sin(b) : 1)), au)); }
        eR.push(ring);
      }
      for (let k = 0; k < eR.length - 1; k++) for (let j = 0; j < ES; j++) { const j2 = (j + 1) % ES; m.quad(eR[k][j], eR[k][j2], eR[k + 1][j2], eR[k + 1][j]); }
      // (the edge of the lid as it lies: its middle and how far out it is; the ball passes 0.004 D inside it)
      let ex = 0, ey = 0, ez2 = 0; for (let j = 0; j < ES; j++) { const b = j / ES * TAU, p = on(lidR * cos(b), lidR * sin(b), 0.012 * D); ex += p[0] / ES; ey += p[1] / ES; ez2 += p[2] / ES; }
      const sk = sqrt(max(rB * rB - pow(lidR - 0.004 * D, 2), 0)), bc = [ex - cos(a0) * sk, ey - sin(a0) * sk, ez2];
      ball(m, bc, rB, A.ball, 24, 11);
      eyes.push({ c: bc, n: [cos(a0), sin(a0), 0], r: rB });
    }
  }
  // --- the arms: Q.arms round one ring of Q.ring across (placed above), round and smooth, each root flaring
  // into the swelling of the collar it grows out of (stage F3). armSides: a giant seen close asks for more
  const TN = lo ? 7 : 20, TS = lo ? 4 : Q.armSides || 8;
  for (const [ang, ln, tk, j] of AD) {
    const h2 = hn(j * 11.3 + 53.7), h3 = hn(j * 3.71 + 57.1), h4 = hn(j * 5.17 + 52.3), h5 = hn(j * 13.7 + 59.1);
    const bx = ox + cos(ang) * cr, by = oy + sin(ang) * cr;
    // radial at the root, swinging into its own direction along the length: none crosses another at the root
    const dir = (w) => { const an = ang + (h5 - 0.5) * 0.8 * w; return [cos(an), sin(an)]; };
    const [c0, s0] = dir(0), [c1, s1] = dir(0.3), [c2, s2] = dir(0.6), [c3, s3] = dir(0.85), [c4, s4] = dir(1);
    const len = D * ln;
    const fwdA = 0.30 + 0.45 * h2;
    const fr = len * sin(fwdA), fz = len * cos(fwdA);
    const bd = (h3 - 0.5) * D * 0.55, drp = -D * (0.03 + 0.12 * h4);
    const cl = (h5 - 0.5) * D * 0.10;
    const rz = zR - Q.rootIn * D;
    const pts = curve([
      [bx, by, rz],
      [bx + c0 * fr * 0.15, by + s0 * fr * 0.15 + drp * 0.02, rz + fz * 0.12],
      [bx + c1 * fr * 0.42 + bd * 0.18 + cl, by + s1 * fr * 0.40 + drp * 0.10, rz + fz * 0.34],
      [bx + c2 * fr * 0.70 + bd * 0.45, by + s2 * fr * 0.64 + drp * 0.30 - cl * 0.6, rz + fz * 0.58],
      [bx + c3 * fr * 0.90 + bd * 0.75 - cl, by + s3 * fr * 0.82 + drp * 0.60, rz + fz * 0.82],
      [bx + c4 * fr + bd, by + s4 * fr * 0.88 + drp, rz + fz],
    ], TN);
    m.tube(pts, (k) => mix(D * tk / 2, D * Q.armTip / 2, pow(k / TN, 0.85)) * (1 + Q.root * pow(max(0, 1 - (k / TN) * len / (Q.rootLen * D)), 2)), TS, true, (k) => A.tent[0] + k / TN * (A.tent[1] - A.tent[0]));
  }
  // --- the funnel: a muscular open tube out of the underside between the lowest pair of arms, pointing forward
  // and a little down, the opening rolled. A darker liner inside it, so the opening is a hole with a wall, not a
  // cut sheet (critic, stage F round 1)
  const FP = [
    [ox, oy - 0.26 * D, zo + 0.45 * D],
    [ox, oy - 0.42 * D, zo + 0.60 * D],
    [ox, oy - 0.50 * D, zo + 0.72 * D],
    [ox, oy - 0.52 * D, zo + 0.82 * D],
  ];
  m.tube(FP, (k) => D * [0.105, 0.085, 0.062, 0.072][k], TS, false, () => A.funnel);
  m.tube(FP, (k) => D * [0.105, 0.085, 0.062, 0.072][k] * 0.72, TS, false, () => A.dent);
  return eyes;
}

// ---------------------------------------------------------------- where the swimmers swim
// One table of paths for the era (docs/briefs/silurian-plan.md, step 3), as the Devonian has it (SEA_WAYS, seaWay
// in its swimmers.js): each path is a closed row of points at equal steps, the control points of a uniform cubic
// B-spline, so place, heading and bend never jump and a metre swum is a metre along it. Two things are this
// sea's own. The paths are laid by hand through a lagoon and through channels a few metres wide (seaRoute), not
// drawn from a seed in open water. And a point has a fourth number, the room there: how much of its spread a
// shoal or a loose group may take (1 in the open lagoon, less than half in a channel), so a shoal draws together
// where the rock comes near and opens again behind it.
// A waypoint: [x, z, metres over the mud, room], or [x, z, y, room, 1] with the height itself where the ground
// is rock (the fore reef, the mouths of the channels: the formula of floor.js knows the mud alone).
const seaRoute = (W, step) => {
  const K = W.length, C = W.map((p) => (p[4] ? [p[0], p[2], p[1], p[3]] : [p[0], sgFloor(p[0], p[1]) + p[2], p[1], p[3]]));
  // the smooth closed curve these span, in small steps, each with the length up to it
  const D = [], M = 32; let L = 0;
  for (let k = 0; k <= K * M; k++) {
    const f = k % M / M, g = 1 - f, w = [g * g * g / 6, (3 * f * f * f - 6 * f * f + 4) / 6, (3 * (f + f * f - f * f * f) + 1) / 6, f * f * f / 6], p = [0, 0, 0, 0];
    for (let c = 0; c < 4; c++) for (let e = 0; e < 4; e++) p[e] += w[c] * C[(floor(k / M) + c) % K][e];
    if (k) L += hypot(p[0] - D[k - 1][0], p[1] - D[k - 1][1], p[2] - D[k - 1][2]);
    D.push([p[0], p[1], p[2], p[3], L]);
  }
  // points at equal steps along it, rounded to the centimetre: the path. The first three once more at its end
  const n = round(L / step), h = L / n, P = [];
  for (let k = 0, j = 0; k < n + 3; k++) {
    const d = (k % n) * h; if (k === n) j = 0; while (D[j + 1][4] < d) j++;
    const u = (d - D[j][4]) / (D[j + 1][4] - D[j][4]);
    for (let e = 0; e < 4; e++) P.push(round((D[j][e] + (D[j + 1][e] - D[j][e]) * u) * 100) / 100);
  }
  return { P, n, h };
};
// waypoints along the bed of the channel i of floor.js (SG_CH), from x0 to x1, every 2 m: v over the mud, room
const seaCh = (i, x0, x1, v, room) => {
  const C = SG_CH[i], o = [], n = max(round(abs(x1 - x0) / 2), 1);
  for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n; o.push([x, C[0] + C[2] * sin(0.22 * x + C[3]), v, room]); }
  return o;
};
// a round of two straight legs and two half circles of the radius R, as points in its own plane: [across (R on the
// first leg, -R on the second), along (from -half - R to half + R), 1 on a half circle and 0 on a leg], one about
// every `step` metres. (No bend of a path is tighter than about 5 m: an animal that swims beside its path is faster
// on the outside of a bend than its beat says, by its distance over the radius)
const seaStad = (R, half, step) => {
  const L = 2 * (2 * half + PI * R), n = round(L / step), o = [];
  for (let k = 0; k < n; k++) {
    let d = k / n * L;
    if (d < 2 * half) { o.push([R, d - half, 0]); continue; } d -= 2 * half;
    if (d < PI * R) { o.push([R * cos(d / R), half + R * sin(d / R), 1]); continue; } d -= PI * R;
    if (d < 2 * half) { o.push([-R, half - d, 0]); continue; } d -= 2 * half;
    o.push([-R * cos(d / R), -half - R * sin(d / R), 1]);
  }
  return o;
};
// A quarter turn to the right with the radius R, from the place (x, z) and the heading (dx, dz): n points after
// its start, each made by f(x, z, how far through the turn it is)
const seaTurn = (x, z, dx, dz, R, n, f) => Array.from({ length: n }, (_, k) => {
  const p = (k + 1) / n * PI / 2, s = R * sin(p), c = R * (1 - cos(p));
  return f(x + dx * s - dz * c, z + dz * s + dx * c, (k + 1) / n);
});
// A round through two channels: out to the sea through the channel i, north along the reef front at the depth y,
// back in through the channel j and south along the lagoon to the first, with a quarter turn of the radius R at
// each of its four corners. The channels are swum between the x of xa and that of xb, v metres over their beds
// and with their room, li and lj metres to the north of the middle of the bed; the lagoon lag metres over the mud
const seaLoop = (i, j, xa, xb, R, v, room, y, li = 0, lj = 0, lag = 1.4) => {
  const lane = (P, l) => P.map((p) => [p[0], p[1] + l, p[2], p[3]]), out = lane(seaCh(i, xa, xb, v, room), li), back = lane(seaCh(j, xb, xa, v, room), lj), a = out[out.length - 1], b = back[0], c = back[back.length - 1], d = out[0];
  const ya = sgFloor(a[0], a[1]) + v, yb = sgFloor(b[0], b[1]) + v, leg = (x, z0, z1, f) => { const n = max(round(abs(z1 - z0) / 3), 1), o = []; for (let k = 1; k < n; k++) o.push(f(x, z0 + (z1 - z0) * k / n)); return o; };
  return [...out,
    ...seaTurn(a[0], a[1], 1, 0, R, 6, (x, z, q) => [x, z, ya + (y - ya) * sstep(0, 1, q), room + (0.5 - room) * q, 1]),
    ...leg(xb + R, a[1] + R, b[1] - R, (x, z) => [x, z, y, 0.9, 1]),
    ...seaTurn(xb + R, b[1] - R, 0, 1, R, 6, (x, z, q) => [x, z, y + (yb - y) * sstep(0, 1, q), 0.5 + (room - 0.5) * q, 1]).slice(0, 5),
    ...back,
    ...seaTurn(c[0], c[1], -1, 0, R, 6, (x, z, q) => [x, z, v + (lag - v) * q, room + (0.5 - room) * q]),
    ...leg(xa - R, c[1] - R, d[1] + R, (x, z) => [x, z, lag, 1]),
    ...seaTurn(xa - R, d[1] + R, 0, -1, R, 6, (x, z, q) => [x, z, lag + (v - lag) * q, 0.5 + (room - 0.5) * q]).slice(0, 5)];
};
// how high a shoal swims over the mud of the lagoon at x: 1 m over the shallow mud of the shore side, 1.9 m before
// the reef and 2.3 m close to it, over the orthocones and over the shoals that come in through a channel there
const seaUp = (x) => 1.05 + 0.85 * sstep(-20, -9, x) + 0.4 * sstep(-9, -6, x);
// a waypoint outside the reef: q metres seaward of the middle of the ridge, at the height y
const seaFore = (q, z, y, room) => [sgReefX(z) + q, z, y, room, 1];
// A round of a hunter through two channels (step 4 of the plan), low over the ground all the way: out through
// the channel i half a metre over its bed, north along the reef front 1.8 m over the slope (QF metres seaward of
// the middle of the ridge), in through the channel j, and south again in the lagoon half a metre over the mud
// (at x = -12.5). li and lj: how many metres to the north of the middle of the bed it keeps in the two channels.
// Quarter turns join the four legs, as wide as the legs leave room (5 to 9 m). Outside the reef the ground is
// rock in steps and lumps, so there a height is counted from the highest ground within 0.7 m of a waypoint and
// of its two neighbours (up), evened out along the path: a path that went up and down with every step of the
// rock would be shorter than its points say, and the hunter slower than its paddles (rule 6). Through a mouth
// it keeps 0.7 m over that
const seaHunt = (i, li, j, lj) => {
  const QA = -9.5, QB = 3.5, QF = 10.5, VF = 1.8, XL = -12.5, V = 0.5, VM = 0.7;
  const up = (x, z) => { let g = -99; for (let e = -1; e < 2; e++) for (let n = -1; n < 2; n++) g = max(g, sgFloor(x + e * 0.7, z + n * 0.7)); return g; };
  const lane = (c, l) => { const rx = sgReefX(SG_CH[c][0]); return seaCh(c, rx + QA, rx + QB, V, 1).map((p) => [p[0], p[1] + l, V, 1]); };
  const out = lane(i, li), back = lane(j, lj).reverse(), a = out[out.length - 1], b = back[0], c = back[back.length - 1], d = out[0], Rc = c[0] - XL, Rd = d[0] - XL;
  // (how wide the two turns before the reef are: the front leg follows the reef, so each is found by trying)
  let R1 = 7, R2 = 7; for (let k = 0; k < 8; k++) { R1 = sgReefX(a[1] + R1) + QF - a[0]; R2 = sgReefX(b[1] - R2) + QF - b[0]; }
  const z0 = a[1] + R1, z1 = b[1] - R2, n = max(round((z1 - z0) / 3), 1), front = [];
  for (let k = 1; k < n; k++) { const z = z0 + (z1 - z0) * k / n; front.push([sgReefX(z) + QF, z, VF]); }
  const z2 = c[1] - Rc, z3 = d[1] + Rd, m = max(round((z2 - z3) / 3), 1), lagoon = [];
  for (let k = 1; k < m; k++) lagoon.push([XL, z2 + (z3 - z2) * k / m, V, 1]);
  // (outside the reef: the first turn, the front leg and the second turn, each point with the height it keeps)
  const O = [...seaTurn(a[0], a[1], 1, 0, R1, 6, (x, z, q) => [x, z, VM + (VF - VM) * sstep(0.6, 1, q)]), ...front, ...seaTurn(b[0] + R2, z1, 0, 1, R2, 6, (x, z, q) => [x, z, VF + (VM - VF) * sstep(0, 0.4, q)]).slice(0, 5)];
  const g0 = O.map((p) => up(p[0], p[1])), at = (g, k) => g[clamp(k, 0, g.length - 1)], g1 = g0.map((_, k) => max(at(g0, k - 1), g0[k], at(g0, k + 1))), g2 = g1.map((_, k) => (at(g1, k - 1) + 2 * g1[k] + at(g1, k + 1)) / 4);
  return [...out,
    ...O.map((p, k) => [p[0], p[1], g2[k] + p[2], 1, 1]),
    ...back,
    ...seaTurn(c[0], c[1], -1, 0, Rc, 6, (x, z) => [x, z, V, 1]),
    ...lagoon,
    ...seaTurn(XL, z3, 0, -1, Rd, 6, (x, z) => [x, z, V, 1]).slice(0, 5)];
};
// The paths (every number an estimate: how these animals moved is in no fossil). No bend of a path is tighter
// than about 5 m, and a group draws together in a bend (its room): an animal beside its path is faster on the
// outside of a bend than its beat says, and rule 6 of motion-plan.md allows 15 %.
// phlebolepis: the shoals keep to the lagoon and to the channels, with their middle 1 to 2.3 m over the mud (a
// single fish 0.3 to 3 m), and since step 7b before the reef too. Two rounds in the lagoon, north and south of its
// middle (seaStad), on which a shoal draws together where it turns and under the shallow water of the shore side.
// They are laid so that the shoals come near the test poses (step 7: the lagoon looked empty from them): the northern
// one leads round the first, 4 m before it, and past the second, the southern one passes 4 m beside the sixth. And
// two rounds that go out through one channel, round in a wide arc before the front of the reef, 3 to 6 m over its
// slope and up to 8 m deep, and back in through the next (seaLoop; Wilson and Märss 2012 have the fish "on both sides
// of the reef belt"), in the lagoon half a metre lower than the first two, which they cross there. Step 7b, for the
// test poses that had no fish before them: a round before the front of the reef (5 to 10 m deep, over the fore reef,
// which the poses on the reef top and at the foot of the slope look at), and a third loop, out through the wide
// channel and back in through the narrow one, past the pose in the wide channel.
// orthocone: 1.2 to 1.5 m over the beds of the channels and a metre over the mud of the lagoon (an animal that
// hangs head down between its jets reaches half a metre under its path), and outside the reef. One round in
// through the southern channel, along the foot of the reef in the lagoon, out through the wide channel and back
// along the reef front: it passes close by the test pose in the wide channel, and under the flight path there
// (tools/ways.mjs says how near). One round the block of the reef between the wide channel and the narrow one in the
// middle (step 7): in through the narrow one, out of its mouth before the first test pose, along the foot of the reef
// under the shoals, and out through the wide one, a metre to the north of the first round and 0.3 m higher; before
// the front of the reef it rises to 3 m under the surface, where the test pose on the reef top sees it. In the narrow
// channel it keeps to the south of the middle, beside and under the flight path, which takes that channel too. And
// two long rounds outside the reef (seaStad): an upper one in open water over the fore reef, 5 to 11 m deep and 2.5 m
// clear of the flight path, and a lower one over the deep floor beyond the foot of the slope, part of it beyond the
// edge the player is held by. Step 7b: two rounds over the lagoon along the foot of the reef, north and south, 0.95
// to 1.1 m over the mud (lower where the lagoon is shallow), and one round the block between the narrow channel and the next one to the north of it.
// erettopterus (step 4; seven since step 7b): hunters, each alone on a round of its own; together they pass through
// every channel of the sea and along the whole reef, inside and outside. Four rounds through two channels each
// (seaHunt): 4 and 0, 0 and 1, 2 and 3, 3 and 5 (the first and the last reach beyond the edge the player is held by,
// into the haze). A hunter keeps low: half a metre over the beds of the channels and over the mud of the lagoon,
// under the orthocones (0.95 to 1.5 m) and the middle of the shoals (1.05 to 2.3 m), and 1.8 m over the slope of the
// fore reef, where the others swim 3 m and more above it. Where two rounds share a channel, the one that goes out
// keeps to the north of its bed and the one that comes in to the south, so no two of them cross there; in the wide
// channel (1) it comes in on the north side, 2.5 m from the test pose that looks out through it. Its paths do cross
// those of the shoals and of the orthocones in the mouths and in the lagoon, lower than these: the fish do not give
// way to it, so once in a while a hunter swims under a shoal that is passing. The fifth round is a long one in open
// water before the fore reef, 14.5 to 18.5 m deep, over the flight path and between the upper and the lower round of
// the orthocones. (The flight path leads through the channels 1 and 2 as well: tools/ways.mjs says how near a hunter
// can come to it.) Step 7b: a sixth keeps to the lagoon, half a metre over the mud on the shore side, and a seventh
// hunts through the channels 1 and 2, beside the ways of the second and the third.
const SEA_WAYS = {
  phlebolepis: [
    seaRoute(seaStad(6.5, 9.85, 2.4).map(([a, b, e]) => [a - 15.1, b + 16.75, seaUp(a - 15.1), e ? 0.5 : a > 0 ? 1 : 0.7]), 1.5),
    seaRoute(seaStad(6.5, 7.6, 2.4).map(([a, b, e]) => [a - 12.6, b - 20.2, seaUp(a - 12.6), e ? 0.5 : a > 0 ? 1 : 0.7]), 1.5),
    seaRoute(seaLoop(3, 5, -4, 9, 8, 1.35, 0.42, -8, 0, 0, 1.15), 1.5),
    seaRoute(seaLoop(4, 0, -4, 9, 8, 1.7, 0.42, -8, 0, -0.8, 1.15), 1.5),
    seaRoute(seaStad(6, 11, 3).map(([a, b, e]) => seaFore(16 + a, b + 2, -7.7 - a * 0.45, e ? 0.5 : 1)), 1.5),
    seaRoute(seaLoop(1, 2, -4, 9, 7, 1.95, 0.42, -2.6, 0.2, 0.3, 1.15), 1.5),
  ],
  orthocone: [
    seaRoute([[11, -25.6, -5.2, .5, 1], ...seaCh(0, 8.5, -3, 1.25, .5), [-6, -24.3, 1.1, .7], [-8.3, -20, 1.0, .9], [-8.6, -14.5, 1.0, 1], [-7, -9.5, 1.0, .85],
      [-4.5, -7, 1.1, .6], ...seaCh(1, -2, 9, 1.2, .5), [12, -9.3, -4.7, .55, 1], seaFore(11, -13, -4.9, .9), seaFore(11.5, -18, -5.0, .9), seaFore(11, -22.5, -5.1, .7)], 1.5),
    seaRoute(seaLoop(1, 2, -3, 8.5, 6.2, 1.5, 0.5, -3.1, 1.1, -0.55, 0.95), 1.5),
    seaRoute(seaStad(5, 26, 4).map(([a, b, e]) => seaFore(18.5 + a, b, -5 - (a + 5) * 0.6, e ? 0.5 : 1)), 1.5),
    seaRoute(seaStad(4, 24.5, 4).map(([a, b, e]) => seaFore(33 + a, b, -23.2 - (a + 4) * 0.175, e ? 0.45 : 1)), 1.5),
    seaRoute(seaStad(4.5, 11, 3).map(([a, b, e]) => [a - 9.9, b + 25.5, 1.02 + a * 0.017, e ? 0.5 : 1]), 1.5),
    seaRoute(seaStad(4.5, 9, 3).map(([a, b, e]) => [a - 10.4, b - 37.5, 1.02 + a * 0.017, e ? 0.5 : 1]), 1.5),
    seaRoute(seaLoop(2, 3, -3, 8.5, 6.2, 1.9, 0.5, -3.1, 0.6, 0.6, 1.1), 1.5),
  ],
  erettopterus: [
    seaRoute(seaHunt(4, 0, 0, -0.7), 2.5),
    seaRoute(seaHunt(0, 0.7, 1, 1.1), 2.5),
    seaRoute(seaHunt(2, 0.3, 3, -0.75), 2.5),
    seaRoute(seaHunt(3, 0.75, 5, -0.8), 2.5),
    seaRoute(seaStad(4, 26, 4).map(([a, b]) => seaFore(26 + a, b, -16.5 - a * 0.5, 1)), 2.5),
    seaRoute(seaStad(4.5, 13.4, 3).map(([a, b]) => [a - 17.8, b + 7, 0.5, 1]), 2.5),
    seaRoute(seaHunt(1, -1.0, 2, -0.5), 2.5),
  ],
};
const SEA_P = new Float32Array(Object.values(SEA_WAYS).flat().flatMap((w) => w.P));
// (of each path: o, where its points begin in SEA_P; n, how many they are; h, the metres from one to the next)
{ let o = 0; for (const w of Object.values(SEA_WAYS).flat()) { w.o = o; o += w.n + 3; } }
// What the motion of the swimmers needs between calls (nothing in a frame allocates). 0 to 8: a path at a point,
// see seaAt; 10 and 11: the room there and how it changes; 12 and 13: how far the path has turned (SEA_Q)
const SK = new Float64Array(16);
// The path that begins at o in SEA_P and has n points, at SK[9] (0 to n, in points): its place into SK[0..2], the
// way it goes there (by SK[9]) into SK[3..5], how it bends (twice by SK[9]) into SK[6..8], the room into SK[10]
// and how the room changes (by SK[9]) into SK[11]. seaPathF of the shaders
const seaAt = (o, n) => {
  let k = floor(SK[9]); if (k > n - 1) k = n - 1; if (k < 0) k = 0;
  const f = SK[9] - k, e = 1 - f, j = (o + k) * 4, P = SEA_P;
  const b0 = e * e * e / 6, b1 = (3 * f * f * f - 6 * f * f + 4) / 6, b2 = (3 * (f + f * f - f * f * f) + 1) / 6, b3 = f * f * f / 6;
  const d0 = -e * e / 2, d1 = (3 * f * f - 4 * f) / 2, d2 = (2 * f + 1 - 3 * f * f) / 2, d3 = f * f / 2;
  for (let q = 0; q < 3; q++) {
    const A = P[j + q], B = P[j + 4 + q], C = P[j + 8 + q], D = P[j + 12 + q];
    SK[q] = b0 * A + b1 * B + b2 * C + b3 * D; SK[3 + q] = d0 * A + d1 * B + d2 * C + d3 * D; SK[6 + q] = e * A + (3 * f - 2) * B + (1 - 3 * f) * C + f * D;
  }
  const A = P[j + 3], B = P[j + 7], C = P[j + 11], D = P[j + 15];
  SK[10] = b0 * A + b1 * B + b2 * C + b3 * D; SK[11] = d0 * A + d1 * B + d2 * C + d3 * D;
};
// SEA_Q: for every point of every path, how far the path has turned from its first point to there, weighed with
// the room: two numbers, the turn to its left side and the turn upwards (the integral of its bend that way times
// the room, over the metres of the path; the three points past the end go on from a whole round). An animal that
// keeps d metres to the left of its path and e metres over it, as much as the room leaves of that, swims d times
// the first number plus e times the second fewer metres than the path is long: the kinds count their beats with
// it (the fish do: an orthocone jets by the clock). seaAtG writes the two into SK[12] and SK[13], counted
// from the scene time 0
const SEA_Q = new Float32Array(SEA_P.length / 2);
for (const w of Object.values(SEA_WAYS).flat()) {
  const Q = [0, 0]; let q = 0, qu = 0;
  for (let k = 0; k < w.n; k++) {
    for (let e = 0; e < 8; e++) {
      SK[9] = k + (e + 0.5) / 8; seaAt(w.o, w.n);
      const hy = sqrt(SK[3] * SK[3] + SK[5] * SK[5]), l2 = hy * hy + SK[4] * SK[4];
      q += (SK[6] * SK[5] - SK[8] * SK[3]) / (hy * sqrt(l2)) * SK[10] / 8;
      qu += (SK[7] * hy * hy - SK[4] * (SK[6] * SK[3] + SK[8] * SK[5])) / (hy * l2) * SK[10] / 8;
    }
    Q.push(round(q * 1000) / 1000, round(qu * 1000) / 1000);   // (three places: the shader gets the same numbers)
  }
  for (let k = 0; k < w.n + 3; k++) for (let e = 0; e < 2; e++) SEA_Q[(w.o + k) * 2 + e] = k <= w.n ? Q[k * 2 + e] : Q[w.n * 2 + e] + Q[(k - w.n) * 2 + e];
}
// What the clocks are made of: the twins of the functions of that name in S_SEA below (change one, change the
// other). They are the Devonian's (its swimmers.js says why each is as it is). seaFr: the part behind the point.
// (seaTurns of the shader needs no twin: JavaScript counts with 16 digits, t * k loses nothing there)
const seaFr = (x) => x - floor(x);
const seaScat = (k, s) => seaFr(0.618034 * k + 0.37 * sin(2.3 * k + 9 * s) + 3.1 * s);
const seaQ = (x) => { x = clamp(x, 0, 1); return x * x * x * (10 + x * (6 * x - 15)); };
const seaQ1 = (x) => { x = clamp(x, 0, 1); return 30 * x * x * (1 - x) * (1 - x); };
const seaS1 = (a, b, x) => { const u = (x - a) / (b - a); return u <= 0 || u >= 1 ? 0 : 6 * u * (1 - u) / (b - a); };
// seaH: a number from 0 to 1 from a seed, exactly as the shader gets it from fract(s * K): there the product is
// rounded to a float first. seaHN: a whole number from 0 to n - 1 from it (floor(seaH(s, K) * n) of the shader)
const seaH = (s, K) => { const p = Math.fround(s * Math.fround(K)); return p - floor(p); };
const seaHN = (s, K, n) => floor(Math.fround(seaH(s, K) * n));
const seaQ0 = (x) => { const u = clamp(x, 0, 1); return u * u * u * u * (2.5 + u * (u - 3)) + max(x - 1, 0); };
const seaTurnH = (x) => { const u = clamp(x, 0, 1), u4 = u * u * u * u; return 4 * u4 * (2.5 + u * (u - 3)) - 4 * u4 * u * u * u * (14.2857143 + u * (u * (38.3333333 + u * (3.2727273 * u - 18)) - 37.5)); };
// What the twins of the kinds (phMove, orMove in their files) write, for the scene time in GK[60]: 0..2 the middle
// of the animal, 3..5 the way it heads, 6 how sharply it turns, 7 how fast it is against its pace, 8 the phase of
// its beat, 9 how wide the beat is, 10 mouth or arms, 11 and 12 two angles of its pose, 13 its bank, 14 the metres
// it has beaten for, from 16 on its clocks, 44..47 the way its path goes there and how long its group is.
// seaQaJs: that, as tools/motion.mjs wants it (see there)
const GK = new Float64Array(64);
const seaQaJs = (move) => (a, i, t, o) => {
  GK[60] = t; move(a, i, 0);
  for (let q = 0; q < 6; q++) o[q] = GK[q];
  o[6] = GK[13]; o[7] = GK[8] / TAU; o[8] = GK[9]; o[9] = GK[10]; o[10] = GK[11]; o[11] = GK[12]; o[12] = GK[6]; o[13] = GK[14];
  for (let q = 0; q < 18; q++) o[14 + q] = GK[16 + q];
};
// seaPathG of the shaders: the path of the group at i of the list a, at the scene time GK[60], al metres ahead of
// its middle, into SK. Gives how many points along it that is, counted from the scene time 0
const seaAtG = (a, i, al) => {
  const pn = a[i + 1], h = a[i + 2], u = (a[i + 5] < 0 ? -1 : 1) * (GK[60] * round(abs(a[i + 5]) / h * 4096) / 4096 + al / h) + a[i + 3];
  const rn = floor(u / pn), o = a[i] | 0;
  SK[9] = u - pn * rn; seaAt(o, pn | 0);
  const k = min(floor(SK[9]), pn - 1), f = SK[9] - k;
  for (let e = 0, q = (o + k) * 2; e < 2; e++, q++) SK[12 + e] = SEA_Q[q] + (SEA_Q[q + 2] - SEA_Q[q]) * f + rn * SEA_Q[(o + pn) * 2 + e];
  return u;
};
// one animal of a group as a line of the zoo (from its tail to its nose, into ZP), at the scene time F[TIME]: the
// one at `first` of the kind's own list. move: its twin. Gives its length. (For tools/turntable.mjs, qaOne)
const seaOne = (move, kind, first) => (a, i) => {
  const d = kind.data, j = first(a, i) * 8, z = d[j + 6]; GK[60] = F[TIME]; move(d, j, 0);
  for (let q = 0; q < 3; q++) { ZP[q] = GK[q] - 0.5 * z * GK[3 + q]; ZP[3 + q] = z * GK[3 + q]; } ZP[7] = 0.5 * z;
  return z;
};
// every step-th of the first n animals of a kind, as a list of their own: the ones the checks follow
const seaPick = (d, n, step) => { const o = []; for (let j = 0; j < n; j += step) for (let q = 0; q < 8; q++) o.push(d[j * 8 + q]); return new Float32Array(o); };
// where a path begins and how it is counted, as the first four numbers of an instance: a group starts at a whole
// point (part: how far round the path, 0 to 1), and its pace is a whole number of 4096ths of a point a second, the
// one nearest to v (seaPathG in S_SEA says why)
const seaOnPoint = (w, part) => [w.o, w.n, w.h, round(part * w.n) % w.n];
const seaPace = (w, v) => Math.fround(round(v / Math.fround(w.h) * 4096) / 4096 * Math.fround(w.h));
// for tools/motion.mjs --map: every path of SEA_WAYS by its kind, as points [x, z, y]
const qaPaths = () => ({
  ways: Object.entries(SEA_WAYS).map(([name, ws]) => ({ name, ways: ws.map((w) => Array.from({ length: w.n }, (_, k) => [w.P[k * 4], w.P[k * 4 + 2], w.P[k * 4 + 1]])) })),
  rings: [], views: ERA.views.map((v) => [v[0], v[2]]),
});

// ---------------------------------------------------------------- the compound eye of a sea scorpion
// One eye for every kind that has one (step 5 of docs/briefs/silurian-plan.md). The eye is part of the shell, not
// a piece laid on it: the mesh of the animal raises a low dome out of the shell's own surface, and the shader
// says what is eye from where a place lies in the plane of the eye (seaEyeR, here and in S_SEA: change one, change
// the other), never from a part of the mesh. So there is no seam, no rim and no line where eye and shell meet.
// seaEyeR: where a place is in the eye, 0 at its middle and 1 on its outline. u along the eye and v across it, in
// half axes of the eye; k bends the oval to a kidney, with its hollow side toward -v.
// seaEyeH: how high the dome stands at r, as a part of its full height: evenly curved from its top down, and it
// leaves the shell with no slope. Its foot lies in the shell, outside the outline of the eye (at r = 1.3): the
// shell itself rises to the eye, and the tone changes on the way up
const seaEyeR = (u, v, k) => hypot(u, v + k * (u * u - 0.35));
const seaEyeH = (r) => { const q = max(1 - r * r, 0); return q * q; };
// An eye E of a kind, for its right side (the left is its mirror): eye its middle on the shell, ea and eb the two
// ways along the shell there (along the eye and across it), en the way out of it; eA and eB its half axes, eK how
// far it is bent, eH how far it bulges. seaEyeAt sets the first four for the place t, f of a shell S(t, f) (dt,
// df: how far to either side the ways are measured); seaEyeLift gives a point P of the shell with the dome on it
const seaEyeAt = (E, S, t, f, dt, df) => {
  const A = S(t + dt, f), B = S(t - dt, f), C = S(t, f + df), D = S(t, f - df), un = (v) => { const l = hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const a = un([A[0] - B[0], A[1] - B[1], A[2] - B[2]]), F = [C[0] - D[0], C[1] - D[1], C[2] - D[2]], d = F[0] * a[0] + F[1] * a[1] + F[2] * a[2], b = un(F.map((v, q) => v - a[q] * d));
  E.eye = S(t, f); E.ea = a; E.eb = b; E.en = [b[1] * a[2] - b[2] * a[1], b[2] * a[0] - b[0] * a[2], b[0] * a[1] - b[1] * a[0]];
};
const seaEyeLift = (P, E) => {
  const sx = P[0] < 0 ? -1 : 1, dx = P[0] * sx - E.eye[0], dy = P[1] - E.eye[1], dz = P[2] - E.eye[2];
  if (abs(dx * E.en[0] + dy * E.en[1] + dz * E.en[2]) > 0.012) return P;
  const h = E.eH * seaEyeH(seaEyeR((dx * E.ea[0] + dy * E.ea[1] + dz * E.ea[2]) / E.eA, (dx * E.eb[0] + dy * E.eb[1] + dz * E.eb[2]) / E.eB, E.eK) / 1.3);
  return h > 0 ? [P[0] + E.en[0] * h * sx, P[1] + E.en[1] * h, P[2] + E.en[2] * h] : P;
};

// ---------------------------------------------------------------- shaders
// What all animals share comes first, with the first kind in world.js. The paths and the clocks are the
// Devonian's (see its swimmers.js for the reasons), with the room as the fourth number of a point. dodge,
// skinRelief, skinWet, skinTone, skinLive and eyeIris are the Ordovician's
const S_SEA = /*wgsl*/`
// where the swimmers swim: the points of seaRoute (see there), one path after the other. w: the room there
const SEA_P = array<vec4f, ${SEA_P.length / 4}>(${Array.from({ length: SEA_P.length / 4 }, (_, k) => 'vec4f(' + Array.from(SEA_P.subarray(k * 4, k * 4 + 4), (v) => +v.toFixed(2)).join(',') + ')').join(',')});
// a path at a point: its place p, the way it goes there d (by points) and how it bends c (twice by points), and
// in r the room there and how it changes (by points), in w how far the path has turned to its left and upwards,
// weighed with the room (SEA_Q, see there), counted from the time 0, and in u at which point of the path it is (0 to
// pn) and in which round
const SEA_Q = array<f32, ${SEA_Q.length}>(${Array.from(SEA_Q, (v) => +v.toFixed(3)).join(',')});
struct SeaAt { p: vec3f, d: vec3f, c: vec3f, r: vec2f, w: vec2f, u: vec2f }
// The path of one of a group, counted in points, not in rounds: so its place stays exact to a hundredth of a
// millimetre however long it has swum. o, pn: where the path begins in SEA_P and how many points it has; h: the
// metres from one point to the next; v0, dr: its pace and its way round; at: the point at which its group is at
// time 0 (a whole number); al: the metres it is ahead of that. The pace is a whole number of 4096ths of a point a
// second (world.js sets it so): seaTurns keeps the part of a point exact, and the whole points need no more than
// a plain product
fn seaPathG(o: i32, pn: f32, h: f32, v0: f32, dr: f32, at: f32, al: f32, t: f32) -> SeaAt {
  let kp = round(v0 / h * 4096.) / 4096.; let fg = seaTurns(t, kp, 4096.);
  let x = dr * (fg + al / h); let kx = floor(x); let k = dr * round(t * kp - fg) + kx + at;
  let rn = floor((k + .5) / pn); let j = o + i32(k - pn * rn);
  var r = seaPathF(j, x - kx);
  let e = (o + i32(pn)) * 2;
  r.w = mix(vec2f(SEA_Q[j * 2], SEA_Q[j * 2 + 1]), vec2f(SEA_Q[j * 2 + 2], SEA_Q[j * 2 + 3]), x - kx) + rn * vec2f(SEA_Q[e], SEA_Q[e + 1]);
  r.u = vec2f(k - pn * rn + x - kx, rn);
  return r;
}
// (the piece of the path that begins at the point j of SEA_P, at f of the way to the next point: a uniform cubic
// B-spline over the points, so none of these ever jumps. Counted from B: the differences are a few metres, so
// nothing of the place is lost to rounding)
fn seaPathF(j: i32, f: f32) -> SeaAt {
  let e = 1. - f;
  let A = SEA_P[j]; let B = SEA_P[j + 1]; let C = SEA_P[j + 2]; let D = SEA_P[j + 3];
  var r: SeaAt;
  let q = B + (e * e * e * (A - B) + (3. * (f + f * f - f * f * f) + 1.) * (C - B) + f * f * f * (D - B)) / 6.;
  let d = .5 * ((3. * f * f - 4. * f) * B + (2. * f + 1. - 3. * f * f) * C + f * f * D - e * e * A);
  r.p = q.xyz; r.d = d.xyz; r.r = vec2f(q.w, d.w);
  r.c = e * A.xyz + (3. * f - 2.) * B.xyz + (1. - 3. * f) * C.xyz + f * D.xyz;
  return r;
}
// seaScat: a number from 0 to 1 for event k of the animal with seed s, scattered. Small numbers only, so it
// gives the same in f32 as in the f64 of the zoo
fn seaScat(k: f32, s: f32) -> f32 { return fract(.618034 * k + .37 * sin(2.3 * k + 9. * s) + 3.1 * s); }
// a step from 0 to 1 over x = 0 to 1 that starts and ends without a bend, for a swerve: the way an animal turns
// must not jump. seaQ1: its slope. seaQ0: its integral
fn seaQ(x0: f32) -> f32 { let x = sat(x0); return x * x * x * (10. + x * (6. * x - 15.)); }
fn seaQ1(x0: f32) -> f32 { let x = sat(x0); return 30. * x * x * (1. - x) * (1. - x); }
fn seaQ0(x: f32) -> f32 { let u = sat(x); return u * u * u * u * (2.5 + u * (u - 3.)) + max(x - 1., 0.); }
// fract(t * k): how far into its turn something is that turns k times a second (the beat of a tail, the round of
// a path), kept exact for hours. A float has 7 digits, and after half an hour t * k has used up four of them: the
// tail would shiver. So the whole seconds are multiplied with the first bits of k apart, where nothing is lost,
// and only what is left over is rounded. Q: a power of two with k * Q below 1024
fn seaTurns(t: f32, k: f32, Q: f32) -> f32 {
  let tH = floor(t); let kH = floor(k * Q) / Q;
  return fract(fract(tH * kH) + fract(tH * (k - kH)) + (t - tH) * k);
}
// seaH: a number from 0 to 1 from a seed (never hs(): its sine is not the same in the zoo). seaTurnH: the
// integral of 1 - (1 - 2 seaQ)^2: how much way a swerve from one side to the other loses (0.4329 in all)
fn seaH(s: f32, K: f32) -> f32 { return fract(s * K); }
fn seaTurnH(x: f32) -> f32 {
  let u = sat(x); let u4 = u * u * u * u;
  return 4. * u4 * (2.5 + u * (u - 3.)) - 4. * u4 * u * u * u * (14.2857143 + u * (u * (38.3333333 + u * (3.2727273 * u - 18.)) - 37.5));
}
// smoothstep and its slope over a to b, at x
fn seaSS(a: f32, b: f32, x: f32) -> vec2f {
  let u = sat((x - a) / (b - a)); return vec2f(u * u * (3. - 2. * u), 6. * u * (1. - u) / (b - a));
}
// an animal gives way to the viewer: c its place, r how far it keeps off, lv how much of that is level
fn dodge(c: vec3f, r: f32, lv: f32, h: f32) -> vec3f {
  let v = c - g.cam.xyz; let d = length(vec3f(v.x, max(abs(v.y) - h, 0.), v.z));
  return c + normalize(vec3f(v.x + 1e-4, v.y * (1. - lv), v.z)) * (.6 * r * (1. - ss(0., r, d)));
}
fn skinRelief(n: vec3f, wp: vec3f, h: f32) -> vec3f {
  let px = dpdx(wp); let py = dpdy(wp); let r1 = cross(py, n); let r2 = cross(n, px); let det = dot(px, r1);
  return normalize(abs(det) * n - sign(det) * (dpdx(h) * r1 + dpdy(h) * r2));
}
// (the light of something hard and wet, a shell: as skinLive below, the light of the solid things of this era,
// with a gloss gl on the relief and a wet sheen on the smooth form)
fn skinWet(alb: vec3f, n: vec3f, ns: vec3f, wp: vec3f, gl: f32, wet: f32) -> vec3f {
  let V = normalize(g.cam.xyz - wp); let z = zone(wp); let H = normalize(V + g.sun.xyz); let vv = vol(wp);
  // (the shadow is asked along the smooth form: along the relief its edge broke into blocks)
  let E = sunE(wp.y, z) * shadow4(wp + ns * .3);
  let Ec = E * (.10 + mix(vec3f(.33), caus(wp, length(g.cam.xyz - wp)), ss(.1, .45, dot(ns, g.sun.xyz))) * 2.5);
  return alb * (Ec * sat(dot(n, g.sun.xyz)) + amb(wp, n, vv.g, z) + side(wp, n, sat((vv.r - .5) * 2.7), z))
    + E * (pow(sat(dot(n, H)), 40.) * gl + pow(sat(dot(ns, H)), 70.) * wet);
}
// The tone of a living skin at three sizes: large (darker above, paler below, a soft change), middle (uneven
// blotches, lighter and darker, a little warmer and cooler) and fine (a dust of small dark dots, denser in the
// dark blotches). Plain browns and greys only: this is the unevenness every skin has, not a pattern (L5).
// q: the point in the animal's own space, in body lengths or shell widths. dv: 1 on the upper side, -1 below.
// tip: 1 where the dust thins out. sd: the animal's seed, so no two are the same
fn skinTone(alb: vec3f, q: vec3f, dv: f32, tip: f32, sd: f32) -> vec3f {
  var c = alb * (1. - .20 * sat(dv) + .14 * sat(0. - dv));
  let b = fbm(q * 1.9 + vec3f(sd * 23.1), 3) - .5;
  c *= (1. + .45 * b) * vec3f(1. + .12 * b, 1., 1. - .14 * b);
  let dt = ss(.26, .10, wor(q * 14. + vec3f(sd * 31.))) * sat(.55 - 1.4 * b) * (1. - tip);
  c *= 1. - .35 * dt;
  return c;
}
// The light of a living skin. It is the light of the solid things of this era (the engine's fsSolid), so that an
// animal stands in the same water as the reef beside it: the sun with the moving light patches of the floor on
// what faces it, the light of the sky and of the water from the sides, as much of it as the place is open. The
// diffuse light wraps round the form a little. On top of that: light through the thin parts (thin) when they
// stand against the sun, a faint rim in the water's colour, and a broad weak highlight broken by the fine noise
// fnz. gls: a small sharp gloss on the smooth normal, for the ball of an eye alone
fn skinLive(alb: vec3f, n: vec3f, ns: vec3f, wp: vec3f, thin: f32, fnz: f32, gls: f32) -> vec3f {
  let L = g.sun.xyz; let V = normalize(g.cam.xyz - wp); let z = zone(wp); let vv = vol(wp);
  let E = sunE(wp.y, z) * shadow4(wp + n * .3);
  let ca = caus(wp, length(g.cam.xyz - wp));
  let Ec = E * (.10 + mix(vec3f(.33), ca, ss(.1, .45, dot(ns, L))) * 2.5);
  let wr = sat((dot(n, L) + .25) / 1.25);
  var c = alb * (Ec * wr * wr + amb(wp, n, vv.g, z) + side(wp, n, sat((vv.r - .5) * 2.7), z));
  c += Ec * vec3f(.9, .62, .38) * thin * sat(0. - dot(n, L)) * (.35 + .65 * sat(0. - dot(V, L))) * .8;
  c += amb(wp, vec3f(0., 1., 0.), vv.g, z) * pow(1. - sat(dot(ns, V)), 3.5) * .3;
  let H = normalize(V + L);
  c += Ec * (pow(sat(dot(n, H)), 12.) * (.05 + .10 * fnz) + pow(sat(dot(ns, H)), 160.) * gls);
  return c;
}
// The iris and pupil of an eye, painted on the smooth ball from its own normal ns (in the animal's space:
// normalize(op - centre)). ax: the ball's outward axis. pr: the pupil's angular radius in radians. A round black
// pupil, an iris in uneven brown and dull gold with fine lines running outward, darker at its rim
fn eyeIris(ns: vec3f, ax: vec3f, sd: f32, pr: f32) -> vec3f {
  let ca = sat(dot(ns, ax));
  let rr = acos(ca);
  let e1 = normalize(cross(ax, vec3f(0., 0., 1.)));
  let e2 = cross(ax, e1);
  let az = atan2(dot(ns, e2), dot(ns, e1));
  let wob = fbm(vec3f(cos(az) * 2.1, sin(az) * 2.1, sd * 7.), 2);
  let ln = .5 + .5 * sin(az * 44. + wob * 9.);
  var c = mix(vec3f(.21, .13, .07), vec3f(.46, .35, .15), fbm(vec3f(cos(az) * 3.1 + sd * 11., sin(az) * 3.1, rr * 9.), 3));
  c *= .70 + .45 * ln * ss(pr * .8, pr * 1.5, rr);
  c *= 1. - .55 * ss(pr * 2.0, pr * 3.0, rr);
  c = mix(c, vec3f(.012, .010, .008), ss(pr * 1.12, pr * .88, rr));
  return c;
}
// The compound eye of a sea scorpion (see seaEyeR in JavaScript, which is the same). q: the place in the plane of
// the eye, in its half axes; k: how far it is bent to a kidney
fn seaEyeR(q: vec2f, k: f32) -> f32 { return length(vec2f(q.x, q.y + k * (q.x * q.x - .35))); }
// its lenses, packed as a honeycomb one unit apart: 1 at the middle of the lens nearest to p, 0 where three meet
fn seaLens(p: vec2f) -> f32 {
  let s = vec2f(1., 1.7320508);
  let a = (fract(p / s) - .5) * s; let b = (fract(p / s + .5) - .5) * s;
  return 1. - 3. * min(dot(a, a), dot(b, b));
}
// The tone of the eye. alb: the tone of the shell at the place; e: how much of the place is eye (it passes into
// the shell over the outer fifth of the eye: no line); lens from seaLens; fl: how much of the lenses shows (0
// where they are finer than a pixel); nz: a slow noise. No colour of such an eye is known: dark, as the eye of a
// horseshoe crab, with a little of the animal's own brown in it, each lens a shade lighter than the seam round it
fn seaEyeTone(alb: vec3f, e: f32, lens: f32, fl: f32, nz: f32) -> vec3f {
  let c = (vec3f(.064, .055, .044) + alb * .10) * (.85 + .3 * nz) * mix(1., .66 + .56 * lens, fl);
  return mix(alb, c, e);
}
// The light on its dome, on top of the light of the skin: the surface of the eye is smooth and wet where the
// shell is matte, so the sun lies on it as one soft highlight, and the bright water above as a broad sheen on
// what of the dome faces up. Both move over the dome with the eye of the viewer: that is what makes a dome of it
// and not a hole. From near, every lens carries its own share of it
fn seaEyeShine(ns: vec3f, wp: vec3f, lens: f32, fl: f32) -> vec3f {
  let V = normalize(g.cam.xyz - wp); let z = zone(wp); let vv = vol(wp);
  let E = sunE(wp.y, z) * shadow4(wp + ns * .3);
  let H = normalize(V + g.sun.xyz); let R = reflect(0. - V, ns);
  let au = amb(wp, vec3f(0., 1., 0.), vv.g, z);
  // (less the better part of the pale rim that skinLive lays on every form seen edge on: on so dark a thing it
  // would be all there is to see, and the eye a pale patch from above)
  // (and the dome is not stone: some of the sun goes on round it, so light passes into shade over a wide part of
  // it and not at a line)
  let nl = dot(ns, g.sun.xyz);
  return (E * (pow(sat(dot(ns, H)), 120.) * .22) + au * (pow(sat(R.y), 3.) * .12)) * mix(1., .5 + 1.0 * lens, fl)
    + E * vec3f(.030, .027, .022) * (sat((nl + .7) / 1.7) - sat(nl)) - au * (pow(1. - sat(dot(ns, V)), 3.5) * .08);
}
`;

// ---------------------------------------------------------------- where they are, for the zoo
// The zoo functions of the animals repeat the paths of their vertex shaders: change one, change the other. Each
// writes the place of the animal at i in its list into ZP, for the scene time F[TIME]. They run in every frame
// and allocate nothing: no float is handed to a function. dodge of the shaders, for the place in ZP: how far the
// animal reaches up and down from its middle is in ZH[0], its own part of r in ZH[1]; r adds twice the near
// plane, as in the shaders
const ZH = new Float64Array(2);
const zooDodge = (lv) => {
  const r = ZH[1] + 2 * NEAR * F[PS];
  const vx = ZP[0] - F[CX], vy = ZP[1] - F[CY], vz = ZP[2] - F[CZ], ay = (vy < 0 ? -vy : vy) - ZH[0], by = ay > 0 ? ay : 0, d = sqrt(vx * vx + by * by + vz * vz);
  if (d >= r) return;
  const wy = vy * (1 - lv), q = d / r, k = 0.6 * r * (1 - q * q * (3 - 2 * q)) / (sqrt(vx * vx + wy * wy + vz * vz) + 1e-4);
  ZP[0] += vx * k; ZP[1] += wy * k; ZP[2] += vz * k;
};
