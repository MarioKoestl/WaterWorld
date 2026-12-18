// ============================================================================
// devonian: Dunkleosteus
// ============================================================================
// The top hunter of its sea: typical adults 3.0 to 3.4 m, the largest about 4.1 m. Its mesh, its shaders and, for the
// zoo, where it is at a time. world.js lists it as a kind and gives it its instances. What it shares with the other
// animals of this era is in swimmers.js. Version 3 (docs/briefs/qa/devonian.md, section D): body and fins as before,
// the head built new, the fragment shader written new, the strike and the swimming reworked. D-2 of that file: the
// mouth one funnel, the blades grown out of the edges of the jaws, the gill opening under the edge of the cheek, a
// simpler mesh for far ones (meshDunkleosteus(1); world.js draws it beyond 15 m). D-3: the head built from its skull
// outward, measured off Fig. 3C of E2024: head shield, cheek plate and lower jaw as three pieces, the hooks of the
// upper jaw and the fangs of the lower as solids, no lips, the mouth a few degrees open. D-8: the mouth shut at rest.
// The front plates of the upper jaw are plates that wrap the snout, each with its point as a corner of its outline; the
// lower jaw as wide as the skull over it, its plates coming up inside the upper ones as the blades of shears do.

// The mesh is one unit long, nose at +z, y up. s is the distance from the snout in body lengths: z = 0.5 - s.
//
// aux (what a vertex is; the shaders read it). Head and trunk share no vertex: the head lifts. Above their joint,
// high on the side, their rims lie on each other; below it the gill opening is between them
//    0      skin of the trunk and the tail. Armour or naked skin is decided per pixel from the place on the body
//    0.10   skin of the head shield: moves with the head
//    0.25   skin of the lower jaw and the throat: moves with the head, and in front of the jaw joint with the jaw
//    0.40   the keels of the tail stalk
//    0.41 to 0.535   fins: (52 + 16 c) / 127, where c runs from the front edge of the fin (0) to its rear edge (1).
//           finSkin of S_SEA needs it for the thin, uneven rear edge (qa/devonian.md, T1b)
//    0.55 to 0.62    pelvic and anal fins, the same: (70 + 9 c) / 127
//    0.65 to 1   the gill opening: skin that goes in under the rear edge of the cheek (1) and comes out again to the
//           front rim of the trunk shield (0.65). From 0.70 to 0.95 the number says how far a vertex goes with the
//           head, so the opening is pulled wide when the head lifts. Above 0.95: the under side of the cheek's edge
//   -0.25   inside of the mouth, upper half (moves with the head)
//   -0.40   inside of the mouth, lower half (moves with the jaw)
//   -0.55   blades and plates of the upper jaw (move with the head). A blade has no vertices of its own at its foot:
//   -0.70   blades and points of the lower jaw (move with the jaw)   it begins at the vertices of the edge of the skin
//           and ends at those of the inside of the mouth. The front plates of the upper jaw are solids (D-8)
//   -0.85   the ring of bone in the eye socket
//   -1      the eye ball
function meshDunkleosteus(far = 0) {
  const m = new Mesh();
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const gs = (x, w) => exp(-(x / w) * (x / w));                              // a bump of width w
  const sp = (x, k) => 0.5 * (x + sqrt(x * x + k * k));                      // max(x, 0), rounded
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const pos = (i) => [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]];
  // a band of faces between two rows of vertices
  const band = (A, B, flip) => { for (let k = 0; k < A.length - 1; k++) flip ? m.quad(A[k], B[k], B[k + 1], A[k + 1]) : m.quad(A[k], A[k + 1], B[k + 1], B[k]); };
  const A_HEAD = 13 / 127, A_JAW = 32 / 127, A_WT = 83 / 127, A_W0 = 89 / 127, A_W1 = 121 / 127, A_WH = 1;

  // ---------------------------------------------------------------- the body: stations from snout to tail stalk
  // [s, back (y of the top), belly (y of the bottom), half width, roundness, height of the widest place]
  // roundness 2 is an ellipse, more is boxier. The widest place: 0 at the belly, 1 at the back.
  // Back and belly are measured off the life reconstruction of E2024 (Fig. 4, in pixels, body length 669 px): the head
  // sits low, the back rises to a hump at 0.39 where the dorsal fin begins, the belly is nearly level as far as 0.36
  // and then rises steeply, so that the tail stalk lies above the middle of the body. Deepest 0.285 (E2024 text: 0.25
  // to 0.28, the large specimen 0.28 to 0.30). Widths: from depth / width 1.25 (E2024: 1.21 to 1.29) at the deepest
  // place, estimated elsewhere. The lower jaw is drawn shut here (Fig. 4 shows it open by about 20 degrees).
  // The head (s below 0.19) is measured off the skull of Fig. 3C instead (qa/devonian.md, D-3; the table of the
  // measures is in docs/research/devonian/dunkleosteus.md): a steep forehead over a blunt snout that is only 0.02 deep
  // at its tip, and under it the lower jaw as a block of its own. Widths of the head: estimated, no view from the
  // front or from above in the paper
  const ST = [
    [0.000, 0.019, -0.040, 0.030, 2.6, 0.50],
    [0.012, 0.026, -0.047, 0.043, 2.7, 0.50],
    [0.025, 0.037, -0.061, 0.057, 2.9, 0.50],
    [0.050, 0.055, -0.083, 0.074, 3.1, 0.48],
    [0.080, 0.069, -0.104, 0.086, 3.2, 0.46],
    [0.110, 0.079, -0.120, 0.094, 3.2, 0.45],
    [0.150, 0.088, -0.137, 0.100, 3.1, 0.44],
    [0.190, 0.094, -0.143, 0.104, 3.0, 0.43],
    [0.215, 0.106, -0.145, 0.107, 2.6, 0.42],
    [0.240, 0.118, -0.146, 0.109, 2.5, 0.42],
    [0.270, 0.129, -0.147, 0.111, 2.5, 0.42],
    [0.330, 0.138, -0.148, 0.113, 2.4, 0.42],
    [0.390, 0.1435, -0.139, 0.111, 2.3, 0.43],
    [0.450, 0.138, -0.122, 0.103, 2.2, 0.45],
    [0.520, 0.122, -0.103, 0.089, 2.1, 0.48],
    [0.600, 0.100, -0.062, 0.070, 2.0, 0.50],
    [0.680, 0.081, -0.019, 0.050, 2.0, 0.50],
    [0.750, 0.064, -0.002, 0.032, 2.0, 0.50],
    [0.790, 0.062, 0.000, 0.022, 2.0, 0.50],
    [0.830, 0.066, 0.004, 0.010, 2.0, 0.50],
    [0.860, 0.070, 0.010, 0.004, 2.0, 0.50],
  ];
  // the five numbers of a station at any s, rounded off between the stations
  const at = (s) => {
    let i = 0; while (i < ST.length - 2 && ST[i + 1][0] <= s) i++;
    const a = ST[max(i - 1, 0)], b = ST[i], c = ST[i + 1], d = ST[min(i + 2, ST.length - 1)], h = c[0] - b[0], u = clamp((s - b[0]) / h, 0, 1), o = [];
    for (let q = 1; q < 6; q++) {
      const m1 = (c[q] - a[q]) / (c[0] - a[0]) * h, m2 = (d[q] - b[q]) / (d[0] - b[0]) * h;
      o.push((2 * u * u * u - 3 * u * u + 1) * b[q] + (u * u * u - 2 * u * u + u) * m1 + (3 * u * u - 2 * u * u * u) * c[q] + (u * u * u - u * u) * m2);
    }
    return o;
  };

  // ---------------------------------------------------------------- the lines of the head (the shader has the same)
  // Measured off Fig. 3C of E2024 (scale bar 50 cm = 175.5 px, the fish 3.4 m long, so 1 px = 0.00084 body lengths;
  // the tip of the snout at y 0.012). The lower edge of the skull runs straight from under the snout (s 0.012,
  // y 0.003) back and down to the lower corner of the cheek plate (0.094, -0.066), at 39 degrees: that is the line of
  // the mouth, and it goes on to the joint of the jaw (here at s 0.118; the lower jaw is 46 cm long in the figure).
  // The eye: its middle 12 cm behind the tip of the snout (s 0.036) and 10 cm under the roof, 0.024 across (E2024
  // text: orbit 8.1 cm in a fish of 3.4 m; the ring in the figure measures 7.0 cm). The gill cleft from the joint of
  // the skull (s 0.19, y 0.05) down and forward behind the cheek
  const S_C = 0.090, S_J = 0.118, S_CL = 0.193, CAP = 0.010, EYE_S = 0.036, EYE_Y = 0.019;
  const mouthY = (s) => 0.0105 - 0.79 * clamp(s, 0, S_J) - 0.005 * (1 - sm(0, 0.012, s));   // the lower edge of the skull, from the side
  const jawY = mouthY;                                                       // (behind the joint of the jaw: the lower edge of the cheek)
  // The lower jaw is a piece of its own. It ends in front a little behind the snout (the hooks of the upper jaw hang
  // down in front of it: its rings are set back by jawF, 0.0055 in front: D-8), it is narrower than the skull by 0.008 and more on each side (the
  // edge of the cheek stands out over it), blunt and round in front, and its skin ends lower than the edge of the
  // skull, at a gum: between the two is its bare cutting bone (gum(s) tall). jawX: by how much a ring of the skin is
  // narrower where it is of the lower jaw
  const JF0 = 0.0055, jawF = (s) => -JF0 * (1 - sm(0, 0.07, s));
  // (D-8: the lower jaw is as wide as the skull over it, less the thickness of the upper blades, so that its plates
  // come up inside them as the inner blade of shears; blunt in front as the snout is, behind the front plates of the upper jaw. The
  // skeletal drawing from the front named in qa/devonian.md, D-6, has it more than half as wide as the head. JIN: by how
  // much narrower than the body it is, chosen so that the blades pass each other with 0.002 between them. jawHalf:
  // half its width where it is, at s. D-4, 3, a narrow V, is withdrawn)
  const JIN = (sA) => (0.0058 + 0.0020 * sm(0.060, 0.085, sA)) * (1 - sm(0.086, S_J, sA));
  const jawHalf = (sA) => at(sA)[2] - JIN(sA);
  const jawX = (s) => {
    const sA = s - jawF(s), u = (sA - JF0) / 0.008, c = u < 1 ? pow(max(1 - pow(1 - u, 2.6), 0), 1 / 2.6) : 1;
    return jawHalf(sA) * c / (at(s)[2] * cap(s));
  };
  // The skin of the lower jaw ends below the line of the mouth by gumT (at sA, where it is). What stands on it is the
  // lower plate, bare bone: a deep blade as in Fig. 3C (there 9 cm deep at the front, 0.027), 0.030 from the line of
  // the mouth along the front half of the jaw and running out to nothing at 0.075 (its rear part is thin: Lebedev and
  // others 2023); 0.039 round the front, where the points of the upper plates pass its edge when the mouth opens. The
  // shader has the same
  const gumT = (sA) => 0.030 * (1 - sm(0.040, 0.075, sA)) + 0.009 * (1 - sm(0.0095, 0.030, sA));
  const jawTop = (s) => { const sA = s - jawF(s); return mouthY(sA) - gumT(sA); };
  const cleftS = (y) => S_CL - 0.55 * sp(-0.012 - y, 0.012) - 0.10 * sp(y - 0.045, 0.012);
  // The gill cleft (qa/devonian.md, D-2, 4). Head shield and trunk shield meet at their joint high on the side: from
  // there up, over the back, there is no cleft at all (tight = 1). From there down the rear edge of the cheek lies
  // over the opening like a gill cover, and the opening is widest low on the side (low = 1)
  const tight = (y) => sm(0.026, 0.052, y), low = (y) => sm(0.015, -0.045, y) * (1 - 0.6 * sm(-0.105, -0.140, y));
  // the rear rim of the trunk shield on the flank: a curve along the plates (Fig. 4), the plate of the back longest
  const rimS = (y) => 0.222 + 0.56 * (y + 0.10) + 0.030 * sm(0.09, 0.14, y) - 0.008 * sin(PI * clamp((y + 0.08) / 0.16, 0, 1)) + 0.004 * sin(y * 90);
  // where the plates of the armour are, at s and height y, on the head (hd) or the trunk: the head shield above the
  // lips and the jaw, the trunk shield to its rear rim, the plate of the belly to 0.47
  const armour = (s, y, hd) => {
    if (hd) return sm(0.004, 0.012, s) * sm(-0.002, 0.004, y - jawY(s));
    const [T, B] = at(s), v = clamp((y - B) / (T - B), 0, 1);
    return max(sm(0, 0.006, rimS(y) - s), (1 - sm(0.45, 0.48, s)) * (1 - sm(0.085, 0.125, v + 0.02 * sin(s * 40))));
  };
  // The forms of the head and the armour: how far the skin stands out (+) or is sunk (-) at s and height y. ax: how far
  // from the middle. The head is built from its bones outward (D-3): the skin lies thinly over three pieces, and each
  // keeps its outline. The head shield: its roof stands out over the cheek along a ridge that runs from the brow back
  // to the joint. The cheek plate under and behind the eye: set in under that ridge, swelling in its middle, its lower
  // edge a thick rim of bone that stands out over the lower jaw. The lower jaw: a bar with an upper edge under the
  // gum, a hollow flank and a strong lower edge, a chin in front and the muscle at its joint. No lips. Besides: the
  // orbit with a fold of skin over its upper edge, the crest of the nape, the rear edge of the cheek over the gill
  // opening, the keel of the plate of the back
  const ridgeY = (s) => 0.036 + 0.010 * sm(0.03, 0.09, s) - 0.004 * sm(0.12, 0.19, s);
  const feat = (s, y, ax, hd, side) => {
    const g = cleftS(y), arm = armour(s, y, hd);
    let d = 0.0040 * arm;                                                    // the plates stand out by their thickness
    if (!hd) {
      if (y > 0.05) d += 0.0035 * gs(ax, 0.010) * sm(0.20, 0.24, s) * (1 - sm(0.34, 0.39, s));
      return d;
    }
    const my = jawY(s), B = at(s)[1];
    if (side > 0 || (!side && y > my - 0.004)) {
      const yR = ridgeY(s), de = hypot(s - EYE_S, y - EYE_Y);
      d += 0.0055 * sm(yR - 0.009, yR, y) * sm(0.030, 0.052, s);
      d += 0.0026 * gs(y - yR, 0.0065) * sm(0.022, 0.042, s) * (1 - 0.5 * sm(0.12, 0.18, s));
      d += 0.0042 * gs(s - EYE_S - 0.002, 0.020) * gs(y - EYE_Y - 0.0175, 0.0065);
      // the cheek plate: a field that stands out a little, with a low step all round it (D-4, 9), swelling in its middle
      const wv = 0.003 * sin(s * 95 + 1), cp = sm(0.040 + wv, 0.052 + wv, s) * sm(g - 0.012, g - 0.026, s) * sm(my + 0.006, my + 0.014, y) * sm(yR - 0.008 + wv, yR - 0.017 + wv, y);
      d += 0.0026 * cp + 0.0022 * exp(-pow((s - 0.088) / 0.040, 2) - pow((y - my - 0.046) / 0.030, 2));
      d += 0.0045 * gs(y - my - 0.0050, 0.0055) * sm(0.006, 0.020, s) * sm(S_J + 0.020, S_J - 0.010, s);
      d += -0.0046 * gs(de, 0.0110) + 0.0042 * gs(de - 0.0168, 0.0046);
      d += 0.0032 * gs(de - 0.0132, 0.0036) * sm(-0.35, 0.55, (y - EYE_Y) / max(de, 1e-4));
      d += 0.0015 * gs(s - 0.010, 0.007) * gs(y - 0.017, 0.007);
      d += 0.0022 * gs(ax - 0.0125, 0.0075) * gs(y - my - 0.003, 0.0045) * sm(0.006, 0.002, s);     // the gum over the roots of the hooks
    } else {
      const jt = jawTop(s), jb = sm(S_J, S_J - 0.030, s);
      // the bone of the jaw stands out of the skin, from the gum down to its lower edge: a step, and under it the skin
      // of the throat (D-4, 8: the jaw is a block)
      const yb = B + 0.011 + 0.004 * sm(0.03, 0.08, s), jf = sm(0.008, 0.022, s) * jb;
      d += 0.0026 * gs(jt - y - 0.005, 0.0055) * jb;
      d += (0.0065 * sm(yb - 0.004, yb + 0.003, y) + 0.0025 * gs(y - yb - 0.004, 0.005)) * jf;
      d += 0.0045 * gs(s - 0.100, 0.020) * gs(y - my + 0.022, 0.014);
      d += 0.0030 * gs(s - 0.016, 0.012) * gs(y - B - 0.014, 0.012);
    }
    if (y > 0.04) d += 0.0030 * gs(ax, 0.012) * sm(0.10, 0.16, s) * sm(g - 0.004, g - 0.030, s);
    d += 0.0014 * sm(g - 0.020, g - 0.003, s) * arm * (1 - tight(y));        // the rear edge of the cheek: a lip over the opening
    return d;
  };
  // a point on the skin: s along the body, a around it (0 the right flank, PI / 2 the back). hd: of the head or of the
  // trunk (without it: by the side of the cleft it is on)
  const cap = (s) => s < CAP ? pow(max(1 - pow(1 - s / CAP, 2.2), 0), 1 / 2.2) : 1;
  const skin = (s, a, hd, side = 0) => {
    const [T, B, W, n, q] = at(s), ym = B + (T - B) * q, c = cos(a), sn = sin(a);
    let x = W * (c < 0 ? -1 : 1) * pow(abs(c), 2 / n), y = sn >= 0 ? ym + (T - ym) * pow(sn, 2 / n) : ym - (ym - B) * pow(-sn, 2 / n);
    const d = feat(s, y, abs(x), hd === undefined ? s < cleftS(y) : hd, side), r = hypot(x, y - ym) || 1; x += x / r * d; y += (y - ym) / r * d;
    // the tip of the snout, and that of the chin: blunt, rounded off to the middle of its lower (upper) edge
    const f = cap(s), y0 = side < 0 ? jawTop(0) : mouthY(0);
    return [x * f, y0 + (y - y0) * f, 0.5 - s];
  };
  // the angle at which the right flank is at height y
  const angY = (s, y) => { let lo = -PI / 2, hi = PI / 2; for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; skin(s, mid)[1] < y ? lo = mid : hi = mid; } return (lo + hi) / 2; };
  // the right flank at s and height y, moved in by `inset`
  const flank = (s, y, inset = 0) => { const p = skin(s, angY(s, y)); return [p[0] - inset, p[1], p[2]]; };
  // which way is out, level, at the skin (right flank)
  const outAt = (s, a0, side = 0) => {
    const a = a0 + 0.05 * side, e = 1e-3, n = crs(sub(skin(s, a + e), skin(s, a - e)), sub(skin(s + e, a), skin(max(s - e, 1e-4), a)));
    const o = nrm([n[0], 0, n[2]]); return o[0] < 0 ? [-o[0], 0, -o[2]] : o;
  };

  // ---------------------------------------------------------------- the blades of the jaws: their measures
  // Dunkleosteus had no teeth. Its jaws carry plates of bone with cutting edges (E2024, Fig. 3C; measured there, for
  // a fish of 3.4 m). Above, on each side: the front one (ASG) hangs from the very tip of the snout as a long hook,
  // 16 cm (0.047), 5 cm wide at its root and thick there; behind it the second (PSG), a blade 14 cm long that hangs
  // 3.6 cm below the edge of the cheek. Below, on each side, one bar (IG): at its front a fang that points up, then a
  // deep notch, a second cusp, a jagged edge and a rear peak; bare bone from the fang back to the middle of the jaw
  // (Fig. 4), then the gum. Shut, the fang stands behind the hook, and the upper blades pass outside the lower ones.
  // (D-8: where the points stand across the jaw is now read off the skeletal drawing from the front, see plateY.) The paper
  // has no view from the front. No lips: the skin ends in a low gum at the root of each blade (D-3).
  // The front plates of the upper jaw are solids of their own (below, after the gullet). The blades behind them
  // are not parts of their own: between the edge of the skin and the edge of the roof or the floor of the mouth the
  // surface rises to the cutting edge and comes down again, and those two vertices are its foot
  const capF = (s) => 0.8 + 0.2 * cap(s);
  // (D-8; the shader has the three functions below too: dunkHU, dunkPlateY, dunkLowTop. Change one, change the other)
  // How far the upper blade hangs below the edge of the skull at s (the second plate, PSG, and what follows it to the
  // corner of the mouth: D-7, 1 and 3; its height an estimate). Between the front plate and it the edge is high: the
  // notch of Fig. 3C, in which the point of the lower plate stands
  const hU = (s) => 0.0060 + 0.0075 * sm(0.0085, 0.0180, s) * (1 - 0.55 * sm(0.045, 0.085, s));
  // The lower edge of a front plate of the upper jaw (ASG) seen from the front: its height at x from the middle. Two
  // broad plates that meet at the middle, each with ONE point (D-8, round 2: the small second point of the drawing
  // from the front read as a tooth of its own and is left out; what the brief calls the notch in the outline is the
  // notch behind the point, as in Fig. 3C). Between the two points the edge is plain, at -0.018 to -0.019. The point
  // is the outer lower corner of the plate: at x 0.0206 the outline comes down to -0.044, in one straight line from
  // the notch behind it (at PLX, where the plate ends 0.006 below the edge of the skull), and goes up again as
  // straight to the plain edge at x 0.012. No shoulder. The plate reaches round the blunt snout to x 0.038 (so from
  // the side it is 0.010 from front to rear: Fig. 3C has 0.0145 at its root; widths read off the drawing by eye, an
  // estimate). The left one has lost the last 0.0035 of its point
  const PLX = 0.0380;
  const plateY = (x, sx) => {
    const base = -0.018 - 0.001 * sm(0, 0.012, x) + (x >= 0.0206 ? 1 : 0);
    const line = 2.907 * max(0.0206 - x, 0) + 2.356 * max(x - 0.0206, 0) - 0.044;
    return max(min(base, line, -0.0030), sx > 0 ? -0.044 : -0.0405);
  };
  // The upper edge of the lower plate (IG), at x from the middle and at s: one clean shearing edge. Round the front it
  // lies behind the front plates of the upper jaw and 0.010 above their lower edge, so nobody looks in between the
  // two: high between the two points of the upper plates, low behind each of them (that point passes it when the
  // mouth opens). At the corner of the jaw it rises into its own point, which stands in the notch behind the upper
  // point as the two halves of a beak (Fig. 3C; it cannot be higher than the roof of the mouth, so it is lower than
  // drawn there). Behind it the edge runs 0.008 above the lower edge of the upper blade, inside it
  const lowTop = (x, sT) => mix(min(plateY(x, 1) + 0.0100, mix(-0.0110 - 0.0030 * sm(0.006, 0, x), 0.0000, sm(0.028, 0.038, x))),
    min(mouthY(sT) - hU(sT) + 0.0080, mouthY(sT) + 0.0020), sm(0.036, 0.041, x));
  // how thick a blade is at its foot: nothing at the corner of the mouth
  const footT = (s, up) => capF(s) * (up ? 0.0040 : 0.0095 - 0.0045 * sm(0.055, 0.075, s)) * (0.04 + 0.96 * sm(0.0875, 0.076, s));

  // ---------------------------------------------------------------- the rings of the skin
  // A ring is not a flat cut through the body: its place g along the body is shifted by the height, so that one ring
  // lies exactly in the gill cleft (which runs down and FORWARD), and the rings before and behind it follow. There the
  // skin ends: the head shield has a rear rim and the trunk shield a front rim. Above their joint the two rims lie on
  // each other (no cleft over the back), below it the opening is between them.
  // Each ring is an upper arc (MU steps, from the right corner of the mouth over the back to the left) and a lower arc
  // (ML steps, back under the belly). They part at the line of the mouth, and behind it at the lower edge of the cheek.
  // As far as the mouth goes, the two arcs have ends of their own, so that the mouth can open; behind it they share them.
  // far: the simpler mesh for an animal far away, with fewer rings and fewer points in each
  const MU = far ? 24 : 72, ML = far ? 16 : 44, MP = far ? 6 : 16, WV = far ? 2 : 6, RS = [], rings = [];
  const warpW = (g) => g < S_CL ? sm(0.02, S_CL, g) : 1 - sm(S_CL, 0.36, g);
  const GAP = 0.0015, WIDE = 0.0045;                                           // the opening: GAP wide at the least, GAP + WIDE low on the side
  const sOf = (g, y) => g + (cleftS(y) - S_CL) * warpW(g) + (g > S_CL ? (WIDE * low(y) - GAP * tight(y)) * (1 - sm(S_CL, S_CL + 0.04, g)) : 0);
  // the point of ring g at angle a, and its s
  const ringPt = (g, a, side = 0) => { const hd = g <= S_CL; let s = g, p = null; for (let k = 0; k < 8; k++) { p = skin(max(s, 1e-5), a, hd, side); s = sOf(g, p[1]); } p = skin(max(s, 1e-5), a, hd, side); p.push(max(s, 1e-5)); return p; };
  // the angle at which ring g meets the line of the mouth and of the cheek's edge
  const splitA = (g, side = 0) => { let lo = -PI / 2, hi = PI / 2; for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2, p = ringPt(g, mid, side); p[1] < (side < 0 ? jawTop(p[3]) : jawY(p[3])) ? lo = mid : hi = mid; } return (lo + hi) / 2; };
  if (far) {
    RS.push(0.0002, 0.0012, 0.003, 0.0055, 0.008, 0.012, 0.018, 0.024, 0.030, 0.038, 0.046, 0.052, 0.058, 0.066, 0.074, 0.082, 0.088, 0.100, 0.115, 0.130, 0.145, 0.160, 0.175, S_CL, S_CL + GAP, 0.21, 0.23, 0.25, 0.28);
    for (let k = 1; k <= 7; k++) RS.push(0.28 + k * 0.03);
    for (let k = 1; k <= 9; k++) RS.push(0.50 + k * 0.04);
  } else {
    for (const g of [0.00005, 0.0002, 0.0005, 0.0010, 0.0018, 0.0030, 0.0045, 0.0062]) RS.push(g);
    for (let k = 0; k <= 46; k++) RS.push(0.008 + k * 0.002);
    for (let k = 1; k <= 30; k++) RS.push(0.100 + k * 0.003);
    RS.push(S_CL - 0.0006); RS.push(S_CL);
    RS.push(S_CL + GAP); RS.push(S_CL + GAP + 0.0006);
    for (let k = 1; k <= 10; k++) RS.push(0.200 + k * 0.003);
    for (let k = 1; k <= 54; k++) RS.push(0.230 + k * 0.005);
    for (let k = 1; k <= 36; k++) RS.push(0.50 + k * 0.01);
  }
  // more points near the ends of an arc (the lips, the edge of the cheek), fewer over the back and under the belly
  const dense = (t, e) => t - e * sin(TAU * t) / TAU;
  const aT = splitA(S_CL);
  let HR = null, TR = null;
  for (const g of RS) {
    const hd = g <= S_CL + 1e-9, a0 = hd ? splitA(g) : aT, p0 = ringPt(g, a0), split = hd && p0[3] < S_C - 1e-6, aL = split ? splitA(g, -1) : a0, U = [], L = [], R = { g, s: p0[3], split, a0, U, L };
    const eU = 0.6 * (1 - sm(0.25, 0.40, g)), eL = 0.5 * (1 - sm(0.25, 0.40, g));
    for (let k = 0; k <= MU; k++) { const q = ringPt(g, a0 + (PI - 2 * a0) * dense(k / MU, eU), 1); U.push(m.v(q[0], q[1], q[2], hd ? A_HEAD : 0)); }
    for (let k = 0; k <= ML; k++) {
      if (!split && (k === 0 || k === ML)) { L.push(k ? U[0] : U[MU]); continue; }
      const q = ringPt(g, PI - aL + (PI + 2 * aL) * dense(k / ML, eL), -1), s = q[3];
      L.push(hd ? m.v(q[0] * jawX(s), q[1], q[2] + jawF(s), A_JAW) : m.v(q[0], q[1], q[2], 0));
    }
    rings.push(R);
    if (g === S_CL) HR = R; if (HR && !TR && g > S_CL) TR = R;
  }
  {
    // The inside of the mouth: its roof a vault and its floor a trough, each a half oval that begins a blade's
    // thickness inside the edge of the lip (the blade stands on that ledge). Soft ridges across the roof
    const SR = rings.filter((R) => R.split);
    SR.forEach((R, j) => {
      const { U, L, a0, s } = R, [xr, yu, zu] = pos(U[0]), [xl, yl, zl] = pos(L[ML]), T = pos(U[MU / 2])[1], B = pos(L[ML / 2])[1]; R.pal = []; R.flo = [];
      // (which way is out, at the edge of the lower jaw: square to that edge as it runs from ring to ring. The jaw is
      // narrower than the skin it was cut from, so the skin's own normal is not it, and at one ring it pointed back)
      const eA = pos(SR[max(j - 1, 0)].L[ML]), eB = pos(SR[min(j + 1, SR.length - 1)].L[ML]), on = nrm([eA[2] - eB[2], 0, eB[0] - eA[0]]);
      const ou = outAt(s, a0, 1), ol = on[0] < 0 ? [-on[0], 0, -on[2]] : on, tu = footT(s, true), tl = footT(s, false);
      const xu = max(xr - ou[0] * tu, 0.15 * xr), zui = zu - ou[2] * tu, xo = max(xl - ol[0] * tl, 0.15 * xl), zli = zl - ol[2] * tl;
      const rib = 1 - 0.05 * (0.5 + 0.5 * cos(TAU * s / 0.0125)) * sm(0.012, 0.022, s);
      for (let k = 0; k <= MP; k++) { const th = PI * k / MP; R.pal.push(m.v(xu * cos(th), yu + 0.50 * (T - yu) * pow(sin(th), 0.9) * rib, zui, -0.25)); }
      // (the floor: a trough, and in its middle a low pad, so nobody looks through the mouth from one side to the other)
      const tg = sm(0.004, 0.022, s) * (1 - sm(0.060, 0.084, s));
      // (the trough leaves its edge going IN before it goes down: so it stays inside the skin of the jaw at the corner)
      for (let k = 0; k <= MP; k++) { const th = PI * k / MP, pd = tg * gs(cos(th), 0.60); R.flo.push(m.v(-xo * cos(th), yl - 0.42 * (yl - B) * pow(sin(th), 1.3) * (1 - pd) + 0.015 * pd, zli, -0.40)); }
      R.tu = tu; R.tl = tl; R.ou = ou; R.ol = ol;
    });
  }
  // The web of skin in the corner of the mouth: on each side a curtain from the edge of the roof to the edge of the
  // floor, from 0.050 to the corner, hanging in towards the middle. Shut, it is folded away inside the lips; open, it
  // is spread like a fan, because each of its rows goes a part of the way with the jaw (its aux says how far: from
  // -0.25, with the head, to -0.40, with the jaw). Its first and last row ARE the edges of roof and floor, so roof,
  // web and floor are one skin without a crease, and its free edge in front is drawn back in the middle, so the
  // corner of the open mouth is round (D-2, 1; E2024: more soft tissue round the mouth than is often drawn)
  const webEnd = {};
  for (const right of [true, false]) {
    const rows = []; for (let v = 0; v <= WV; v++) rows.push([]);
    for (const R of rings) {
      if (!R.split || R.s < 0.050) continue;
      const iu = right ? R.pal[0] : R.pal[MP], il = right ? R.flo[MP] : R.flo[0], pu = pos(iu), pl = pos(il), sg = right ? -1 : 1;
      const f = sm(0.050, 0.090, R.s), bk = 0.024 * (1 - sm(0.050, 0.100, R.s));
      rows[0].push(iu); rows[WV].push(il);
      for (let v = 1; v < WV; v++) { const u = v / WV, bl = sin(PI * u); rows[v].push(m.v(mix(pu[0], pl[0], u) + sg * 0.016 * bl * f, mix(pu[1], pl[1], u), mix(pu[2], pl[2], u) - bk * bl, -0.25 - 0.15 * u)); }
    }
    for (let v = 0; v < WV; v++) band(rows[v], rows[v + 1], right);
    webEnd[right] = rows.map((r) => r[r.length - 1]);
  }
  let js = 0;
  for (let j = 0; j < rings.length - 1; j++) {
    const A = rings[j], B = rings[j + 1];
    if (A === HR) continue;                                                  // the cleft: no skin from the head to the trunk
    band(A.U, B.U, true); band(A.L, B.L, true);
    if (B.split) { band(A.pal, B.pal, false); band(A.flo, B.flo, false); js = j + 1; }
  }
  // ---------------------------------------------------------------- the blades: they grow out of the edges of the jaws
  // At every ring of the mouth, on each side, above and below: from the edge of the lip E (a vertex of the skin) the
  // surface goes out and along to the cutting edge and back to the edge I of the roof or the floor (a vertex of the
  // inside of the mouth). Seven vertices between the two, the same from ring to ring
  const tipCol = {};
  for (const sx of [1, -1]) for (const up of [true, false]) {
    const dn = up ? -1 : 1, aux = up ? -0.55 : -0.70, rows = [[], [], [], [], [], [], [], [], []], SR = rings.filter((R) => R.split);
    for (const R of SR) {
      const s = R.s, iE = up ? (sx > 0 ? R.U[0] : R.U[MU]) : (sx > 0 ? R.L[ML] : R.L[0]), iI = up ? (sx > 0 ? R.pal[0] : R.pal[MP]) : (sx > 0 ? R.flo[MP] : R.flo[0]);
      const E = pos(iE), o = up ? R.ou : R.ol, t = up ? R.tu : R.tl, f = capF(s), sB = up ? s : 0.5 - E[2];
      const e = (up ? hU(s) : max(lowTop(abs(E[0]), sB) - E[1], mix(0.0020, 0.0045, sm(0.033, 0.040, abs(E[0]))) * (1 - sm(0.056, 0.068, sB)) + 0.0008)) * (0.02 + 0.98 * sm(0.0875, 0.080, s)), b = (up ? 0.14 : 0.18) * min(e, 0.012);
      // (out from the edge of the skin, along the blade: round at its foot, thin at the cutting edge, the fourth)
      // (the first lies ON the vertex of the skin, with the aux of the blade: the faces between the two have no
      // area, so no pixel gets an aux between skin and bone. D-4, 6: such pixels drew a dotted line along the mouth)
      // (D-8: the upper blade is the outer blade of the shears: its outer face flat, its cutting edge at the outer side
      // and the bevel inside. The lower one is the inner blade: a rim at its foot, where it stands out of the skin of the
      // jaw, a flat outer face up to its edge, and behind the edge a bevel 0.005 wide: the thickness of the bone)
      const S = up ? [[0, 0], [0.0004 * f + 0.5 * b, 0.12 * e], [0.6 * b, 0.45 * e], [0.5 * b, 0.80 * e], [0.05 * b - 0.10 * t, e], [-0.70 * t, 0.55 * e], [-0.985 * t, 0.0004 * f]]
        : [[0, 0], [0.0004 * f + 0.9 * b, 0.10 * e], [0.75 * b, 0.45 * e], [0.60 * b, 0.82 * e], [0.45 * b, e], [-0.55 * t, e - min(0.28 * e, 0.0045)], [-0.985 * t, 0.0004 * f]];
      rows[0].push(iE); rows[8].push(iI);
      S.forEach(([d, h], q) => rows[q + 1].push(m.v(E[0] + sx * o[0] * d, E[1] + dn * h, E[2] + o[2] * d, aux)));
    }
    // which way round: the outer face must look outwards
    // (round the blunt snout out is forward more than sideways: D-8)
    // (and rows 0 and 1 lie on each other: rows 1 and 2 say it)
    const a0 = pos(rows[1][8]), fn = crs(sub(pos(rows[2][8]), a0), sub(pos(rows[1][9]), a0)), o8 = up ? SR[8].ou : SR[8].ol, fl = fn[0] * sx * o8[0] + fn[2] * o8[2] < 0;
    for (let q = 0; q < 8; q++) band(rows[q], rows[q + 1], !fl);
    // across the tip of the snout the blade of one side goes over into that of the other: no hole between the lips
    const col = rows.map((r) => r[0]), oth = tipCol[up];
    if (!oth) tipCol[up] = col;
    else {
      const fw = crs(sub(pos(oth[2]), pos(oth[1])), sub(pos(col[1]), pos(oth[1])))[2] > 0;
      for (let q = 0; q < 8; q++) fw ? m.quad(oth[q], oth[q + 1], col[q + 1], col[q]) : m.quad(col[q], col[q + 1], oth[q + 1], oth[q]);
    }
  }
  {
    // the tip of the snout: both halves of the mouth close to a point of their own
    const A = rings[0], pa = pos(A.pal[0]), pb = pos(A.flo[0]), pu = m.v(0, mouthY(0), 0.5, A_HEAD), pl = m.v(0, jawTop(0), 0.5 + jawF(0), A_JAW), pp = m.v(0, pa[1], pa[2], -0.25), pf = m.v(0, pb[1], pb[2], -0.40);
    for (let k = 0; k < MU; k++) m.tri(pu, A.U[k], A.U[k + 1]);
    for (let k = 0; k < ML; k++) m.tri(pl, A.L[k], A.L[k + 1]);
    for (let k = 0; k < MP; k++) { m.tri(pp, A.pal[k + 1], A.pal[k]); m.tri(pf, A.flo[k + 1], A.flo[k]); }
    // The throat: roof, webs and floor go on behind the corner of the mouth as one funnel that narrows to a round
    // gullet at the gills (s = 0.18) and ends in a point in the dark. The four gill arches are soft swellings in its
    // wall (water goes in at the mouth and out at the cleft; four arches as in most fishes, not counted for
    // Dunkleosteus). Its roof moves with the head, its floor with the jaw, its sides between the two
    const C = rings[js], D = rings[js + 1];
    {
      const wr = webEnd[true], wl = webEnd[false], T0 = C.pal.slice(), ang = [], dl = 0.30, N = far ? 5 : 20, S1 = 0.180;
      for (let j = 0; j <= MP; j++) ang.push(dl + (PI - 2 * dl) * j / MP);
      for (let v = 1; v < WV; v++) { T0.push(wl[v]); ang.push(PI - dl + 2 * dl * v / WV); }
      for (let j = 0; j <= MP; j++) { T0.push(C.flo[j]); ang.push(PI + dl + (PI - 2 * dl) * j / MP); }
      for (let v = WV - 1; v > 0; v--) { T0.push(wr[v]); ang.push(TAU - dl + 2 * dl * (WV - v) / WV); }
      const P0 = T0.map(pos), xr = P0[0][0], ymc = (P0[0][1] + P0[MP + WV][1]) / 2, hu = pos(C.pal[MP / 2])[1] - ymc, hl = ymc - pos(C.flo[MP / 2])[1], sC = 0.5 - P0[0][2];
      const arch = (s) => 1 - 0.06 * [0.118, 0.134, 0.150, 0.166].reduce((a, g) => a + exp(-pow((s - g) / 0.0060, 2)), 0);
      const T = [T0];
      for (let k = 1; k <= N; k++) {
        const u = k / N, s = sC + (S1 - sC) * u, yc = ymc + 0.014 * u, a = arch(s), w = mix(xr, 0.024, sm(0, 1, u)), up = mix(hu, 0.024, sm(0, 1, u)), lo = mix(hl, 0.024, sm(0, 1, u)), rd = sm(0, 0.35, u), ring = [];
        for (let j = 0; j < T0.length; j++) {
          const sn = sin(ang[j]), cx = w * cos(ang[j]), cy = yc + (sn >= 0 ? up : lo) * sn;
          ring.push(m.v(mix(P0[j][0], cx, rd) * a, yc + (mix(P0[j][1], cy, rd) - yc) * a, 0.5 - s, m.aux[T0[j]]));
        }
        T.push(ring);
      }
      const n2 = T0.length;
      for (let k = 0; k < N; k++) for (let e = 0; e < n2; e++) { const e2 = (e + 1) % n2; m.quad(T[k][e], T[k][e2], T[k + 1][e2], T[k + 1][e]); }
      const E = T[N], ce = m.v(0, ymc + 0.014, 0.5 - S1 - 0.030, -0.25);
      for (let e = 0; e < n2; e++) { const e2 = (e + 1) % n2; m.tri(E[e], E[e2], ce); }
    }
    // the corners of the mouth: skin between the two lips and the first whole ring
    m.tri(C.U[0], C.L[ML], D.U[0]); m.tri(C.L[0], C.U[MU], D.U[MU]);
    // the end of the tail stalk (inside the tail fin)
    const E = rings[rings.length - 1], [T, B] = at(E.s), pe = m.v(0, (T + B) / 2, 0.5 - E.s - 0.004, 0);
    for (let k = 0; k < MU; k++) m.tri(pe, E.U[k + 1], E.U[k]);
    for (let k = 0; k < ML; k++) m.tri(pe, E.L[k + 1], E.L[k]);
  }
  // ---------------------------------------------------------------- the front plates of the upper jaw
  // (D-8) Each is one plate of bone that wraps the front of the snout, from the middle (the two meet there, a seam
  // between them) round to the side, where the blade of the skull's edge goes on from it. It hangs from the edge of the
  // skull: its outer face begins flush with the skin there, so the plate seems to go on upward under the skin, and
  // swells out a little below. Its lower edge is plateY: the point is the corner of that outline. 0.0068 thick at its root, thin at its edge; a low ridge runs down its outer face to the point, and the
  // point leans back a little (D-7, 4). A solid: outer face, edge, inner face, both ends closed.
  // ET: the edge of the skull round the snout, [x, y, s], from the middle outwards
  const ET = [];
  for (let k = 0, NE = far ? 12 : 28; k <= NE; k++) { const g = 0.00002 + 0.0085 * pow(k / NE, 2.2), p = ringPt(g, splitA(g), 1); ET.push([p[0], p[1], p[3]]); }
  const edgeAt = (x) => { let k = 0; while (k < ET.length - 2 && ET[k + 1][0] < x) k++; const a = ET[k], b = ET[k + 1], u = clamp((x - a[0]) / (b[0] - a[0]), 0, 1); return [x, mix(a[1], b[1], u), mix(a[2], b[2], u)]; };
  for (const sx of [1, -1]) {
    const NC = far ? 12 : 46, X0 = 0.0004, cols = [], VS = far ? [0, 0.35, 0.7, 1] : [0, 0.07, 0.18, 0.32, 0.48, 0.64, 0.80, 0.92, 1], rows = [];
    for (let k = 0; k <= NC; k++) cols.push(X0 + (PLX - X0) * k / NC);
    // (a column exactly where the plain edge ends and at the point)
    for (const kx of [0.012, 0.0206]) { let b = 1; for (let k = 2; k < NC; k++) if (abs(cols[k] - kx) < abs(cols[b] - kx)) b = k; cols[b] = kx; }
    for (const x of cols) {
      // (which way is out, level, at the edge of the skull: square to it as it runs round the snout)
      const [, ye, se] = edgeAt(x), a = edgeAt(max(x - 0.001, 0)), b = edgeAt(x + 0.001), tl = hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = (b[2] - a[2]) / tl, nz = (b[0] - a[0]) / tl;
      const yb = plateY(x, sx), wM = gs(x - 0.0206, 0.0070), row = [];
      const P = (v, inner) => {
        const o = (0.0003 + 0.0030 * sin(PI / 2 * min(v / 0.5, 1)) + 0.0010 * gs(x - 0.0245 + 0.0039 * v, 0.0035) * sm(0.1, 0.5, v) * (1 - 0.5 * sm(0.8, 1, v)) - (inner ? 0.0062 * pow(1 - v, 0.25) + 0.0006 : 0)) * (1 - 0.5 * sm(0.031, PLX, x));
        return m.v(sx * (x + nx * o), ye - v * (ye - yb), 0.5 - se + nz * o - 0.0010 * v * v * wM, -0.55);
      };
      for (let q = 0; q < VS.length; q++) row.push(P(VS[q], false));
      for (let q = VS.length - 2; q >= 0; q--) row.push(P(VS[q], true));
      row.push(row[0]); rows.push(row);
    }
    // which way round: the outer face must look forward
    const c0 = far ? 3 : 12, a0 = pos(rows[c0][2]), fn = crs(sub(pos(rows[c0 + 1][2]), a0), sub(pos(rows[c0][3]), a0));
    for (let k = 0; k < NC; k++) band(rows[k], rows[k + 1], fn[2] > 0);
    for (const R of [rows[0], rows[NC]]) for (let q = 1; q < R.length - 2; q++) m.tri(R[0], R[q], R[q + 1]);
  }
  // ---------------------------------------------------------------- the gill opening
  // Under the rear edge of the cheek (E2024, "Branchial Opening": one large opening; the single gill slits show only
  // when the head moves). No slit: from the edge of the cheek the skin goes in under it (deepest right under the
  // edge, so the edge is a lip with shade under it) and comes out again, in a slope, to the trunk shield behind. The
  // gill arches are four low ribs in that slope. Deepest and widest low on the side, nothing over the back. The skin
  // of the slope is a sleeve between head and trunk: its aux says how far each row goes with the head, so the
  // opening is pulled wide when the head lifts
  {
    const loop = (R) => R.U.concat(R.L.slice(1, ML)), H = loop(HR), Tn = loop(TR), NS = far ? 3 : 8, rows = [];
    for (let k = -1; k <= NS + 1; k++) rows.push([]);
    for (let j = 0; j < H.length; j++) {
      const ph = pos(H[j]), pt = pos(Tn[j]), [T, B, , , q] = at(0.5 - ph[2]), ym = B + (T - B) * q;
      const din = nrm([-ph[0], ym - ph[1], 0]), dp = 0.016 * (1 - tight(ph[1])) * (0.55 + 0.45 * low(ph[1]));
      rows[0].push(m.v(ph[0], ph[1], ph[2], A_WH));
      for (let k = 0; k <= NS; k++) {
        const u = k / NS, e = dp * (1 - sm(0.08, 1, u)) * (1 - 0.10 * (0.5 - 0.5 * cos(TAU * (u + 0.05 * sin(7 * u + 30 * ph[1])) * 4)) * sin(PI * u));
        rows[k + 1].push(m.v(ph[0] + (pt[0] - ph[0]) * u + din[0] * e, ph[1] + (pt[1] - ph[1]) * u + din[1] * e, ph[2] + (pt[2] - ph[2]) * u, (89 + 32 * (1 - u)) / 127));
      }
      // (its last row lies a little under the front rim of the trunk shield: no seam to see there. D-4, 10)
      const db = nrm(sub(pt, ph));
      rows[NS + 2].push(m.v(pt[0] + 0.003 * db[0] + 0.0008 * din[0], pt[1] + 0.003 * db[1] + 0.0008 * din[1], pt[2] + 0.003 * db[2], A_WT));
    }
    for (const r of rows) r.push(r[0]);
    for (let k = 0; k < rows.length - 1; k++) band(rows[k], rows[k + 1], true);
  }

  // ---------------------------------------------------------------- the eyes
  // The orbit is a hollow in the skull with a swollen rim (in the skin, above). In it the ring of bone that fills it
  // (E2024, "Eyes and Sclerotic Rings": cup-shaped, bulging outward), 0.024 across (8.1 cm in a fish of 3.4 m; the
  // measures below are for 0.027 and made smaller by EK), sunk into the orbit: a low step
  // up at its outer edge, then a cup falling in to the eye; and in the ring the ball, a dome 0.014 across and 0.0035 high. Iris and pupil are drawn by the shader
  const EYE = [];
  for (const sx of [1, -1]) {
    const a = angY(EYE_S, EYE_Y), e = 1e-3, [T, B, , , q] = at(EYE_S), ym = B + (T - B) * q;
    // where the skin would be without the hollow, and which way is out there
    const base = (s, an) => { const p = skin(s, an, true), d = 0.0046 * gs(hypot(s - EYE_S, p[1] - EYE_Y), 0.0110), r = hypot(p[0], p[1] - ym); return [p[0] * (1 + d / r), p[1] + (p[1] - ym) * d / r, p[2]]; };
    const c = base(EYE_S, a), t1 = nrm(sub(base(EYE_S + e, a), base(EYE_S - e, a))), n0 = nrm(crs(sub(base(EYE_S, a + e), base(EYE_S, a - e)), t1)), n1 = n0[0] < 0 ? n0.map((v) => -v) : n0, n = nrm([n1[0] + 0.3, n1[1], n1[2]]), t2 = nrm(crs(n, t1));
    const EK = 0.88, P = (r0, b, h0, aux) => { const r = r0 * EK, h = h0 * EK; return m.v(sx * (c[0] + (t1[0] * cos(b) + t2[0] * sin(b)) * r + n[0] * h), c[1] + (t1[1] * cos(b) + t2[1] * sin(b)) * r + n[1] * h, c[2] + (t1[2] * cos(b) + t2[2] * sin(b)) * r + n[2] * h, aux); };
    // the ring: [radius, height over the skin], from its buried outer edge over the crest in to the ball
    const RG = [[0.0137, -0.0030], [0.0136, -0.0012], [0.0132, -0.0005], [0.0124, -0.0004], [0.0110, -0.0009], [0.0096, -0.0016], [0.0086, -0.0023], [0.0080, -0.0030], [0.0078, -0.0040]], NB = far ? 12 : 48, rows = [];
    for (const [r, h] of RG) { const row = []; for (let j = 0; j <= NB; j++) { const b = j / NB * TAU; row.push(P(r * (1 + 0.015 * sin(3 * b + 1) + 0.008 * sin(5 * b)), b, h * (1 + 0.15 * sin(3 * b + 2)), -0.85)); } rows.push(row); }
    for (let k = 0; k < rows.length - 1; k++) band(rows[k], rows[k + 1], sx > 0);
    // the ball: part of a sphere of radius 0.010, its rim 0.0034 under the skin and its top 0.0009 over it
    const RB = 0.0100, RE = 0.0082, h0 = -0.0034 - sqrt(RB * RB - RE * RE), brow = [];
    for (let k = 1; k <= 7; k++) { const r = RE * k / 7, row = []; for (let j = 0; j <= NB; j++) row.push(P(r, j / NB * TAU, h0 + sqrt(RB * RB - r * r), -1)); brow.push(row); }
    const top = P(0, 0, h0 + RB, -1);
    for (let j = 0; j < NB; j++) sx > 0 ? m.tri(top, brow[0][j + 1], brow[0][j]) : m.tri(top, brow[0][j], brow[0][j + 1]);
    for (let k = 0; k < 6; k++) band(brow[k + 1], brow[k], sx > 0);
    if (sx > 0) EYE.push(c, n, [c[0] + n[0] * h0 * EK, c[1] + n[1] * h0 * EK, c[2] + n[2] * h0 * EK]);
  }
  m.dbg = { EYE, at, skin, angY, cleftS, jawY, rimS, jawTop, flank };                       // for the tools that look at the mesh; the page does not read it

  // ---------------------------------------------------------------- fins
  // A fin is a wing: its front edge LE and its rear edge TE as points from root to tip, and a section like that of
  // a wing between them (thickest a third behind the front edge, sharp at the rear). th(t) is half its thickness.
  // The root lies inside the body, so that there is no gap. aux: 0.5 a fin, 0.6 a pale fin (each vertex then says how
  // far it is from the front edge to the rear edge, see the top of the file), anything else as it is
  const wing = (LE, TE, th, aux = 0.5, N0 = 12) => {
    const auxAt = (c) => aux === 0.5 ? (52 + 16 * c) / 127 : aux === 0.6 ? (70 + 9 * c) / 127 : aux;
    const N = far ? max(4, N0 >> 1) : N0, le = curve(LE, N), te = curve(TE, N), C = [0, 0.08, 0.3, 0.62, 1], rs = []; let n = null;
    for (let k = 0; k <= N; k++) {
      const a = le[k], c = sub(te[k], a), sp = sub(le[min(k + 1, N)], le[max(k - 1, 0)]); let nn = nrm(crs(c, sp));
      if (hypot(c[0], c[1], c[2]) < 1e-4 || (n && dot(nn, n) < 0.5)) nn = n; n = nn;
      const h = th(k / N), ring = [], P = (q, sg) => { const f = sg * h * 2.598 * sqrt(C[q]) * (1 - C[q]); return m.v(a[0] + c[0] * C[q] + n[0] * f, a[1] + c[1] * C[q] + n[1] * f, a[2] + c[2] * C[q] + n[2] * f, auxAt(C[q])); };
      for (let q = 0; q < 5; q++) ring.push(P(q, 1));
      for (let q = 3; q > 0; q--) ring.push(P(q, -1));
      rs.push(ring);
    }
    // which way round: the face next to the upper side must look the way of n
    const q0 = pos(rs[0][2]), fn = crs(sub(pos(rs[0][3]), q0), sub(pos(rs[1][2]), q0)), n1 = nrm(crs(sub(te[0], le[0]), sub(le[1], le[0]))), flip = dot(fn, n1) < 0;
    for (let k = 0; k < N; k++) for (let e = 0; e < 8; e++) { const e2 = (e + 1) % 8; flip ? m.quad(rs[k][e], rs[k + 1][e], rs[k + 1][e2], rs[k][e2]) : m.quad(rs[k][e], rs[k][e2], rs[k + 1][e2], rs[k + 1][e]); }
  };
  const V = (s, x, y) => [x, y, 0.5 - s], mir = (P) => P.map((p) => [-p[0], p[1], p[2]]);
  const top = (s) => at(s)[0], bot = (s) => at(s)[1];
  // pectoral fins. Outline measured off Fig. 4 of E2024: base from 0.165 to 0.285, low on the body in the gap of the
  // armour, a broad sickle with a round front edge and a nearly straight rear edge, 0.21 long. E2024 text: from tip to
  // tip about twice the width of the chest. That fits if they point 45 degrees down and outwards, as here (estimate)
  {
    const X = flank(0.225, -0.112)[0], D = (d) => [X - 0.02 + d * 0.707, -0.105 - d * 0.707];       // d along the fin
    const P = (s, d) => { const q = D(d); return V(s, q[0], q[1]); };
    const LE = [P(0.160, 0), P(0.176, 0.054), P(0.198, 0.108), P(0.232, 0.162), P(0.268, 0.205), P(0.300, 0.231)];
    const TE = [P(0.290, 0), P(0.287, 0.054), P(0.289, 0.108), P(0.295, 0.162), P(0.302, 0.205), P(0.304, 0.229)];
    const th = (t) => 0.012 * pow(1 - t, 0.8) + 0.0015;
    wing(LE, TE, th, 0.5, 14); wing(mir(LE), mir(TE), th, 0.5, 14);
  }
  // pelvic fins: small, at the rear end of the belly armour (E2024), outline after Fig. 4. aux 0.6: pale in Fig. 4
  {
    const r0 = flank(0.440, bot(0.440) + 0.022, 0.012), r1 = flank(0.500, bot(0.500) + 0.020, 0.012);
    const LE = [r0, V(0.462, r0[0] + 0.012, bot(0.462) - 0.012), V(0.488, r0[0] + 0.020, bot(0.488) - 0.036)], TE = [r1, V(0.502, r0[0] + 0.014, bot(0.502) - 0.010), V(0.494, r0[0] + 0.020, bot(0.494) - 0.034)];
    const th = (t) => 0.006 * (1 - t) + 0.0012;
    wing(LE, TE, th, 0.6); wing(mir(LE), mir(TE), th, 0.6);
  }
  // dorsal fin: one, tall and swept back like that of a shark, with a free tip at the rear. Outline measured off Fig. 4
  // of E2024: begins at 0.425 right behind the armour of the back, apex 0.125 above the back at 0.545. E2024 text: its
  // height is not known, so this is the author's drawing, not a fossil
  wing([V(0.415, 0, top(0.415) - 0.014), V(0.453, 0, 0.161), V(0.475, 0, 0.185), V(0.498, 0, 0.211), V(0.522, 0, 0.231), V(0.546, 0, 0.245)],
    [V(0.640, 0, top(0.640) - 0.012), V(0.668, 0, 0.097), V(0.622, 0, 0.113), V(0.590, 0, 0.133), V(0.566, 0, 0.170), V(0.550, 0, 0.243)], (t) => 0.010 * pow(1 - t, 0.8) + 0.0012, 0.5, 16);
  // anal fin: small. E2024 draws one, nothing of it is preserved. aux 0.6: pale in Fig. 4
  wing([V(0.585, 0, bot(0.585) + 0.012), V(0.612, 0, bot(0.612) - 0.014), V(0.640, 0, bot(0.640) - 0.034)],
    [V(0.655, 0, bot(0.655) + 0.012), V(0.652, 0, bot(0.652) - 0.012), V(0.644, 0, bot(0.644) - 0.032)], (t) => 0.005 * (1 - t) + 0.0012, 0.6);
  // tail fin, outline measured off Fig. 4 of E2024: 0.32 tall (E2024 text: at least as tall as the body is deep). The
  // upper lobe long and swept back, the lower one short and steep. No fossil of it exists
  const thT = (t) => 0.010 * pow(1 - t, 0.7) + 0.0015;
  wing([V(0.755, 0, 0.058), V(0.797, 0, 0.081), V(0.839, 0, 0.112), V(0.880, 0, 0.139), V(0.922, 0, 0.158), V(0.964, 0, 0.172), V(1.000, 0, 0.177)],
    [V(0.862, 0, 0.028), V(0.880, 0, 0.058), V(0.901, 0, 0.088), V(0.922, 0, 0.115), V(0.943, 0, 0.136), V(0.964, 0, 0.152), V(0.998, 0, 0.175)], thT, 0.5, 18);
  wing([V(0.750, 0, 0.006), V(0.779, 0, -0.019), V(0.803, 0, -0.049), V(0.827, 0, -0.082), V(0.851, 0, -0.111), V(0.874, 0, -0.139), V(0.886, 0, -0.147)],
    [V(0.862, 0, 0.036), V(0.860, 0, 0.000), V(0.866, 0, -0.036), V(0.873, 0, -0.066), V(0.879, 0, -0.096), V(0.884, 0, -0.126), V(0.887, 0, -0.146)], thT, 0.5, 18);
  // keels on the sides of the tail stalk (E2024: likely, not preserved)
  {
    const LE = [V(0.690, 0.040, 0.046), V(0.725, 0.044, 0.038), V(0.755, 0.042, 0.033), V(0.790, 0.030, 0.033), V(0.830, 0.006, 0.036)];
    const TE = [V(0.690, 0.034, 0.046), V(0.725, 0.022, 0.038), V(0.755, 0.016, 0.033), V(0.790, 0.010, 0.033), V(0.830, 0.003, 0.036)];
    const th = (t) => 0.005 * pow(sin(PI * clamp(t, 0.02, 0.98)), 0.6);
    wing(LE, TE, th, 51 / 127, 12); wing(mir(LE), mir(TE), th, 51 / 127, 12);
  }
  return m;
}

