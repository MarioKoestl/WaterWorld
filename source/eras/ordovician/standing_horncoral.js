// ============================================================================
// ordovician: horn coral (Grewingkia canadensis)
// ============================================================================
// Rebuilt 2026-11-28 after qa/ordovician.md, section S3. Before it: a cone with ring bumps from one even sine and
// eight three-sided sticks for tentacles.
// Sources: Digital Atlas of Ordovician Life, "Grewingkia canadensis": straight or slightly curved, strongly
// ringed, over 100 thin walls inside, reaching lengths in excess of 13 cm (not re-checked on 2026-11-28; the
// figures of docs/research/ordovician/horncoral.md stand). The soft parts are not known: the living model for all
// of them is a living solitary cup coral.
// It lies on its side, the tip sunk in the mud, the opening tilted up (S3). Modelled along +z: the tip at the
// origin and a little under y = 0, the opening at z = Len, the path bent a little and pitched up, so that the horn
// rests on the mud about a third of the way along and its opening looks up by about 25 degrees. world.js only
// turns it about y, so the model's own down stays down.
// The middle forms modelled (step 1 of the recipe in quality-gate.md), 2 to 10 % of a 10 cm horn: the uneven
// growth rings, the one or two rejuvenation collars where the coral shrank and grew on from a narrower start, the
// flattened underside it rests on, the rolled lip of the opening, the hollow of the calice with the boss in its
// middle, the domed fleshy disc with its radial grooves, the raised lips of the slit mouth, the swollen bases of
// the tentacles and their tapering tips.
// aux: 0.10 to 1.00 the outside of the horn (from the tip to the lip), 0.02 to 0.07 a crust of moss animals,
// -0.04 to -0.10 the lip, -0.14 to -0.30 the hollow of the calice, -0.34 to -0.48 the fleshy disc, -0.52 to -0.60
// the mouth and the gullet, -0.66 to -1.00 the tentacles (from base to tip). look.js reads the bands, and
// standSway moves everything below -0.64.

