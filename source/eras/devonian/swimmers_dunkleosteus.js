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
// upper jaw and the fangs of the lower as solids, no lips, the mouth a few degrees open.

// The mesh is one unit long, nose at +z, y up. s is the distance from the snout in body lengths: z = 0.5 - s.
//
// aux (what a vertex is; the shaders read it). Head and trunk share no vertex: the head lifts. Above their joint,
// high on the side, their rims lie on each other; below it the gill opening is between them
//    0      skin of the trunk and the tail. Armour or naked skin is decided per pixel from the place on the body
//    0.10   skin of the head shield: moves with the head
//    0.25   skin of the lower jaw and the throat: moves with the head, and in front of the jaw joint with the jaw
//    0.5    fins and the keels of the tail stalk
//    0.6    pelvic and anal fins
//    0.65 to 1   the gill opening: skin that goes in under the rear edge of the cheek (1) and comes out again to the
//           front rim of the trunk shield (0.65). From 0.70 to 0.95 the number says how far a vertex goes with the
//           head, so the opening is pulled wide when the head lifts. Above 0.95: the under side of the cheek's edge
//   -0.25   inside of the mouth, upper half (moves with the head)
//   -0.40   inside of the mouth, lower half (moves with the jaw)
//   -0.55   blades and hooks of the upper jaw (move with the head). A blade has no vertices of its own at its foot:
//   -0.70   blades and fangs of the lower jaw (move with the jaw)    it begins at the vertices of the edge of the skin
//           and ends at those of the inside of the mouth. Hooks and fangs are solids, their roots in the bone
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
    [0.025, 0.037, -0.058, 0.057, 2.9, 0.50],
    [0.050, 0.055, -0.079, 0.074, 3.1, 0.48],
    [0.080, 0.069, -0.101, 0.086, 3.2, 0.46],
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
  // down in front of it: its rings are set back by jawF), it is narrower than the skull by 0.008 and more on each side (the
  // edge of the cheek stands out over it), blunt and round in front, and its skin ends lower than the edge of the
  // skull, at a gum: between the two is its bare cutting bone (gum(s) tall). jawX: by how much a ring of the skin is
  // narrower where it is of the lower jaw
  const jawF = (s) => -0.010 * (1 - sm(0, 0.07, s));
  const jawX = (s) => {
    const sA = s - jawF(s), c = sA < 0.022 ? pow(max(1 - pow(1 - (sA - 0.010) / 0.012, 2.4), 0), 1 / 2.4) : 1;
    return (at(sA)[2] - 0.008 * (1 - sm(0.086, S_J, sA))) * c / (at(s)[2] * cap(s));
  };
  const gum = (s) => 0.017 * (1 - sm(0.040, 0.072, s)), jawTop = (s) => mouthY(s - jawF(s)) - gum(s);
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
      d += 0.0036 * exp(-pow((s - 0.088) / 0.040, 2) - pow((y - my - 0.046) / 0.030, 2));
      d += 0.0045 * gs(y - my - 0.0050, 0.0055) * sm(0.006, 0.020, s) * sm(S_J + 0.020, S_J - 0.010, s);
      d += -0.0046 * gs(de, 0.0110) + 0.0030 * gs(de - 0.0172, 0.0055);
      d += 0.0032 * gs(de - 0.0132, 0.0036) * sm(-0.35, 0.55, (y - EYE_Y) / max(de, 1e-4));
      d += 0.0015 * gs(s - 0.010, 0.007) * gs(y - 0.017, 0.007);
      d += 0.0022 * gs(ax - 0.0125, 0.0075) * gs(y - my - 0.003, 0.0045) * sm(0.006, 0.002, s);     // the gum over the roots of the hooks
    } else {
      const jt = jawTop(s), jb = sm(S_J, S_J - 0.030, s);
      d += 0.0028 * gs(jt - y - 0.006, 0.0060) * jb;
      d -= 0.0026 * gs(y - (jt + B) / 2, 0.011) * sm(0.020, 0.040, s) * jb;
      d += 0.0034 * gs(y - B - 0.012, 0.012) * sm(0.004, 0.020, s) * sm(S_J + 0.010, S_J - 0.030, s);
      d += 0.0045 * gs(s - 0.100, 0.020) * gs(y - my + 0.022, 0.014);
      d += 0.0030 * gs(s - 0.016, 0.012) * gs(y - B - 0.014, 0.012);
    }
    if (y > 0.04) d += 0.0030 * gs(ax, 0.012) * sm(0.10, 0.16, s) * sm(g - 0.004, g - 0.030, s);
    d += 0.0030 * sm(g - 0.014, g - 0.003, s) * arm * (1 - tight(y));        // the rear edge of the cheek: a lip over the opening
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
  // That the hooks and the fangs stand close to the middle, about their own width apart, is an assumption: the paper
  // has no view from the front. No lips: the skin ends in a low gum at the root of each blade (D-3).
  // The hooks and the fangs are solids of their own, their roots in the bone (tusk(), below). The blades behind them
  // are not parts of their own: between the edge of the skin and the edge of the roof or the floor of the mouth the
  // surface rises to the cutting edge and comes down again, and those two vertices are its foot
  const capF = (s) => 0.8 + 0.2 * cap(s);
  // a few chips out of the cutting edge, each side its own (k)
  const chips = (s, k) => 1 - 0.16 * [0.037, 0.046].reduce((a, c, j) => a + gs(s - c - 0.002 * sin(7 * k + 3 * j), 0.0020), 0);
  const BLADE = [
    // how far the cutting edge stands out of the edge of the skin at s: above (below the edge of the skull), below
    // (above the gum; s is where the vertex is, the lower jaw being set back)
    (s) => 0.0012 + 0.0105 * pow(sin(PI * pow(clamp((s - 0.007) / 0.046, 0, 1), 0.6)), 0.7),
    (s) => (0.007 + 0.008 * sm(0.024, 0.031, s) + 0.0032 * gs(s - 0.0320, 0.0040) + 0.0016 * gs(s - 0.0410, 0.0032)
      + 0.0050 * gs(s - 0.0520, 0.0050)) * (1 - sm(0.056, 0.068, s)) + 0.0008,
  ];
  // how thick a blade is at its foot: nothing at the corner of the mouth
  const footT = (s, up) => capF(s) * (up ? 0.0050 + 0.0035 * sm(0.0012, 0.008, BLADE[0](s)) : 0.0095 - 0.0045 * sm(0.055, 0.075, s)) * (0.04 + 0.96 * sm(0.0875, 0.076, s));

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
  const GAP = 0.004, WIDE = 0.008;                                           // the opening: GAP wide at the least, GAP + WIDE low on the side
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
    if (split) {
      // The inside of the mouth: its roof a vault and its floor a trough, each a half oval that begins a blade's
      // thickness inside the edge of the lip (the blade stands on that ledge). Soft ridges across the roof
      const [xr, yu, zu] = pos(U[0]), [xl, yl, zl] = pos(L[ML]), T = pos(U[MU / 2])[1], B = pos(L[ML / 2])[1], s = p0[3]; R.pal = []; R.flo = [];
      const ou = outAt(s, a0, 1), ol = outAt(s, aL, -1), tu = footT(s, true), tl = footT(s, false);
      const xu = max(xr - ou[0] * tu, 0.15 * xr), zui = zu - ou[2] * tu, xo = max(xl - ol[0] * tl, 0.15 * xl), zli = zl - ol[2] * tl;
      const rib = 1 - 0.05 * (0.5 + 0.5 * cos(TAU * s / 0.0125)) * sm(0.012, 0.022, s);
      for (let k = 0; k <= MP; k++) { const th = PI * k / MP; R.pal.push(m.v(xu * cos(th), yu + 0.50 * (T - yu) * pow(sin(th), 0.9) * rib, zui, -0.25)); }
      // (the floor: a trough, and in its middle a low pad, so nobody looks through the mouth from one side to the other)
      const tg = sm(0.004, 0.022, s) * (1 - sm(0.060, 0.084, s));
      for (let k = 0; k <= MP; k++) { const th = PI * k / MP, pd = tg * gs(cos(th), 0.60); R.flo.push(m.v(-xo * cos(th), yl - 0.42 * (yl - B) * pow(sin(th), 0.9) * (1 - pd) + 0.015 * pd, zli, -0.40)); }
      R.tu = tu; R.tl = tl; R.ou = ou; R.ol = ol;
    }
    rings.push(R);
    if (g === S_CL) HR = R; if (HR && !TR && g > S_CL) TR = R;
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
    const B = BLADE[up ? 0 : 1], dn = up ? -1 : 1, aux = up ? -0.55 : -0.70, rows = [[], [], [], [], [], [], [], [], []], SR = rings.filter((R) => R.split);
    for (const R of SR) {
      const s = R.s, iE = up ? (sx > 0 ? R.U[0] : R.U[MU]) : (sx > 0 ? R.L[ML] : R.L[0]), iI = up ? (sx > 0 ? R.pal[0] : R.pal[MP]) : (sx > 0 ? R.flo[MP] : R.flo[0]);
      const E = pos(iE), o = up ? R.ou : R.ol, t = up ? R.tu : R.tl, f = capF(s), sB = up ? s : 0.5 - E[2];
      const e = B(sB) * (up ? 1 : chips(sB, sx)) * (0.02 + 0.98 * sm(0.0875, 0.080, s)), b = 0.25 * min(e, 0.012);
      // (out from the edge of the skin, along the blade: round at its foot, thin at the cutting edge, the fourth)
      // (the first and the last lie a hair from the skin and from the inside of the mouth: there the aux changes)
      const S = [[0.0002 * f, 0.0002 * f], [0.0004 * f + 0.9 * b, 0.15 * e], [0.8 * b - 0.05 * t, 0.45 * e], [0.35 * b - 0.25 * t, 0.76 * e], [-0.45 * t, e], [-0.78 * t, 0.50 * e], [-0.985 * t, 0.0004 * f]];
      rows[0].push(iE); rows[8].push(iI);
      S.forEach(([d, h], q) => rows[q + 1].push(m.v(E[0] + sx * o[0] * d, E[1] + dn * h, E[2] + o[2] * d, aux)));
    }
    // which way round: the outer face must look outwards
    const a0 = pos(rows[0][8]), fn = crs(sub(pos(rows[1][8]), a0), sub(pos(rows[0][9]), a0)), fl = fn[0] * sx < 0;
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
  // ---------------------------------------------------------------- the hooks of the upper jaw and the fangs of the lower
  // A solid of bone: rings from inside the bone (t below 0) to its point (t = 1). F(t) gives [x of its middle, y, s of
  // its front edge, width from front to rear, half its thickness]. Its section is round in front and thin behind,
  // where it cuts. Measures: see "the blades of the jaws" above
  const tusk = (sx, aux, F) => {
    const NT = far ? 5 : 18, NA = far ? 6 : 14, rows = [];
    for (let k = 0; k < NT; k++) {
      const t = -0.12 + 1.12 * pow(k / NT, 0.9), [xc, y, sf, w, b] = F(t), row = [];
      for (let j = 0; j < NA; j++) {
        const ph = TAU * j / NA, c = cos(ph), sn = sin(ph), cc = (c < 0 ? -1 : 1) * pow(abs(c), 0.85);
        row.push(m.v(sx * (xc + b * sn * (1 - 0.5 * pow(max(c, 0), 1.5))), y, 0.5 - (sf + w * (0.5 + 0.5 * cc)), aux));
      }
      row.push(row[0]); rows.push(row);
    }
    // which way round: the faces must look away from the axis
    const q0 = pos(rows[2][0]), fl = dot(crs(sub(pos(rows[2][1]), q0), sub(pos(rows[3][0]), q0)), sub(q0, [sx * F(0.1)[0], q0[1], q0[2] - 0.004])) > 0;
    for (let k = 0; k < NT - 1; k++) band(rows[k], rows[k + 1], fl);
    const [xc, y, sf] = F(1), tip = m.v(sx * xc, y, 0.5 - sf, aux), E = rows[NT - 1];
    for (let j = 0; j < NA; j++) fl ? m.tri(E[j], tip, E[j + 1]) : m.tri(E[j], E[j + 1], tip);
  };
  for (const sx of [1, -1]) {
    // the hook: from under the rim of the snout (y 0.006) down to y -0.044, its front edge round and ahead of the snout
    tusk(sx, -0.55, (t) => { const u = max(t, 0), k = 1 - u; return [0.0140 - 0.0015 * u, 0.006 - 0.050 * t, 0.0015 - 0.0085 * sm(0, 0.55, u) + 0.0045 * sm(0.75, 1, u) - 0.05 * min(t, 0), 0.0145 * pow(min(1, k / 0.48), 0.85) + 0.0002, (0.0080 * pow(k, 0.45) + 0.0002) * (1 + 3 * min(t, 0))]; });
    // the fang: on the front rim of the lower jaw, from the gum (y -0.019) up to y 0.0035, behind the hook
    tusk(sx, -0.70, (t) => { const u = max(t, 0), k = 1 - u; return [0.0150, -0.0190 + 0.0225 * t, 0.0140 + 0.0020 * sm(0.5, 1, u) - 0.03 * min(t, 0), 0.0125 * pow(k, 0.8) + 0.0002, 0.0062 * pow(k, 0.5) + 0.0002]; });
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
      rows[NS + 2].push(m.v(pt[0], pt[1], pt[2], A_WT));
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
  m.dbg = { EYE, at, skin, angY, cleftS, jawY, rimS, jawTop };                       // for the tools that look at the mesh; the page does not read it

  // ---------------------------------------------------------------- fins
  // A fin is a wing: its front edge LE and its rear edge TE as points from root to tip, and a section like that of
  // a wing between them (thickest a third behind the front edge, sharp at the rear). th(t) is half its thickness.
  // The root lies inside the body, so that there is no gap
  const wing = (LE, TE, th, aux = 0.5, N0 = 12) => {
    const N = far ? max(4, N0 >> 1) : N0, le = curve(LE, N), te = curve(TE, N), C = [0, 0.08, 0.3, 0.62, 1], rs = []; let n = null;
    for (let k = 0; k <= N; k++) {
      const a = le[k], c = sub(te[k], a), sp = sub(le[min(k + 1, N)], le[max(k - 1, 0)]); let nn = nrm(crs(c, sp));
      if (hypot(c[0], c[1], c[2]) < 1e-4 || (n && dot(nn, n) < 0.5)) nn = n; n = nn;
      const h = th(k / N), ring = [], P = (q, sg) => { const f = sg * h * 2.598 * sqrt(C[q]) * (1 - C[q]); return m.v(a[0] + c[0] * C[q] + n[0] * f, a[1] + c[1] * C[q] + n[1] * f, a[2] + c[2] * C[q] + n[2] * f, aux); };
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
    wing(LE, TE, th, 0.5, 12); wing(mir(LE), mir(TE), th, 0.5, 12);
  }
  return m;
}

// ---------------------------------------------------------------- shaders
const S_DUNKLEOSTEUS = /*wgsl*/`
// ============================================================================
// Dunkleosteus terrelli, version 3 (docs/briefs/qa/devonian.md, section D). It needs what W_ANIM gives every animal
// (ss, sat, hs, vn, fbm, zone, fog, fin) and S_SEA (dodge, skinRelief, skinTone, skinLive, eyeIris), which comes with
// the first kind of the era in world.js. patch is a reserved word: never use it as a name.
// s is the distance from the snout in body lengths (s = .5 - z of the rest position), y its height.
// ============================================================================
// Instance: a.xyz = centre of its path, a.w = radius R of its path. b.x = seed, b.y = cruising speed in m/s (the sign
// is the direction), b.z = length in metres, b.w = seed2. Path and distance along it are repeated in
// zooDunkleosteus: change one, change the other.

// where it swims: a wide circle with a slower one on top, so the path wanders and the turns differ; it rises and sinks
// in long waves. Every frequency is a multiple of 0.5, so the path repeats after 4 pi and the angle can be wrapped (a
// float keeps its precision). a: the angle along it, ph: the phase of this animal
fn dunkPath(c: vec3f, R: f32, a: f32, ph: f32) -> vec3f {
  return c + vec3f(R * cos(a) + .1 * R * cos(1.5 * a + ph), 1.5 * sin(2. * a + ph) + .5 * sin(3.5 * a + 2. * ph),
                   R * sin(a) + .1 * R * sin(1.5 * a + 1.7 * ph));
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
  var B = array<f32, 18>(-.040, -.079, -.114, -.137, -.144, -.146, -.148, -.146, -.137, -.122, -.110, -.089, -.062, -.034, -.012, -.002, .001, .008);
  let f = clamp(s * 20., 0., 16.999); let k = i32(f); let u = f - f32(k);
  return vec2f(mix(T[k], T[k + 1], u), mix(B[k], B[k + 1], u));
}
fn dunkSeg(p: vec2f, a: vec2f, b: vec2f) -> f32 { let pa = p - a; let ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)); }
// a line of half width w at distance d. Where a pixel is wider than the line, the line gets wider and fainter instead of flickering
fn dunkLine(d: f32, w: f32, fw: f32) -> f32 { let ww = max(w, 1.2 * fw); let q = d / ww; return exp(0. - q * q) * (w / ww); }
// is a detail of size p still larger than a pixel?
fn dunkNear(p: f32, fw: f32) -> f32 { return 1. - ss(.2 * p, .5 * p, fw); }
fn dunkGs(x: f32, w: f32) -> f32 { let q = x / w; return exp(0. - q * q); }
// the cutting edges of the blades, the same as in the mesh: how far the upper blade stands out below the edge of the
// skull (x) and the lower one above the gum of the lower jaw (y) at s
fn dunkBlade(s: f32) -> vec2f {
  let lo = (.007 + .008 * ss(.024, .031, s) + .0032 * dunkGs(s - .032, .004) + .0016 * dunkGs(s - .041, .0032) + .005 * dunkGs(s - .052, .005)) * (1. - ss(.056, .068, s)) + .0008;
  return vec2f(.0012 + .0105 * pow(sin(3.14159 * pow(sat((s - .007) / .046), .6)), .7), lo) * (.02 + .98 * ss(.0875, .080, s));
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
// the f64 of zooDunkleosteus
fn dunkHunt(k: f32, s: f32) -> f32 { return .05 + .5 * fract(.618034 * k + .37 * sin(2.3 * k + 9. * s) + 3.1 * s); }
// the distance covered under a speed that rises as a smoothstep from 0 to 1 over x = 0 to 1 (the integral of it)
fn dunkRamp(x: f32) -> f32 { return select(select(x - .5, x * x * x - .5 * x * x * x * x, x < 1.), 0., x <= 0.); }

@vertex fn vsDunkleosteus(i: VI) -> VO {
  var o: VO;
  let t = g.cam.w; let s = i.b.x;
  let R = i.a.w; let ph = i.b.w * 17.; let sz = i.b.z;
  let v0 = abs(i.b.y); let L = .9 * R;               // L: metres of path per radian, about
  // ---- how far it has swum. It cruises at its own pace (b.y); the speed swells and ebbs a little (two waves, 25 and
  // 15 %, its own for each one)
  let f1 = .031 + .02 * fract(s * 7.31); let f2 = .083 + .03 * fract(s * 3.17);
  let q1 = f1 * t + 6.3 * fract(s * 5.13); let q2 = f2 * t + 6.3 * fract(s * 9.71);
  let dC = v0 * (t + .25 / f1 * sin(q1) + .15 / f2 * sin(q2));
  var vr = 1. + .25 * cos(q1) + .15 * cos(q2);       // speed in cruising speeds
  // ---- the hunt. Its time is cut into cycles of 35 to 55 s, one hunt in each, at a place in the cycle that changes
  // from cycle to cycle (dunkHunt): so the hunts come 15 s to more than a minute apart, never on a beat. A hunt: in
  // 1 s it speeds up by vb (2 to 2.6 m/s), chases for 3 to 5 s with its mouth shut, snaps at the end and slows down
  // again in 2.5 s. tau: seconds since this hunt began (below 0: not yet in this cycle). Every hunt adds the same
  // distance, so the distance needs no sum over the hunts before
  let hPer = 35. + 20. * fract(s * 13.7);
  let hc = t / hPer + fract(s * 2.9); let hk = floor(hc);
  let tau = fract(hc) * hPer - hPer * dunkHunt(hk, s);
  let tb = 3. + 2. * fract(s * 5.9); let vb = 2. + .6 * fract(s * 8.3);
  let te = 1. + tb;                                   // the chase ends
  let dB = vb * (hk * (te + .75) + dunkRamp(tau) - 2.5 * dunkRamp((tau - te) / 2.5));
  let dist = dC + dB;
  let vx = vb * (ss(0., 1., tau) - ss(te, te + 2.5, tau));
  vr += vx / v0;
  let chase = ss(0., .8, tau) * (1. - ss(te, te + .6, tau));
  let glide = ss(te + .2, te + .8, tau) * (1. - ss(te + 3., te + 7., tau));   // little tail while it slows down
  // ---- the mouth (D5; D-3, 7). Cruising and chasing it stands open by a few degrees (3.7), so the hooks and the edge
  // of the lower jaw show. The snap at the
  // end of the chase: open in 0.08 s (Anderson and Westneat: a fiftieth of a second, which would be one frame), held
  // 0.1 s, shut in 0.12 s. All of it smooth steps of its own time sT, so it is fast but never jumps. Then two or three
  // slow chewing movements, each smaller. Between the hunts it works its jaw now and then, once in 11 to 16 s
  let sT = tau - te + .1;
  let snap = ss(0., .08, sT) * (1. - ss(.18, .30, sT));
  let cq = (tau - te - 1.3) / 1.15;
  let cw = sin(3.14159 * sat(fract(cq) / .62));
  let chew = (1. - .3 * floor(cq)) * cw * cw * step(0., cq) * step(cq, 1.999 + step(.5, fract(s * 6.1)));
  let wq = fract(t / (11. + 5. * fract(s * 4.3)) + fract(s * 8.9));
  let ww = sin(3.14159 * sat(wq / .17));
  let calm = 1. - ss(-1.5, -.5, tau) * (1. - ss(te + 5., te + 7., tau));
  let work = ww * ww * calm;
  // (the jaw hangs on the skull and goes up with it: 65 degrees against the skull are 45 against the water, D5)
  let jawO = max(1.13 * snap, max(.24 * chew, .13 * work));     // radians beyond the rest
  let headO = .35 * snap + .025 * chew;                          // the skull lifts 20 degrees in the snap
  // ---- where on its path, and which way it faces. kl: how sharply the path turns, per body length (+ toward S)
  var a = sign(i.b.y) * dist / L + i.b.w * 6.3 + s * 2.1;
  a -= 12.566371 * floor(a / 12.566371);
  let e = .6 / L;
  let P = dunkPath(i.a.xyz, R, a, ph);
  let Pa = dunkPath(i.a.xyz, R, a + e, ph); let Pb = dunkPath(i.a.xyz, R, a - e, ph);
  let dd = .5 * length(Pa - Pb);
  let T = (Pa - Pb) / (2. * dd) * sign(i.b.y);
  let S = normalize(cross(vec3f(0., 1., 0.), T)); let Up = cross(T, S);
  let kl = clamp(dot(Pa + Pb - 2. * P, S) / (dd * dd) * sz, -.6, .6);
  var l = i.p; var n = i.n.xyz;
  let lt = i.n.w;
  let sR = .5 - i.p.z;
  // ---- head and jaw (D5). Everything of the head goes with the skull, which lifts about its joint with the trunk
  // shield (y .055, s .195); the sleeve of the gill cleft goes a part of the way, as its aux says, so the cleft gapes.
  // The lower jaw, its blades, the floor of the mouth and a part of the web in its corner drop about the joint of the
  // jaw (y -.0827, s .118). The cheeks flare with the snap, and a little with every breath
  let isFin = step(.4, lt) * step(lt, .63);
  let gillW = sat((lt * 127. - 89.) / 32.) * step(.63, lt);
  let wH = max(step(lt, -.13) + step(.05, lt) * step(lt, .35), gillW);
  let webW = sat((0. - .25 - lt) / .15) * step(-.47, lt) * step(lt, -.13);
  let isJaw = sat(step(abs(lt - .25), .04) + step(abs(lt + .70), .04) + webW);
  let wJ = isJaw * (1. - ss(.092, .122, sR));
  let jawA = (.035 + max(jawO, .03)) * wJ;
  let headA = (0. - headO) * wH;
  l = dunkRotY(l, vec3f(0., -.0827, .382), jawA);
  let breath = .5 + .5 * sin(t * (1.1 + .4 * fract(s * 3.3)) + 40. * s);
  l.x *= 1. + (.07 * snap + .012 * breath) * wH * ss(.07, .12, sR) * (1. - ss(.16, .20, sR)) * ss(.06, -.02, i.p.y);
  l = dunkRotY(l, vec3f(0., .055, .305), headA);
  n = dunkRotN(dunkRotN(n, jawA), headA);
  // ---- the tail beat (D6): wide and slow when it cruises (one beat per half body length swum), short and fast in
  // the burst (the distance of the burst counts with a stride of its own, and the beat is narrower)
  let amp = (.85 + .15 * min(vr, 2.)) * (1. - .42 * chase) * (1. - .65 * glide);
  let bp = 6.2831853 * (dC / (.50 * sz) + dB / (.85 * sz)) + s * 30.;
  // ---- the pectoral fins are held out like planes and only trim: a little with the turn (the fin on the inside goes
  // down), a slow drift of their own, and spread to brake after the snap
  let sx = select(-1., 1., i.p.x >= 0.);
  let pw = isFin * (1. - ss(.31, .35, sR)) * ss(.09, .14, abs(i.p.x));
  let up = .04 * sin(.23 * t + 6.3 * s) - clamp(1.2 * kl, -.12, .12) * sx + .10 * glide - .06 * chase;
  let fa = sx * up * pw;
  let hg = vec2f(sx * .09, -.14); let dq = l.xy - hg;
  l = vec3f(hg + vec2f(dq.x * cos(fa) - dq.y * sin(fa), dq.x * sin(fa) + dq.y * cos(fa)), l.z);
  n = vec3f(n.x * cos(fa) - n.y * sin(fa), n.x * sin(fa) + n.y * cos(fa), n.z);
  // ---- the body (D6). The front half is one stiff piece: head and armour do not bend, they only swing a little as a
  // whole against the tail (recoil), and shake once after the snap. The wave runs back from the middle of the body,
  // its wavelength about one body length, so the tail fin lags behind the stalk. In a turn only the rear half lies
  // along the curve of the path
  let jolt = ss(.04, .14, sT) * exp(0. - 5. * max(sT - .14, 0.)) * sin(26. * (sT - .04));
  let yr = .034 * amp * sin(bp - .9) + .030 * jolt;
  let u = max(0., 0. - .02 - l.z);
  let wv = bp + 6. * l.z;
  let Aw = .36 * amp;
  let zc = l.z;
  l.x += yr * (zc - .1) + Aw * u * u * sin(wv) + 1.1 * kl * u * u;
  let sl = yr + Aw * (6. * u * u * cos(wv) - 2. * u * sin(wv)) - 2.2 * kl * u;
  n = vec3f(n.x + sl * n.z, n.y, n.z - sl * n.x);
  // ---- it banks into the turn, more when fast
  let rb = 0. - clamp(.9 * kl * min(vr, 1.6), -.32, .32);
  l = vec3f(l.x * cos(rb) - l.y * sin(rb), l.x * sin(rb) + l.y * cos(rb), l.z);
  n = vec3f(n.x * cos(rb) - n.y * sin(rb), n.x * sin(rb) + n.y * cos(rb), n.z);
  // the whole animal jolts with the snap: a short lunge, and back
  let lunge = .035 * (ss(-.02, .09, sT) - ss(.12, .7, sT));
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
@fragment fn fsDunkleosteus(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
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
  let gst = fwidth(gwc) / max(length(fwidth(i.wp)), 1e-5);            // and how fast that changes, per metre
  let deep = ss(0., .175, s);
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
  // the fins: their rays as fine ridges that sweep back, darker and paler with them
  var ray = .5;
  if (fins > .5) { ray = vn(vec3f((s - .55 * length(vec2f(ax, y))) * 150., se * 9., 0.)); }
  let finC = mix(BACK, mix(BACK, BELLY, .5), ss(.54, .59, lt)) * (.80 + .40 * big) * (.9 + .2 * mid) * (.82 + .36 * ray);
  alb = mix(alb, finC, fins);
  hgt += .0008 * (ray - .5) * fins * nG;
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
  // the nostrils: two small pits close together on each side of the snout (E2024: two pairs), the rear one larger
  let dn = min(length(vec2f(s, y) - vec2f(.0065, .0125)) + .0006, length(vec2f(s, y) - vec2f(.0095, .0175)));
  let nos = (1. - ss(.0012, .0022, dn)) * hd;
  hgt -= .0014 * nos; alb *= 1. - .55 * nos;
  // ---- the blades, the hooks and the fangs (D-2, 2; D-3, 3 to 5): bare bone. Where it leaves the gum it has the tone
  // of the skin and lies in shade; from there it gets paler, to the worn cutting edge or the point. Streaked along its
  // length where it is an edge, from root to point where it is a hook or a fang; brown stains
  if (bladeP > .5) {
    let upB = step(-.625, lt);
    let bh = dunkBlade(s);
    let jt = my - .017 * (1. - ss(.043, .074, s));                    // the gum of the lower jaw
    // (the hooks and the fangs, at the front and near the middle: from their root to their point)
    let tk = step(ax, .024) * step(s, mix(.027, .017, upB));
    let be = mix(max(mix(bh.y, bh.x, upB), .0012), mix(.0225, .050, upB), tk);
    let dl = max(mix(mix(y - jt, my - y, upB), mix(y + .019, .006 - y, upB), tk), 0.);
    let bt = sat(dl / be);
    let cn = tk;
    let st1 = .6 * vn(vec3f(s * 130., dl * 10., ax * 20.) + se * 3.) + .4 * vn(vec3f(s * 420., dl * 16., ax * 40.) + se * 5.);
    let st2 = .6 * vn(vec3f(s * 12., dl * 420., ax * 30.) + se * 3.) + .4 * vn(vec3f(s * 30., dl * 1100., ax * 60.) + se * 5.);
    let streak = mix(st2, st1, cn);
    let worn = pow(ss(.05, .60, bt), 1.1);
    var bl = mix(alb * 1.05, BONE * .95 * (.86 + .28 * mid), worn) * mix(.84 + .32 * streak, .72 + .56 * streak, cn);
    bl *= 1. - .30 * ss(.58, .78, fbm(op * 60. + se * 9., 2));
    bl = mix(bl, bl * vec3f(.82, .64, .44), .5 * ss(.5, .2, streak));
    alb = bl * (1. - .45 * ss(.20, 0., bt));
    hgt += .0009 * (streak - .5) * dunkNear(.008, fw);
  }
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
  // ---- the gill opening (D-2, 4). No gap and no line: skin that goes in under the rear edge of the cheek and comes
  // out again to the trunk. It lies in the shade of that edge: darkest right under it, lighter toward the trunk, and
  // only where the opening is (low on the side; nothing above the joint of the two shields). Where the sleeve is
  // pulled wide (the head lifted for the strike), the gill arches show in it as dim red swellings, uneven
  if (gillP > .5) {
    let tightS = ss(.026, .052, y); let lowS = ss(.015, 0. - .045, y) * (1. - .6 * ss(0. - .105, 0. - .140, y));
    let opn = (1. - tightS) * (.55 + .45 * lowS);
    let wallH = step(.9535, lt);
    let w0 = (.004 + .008 * lowS) * 3.6;                              // its width at rest in metres, for an animal of 3.6 m
    let wide = ss(1.8, 3.4, 1. / max(gst * w0, 1e-4)) * (1. - wallH) * step(.701, lt) * opn;
    let under = max(.9 * wallH, pow(gwc, .7));
    var gcol = alb * (1. - .82 * under * opn) * (1. - .25 * opn);
    let gwa = gwc + .07 * sin(9. * gwc + 40. * y) + .12 * (mid - .5);
    let arch = (.5 + .5 * cos(6.2831853 * 3.6 * gwa)) * (.40 + .60 * vn(op * 60. + se));
    gcol = mix(gcol, mix(vec3f(.006, .003, .003), vec3f(.12, .038, .034), arch * (1. - .75 * gwc)), wide);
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
  let nI = normalize(mix(n, Vw, .8 * mouthP));
  var c = skinLive(alb, nI, normalize(mix(ns, Vw, inn)), i.wp, .12 * fins, (.05 + .21 * armP + .16 * bladeP) * fnz * (1. - inn) * (1. - ballP), 1.3 * ballP * (1. - deadF));
  c *= 1. - mouthP * (.10 + .60 * deep);                              // and less of it the deeper
  let Hw = normalize(Vw + g.sun.xyz);
  let Ew = sunE(i.wp.y, zone(i.wp)) * shadow4(i.wp + n * .3);
  c += Ew * pow(sat(dot(n, Hw)), 22.) * (.020 * armP + .025 * bladeP) * (.3 + 1.4 * fnz * mid) * ao * (1. - .7 * deadF);
  return fin(fog(c, i.wp, zone(i.wp)));
}
`;

// ---------------------------------------------------------------- zoo
// Where a Dunkleosteus is: the same path and the same distance along it as vsDunkleosteus (change one, change the
// other). Two lines from its middle, one to the tail and one to the snout, each half its length. Nothing here
// allocates: it runs in every frame
const dunkFr = (x) => x - floor(x);
// dunkHunt and dunkRamp of the shader
const dunkHunt = (k, s) => 0.05 + 0.5 * dunkFr(0.618034 * k + 0.37 * sin(2.3 * k + 9 * s) + 3.1 * s);
const dunkRamp = (x) => (x <= 0 ? 0 : x < 1 ? x * x * x - 0.5 * x * x * x * x : x - 0.5);
// metres swum along its path by time t: cruising speed v0 with its two slow swells, and the hunts
const dunkZooDist = (s, v0, t) => {
  const f1 = 0.031 + 0.02 * dunkFr(s * 7.31), f2 = 0.083 + 0.03 * dunkFr(s * 3.17);
  const q1 = f1 * t + 6.3 * dunkFr(s * 5.13), q2 = f2 * t + 6.3 * dunkFr(s * 9.71);
  const hPer = 35 + 20 * dunkFr(s * 13.7), hc = t / hPer + dunkFr(s * 2.9), hk = floor(hc);
  const tau = dunkFr(hc) * hPer - hPer * dunkHunt(hk, s);
  const te = 1 + 3 + 2 * dunkFr(s * 5.9), vb = 2 + 0.6 * dunkFr(s * 8.3);
  return v0 * (t + 0.25 / f1 * sin(q1) + 0.15 / f2 * sin(q2))
    + vb * (hk * (te + 0.75) + dunkRamp(tau) - 2.5 * dunkRamp((tau - te) / 2.5));
};
// the point of its path at angle g, written to ZP at k (dunkPath in the shader)
const dunkZooPath = (a, i, g, k) => {
  const R = a[i + 3], ph = a[i + 7] * 17;
  ZP[k] = a[i] + R * cos(g) + 0.1 * R * cos(1.5 * g + ph);
  ZP[k + 1] = a[i + 1] + 1.5 * sin(2 * g + ph) + 0.5 * sin(3.5 * g + 2 * ph);
  ZP[k + 2] = a[i + 2] + R * sin(g) + 0.1 * R * sin(1.5 * g + 1.7 * ph);
};
// part 0: from its middle to the tail, part 1: from its middle to the snout (the last line points the way it swims)
const zooDunkleosteus = (a, i, part) => {
  const L = 0.9 * a[i + 3], v = a[i + 5], dir = v < 0 ? -1 : 1, sz = a[i + 6];
  const g = dir * dunkZooDist(a[i + 4], abs(v), F[TIME]) / L + a[i + 7] * 6.3 + a[i + 4] * 2.1, e = 0.6 / L;
  // the way it faces, as the shader has it: from the point of the path a little behind to the one a little ahead
  dunkZooPath(a, i, g + e, 0); dunkZooPath(a, i, g - e, 3);
  const tx = ZP[0] - ZP[3], ty = ZP[1] - ZP[4], tz = ZP[2] - ZP[5], k = dir * (part * 2 - 1) * 0.5 * sz / hypot(tx, ty, tz);
  dunkZooPath(a, i, g, 0);
  ZP[3] = tx * k; ZP[4] = ty * k; ZP[5] = tz * k; ZP[7] = 0.3 * sz;
};
// for the checks (tools/turntable.mjs --qa --moment): the scene time of the next snap of the animal at i, at or after
// t. The mouth begins to open then; it is wide open from 0.08 to 0.18 s later and shut again after 0.30 s
const dunkNextSnap = (a, i, t) => {
  const s = a[i + 4], hPer = 35 + 20 * dunkFr(s * 13.7), te = 1 + 3 + 2 * dunkFr(s * 5.9);
  for (let k = floor(t / hPer + dunkFr(s * 2.9)) - 1; ; k++) {
    const ts = (k - dunkFr(s * 2.9) + dunkHunt(k, s)) * hPer + te - 0.1;
    if (ts >= t) return ts;
  }
};