// ---------------------------------------------------------------- where they swim (qa/devonian.md, D-5, 9 to 11)
// Each one roams most of the sea on a long closed path of its own. A path is made here once, from a seed: a ring of
// waypoints, the smooth curve they span, and points at equal steps along that curve. Those points are the path as it
// is swum: the control points of a uniform cubic B-spline, so place, heading and bend never jump, and a metre swum is
// a metre along it (to 5 %, in the tight turns). The shader has the points as a table (DUNK_WGSL, spliced into
// S_DUNKLEOSTEUS), zooDunkleosteus reads the same numbers (DUNK_P).
// The waypoints: a leg past the first test pose (about 11 m ahead of it and 7 m below, across its view; that is below
// the flight path, which runs through there), then twice round the middle of the sea, once far out and once nearer
// in, and back to the leg. The two or three sharpest corners become tight turns of 2.5 body lengths in radius (E2024:
// good at tight turns). Its depth: one long wave a round with a shorter one on it, between 6.5 and 31.5 m.
// The seeds in DUNK_WAYS were searched for: with them each path is 600 to 680 m long, stays within 105 m of the
// middle, bends no tighter than 4 body lengths outside its tight turns, climbs no steeper than 1 in 5, comes within
// 12 m of the first test pose once a round, and keeps 4 m from the flight path and 6 m from the other test poses.
// After a change to the poses, the flight path or the numbers here, look again: node tools/ways.mjs devonian
// seed, K: how many waypoints, turn: 1 or -1, the way round, RT: the radius of its tight turns in metres
const dunkWay = (seed, K, turn, RT) => {
  const rn = (k) => ihash(seed, k, 77), dir = (a, b) => { const x = b[0] - a[0], z = b[1] - a[1], l = hypot(x, z); return [x / l, z / l, l]; };
  // the first test pose: where it is (the mud lies at about -45, floor.js) and the level direction it looks in
  const v = ERA.views[0], vl = hypot(v[3] - v[0], v[5] - v[2]), vx = (v[3] - v[0]) / vl, vz = (v[5] - v[2]) / vl, sy = v[1] - 45;
  // the leg past it: through a point d0 ahead of it and 7 m below, across its view (turned by up to 26 degrees)
  const d0 = 10 + 1.5 * rn(91), a0 = 16 + 8 * rn(93), tl = (rn(94) - 0.5) * 0.9;
  const ex = turn * (-vz * cos(tl) - vx * sin(tl)), ez = turn * (vx * cos(tl) - vz * sin(tl)), px = v[0] + vx * d0, pz = v[2] + vz * d0;
  let W = [[px - ex * a0, pz - ez * a0], [px + ex * a0, pz + ez * a0]];
  // the others: twice round the middle, from the bearing of the leg's end to that of its beginning. The round far out
  // is an oval, the one nearer in lies off the middle; which comes first is the seed's
  const b1 = atan2(W[1][1], W[1][0]); let span = turn * (atan2(W[0][1], W[0][0]) - b1); span += TAU * (1 - floor(span / TAU));
  const out = rn(95) < 0.5, rA = 80 + 20 * rn(99), rB = 36 + 16 * rn(100), p2 = TAU * rn(101), ob = TAU * rn(102), od = 22 * rn(103);
  for (let k = 2; k < K; k++) {
    const b = b1 + turn * span * (k - 1 + 0.5 * (rn(k) - 0.5)) / (K - 1);
    let e = sstep(0.38, 0.62, (k - 1) / (K - 1)); if (out) e = 1 - e;
    const r = min((rA + (rB - rA) * e) * (1 + 0.16 * (1 - e) * cos(2 * b + p2)) + 24 * (rn(k + 30) - 0.5), 106 - od * e);
    W.push([r * cos(b) + od * e * cos(ob), r * sin(b) + od * e * sin(ob)]);
  }
  // tight turns: the sharpest corners (two or three, not next to the leg, not next to each other) get a point on each
  // side, as far away as gives the bend the radius RT there: 2 RT tan(t / 2) / cos(t / 2) for a corner that turns by t
  const NT = 2 + (rn(96) < 0.5 ? 1 : 0), ang = [], cut = new Map();
  for (let k = 3; k < K - 1; k++) { const i = dir(W[k - 1], W[k]), o = dir(W[k], W[(k + 1) % K]); ang.push([Math.acos(clamp(i[0] * o[0] + i[1] * o[1], -1, 1)), k, i, o]); }
  ang.sort((a, b) => b[0] - a[0]);
  for (const [t, k, i, o] of ang) {
    if (cut.size >= NT || t < 0.85 || cut.has(k - 1) || cut.has(k + 1) || cut.has(k - 2) || cut.has(k + 2)) continue;
    const a = 2 * RT * Math.tan(t / 2) / cos(t / 2); if (a > 0.45 * min(i[2], o[2])) continue;
    cut.set(k, [[W[k][0] - i[0] * a, W[k][1] - i[1] * a], W[k], [W[k][0] + o[0] * a, W[k][1] + o[1] * a]]);
  }
  W = W.flatMap((p, k) => cut.get(k) || [p]); K = W.length;
  // its depth, by the way along the corners: at the leg 7 m below the test pose, from there one long wave and a shorter one
  const cum = [0]; for (let k = 0; k < K; k++) cum.push(cum[k] + dir(W[k], W[(k + 1) % K])[2]);
  const p3 = TAU * rn(97), s1 = Math.asin(clamp((sy - 7 + 19 - 2.7 * sin(p3)) / 9.8, -1, 1)), p1 = rn(98) < 0.5 ? s1 : PI - s1;
  W = W.map((p, k) => { const q = k < 2 ? 0 : TAU * (cum[k] - cum[1] / 2) / cum[K]; return [p[0], k < 2 ? sy - 7 : -19 + 9.8 * sin(q + p1) + 2.7 * sin(3 * q + p3), p[1]]; });
  // the smooth closed curve these span (a uniform cubic B-spline), in small steps, each with the length up to it
  const D = [], M = 48; let L = 0;
  for (let k = 0; k <= K * M; k++) {
    const f = k % M / M, g = 1 - f, w = [g * g * g / 6, (3 * f * f * f - 6 * f * f + 4) / 6, (3 * (f + f * f - f * f * f) + 1) / 6, f * f * f / 6], p = [0, 0, 0];
    for (let c = 0; c < 4; c++) for (let e = 0; e < 3; e++) p[e] += w[c] * W[(floor(k / M) + c) % K][e];
    if (k) L += hypot(p[0] - D[k - 1][0], p[1] - D[k - 1][1], p[2] - D[k - 1][2]);
    D.push([p[0], p[1], p[2], L]);
  }
  // points at equal steps along it, about 4.5 m apart and rounded to the centimetre: the path. The first three once
  // more at its end, so that the last piece needs no wrapping
  const n = round(L / 4.5), h = L / n, P = [];
  for (let k = 0, j = 0; k < n + 3; k++) {
    const d = (k % n) * h; if (k === n) j = 0; while (D[j + 1][3] < d) j++;
    const u = (d - D[j][3]) / (D[j + 1][3] - D[j][3]);
    for (let e = 0; e < 3; e++) P.push(round((D[j][e] + (D[j + 1][e] - D[j][e]) * u) * 100) / 100);
  }
  return { P, n, h };
};
// The three: body length in metres (E2024: 3.0 to 3.4 m typical, about 4.1 m the largest), then seed, waypoints and
// way round of its path. Of each: o, where its points begin in DUNK_P; n, how many they are; h, the metres from one to
// the next; pass, how far along the path it is nearest to the first test pose
const DUNK_WAYS = [[4.1, 571, 14, 1], [3.5, 1249, 13, -1], [3.1, 400, 15, 1]].map(([size, seed, K, turn]) => ({ size, ...dunkWay(seed, K, turn, 2.35 * size) }));
const DUNK_P = new Float32Array(DUNK_WAYS.flatMap((w) => w.P));
const DUNK_WGSL = DUNK_WAYS.map((w) => Array.from({ length: w.n + 3 }, (_, k) => 'vec3f(' + w.P.slice(k * 3, k * 3 + 3).join(',') + ')').join(',')).join(',');
// What the motion needs between calls (nothing in a frame allocates). 0 to 8: the path at a point, see dunkAt. From 10
// on: the clocks, see dunkClocks
const DK = new Float64Array(20);
// The path that begins at o in DUNK_P and has n points, at DK[9] (0 to n, in points): its place into DK[0..2], the way
// it goes there (by DK[9]) into DK[3..5] and how it bends (twice by DK[9]) into DK[6..8]. dunkPath of the shader
const dunkAt = (o, n) => {
  let k = floor(DK[9]); if (k > n - 1) k = n - 1;
  const f = DK[9] - k, e = 1 - f, j = (o + k) * 3, P = DUNK_P;
  const b0 = e * e * e / 6, b1 = (3 * f * f * f - 6 * f * f + 4) / 6, b2 = (3 * (f + f * f - f * f * f) + 1) / 6, b3 = f * f * f / 6;
  const d0 = -e * e / 2, d1 = (3 * f * f - 4 * f) / 2, d2 = (2 * f + 1 - 3 * f * f) / 2, d3 = f * f / 2;
  for (let q = 0; q < 3; q++) {
    const A = P[j + q], B = P[j + 3 + q], C = P[j + 6 + q], D = P[j + 9 + q];
    DK[q] = b0 * A + b1 * B + b2 * C + b3 * D; DK[3 + q] = d0 * A + d1 * B + d2 * C + d3 * D; DK[6 + q] = e * A + (3 * f - 2) * B + (1 - 3 * f) * C + f * D;
  }
};
{ // where each path begins in the table, and where it passes the first test pose
  let o = 0; const v = ERA.views[0];
  for (const w of DUNK_WAYS) {
    w.o = o; o += w.n + 3; w.pass = 0;
    for (let k = 0, best = 1e9; k < w.n * 8; k++) { DK[9] = k / 8; dunkAt(w.o, w.n); const d = hypot(DK[0] - v[0], DK[1] - v[1] + 45, DK[2] - v[2]); if (d < best) { best = d; w.pass = k / 8 * w.h; } }
  }
}