// dead: 0 living (a polyp in the opening), 1 an empty cup, 2 one broken across, 3 an empty cup with a crust of
// moss animals on it.
function meshHornCoral(sd, dead, lo) {
  rseed(500 + sd * 13 + dead * 211);
  const m = new Mesh();
  const Len = rr(0.07, 0.13), rOp = Len * rr(0.155, 0.205);
  const seg = lo ? 7 : 18;
  const brk = dead === 2;
  const tEnd = brk ? rr(0.62, 0.78) : 1;
  // The path. The horn LIES on the mud: over its first half its axis rises exactly as its own radius does, so
  // that its underside is flat and rests on the ground all along it, sunk in a little; from the kink on it curves
  // up, so that the opening looks up by about 25 degrees. A slight sideways swing with it (the source says straight
  // or slightly curved). The tip is the deepest point, dug into the mud.
  const swing = rr(-0.26, 0.26), sink = rOp * rr(0.32, 0.5), kink = rr(0.34, 0.54), lift = Len * rr(0.4, 0.62);
  const r0f = (t) => rOp * pow(max(t, 0.001), 0.62);
  const path = (t) => [swing * Len * t * t, r0f(t) - sink + lift * pow(max(0, t - kink), 1.6), Len * t];
  // the growth rings: uneven in spacing and in strength, some strong and some faint (S3). A dead one is worn, so
  // its rings are softer
  const wear = dead ? 0.72 : 1;
  const rg = [];
  for (let t = 0.1; t < tEnd - 0.03; t += rr(0.055, 0.135)) rg.push([t, rr(0.3, 1.25) * wear]);
  // one or two rejuvenation collars: a strong ring, and after it the horn goes on from a narrower start
  const col = [];
  for (const r of rg) if (rnd() < 0.18 && r[0] > 0.3) { col.push([r[0], rr(0.05, 0.1)]); r[1] = 1.3 * wear; }
  const rprof = (t) => {
    let r = r0f(t);
    let b = 0;
    for (const [rt, s] of rg) b += (0.075 + 0.11 * s) * exp(-pow((t - rt) / 0.0135, 2));
    for (const [ct, s] of col) b -= s * sstep(ct - 0.012, ct + 0.05, t);
    return r * (1 + b);
  };
  // the stations: three at every ring, so that the rings are form and not a line of colour
  const TS = [0, 0.04];
  for (let i = 0; i < rg.length; i++) {
    const rt = rg[i][0];
    TS.push(rt - 0.019, rt, rt + 0.016);
    const nx = i + 1 < rg.length ? rg[i + 1][0] : tEnd;
    if (nx - rt > 0.05) TS.push((rt + nx) * 0.5);
  }
  TS.push(tEnd);
  const ST = (lo ? TS.filter((t, i) => i % 3 === 0 || t === tEnd) : TS).filter((t) => t >= 0 && t <= tEnd).sort((a, b) => a - b);
  const pts = ST.map(path);
  const last = pts.length - 1;
  const oval = rr(0, PI), nRdg = 13;
  // the cross-section: a little oval, with faint lengthwise ridges, and flattened below where it rests on the mud
  const rf = (k, an) => rprof(ST[k]) * (1 + 0.055 * cos(2 * (an - oval)) + (lo ? 0 : (0.016 + 0.03 * ST[k]) * cos(nRdg * an + oval)))
    * (1 - 0.05 * pow(max(0, -sin(an)), 2));
  const af = (k) => 0.1 + 0.88 * ST[k];
  const rings = skinPath(m, pts, seg, rf, af, 0);
  // the tip: a small blunt point, the part that is sunk in the mud
  const tip = m.v(path(-0.02)[0], path(-0.02)[1], path(-0.02)[2], 0.1);
  for (let s = 0; s < seg; s++) m.tri(rings[0][s], tip, rings[0][(s + 1) % seg]);

  // the frame at the open end
  const A1 = _nrm(_add(pts[last], pts[last - 1], -1));
  const S1 = _nrm(_crs([0, 1, 0], A1)), U1 = _crs(A1, S1);
  const P1 = pts[last], rEnd = rprof(ST[last]);
  const at = (c, u, f) => _add(_add(_add(P1, S1, c), U1, u), A1, f);
  const ringAt = (rad, fw, aux) => {
    const o = [];
    for (let s = 0; s < seg; s++) { const an = s / seg * TAU; o.push(m.v(...at(cos(an) * rad, sin(an) * rad, fw), aux)); }
    return o;
  };
  // one ring joined to the next, wound so that the skin looks out of the horn and out of its opening
  const bandIn = (a, b) => { for (let s = 0; s < seg; s++) { const s2 = (s + 1) % seg; m.quad(a[s], a[s2], b[s2], b[s]); } };

  if (brk) {
    // a horn broken across: the rim is uneven, the wall shows its thickness, and the hollow goes on down the tube
    const jg = [];
    for (let s = 0; s < seg; s++) jg.push(rr(-0.015, 0.015) * Len);
    for (let s = 0; s < seg; s++) {
      const i = rings[last][s];
      for (let c = 0; c < 3; c++) m.p[i * 3 + c] += A1[c] * jg[s];
    }
    const wall = rEnd * 0.16;
    const inr = [], dp = [];
    for (let s = 0; s < seg; s++) {
      const an = s / seg * TAU, r = rf(last, an) - wall;
      inr.push(m.v(...at(cos(an) * r, sin(an) * r, jg[s] - wall * 0.3), -0.16));
    }
    bandIn(rings[last], inr);
    // down the inside of the tube to a point: what is left of the calice and of its walls
    let prev = inr;
    for (let i = 1; i <= (lo ? 1 : 3); i++) {
      const t = i / (lo ? 1 : 3), r = (rEnd - wall) * (1 - 0.8 * t);
      const ring = ringAt(r, -Len * 0.1 - rEnd * 1.5 * t, -0.2 - 0.08 * t);
      bandIn(prev, ring); prev = ring;
    }
    const c = m.v(...at(0, 0, -Len * 0.1 - rEnd * 1.9), -0.3);
    for (let s = 0; s < seg; s++) m.tri(prev[s], prev[(s + 1) % seg], c);
  } else {
    // the lip: the wall rolls over the rim and turns in, so the opening has an edge of its own and not a cut
    const lipA = ringAt(rEnd * 1.055, rEnd * 0.055, -0.05);
    const lipB = ringAt(rEnd * 1.045, rEnd * 0.13, -0.06);
    const lipC = ringAt(rEnd * 0.95, rEnd * 0.165, -0.075);
    const lipI = ringAt(rEnd * 0.86, rEnd * 0.1, -0.09);
    bandIn(rings[last], lipA); bandIn(lipA, lipB); bandIn(lipB, lipC); bandIn(lipC, lipI);
    if (dead) {
      // the empty cup: a hollow with a low boss in the middle. The thin walls the source names (over a hundred)
      // are the shader's: at 18 sides the mesh cannot carry them
      let prev = lipI;
      const dep = rEnd * rr(0.75, 1.15), nC = lo ? 2 : 4;
      for (let i = 1; i <= nC; i++) {
        const t = i / nC;
        const ring = ringAt(rEnd * 0.9 * (1 - 0.78 * pow(t, 1.25)), -dep * pow(t, 0.8), -0.16 - 0.1 * t);
        bandIn(prev, ring); prev = ring;
      }
      const c = m.v(...at(0, 0, -dep * 0.78), -0.3);
      for (let s = 0; s < seg; s++) m.tri(prev[s], prev[(s + 1) % seg], c);
    } else {
      // the fleshy disc: it begins under the lip, domes up over the opening, and carries a low groove over every
      // wall below it. Its rings grow from a circle at the rim into the ellipse of the mouth in the middle
      const nD = lo ? 2 : 5, mR = rEnd * rr(0.22, 0.29), mph = rr(0, PI);
      const grooves = lo ? 0 : rEnd * 0.03;
      const discRing = (t, aux) => {
        const o = [];
        for (let s = 0; s < seg; s++) {
          const an = s / seg * TAU;
          // the ring of tissue the tentacles stand on swells out over the lip (t near 0), and from there the
          // disc climbs to the mouth in the middle
          const rc = rEnd * (0.99 - 0.86 * pow(t, 1.1)), re = mR * (1 + 0.62 * cos(2 * (an - mph)));
          const r = mix(rc, re, pow(t, 2.2));
          const fw = rEnd * (0.16 + 0.26 * t * t - 0.1 * pow(1 - t, 3)) + grooves * cos(nRdg * an + oval) * (1 - t);
          o.push(m.v(...at(cos(an) * r, sin(an) * r, fw), aux));
        }
        return o;
      };
      let prev = lipI;
      for (let i = 0; i <= nD; i++) {
        const t = i / nD, ring = discRing(t, -0.35 - 0.11 * t);
        bandIn(prev, ring); prev = ring;
      }
      // the mouth: the raised lips of a slit, and a dark gullet behind them
      const slit = [], gul = [];
      for (let s = 0; s < seg; s++) {
        const an = s / seg * TAU, re = mR * (1 + 0.62 * cos(2 * (an - mph)));
        slit.push(m.v(...at(cos(an) * re * 0.5, sin(an) * re * 0.5, rEnd * 0.3), -0.53));
        gul.push(m.v(...at(cos(an) * re * 0.22, sin(an) * re * 0.22, rEnd * 0.19), -0.58));
      }
      bandIn(prev, slit); bandIn(slit, gul);
      const c = m.v(...at(0, 0, rEnd * 0.02), -0.6);
      for (let s = 0; s < seg; s++) m.tri(gul[s], gul[(s + 1) % seg], c);
      // the tentacles: two rows at the edge of the disc, 30 to 40 of them, short and tapering, each with its own
      // length, tilt and curl, and each swollen where it leaves the disc (S3: the count is an estimate, the soft
      // parts are not known)
      const rows = lo ? [[10, 0.88]] : [[19, 0.92], [17, 0.68]];
      for (const [nT, rr0] of rows) for (let i = 0; i < nT; i++) {
        const an = i / nT * TAU + rr(-0.12, 0.12), rb = rEnd * 0.97 * rr0;
        const L = Len * rr(0.05, 0.145), tr = rEnd * rr(0.06, 0.105) * (lo ? 1.3 : 1);
        const out = rr(0.45, 1.15), up = rr(0.5, 1.2);
        // how it curls while it stands: towards the mouth or away from it, and to one side, a little more at
        // every joint, so no two of them point the same way and none is a straight stick
        const cu = rr(-0.9, 1.5), cs = rr(-0.45, 0.45);
        const base = at(cos(an) * rb, sin(an) * rb, rEnd * (0.14 + 0.1 * (1 - rr0)));
        const rad = _nrm(_add(_add([0, 0, 0], S1, cos(an)), U1, sin(an)));
        const nP = lo ? 2 : 4, tp = [base];
        let q = base, d = _nrm(_add(_add([0, 0, 0], rad, out), A1, up));
        for (let j = 1; j <= nP; j++) {
          const sd2 = _side(d, A1, rad);
          d = _nrm(_add(_add(d, rad, cu * 0.62 / nP), sd2, cs * 0.8 / nP));
          q = _add(q, d, L / nP); tp.push(q);
        }
        skinPath(m, tp, lo ? 3 : 6, (k) => tr * (1 + 0.6 * (1 - sstep(0, 0.35, k / nP))) * (1 - 0.68 * pow(k / nP, 1.2)),
          (k) => -0.66 - 0.33 * k / nP, 1);
      }
    }
  }
  if (dead === 3) {
    // a crust of moss animals over a stretch of a dead horn (S2: crusts grow on stones, on dead shells and on some
    // horn corals). Its rim sinks a little into the horn, so there is no gap anywhere along it
    const srf = (t, an) => {
      const p = path(t), T = _nrm(_add(path(min(t + 0.02, 1)), path(max(t - 0.02, 0)), -1));
      const S = _nrm(_crs([0, 1, 0], T)), U = _crs(T, S), r = rprof(t) * 0.98;
      return _add(_add(p, S, cos(an) * r), U, sin(an) * r);
    };
    crustPatch(m, srf, rr(0.35, 0.72), PI / 2 + rr(-0.5, 0.5), rr(0.1, 0.18), rr(0.5, 0.9), rOp * rr(0.12, 0.2),
      0.07, lo ? 6 : 11, lo ? 2 : 3);
  }
  return m;
}