// ---------------------------------------------------------------- shaders
const S_DUNKLEOSTEUS = /*wgsl*/`
// ============================================================================
// Dunkleosteus terrelli, version 3 (docs/briefs/qa/devonian.md, section D). It needs what W_ANIM gives every animal
// (ss, sat, hs, vn, fbm, zone, fog, fin) and S_SEA (dodge, skinRelief, skinTone, skinLive, eyeIris), which comes with
// the first kind of the era in world.js. patch is a reserved word: never use it as a name.
// s is the distance from the snout in body lengths (s = .5 - z of the rest position), y its height.
// ============================================================================
// Instance: a.x = where its path begins in DUNK_P, a.y = how many points the path has, a.z = the metres from one
// point to the next, a.w = how far along the path it is at time 0, in metres. b.x = seed, b.y = cruising speed in
// m/s (the sign is the direction), b.z = length in metres, b.w = seed2. The path, the distance along it and the
// clocks are repeated in zooDunkleosteus and dunkClocks: change one, change the other.

// where they swim: the points of dunkWay (see there), one path after the other
const DUNK_P = array<vec3f, ${DUNK_P.length / 3}>(${DUNK_WGSL});
fn dunkPt(j: i32) -> vec3f { return DUNK_P[j]; }
struct DunkAt { p: vec3f, d: vec3f, c: vec3f }
// The path that begins at o in DUNK_P and has n points, at u (0 to n, in points): its place p, the way it goes there
// d (by u) and how it bends c (twice by u). A uniform cubic B-spline over the points: none of the three ever jumps
fn dunkPath(o: i32, n: f32, u: f32) -> DunkAt {
  let k = clamp(floor(u), 0., n - 1.); let f = u - k; let e = 1. - f; let j = o + i32(k);
  let A = dunkPt(j); let B = dunkPt(j + 1); let C = dunkPt(j + 2); let D = dunkPt(j + 3);
  var r: DunkAt;
  r.p = (e * e * e * A + (3. * f * f * f - 6. * f * f + 4.) * B + (3. * (f + f * f - f * f * f) + 1.) * C + f * f * f * D) / 6.;
  r.d = .5 * ((3. * f * f - 4. * f) * B + (2. * f + 1. - 3. * f * f) * C + f * f * D - e * e * A);
  r.c = e * A + (3. * f - 2.) * B + (1. - 3. * f) * C + f * D;
  return r;
}
// The lines of the head, the same as in the mesh. max(x, 0), rounded
fn dunkSp(x: f32, k: f32) -> f32 { return .5 * (x + sqrt(x * x + k * k)); }
// where head shield and trunk shield meet, at height y: the gill cleft (it runs down and forward behind the cheek)
fn dunkCleft(y: f32) -> f32 { return .193 - .55 * dunkSp(0. - .012 - y, .012) - .10 * dunkSp(y - .045, .012); }
// the lower edge of the skull: the line of the mouth, straight from under the snout to the joint of the jaw (s = .118)
fn dunkMouthY(s: f32) -> f32 { return .0105 - .79 * clamp(s, 0., .118) - .005 * (1. - ss(0., .012, s)); }
// back (x) and belly (y) of the body at s, every 0.05 from the snout: the stations of the mesh
fn dunkTB(s: f32) -> vec2f {
  var T = array<f32, 18>(.019, .055, .076, .088, .098, .122, .134, .141, .143, .138, .127, .114, .100, .088, .076, .064, .063, .069);
  var B = array<f32, 18>(-.040, -.083, -.115, -.137, -.144, -.146, -.148, -.146, -.137, -.122, -.110, -.089, -.062, -.034, -.012, -.002, .001, .008);
  let f = clamp(s * 20., 0., 16.999); let k = i32(f); let u = f - f32(k);
  return vec2f(mix(T[k], T[k + 1], u), mix(B[k], B[k + 1], u));
}
fn dunkSeg(p: vec2f, a: vec2f, b: vec2f) -> f32 { let pa = p - a; let ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)); }
// a line of half width w at distance d. Where a pixel is wider than the line, the line gets wider and fainter instead of flickering
fn dunkLine(d: f32, w: f32, fw: f32) -> f32 { let ww = max(w, 1.2 * fw); let q = d / ww; return exp(0. - q * q) * (w / ww); }
// is a detail of size p still larger than a pixel?
fn dunkNear(p: f32, fw: f32) -> f32 { return 1. - ss(.2 * p, .5 * p, fw); }
fn dunkGs(x: f32, w: f32) -> f32 { let q = x / w; return exp(0. - q * q); }
// The plates of the jaws, as in the mesh (hU, plateY and lowTop there: change one, change the other). How far the
// upper blade hangs below the edge of the skull at s
fn dunkHU(s: f32) -> f32 { return .006 + .0075 * ss(.0085, .018, s) * (1. - .55 * ss(.045, .085, s)); }
// the lower edge of a front plate of the upper jaw seen from the front: its height at x from the middle. tip: how far
// down its point goes
fn dunkPlateY(x: f32, tip: f32) -> f32 {
  let base = step(.0206, x) - .018 - .001 * ss(0., .012, x);
  let line = 2.907 * max(.0206 - x, 0.) + 2.356 * max(x - .0206, 0.) - .044;
  return max(min(min(base, line), 0. - .003), 0. - tip);
}
// the upper edge of the lower plate at x from the middle and at s
fn dunkLowTop(x: f32, s: f32) -> f32 {
  let fr = min(dunkPlateY(x, .044) + .010, mix(0. - .011 - .003 * ss(.006, 0., x), 0., ss(.028, .038, x)));
  let sd = dunkMouthY(s) + min(.008 - dunkHU(s), .002);
  return mix(fr, sd, ss(.036, .041, x));
}
// an old scratch: a bent stroke round c, ln long each way, in the direction an. x: how far p is from it, y: 1 in its
// middle, 0 at its ends
fn dunkScar(p: vec2f, c: vec2f, an: f32, ln: f32, bend: f32) -> vec2f {
  let d = p - c; let ca = cos(an); let sa = sin(an);
  let u = (d.x * ca + d.y * sa) / ln; let w = d.y * ca - d.x * sa;
  return vec2f(abs(w - bend * ln * (1. - u * u)) + ln * max(abs(u) - 1., 0.), sat(1. - u * u));
}
// How far a point of the armour is from the nearest seam between two plates. p: (s, y) on the flank, q: (s, |x|) on
// the roof of the head, xm: how far it is from the middle of the animal. hd: on the head, roof: on its roof, vent: on
// the plate of the belly. Few seams, only the large plates of Fig. 3 of E2024 (schematic): on the roof of the head the
// one between the middle plates and the side plates, and the middle line between the two central plates (the cheek
// plate is a form of the mesh and needs no seam); on the trunk the lower edge of the plate of the back and the one
// between the upper and the lower side plates; the belly in a left and a right half
fn dunkSeams(p: vec2f, q: vec2f, xm: f32, hd: f32, roof: f32, vent: f32) -> f32 {
  var dT = dunkSeg(p, vec2f(.198, .070), vec2f(.300, .100));
  dT = min(dT, dunkSeg(p, vec2f(.300, .100), vec2f(.372, .128)));
  dT = min(dT, dunkSeg(p, vec2f(.200, .012), vec2f(.255, .030)));
  dT = min(dT, dunkSeg(p, vec2f(.255, .030), vec2f(.330, .020)));
  var dR = xm + max(.070 - q.x, 0.) + max(q.x - .135, 0.);
  dR = min(dR, dunkSeg(q, vec2f(.050, .046), vec2f(.110, .050)));
  dR = min(dR, dunkSeg(q, vec2f(.110, .050), vec2f(.186, .060)));
  var d = mix(dT, mix(9., dR, roof), hd);
  d = min(d, xm + .05 * (1. - vent));
  return d;
}
// a positive angle turns the nose DOWN
fn dunkRotY(p: vec3f, pivot: vec3f, angle: f32) -> vec3f {
  let d = p - pivot; let ca = cos(angle); let sa = sin(angle);
  return pivot + vec3f(d.x, d.y * ca - d.z * sa, d.y * sa + d.z * ca);
}
fn dunkRotN(nn: vec3f, angle: f32) -> vec3f { let ca = cos(angle); let sa = sin(angle); return vec3f(nn.x, nn.y * ca - nn.z * sa, nn.y * sa + nn.z * ca); }

// where in its cycle hunt number k of the animal with seed s begins, as a part of the cycle: 0.05 to 0.55, scattered
// (the golden ratio spreads the places; the sine shakes them). Small numbers only, so it gives the same in f32 as in
// the f64 of zooDunkleosteus. The glides, the yawns and the strokes of the jaw are scattered with it too
fn dunkHunt(k: f32, s: f32) -> f32 { return .05 + .5 * fract(.618034 * k + .37 * sin(2.3 * k + 9. * s) + 3.1 * s); }
// the distance covered under a speed that rises as a smoothstep from 0 to 1 over x = 0 to 1 (the integral of it)
fn dunkRamp(x: f32) -> f32 { return select(select(x - .5, x * x * x - .5 * x * x * x * x, x < 1.), 0., x <= 0.); }
// How far a glide has set it back, as a part of what it loses in all. x: seconds since the tail stopped, gd: how long
// it glides. Its speed falls evenly while it glides, then harder beats bring it back within 3.5 s to where it would
// have been without the glide (the curve leaves 1 with the slope it came with and ends level at 0)
fn dunkCoast(x: f32, gd: f32) -> f32 {
  let a = clamp(x / gd, 0., 1.); let u = clamp((x - gd) / 3.5, 0., 1.);
  return a * a * (1. + u * u * (2. * u - 3.) + u * (u - 1.) * (u - 1.) * 7. / gd);
}

@vertex fn vsDunkleosteus(i: VI) -> VO {
  var o: VO;
  let t = g.cam.w; let s = i.b.x; let sz = i.b.z;
  let v0 = abs(i.b.y); let dr = sign(i.b.y);
  // (every clock below is a fract of the time over its period: a float keeps its precision, and nothing drifts)
  // ---- the hunt. Its time is cut into cycles of 35 to 55 s, one hunt in each, at a place in the cycle that changes
  // from cycle to cycle (dunkHunt): so the hunts come 15 s to more than a minute apart, never on a beat. A hunt: in
  // 1 s it speeds up by vb (2 to 2.6 m/s), chases for 3 to 5 s with its mouth shut, snaps at the end and slows down
  // again in 2.5 s. tau: seconds since this hunt began (below 0: not yet in this cycle). Every hunt adds the same
  // distance, so the distance needs no sum over the hunts before
  let hPer = 18. + 12. * fract(s * 13.7);                              // a hunt every 18 to 30 s (D-6, 5)
  // (What grows with the time is counted with seaTurns, in swimmers.js: after two hours the plain products had lost
  // enough digits to move the two smaller animals by a millimetre from one frame to the next, a thousandth of their
  // length. hx: how far into this cycle, kept exact; hk: which cycle; dB: the metres of this hunt alone, the whole
  // hunts before it are counted further down, where they are needed)
  let hx = fract(seaTurns(t, 1. / hPer, 8192.) + fract(s * 2.9)); let hk = round(t / hPer + fract(s * 2.9) - hx);
  let tau = hx * hPer - 1.6 - 1.6 * (dunkHunt(hk, s) - .05);
  let tb = 3. + 2. * fract(s * 5.9); let vb = 2. + .6 * fract(s * 8.3);
  let te = 1. + tb;                                   // the chase ends
  let dB = vb * (dunkRamp(tau) - 2.5 * dunkRamp((tau - te) / 2.5));
  let chase = ss(0., .8, tau) * (1. - ss(te, te + .6, tau));
  let slow = ss(te + .2, te + .8, tau) * (1. - ss(te + 3., te + 7., tau));   // little tail while it slows down
  // (calm: 1 away from a hunt, 0 from a second before it until the chewing after it is over)
  let calm = 1. - ss(-1.5, -.5, tau) * (1. - ss(te + 7.5, te + 9.5, tau));
  // ---- the glide (D-5, 7). Every 20 to 40 s it holds its tail still for 2 to 4 s and coasts, losing a fifth of its
  // speed, and makes up for it with a few harder beats (dunkCoast). Cycles of about 30 s, one glide in each at a place
  // that changes from cycle to cycle. gx: seconds since the tail stopped, gd: how long it stays still. Not in a hunt
  let gPer = 29. + 2. * fract(s * 11.3);
  let gf = fract(seaTurns(t, 1. / gPer, 16384.) + fract(s * 6.7)); let gk = round(t / gPer + fract(s * 6.7) - gf);
  let gx = gf * gPer - gPer * (.05 + .6 * dunkHunt(gk, s + .31));
  let gd = 2. + 2. * fract(gk * .7548777 + s * 4.1);
  let glide = ss(-.7, 0., gx) * (1. - ss(gd, gd + .9, gx)) * calm;
  let kick = ss(gd, gd + .9, gx) * (1. - ss(gd + 1.5, gd + 3.5, gx)) * calm;
  // ---- how far it has swum (D-5, 5). It cruises at its own pace (b.y); the speed swells and ebbs a little (two
  // waves, 13 and 7 %, its own for each one), and a glide sets it back by up to half a metre for a while
  let f1 = .031 + .02 * fract(s * 7.31); let f2 = .083 + .03 * fract(s * 3.17);
  let q1 = f1 * t + 6.3 * fract(s * 5.13); let q2 = f2 * t + 6.3 * fract(s * 9.71);
  // (dC: without the metres of its even pace, v0 * t, which are counted where they are needed)
  let dC = v0 * (.13 / f1 * sin(q1) + .07 / f2 * sin(q2) - .11 * gd * dunkCoast(gx, gd) * calm);
  var vr = 1. + .13 * cos(q1) + .07 * cos(q2);       // speed in cruising speeds
  vr += vb * (ss(0., 1., tau) - ss(te, te + 2.5, tau)) / v0;
  // ---- where on its path, and which way it faces (D-5, 9 to 11). Its path is a table (dunkPath), and a metre swum
  // is a metre along it, so the speed over the ground is the speed the tail beats for. T: the way it goes, with the
  // slope of the path: its nose follows it up and down. kl: how sharply the path turns, per body length (+ toward S).
  // hard: in one of its tight turns (2.5 body lengths in radius; the path bends no tighter than 4 elsewhere)
  let live = abs(i.b.y) >= .001;
  let pn = select(8., i.a.y, live);                  // (a dead one has no path: any piece of one, see below)
  // (in rounds of its path: the even pace and the whole hunts as turns that stay exact, the rest in metres)
  let Lp = pn * select(1., i.a.z, live);
  let pu = fract(dr * (seaTurns(t, v0 / Lp, 131072.) + fract(hk * fract(vb * (te + .75) / Lp)) + (dC + dB) / Lp) + i.a.w / Lp) * pn;
  let pt = dunkPath(select(0, i32(i.a.x), live), pn, pu);
  let P = pt.p; let dl = length(pt.d);
  let T = pt.d / dl * dr;
  let S = normalize(cross(vec3f(0., 1., 0.), T)); let Up = cross(T, S);
  let kl = clamp(dot(pt.c, S) / (dl * dl) * sz, -.6, .6);
  let hard = ss(.27, .36, abs(kl));
  // ---- the mouth (D-5, 1 to 4). Nothing in it moves a full stroke in under 0.15 s.
  // The snap: the mouth opens over the last 0.25 s of the chase, stays wide for 0.3 s while the animal rams on, and
  // shuts in 0.18 s (Anderson and Westneat have the opening in a fiftieth of a second: this is chosen so that one
  // sees it). sT: seconds since it began to open. Then two or three chewing strokes of 1.6 to 2.2 s, each smaller.
  // Between the hunts the jaw works slowly all the time: a stroke takes 3 to 4 s and opens it by up to 6 degrees, each
  // stroke its own. A yawn once in one to three minutes (cycles of 120 s, scattered as the hunts are): wide open
  // over 1.5 s, held 1 s, shut over 1.5 s. And it breathes, once in 3 to 4 s: the jaw drops by a degree, cheek and
  // gill cover follow a moment later
  // (D-6, 5: it begins to open 0.6 s before the snap, as it closes in, so that one sees it coming)
  let sT = tau - te + .6;
  let snap = ss(0., .6, sT) * (1. - ss(.9, 1.08, sT));
  let cq = (tau - te - 1.4) / (1.6 + .6 * fract(s * 7.7));
  let cw = sin(3.14159 * fract(cq));
  let chew = (1. - .3 * floor(cq)) * cw * cw * step(0., cq) * step(cq, 1.999 + step(.5, fract(.618034 * hk + s * 6.1)));
  let wc = t / (3. + fract(s * 4.3)) + fract(s * 8.9);
  let ws = sin(3.14159 * fract(wc)); let wa = 2. * dunkHunt(floor(wc), s + .5) - .1;
  let work = .10 * wa * wa * ws * ws * calm;                          // up to 6 degrees (D-8, 1; D-6 had 12)
  let yc = t / 60. + fract(s * 2.3);                                  // a yawn every 40 to 80 s (D-6, 5)
  let yx = fract(yc) * 60. - 40. * dunkHunt(floor(yc), s + .77);
  let yawn = ss(0., 1.5, yx) * (1. - ss(2.5, 4., yx)) * calm;
  let bq = 6.2831853 * fract(t / (3. + fract(s * 3.3)) + s * 6.37);
  let breath = .5 + .5 * sin(bq - 1.4);
  // (the jaw hangs on the skull and goes up with it: 65 degrees against the skull are 45 against the water, D5.
  // jawO: radians beyond the rest, 1.10 in the snap; the skull lifts 20 degrees in the snap, a little less in a yawn)
  let jawO = 1.10 * (1. - (1. - snap) * (1. - .9 * yawn) * (1. - .21 * chew) * (1. - work) * (1. - .008 - .008 * sin(bq)));
  let wide = 1. - (1. - snap) * (1. - .85 * yawn);
  let headO = .35 * wide + .025 * chew;
  var l = i.p; var n = i.n.xyz;
  let lt = i.n.w;
  let sR = .5 - i.p.z;
  // ---- head and jaw (D5). Everything of the head goes with the skull, which lifts about its joint with the trunk
  // shield (y .055, s .195); the sleeve of the gill cleft goes a part of the way, as its aux says, so the cleft gapes.
  // The lower jaw, its blades, the floor of the mouth and a part of the web in its corner drop about the joint of the
  // jaw (y -.0827, s .118). The cheeks flare with the snap and the yawn, and a little with every breath
  let isFin = step(.4, lt) * step(lt, .63);
  let gillW = sat((lt * 127. - 89.) / 32.) * step(.63, lt);
  let wH = max(step(lt, -.13) + step(.05, lt) * step(lt, .35), gillW);
  let webW = sat((0. - .25 - lt) / .15) * step(-.47, lt) * step(lt, -.13);
  let isJaw = sat(step(abs(lt - .25), .04) + step(abs(lt + .70), .04) + webW);
  let wJ = isJaw * (1. - ss(.092, .122, sR));
  let jawA = jawO * wJ;                                               // (D-8, 1: shut at rest. The mesh is the shut mouth)
  let headA = (0. - headO) * wH;
  l = dunkRotY(l, vec3f(0., -.0827, .382), jawA);
  l.x *= 1. + (.07 * wide + .03 * breath) * wH * ss(.07, .12, sR) * (1. - ss(.16, .20, sR)) * ss(.06, -.02, i.p.y);
  l = dunkRotY(l, vec3f(0., .055, .305), headA);
  n = dunkRotN(dunkRotN(n, jawA), headA);
  // ---- the tail beat (D6; D-5, 5 to 7): one beat per half body length swum, so the large one beats once in about
  // 2 s; short and fast in the burst (the distance of the burst counts with a stride of its own, and the beat is
  // narrower). No beat in a glide, harder beats after it and in a tight turn
  let amp = (.85 + .15 * min(vr, 2.)) * (1. - .42 * chase) * (1. - .65 * slow) * (1. - glide * (1. - hard)) * (1. + .22 * kick + .28 * hard);
  let bp = 6.2831853 * fract(seaTurns(t, v0 / (.50 * sz), 1024.) + dC / (.50 * sz) + fract(hk * fract(vb * (te + .75) / (.85 * sz))) + dB / (.85 * sz) + s * 4.77);
  // ---- the pectoral fins are held out like planes and only trim, by up to 8 degrees: with the turn (the fin on the
  // inside goes down), a slow drift of their own, spread while it glides and to brake after the snap
  let sx = select(-1., 1., i.p.x >= 0.);
  let pw = isFin * (1. - ss(.31, .35, sR)) * ss(.09, .14, abs(i.p.x));
  let up = .14 * tanh((.035 * sin(6.2831853 * fract(t / 27. + s)) - .6 * kl * sx + .06 * glide + .10 * slow - .06 * chase) / .14);
  let fa = sx * up * pw;
  let hg = vec2f(sx * .09, -.14); let dq = l.xy - hg;
  l = vec3f(hg + vec2f(dq.x * cos(fa) - dq.y * sin(fa), dq.x * sin(fa) + dq.y * cos(fa)), l.z);
  n = vec3f(n.x * cos(fa) - n.y * sin(fa), n.x * sin(fa) + n.y * cos(fa), n.z);
  // ---- the body (D6; D-5, 6). The front half is one stiff piece: head and armour do not bend, they only swing as a
  // whole against the tail, by 3.4 degrees each way (recoil), and shake once as the mouth shuts. The wave runs back
  // from the middle of the body, its wavelength about one body length, and behind the stalk it falls back further:
  // the tail fin lags behind the stalk (its tip by a tenth of a beat) and crosses the middle turned by 32 degrees.
  // The tip sweeps 0.19 body lengths from side to side when it cruises, up to 0.24 in a tight turn. In a turn only
  // the rear half lies along the curve of the path
  let jolt = ss(.85, 1.01, sT) * exp(0. - 3.5 * max(sT - 1.01, 0.)) * sin(16. * (sT - .85));
  let yr = .060 * amp * sin(bp - .9) + .030 * jolt;
  let u = max(0., 0. - .02 - l.z); let uf = max(0., 0. - .34 - l.z);
  let wv = bp + 6. * l.z - 12. * uf * uf;
  let Aw = .28 * amp;
  let zc = l.z;
  l.x += yr * (zc - .1) + Aw * u * u * sin(wv) + 1.1 * kl * u * u;
  let sl = yr + Aw * ((6. + 24. * uf) * u * u * cos(wv) - 2. * u * sin(wv)) - 2.2 * kl * u;
  n = vec3f(n.x + sl * n.z, n.y, n.z - sl * n.x);
  // ---- it banks into the turn, by up to 20 degrees, more when fast
  let rb = 0. - .35 * tanh(3.7 * kl * min(vr, 1.6));
  l = vec3f(l.x * cos(rb) - l.y * sin(rb), l.x * sin(rb) + l.y * cos(rb), l.z);
  n = vec3f(n.x * cos(rb) - n.y * sin(rb), n.x * sin(rb) + n.y * cos(rb), n.z);
  // the whole animal lunges as the mouth opens, and falls back when it has shut
  let lunge = .035 * (ss(.35, .65, sT) - ss(.95, 1.85, sT));
  let w = dodge(P, sz + 4. * g.fwd.w, 0., 0.) + (S * l.x + Up * l.y + T * (l.z + lunge)) * sz;
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = S * n.x + Up * n.y + T * n.z; o.op = i.p; o.sd = s; o.lt = lt;
  // ---- dead on the floor (devonian-remains.md): b.y = 0.0001 marks an animal that lies still on its left side on the
  // mud, at a.xyz (world.js has raised a.y so that it is sunk in by a fifth of its width), turned by a.w
  if (abs(i.b.y) < .001) {
    let Td = vec3f(sin(i.a.w), 0., cos(i.a.w)); let Sd = vec3f(0., 1., 0.); let Ud = cross(Td, Sd);
    let pd = i.p;
    let wd = i.a.xyz + (Sd * pd.x + Ud * pd.y + Td * pd.z) * i.b.z;
    o.cp = g.vp * vec4f(wd, 1.); o.wp = wd; o.n = Sd * i.n.x + Ud * i.n.y + Td * i.n.z; o.sd = i.b.x + 10.;
  }
  return o;
}

// The surface (D1 to D4, D8). One tone for bone and skin: dark grey-brown above, passing softly into a paler belly, no
// pattern (the colour of the living animal is not known: a choice). The armour shows by its form (the plates stand
// out of the skin by their thickness in the mesh), by its seams, which are shallow grooves in the relief and not
// drawn lines, and by a broad weak sheen that is a little stronger on bone. Old scratches and a healed bite, placed
// by the seed and different on the two sides. The eye is the one glossy thing
@fragment fn fsDunkleosteus(i: VO, @builtin(front_facing) ff: bool) -> FinPx {
  let ns = normalize(i.n) * select(-1., 1., ff);
  let lt = i.lt; let sd = i.sd; let op = i.op; let se = fract(sd);
  let ax = abs(op.x); let y = op.y; let s = .5 - op.z; let sgn = step(0., op.x);
  let fw = max(fwidth(op.x), max(fwidth(op.y), fwidth(op.z)));        // how much of the body one pixel covers
  // ---- parts by aux
  let hull = step(-.13, lt) * step(lt, .35); let fins = step(.4, lt) * step(lt, .63); let gillP = step(.63, lt);
  let mouthP = step(-.47, lt) * step(lt, -.13); let bladeP = step(-.78, lt) * step(lt, -.47);
  let ringP = step(-.92, lt) * step(lt, -.78); let ballP = step(lt, -.92);
  let hd = step(.05, lt) * hull; let jawK = ss(.13, .22, lt) * hull; let trunkK = hull - hd;
  let tb = dunkTB(s); let v = sat((y - tb.y) / (tb.x - tb.y));        // v: 0 at the belly, 1 at the back
  let gc = dunkCleft(y); let my = dunkMouthY(s);
  // (what needs the change from pixel to pixel is worked out here, before anything is decided by the part)
  let gwc = sat((lt * 127. - 89.) / 32.);                             // in the gill opening: 1 under the cheek, 0 at the trunk
  // (and how far the skin is pulled out of its shape at rest there: the area of a pixel on it now against at rest.
  // About 1 is not at all; an animal is about 3.6 m)
  let gst = length(cross(dpdx(i.wp), dpdy(i.wp))) / max(length(cross(dpdx(op), dpdy(op))) * 12.96, 1e-12);
  let deep = ss(0., .175, s);
  // ---- the fins (qa/devonian.md, T1b): where on a fin a pixel is, for finSkin of S_SEA. fc: from its front edge (0)
  // to its rear edge (1), from the mesh. ft: from its root (0) to its tip (1), and fr: a number that stays the same
  // along a ray; both from the outline of each fin (the rays fan out from a point inside the body). fid: which fin.
  // The keels of the tail stalk are skin of the body (ft = 0)
  let pale = step(.543, lt); let keel = step(lt, .405);
  let fc = mix(sat((lt * 127. - 52.) / 16.), sat((lt * 127. - 70.) / 9.), pale);
  let isTail = step(.74, s); let isMid = (1. - isTail) * step(ax, .03);
  let isDor = isMid * step(.03, y); let isAn = isMid - isDor;
  let isPec = (1. - isTail) * (1. - isMid) * step(s, .40);
  let pd = (ax - .0688) * .707 - (y + .105) * .707;                    // along the pectoral fin, from its root
  let tq = vec2f(s - .80, y - .03); let tr = length(tq);
  let ftT = sat((tr - .05) / mix(.147, .198, ss(-.02, .09, y)));
  let ftD = sat(max((y - tb.x) / .125 + .06, (s - .600) / .070));
  let ftA = sat((tb.y + .012 - y) / .046);
  let ftP = sat(pd / .231);
  let ftV = sat((tb.y + .022 - y) / .058);
  let ft = mix(mix(mix(mix(ftV, ftP, isPec), ftA, isAn), ftD, isDor), ftT, isTail) * (1. - keel);
  let frT = atan2(tq.y, tq.x) * 55.;
  let frD = atan2(y - .04, s - .38) * 60.;
  let frA = atan2(tb.y + .04 - y, s - .56) * 40.;
  let frP = atan2(pd + .06, s - .12) * 60.;
  let frV = atan2(tb.y + .04 - y, s - .42) * 40.;
  let fr = mix(mix(mix(mix(frV, frP, isPec), frA, isAn), frD, isDor), frT, isTail);
  let fid = mix(mix(mix(mix(6., 4., isPec), 8., isAn), 3., isDor), mix(2., 1., step(.03, y)), isTail) + sgn * (1. - isMid) * (1. - isTail);
  let frw = fwidth(fr) * fins; let fcw = fwidth(fc);
  // ---- where the armour is: the same map as in the mesh. The rear rim of the trunk shield is a curve along the plates
  let rimS = .222 + .56 * (y + .10) + .030 * ss(.09, .14, y) - .008 * sin(3.14159 * sat((y + .08) / .16)) + .004 * sin(y * 90.);
  let vent = (1. - ss(.45, .48, s)) * (1. - ss(.085, .125, v + .02 * sin(s * 40.)));
  let headArm = ss(.004, .012, s) * ss(-.002, .004, y - my) * hd * (1. - jawK);
  let trunkArm = max(ss(0., .006, rimS - s), vent) * trunkK;
  let armP = sat(headArm + trunkArm); let skinP = hull - armP;
  // ---- noise at three sizes. The finest only where a pixel is small enough to show it
  let big = fbm(op * 6. + se * 11., 3); let mid = fbm(op * 28. + se * 3., 3);
  let n4 = dunkNear(.004, fw); let n2 = dunkNear(.002, fw);
  var fine = .5;
  if (n2 > .01) { fine = fbm(op * 190. + se * 7., 2); }
  // ---- the tone: each animal its own grey-brown, the belly paler, the change soft and a little uneven
  let hue = fract(se * 5.3);
  let BACK = mix(vec3f(.112, .092, .074), vec3f(.092, .090, .086), hue) * (.84 + .32 * hs(se * 23.));
  let BELLY = vec3f(.40, .365, .30);
  let BONE = vec3f(.50, .43, .30);
  let vt = mix(sat((y + .115) / .17), v, ss(.06, .20, s));
  var alb = mix(BELLY, BACK, ss(.20, .64, vt + .16 * (big - .5)));
  alb = skinTone(alb, op * 5., clamp(vt * 2.4 - .9, -1., 1.), 1., se);
  alb *= .80 + .40 * mid;
  // bone and skin: nearly one tone, but each its own surface. Bone is a little paler and greyer, with a grain of
  // shallow pits and short furrows (smooth, not ornamented: E2024; the grain is that of any bone under thin skin).
  // The naked skin is a little darker and warmer, with fine wrinkles that run down the flank. Both show from a few
  // metres, and a finer grain from close
  let nG = dunkNear(.012, fw);
  var g1 = .5;
  if (nG > .01) { g1 = fbm(op * 75. + se * 3., 3); }
  let pitB = ss(.56, .30, g1);
  let wr = vn(vec3f(s * 230. + 2.5 * sin(y * 37.) + 3. * mid, y * 31., ax * 31.) + se);
  let boneA = alb * 1.16;
  alb = mix(alb * vec3f(1.03, 1., .95) * (.90 + .20 * wr * nG), mix(boneA, vec3f(dot(boneA, vec3f(.333))), .30) * (1. - .26 * pitB * nG), armP);
  alb *= .92 + .16 * fine * n2;
  var hgt = (.0011 * (g1 - .5) * armP + .0007 * (wr - .5) * skinP) * nG + .0005 * (fine - .5) * n2 * hull; var ao = 1.;
  // the fins (T1b): finSkin of S_SEA, the same surface as on the Titanichthys. The skin of the body, with its
  // wrinkles, runs on over the root. The fin's own tone is that of the back; the pelvic and the anal fin half way to
  // the belly (pale in Fig. 4 of E2024)
  var thin = 0.; var cov = 1.;
  if (fins > .5) {
    let finC = mix(BACK, mix(BACK, BELLY, .5), pale) * (.9 + .2 * mid);
    let f = finSkin(alb, finC, vec2f(ft, fc), vec2f(fr, frw), fcw, op, se, fid);
    alb = f.alb; thin = f.thin; cov = f.cov;
    hgt = (.0007 * (wr - .5) * nG + .0005 * (fine - .5) * n2) * (1. - f.own) + f.hgt;
    ao *= 1. - .20 * (1. - ss(0., .12, ft)) * (1. - keel);            // a fold of shade where it leaves the body
  }
  // ---- the seams between the plates (D-2, 7): few, each a broad shallow groove that bends, deeper in places and
  // nearly grown over in others. No drawn line: it is relief with a little shade in it
  let wob = vec2f(fbm(op * 7. + se * 5., 3), fbm(op * 7. + 7.3 + se * 5., 3)) - .5;
  let p2 = vec2f(s, y) + .022 * wob; let pt = vec2f(s, ax) + .022 * wob;
  let yR = .036 + .010 * ss(.03, .09, s) - .004 * ss(.12, .19, s);
  let dS = dunkSeams(p2, pt, abs(op.x + .022 * wob.y), hd, ss(yR - .004, yR + .004, y), vent * trunkK);
  let gw = .5 + .5 * vn(op * 40. + se * 21.);
  let sw = .0024 + .0016 * gw; let sww = max(sw, 2.5 * fw);
  let grown = .35 + .65 * ss(.34, .62, fbm(op * 13. + se * 9., 2));
  let groove = exp(0. - (dS / sww) * (dS / sww)) * (sw / sww) * armP * grown;
  hgt -= .0011 * groove;
  ao *= 1. - .14 * groove;
  alb *= 1. - .08 * dunkGs(dS, .012) * armP;                          // the plates are a little darker toward their rims
  ao *= 1. - .22 * dunkGs(s - rimS - .004, .005) * trunkK * (1. - vent);   // shade behind the rim of the trunk shield
  // ---- shade where the pieces of the head meet (D-3, 1): in the orbit, under the ridge where the roof of the head
  // shield stands out over the cheek plate, and on the lower jaw under the edge of the cheek
  let de = length(vec2f(s, y) - vec2f(.036, .019));
  ao *= 1. - .40 * (1. - ss(.0097, .0167, de)) * hd;
  ao *= 1. - .30 * dunkGs(y - yR + .009, .0060) * ss(.030, .052, s) * hd * (1. - jawK);
  ao *= 1. - .38 * ss(.018, .002, my - y) * step(y, my) * jawK * ss(.128, .108, s);
  ao *= 1. - .22 * dunkGs(y - my, .0042) * ss(.066, .080, s) * ss(.130, .116, s) * hd;
  let yb = tb.y + .011 + .004 * ss(.03, .08, s);
  ao *= 1. - .30 * dunkGs(y - yb + .005, .0045) * ss(.010, .024, s) * ss(.118, .090, s) * jawK;
  // ---- life marks on the armour (D1). Old scratches: thin, pale, each its own place, length and direction
  let p3 = vec2f(s, y) + .004 * wob;
  var scr = 0.;
  if (armP * n4 > .01) {
  for (var k = 0; k < 5; k++) {
    let q = se * 31. + f32(k) * 7.13 + sgn * 3.7;
    let c = vec2f(.07 + .28 * hs(q), .15 * hs(q + 1.3) - .05);
    let sc = dunkScar(p3, c, (hs(q + 2.9) - .5) * 1.6 + .5, .008 + .020 * hs(q + 4.1), (hs(q + 5.3) - .5) * .5);
    scr = max(scr, dunkLine(sc.x, .0006, fw) * sqrt(sc.y) * (.35 + .65 * hs(q + 6.7)));
  }
  }
  scr *= armP * n4;
  alb *= 1. + .16 * scr; hgt -= .0003 * scr;
  // a healed bite on the trunk shield: an arc of round pits with a smooth rim (Fig. 3 and the bite marks known from
  // plates of Dunkleosteus; where and how many is a choice)
  let bq = se * 17. + sgn * 5.;
  let bc = vec2f(.235 + .05 * hs(bq), .07 * hs(bq + 1.) - .02); let ba = hs(bq + 2.) * 6.28;
  var db = 9.;
  if (armP * dunkNear(.006, fw) > .01) {
  for (var k = 0; k < 4; k++) { let a = ba + f32(k) * .42 + .16 * hs(bq + 3. + f32(k)); db = min(db, length(p3 - bc - (.022 + .010 * hs(bq + 7. + f32(k))) * vec2f(cos(a), sin(a))) + .0030 * hs(bq + f32(k))); }
  }
  let nb = dunkNear(.006, fw) * armP;
  let pit = dunkGs(db, .0032) * nb; let prim = dunkGs(db - .0050, .0022) * nb;
  hgt += .0004 * prim - .0008 * pit; alb *= (1. - .18 * pit) * (1. + .10 * prim);
  // ---- the naked skin: soft swells, folds where the tail stalk bends, folds under the jaw
  hgt += .0010 * (big - .5) * skinP;
  let fold = vn(vec3f(s * 80., y * 6., ax * 6.) + se);
  hgt += .0008 * (fold - .5) * ss(.52, .62, s) * skinP * dunkNear(.012, fw);
  let tf = vn(vec3f(s * 14., ax * 70., y * 22.) + se * 3.);
  let thr = jawK * ss(.012, .035, my - y) * dunkNear(.012, fw);
  hgt += .0012 * (tf - .5) * thr; ao *= 1. - .14 * ss(.55, .30, tf) * thr;
  // (D-8, 4) the snout over the gum line, between the nostrils and the front plates: thin skin over bone, paler and
  // matte, so that the plates seem to go on upward under it. It fades out upward and along the jaw
  let snK = hd * (1. - jawK) * ss(.026, .008, y - my) * ss(.036, .012, s);
  alb = mix(alb, vec3f(.215, .180, .125) * (.80 + .40 * mid), .62 * snK);
  // the nostrils: two small pits close together on each side of the snout (E2024: two pairs), the rear one larger
  let dn = min(length(vec2f(s, y) - vec2f(.0065, .0125)) + .0006, length(vec2f(s, y) - vec2f(.0095, .0175)));
  let nos = (1. - ss(.0012, .0022, dn)) * hd;
  hgt -= .0014 * nos; alb *= 1. - .55 * nos;
  // ---- inside the mouth (D-2, 1): one funnel, dark red-brown at the lips, falling off into black toward the throat.
  // The ridges of the roof and the four gill arches are relief in the mesh; here they only catch a little more or less
  // light. Just inside the lips: gum, in the tone of the skin
  if (mouthP > .5) {
    var inner = mix(vec3f(.300, .125, .100), vec3f(.003, .0015, .0015), pow(deep, .55));
    let sr = s + .004 * (mid - .5);
    let rib = .5 + .5 * cos(6.2831853 * sr / .0125);
    inner *= 1. + .16 * (rib - .5) * ss(-.31, -.27, lt) * ss(.012, .022, s) * ss(.100, .080, s);
    var ar = 0.;
    for (var k = 0; k < 4; k++) { ar += dunkGs(sr - (.118 + .016 * f32(k)), .0055); }
    inner *= 1. + .8 * ar * ss(.105, .115, s);
    let mf = fbm(vec3f(s * 26., y * 60., ax * 60.) + se, 2);
    inner = mix(alb * .30, inner, ss(0., .034, s + .012 * (mid - .5)));
    alb = inner * (.8 + .4 * mf);
    hgt += .0008 * (mf - .5);
  }
  // ---- the gill opening (D-2, 4; D-4, 10). No gap, no line and no band: skin that goes in under the rear edge of the
  // cheek and comes out again to the trunk. It lies in the shade of that edge: one soft shadow, darkest right under
  // it and gone before the trunk, and
  // only where the opening is (low on the side; nothing above the joint of the two shields). Where the sleeve is
  // pulled wide (the head lifted for the strike), the gill arches show in it as dim red swellings, uneven
  // ---- the plates of the jaws (D-7, D-8): bare bone, one surface from the gum line to the cutting edge or the point,
  // the same on the solids (the front plates, the blades) and on the skin next to them. Above, the skin of the snout
  // ends at a gum line and the bone runs below it from corner to corner; below, the lower plate is bare from its
  // cutting edge down, most at the front. Matte, stained ivory to brown, darkest at the gum, streaked down its length,
  // pale only where it is worn, at edge and point (D-7, 5). How much bone showed in life is not known: a choice
  var boneM = 0.;
  {
    let gU = .0085 - .0035 * ss(.015, .08, s);
    let jt = my - .030 * (1. - ss(.040, .075, s)) - .009 * (1. - ss(.0095, .030, s));   // the edge of the skin of the lower jaw
    // (round the front the lower plate is bare down to the chin: the drawing from the front has it taller there than the
    // points of the upper plates are long)
    let gL = max(.0025, (jt + .054 - .018 * ss(.012, .050, ax)) * ss(.056, .036, ax) * ss(.034, .020, s));
    let wobG = .0015 * (vn(vec3f(s * 90., ax * 90., se * 7.)) - .5);
    let gw2 = max(.0012, 2.5 * fw);                                    // (no edge sharper than a pixel: it would be a dotted line)
    let bU = hd * (1. - jawK) * ss(gU + wobG, gU + wobG - gw2, y - my) * (1. - ss(.082, .092, s));
    let bL = jawK * ss(gL + wobG, gL + wobG - gw2, jt - y) * (1. - ss(.070, .086, s));
    boneM = max(bladeP, max(bU, bL));
    // (the lower plate stands out of the skin of the jaw: its shade on the skin under its foot)
    alb *= 1. - .42 * jawK * (1. - bL) * ss(.009, .001, jt - y) * (1. - ss(.066, .080, s));
    if (boneM > .002) {
      let isU = mix(step(bL, bU), step(-.625, lt), bladeP);
      // t: 0 at the gum line, 1 at the cutting edge or the point
      let front = step(ax, .038) * step(s, .012);
      let eU = mix(my - dunkHU(s), dunkPlateY(ax, mix(.0405, .044, sgn)), front);
      let tU = (my + gU - y) / max(my + gU - eU, .002);
      let tL = (y - jt + gL) / max(dunkLowTop(ax, s) - jt + gL, .002);
      let t = sat(mix(tL, tU, isU));
      let nS = dunkNear(.004, fw);
      // (round 2 of D-8: even streaks read as wood grain. Short, uneven ones, strong in places and none in others)
      let st1 = .55 * vn(vec3f(ax * 130. + 5. * mid, y * 34., s * 130.) + se * 3. + sgn * 7.) + .45 * vn(vec3f(ax * 400., y * 90., s * 400.) + se * 5.);
      let streak = mix(.5, st1, nS * ss(.22, .60, fbm(op * 26. + se * 4., 2)));
      let stain = fbm(op * 60. + se * 9. + sgn * 3., 2);
      let tt = t + .20 * (stain - .5) + .05 * (streak - .5);
      // (dark only right at the gum: the band on the snout has the tone of the plate that hangs from it, or the plate
      // would begin with a step at the edge of the skull)
      var bone = mix(vec3f(.150, .102, .060), vec3f(.320, .250, .150), ss(0., .07, tt));
      bone = mix(bone, vec3f(.430, .362, .245), ss(.05, .45, tt));
      bone = mix(bone, vec3f(.530, .470, .350), ss(.86, .99, tt) * (.45 + .55 * isU));   // worn pale at the edge and the point
      bone *= (.83 + .34 * streak) * (1. - .38 * ss(.50, .78, stain)) * (.78 + .44 * mid);
      // fine pits, a third of the size they had (D-8, 5), and only from close
      bone *= 1. - .22 * ss(.72, .84, vn(op * 2600. + se * 11.)) * dunkNear(.0016, fw);
      // the seam between the left and the right plate, and the shade where the bone leaves the gum
      bone *= 1. - .55 * ss(.0011, .0003, ax) * (1. - isU * bladeP);
      bone *= 1. - .20 * ss(.03, 0., t);
      alb = mix(alb, bone, boneM);
      hgt += (.0005 * (streak - .5) + .0008 * (stain - .5)) * boneM * nS;                       // (no step at the gum line: it drew a dotted line)
    }
  }
  var gwd = 0.;
  if (gillP > .5) {
    let tightS = ss(.026, .052, y); let lowS = ss(.015, 0. - .045, y) * (1. - .6 * ss(0. - .105, 0. - .140, y));
    let opn = (1. - tightS) * (.55 + .45 * lowS);
    let wallH = step(.9535, lt);
    // (that measure is one number per triangle: the step is steep, so that the triangles of the open sleeve all get
    // the same and none shows as a panel. At rest it is 0.74 to 1.3 with the size of the animal, open 2.2 and more)
    let wide = ss(1.5, 1.9, gst) * (1. - wallH) * step(.701, lt) * opn;
    let under = max(.9 * wallH, ss(0., .45, gwc));
    var gcol = alb * (1. - .80 * under * opn);
    // (D-6, 6: soft folds, no panels: the arches are wavy and dim, and the skin there is lit from nowhere in particular)
    let gwa = gwc + .10 * sin(7. * gwc + 30. * y) + .16 * (mid - .5);
    let arch = ss(.15, .85, .5 + .5 * cos(6.2831853 * 2.6 * gwa)) * (.55 + .45 * vn(op * 24. + se));
    gcol = mix(gcol, mix(vec3f(.018, .008, .008), vec3f(.085, .032, .029), arch * (1. - .6 * gwc)), wide);
    gwd = wide;
    alb = gcol;
  }
  // ---- the eye (D-2, 6). The ring of bone lies under skin: nearly the tone of the skin round it, with faint uneven
  // lines from the ball outwards, in the shade of the fold of skin over its upper edge, and darker where it falls in
  // to the ball. The ball: a round black pupil in a narrow iris (eyeIris of S_SEA)
  if (ringP + ballP > .5) {
    let EC = vec3f(.0659, .0211, .4640); let EN = vec3f(.8322, .2132, .5119); let BC = vec3f(.0592, .0193, .4599);
    let ep = vec3f(ax, y, op.z); let eo = ep - EC;
    let e1 = normalize(cross(EN, vec3f(0., 1., 0.))); let e2 = cross(EN, e1);
    let er = length(eo - EN * dot(eo, EN)); let ea = atan2(dot(eo, e2), dot(eo, e1));
    let rl = vn(vec3f(cos(ea) * 9., sin(ea) * 9., er * 300.) + se * 5.);
    let rad = vn(vec3f(ea * 7. + 2. * rl, er * 40., se * 9.));
    var rc = alb * 1.10 * (.90 + .20 * rl) * (1. - .16 * (rad - .5) * n4);
    rc *= (.50 + .50 * ss(.0069, .0099, er)) * (1. - .34 * ss(.15, .85, eo.y / max(er, 1e-4)) * ss(.0075, .0110, er));
    alb = mix(alb, rc, ringP);
    hgt += (.0004 * (rl - .5) + .0003 * (rad - .5)) * ringP * n4;
    let bn = normalize(ep - BC);
    var ic = eyeIris(bn, EN, se, .50) * .42;                           // a dark eye
    ic *= 1. - .45 * ss(.80, .95, acos(sat(dot(bn, EN))));
    alb = mix(alb, ic, ballP);
  }
  // ---- shade in the creases, both the colour and the light from around
  alb *= .55 + .45 * ao;
  // ---- dead on the floor (devonian-remains.md): duller and darker, black mud settled on what faces up
  let deadF = step(5., i.sd); let deadUp = ss(.15, .75, normalize(i.n).y);
  alb = mix(alb, mix(alb * .55, vec3f(.030, .028, .024) * (.8 + .4 * vn(i.wp * 6.)), .85 * deadUp), deadF);
  // ---- light (D8): the living light of S_SEA. The relief is in body lengths: times the size of the animal, about.
  // Inside the mouth and the cleft there is no rim of light from the water
  let n = skinRelief(ns, i.wp, hgt * 3.6);
  let Vw = normalize(g.cam.xyz - i.wp);
  let inn = sat(mouthP + .5 * gillP);
  let fnz = fbm(op * 9. + se * 13., 2);
  // (inside the mouth the light comes from nowhere in particular, and less of it the deeper)
  let nI = normalize(mix(n, Vw, max(.8 * mouthP, .85 * gwd)));
  // (a fin is matte: no highlight on it at all and less of a rim, and its thin parts let a little light through)
  let hl = mix((.05 + .21 * armP) * (1. - boneM) * (1. - .7 * snK) * fnz * (1. - inn) * (1. - ballP), -.5, fins);
  var c = skinLive(alb, nI, normalize(mix(ns, Vw, max(inn, .6 * fins))), i.wp, 0., hl, 1.3 * ballP * (1. - deadF));
  c += finGlow(alb, ns, i.wp, thin * (1. - deadF));
  // (D-4, 7: the light from all round that water gives, so the shaded side is not black under the lit roof)
  c += alb * amb(i.wp, vec3f(nI.x, .6, nI.z), vol(i.wp).g, zone(i.wp)) * .62 * (1. - inn);
  c *= 1. - mouthP * (.10 + .60 * deep);                              // and less of it the deeper
  let Hw = normalize(Vw + g.sun.xyz);
  let Ew = sunE(i.wp.y, zone(i.wp)) * shadow4(i.wp + n * .3);
  c += Ew * pow(sat(dot(n, Hw)), 22.) * (.020 * armP) * (1. - boneM) * (.3 + 1.4 * fnz * mid) * ao * (1. - .7 * deadF);
  return finPx(fog(c, i.wp, zone(i.wp)), cov);
}
`;

// ---------------------------------------------------------------- zoo
// Where a Dunkleosteus is: the same clocks, the same distance and the same path as vsDunkleosteus (change one, change
// the other). Two lines from its middle, one to the tail and one to the snout, each half its length. Nothing here
// allocates: it runs in every frame
const dunkFr = (x) => x - floor(x);
// dunkHunt, dunkRamp and dunkCoast of the shader
const dunkHunt = (k, s) => 0.05 + 0.5 * dunkFr(0.618034 * k + 0.37 * sin(2.3 * k + 9 * s) + 3.1 * s);
const dunkRamp = (x) => (x <= 0 ? 0 : x < 1 ? x * x * x - 0.5 * x * x * x * x : x - 0.5);
const dunkCoast = (x, gd) => { const a = clamp(x / gd, 0, 1), u = clamp((x - gd) / 3.5, 0, 1); return a * a * (1 + u * u * (2 * u - 3) + u * (u - 1) * (u - 1) * 7 / gd); };
// The clocks of the animal with the seed s at the scene time t, into DK. 10: tau, seconds since the hunt of this cycle
// began (below 0: not yet). 11: te, when its chase ends. 12: hk, which cycle. 13: calm, 1 away from a hunt and 0 in
// one. 14: gx, seconds since the tail stopped for the glide of this cycle. 15: gd, how long it stays still. 16: yx,
// seconds since the yawn of this cycle began. (Seed and time come in DK[18] and DK[19], and the metres below go out
// in DK[17]: a float handed to a function, or back from one, can allocate, and this runs in every frame)
const dunkClocks = () => {
  const s = DK[18], t = DK[19];
  const hPer = 18 + 12 * dunkFr(s * 13.7), hc = t / hPer + dunkFr(s * 2.9), hk = floor(hc), te = 4 + 2 * dunkFr(s * 5.9);
  const tau = dunkFr(hc) * hPer - 1.6 - 1.6 * (dunkHunt(hk, s) - 0.05);
  const gPer = 29 + 2 * dunkFr(s * 11.3), gc = t / gPer + dunkFr(s * 6.7), gk = floor(gc), yc = t / 60 + dunkFr(s * 2.3);
  DK[10] = tau; DK[11] = te; DK[12] = hk; DK[13] = 1 - sstep(-1.5, -0.5, tau) * (1 - sstep(te + 7.5, te + 9.5, tau));
  DK[14] = dunkFr(gc) * gPer - gPer * (0.05 + 0.6 * dunkHunt(gk, s + 0.31)); DK[15] = 2 + 2 * dunkFr(gk * 0.7548777 + s * 4.1);
  DK[16] = dunkFr(yc) * 60 - 40 * dunkHunt(floor(yc), s + 0.77);
};
// metres swum along its path by time t: cruising speed v0 with its two slow swells, the glides, and the hunts
const dunkDist = () => {
  const s = DK[18], t = DK[19], v0 = DK[17];
  const f1 = 0.031 + 0.02 * dunkFr(s * 7.31), f2 = 0.083 + 0.03 * dunkFr(s * 3.17);
  const q1 = f1 * t + 6.3 * dunkFr(s * 5.13), q2 = f2 * t + 6.3 * dunkFr(s * 9.71), vb = 2 + 0.6 * dunkFr(s * 8.3);
  dunkClocks();
  DK[17] = v0 * (t + 0.13 / f1 * sin(q1) + 0.07 / f2 * sin(q2) - 0.11 * DK[15] * dunkCoast(DK[14], DK[15]) * DK[13])
    + vb * (DK[12] * (DK[11] + 0.75) + dunkRamp(DK[10]) - 2.5 * dunkRamp((DK[10] - DK[11]) / 2.5));
};
// (the same for the world, at load time)
const dunkZooDist = (s, v0, t) => { DK[18] = s; DK[19] = t; DK[17] = v0; dunkDist(); return DK[17]; };
// the animal at i on its path at the scene time F[TIME]: place, way and bend into DK[0..8] (dunkAt)
const dunkZooAt = (a, i) => {
  const n = a[i + 1], v = a[i + 5];
  DK[18] = a[i + 4]; DK[19] = F[TIME]; DK[17] = abs(v); dunkDist();
  const u = ((v < 0 ? -1 : 1) * DK[17] + a[i + 3]) / (n * a[i + 2]);
  DK[9] = (u - floor(u)) * n; dunkAt(a[i] | 0, n | 0);
};
// part 0: from its middle to the tail, part 1: from its middle to the snout (the last line points the way it swims)
const zooDunkleosteus = (a, i, part) => {
  dunkZooAt(a, i);
  const sz = a[i + 6], k = (a[i + 5] < 0 ? -1 : 1) * (part * 2 - 1) * 0.5 * sz / sqrt(DK[3] * DK[3] + DK[4] * DK[4] + DK[5] * DK[5]);   // (not hypot: it allocates)
  ZP[0] = DK[0]; ZP[1] = DK[1]; ZP[2] = DK[2];
  ZP[3] = DK[3] * k; ZP[4] = DK[4] * k; ZP[5] = DK[5] * k; ZP[7] = 0.3 * sz;
};
// For the checks (tools/turntable.mjs --qa). The scene time of the next snap of the animal at i, at or after t: the
// mouth begins to open then; it is wide open from 0.6 to 0.9 s later and shut again after 1.08 s
const dunkNextSnap = (a, i, t) => {
  const s = a[i + 4], hPer = 18 + 12 * dunkFr(s * 13.7), te = 1 + 3 + 2 * dunkFr(s * 5.9);
  for (let k = floor(t / hPer + dunkFr(s * 2.9)) - 1; ; k++) {
    const ts = (k - dunkFr(s * 2.9)) * hPer + 1.6 + 1.6 * (dunkHunt(k, s) - 0.05) + te - 0.6;
    if (ts >= t) return ts;
  }
};
// The scene time, at or after t, from which the animal at i does nothing but cruise for 2.5 s: no hunt, no glide and
// no yawn in them, and no tight turn (its path bends by less than 0.2 per body length)
const dunkNextCruise = (a, i, t) => {
  const keep = F[TIME], s = a[i + 4];
  const plain = (T) => {
    DK[18] = s; DK[19] = T; dunkClocks(); if (DK[13] < 1 || (DK[14] > -1.5 && DK[14] < DK[15] + 4.5) || (DK[16] > -0.5 && DK[16] < 4.5)) return false;
    F[TIME] = T; dunkZooAt(a, i);
    const d2 = DK[3] * DK[3] + DK[4] * DK[4] + DK[5] * DK[5], cx = DK[4] * DK[8] - DK[5] * DK[7], cy = DK[5] * DK[6] - DK[3] * DK[8], cz = DK[3] * DK[7] - DK[4] * DK[6];
    return hypot(cx, cy, cz) / (d2 * sqrt(d2)) * a[i + 6] < 0.2;
  };
  let T = t; while (!(plain(T) && plain(T + 1.25) && plain(T + 2.5))) T += 0.25;
  F[TIME] = keep;
  return T;
};
