// ============================================================================
// carboniferous: what the two animals with jointed armour share
// ============================================================================
// Step 5 of docs/briefs/carboniferous-plan.md: the sea scorpion (swimmers_adelophthalmus.js) and the small horseshoe crab
// (walkers_euproops.js). The pieces are the Silurian's (its swimmers_erettopterus.js, swimmers.js and
// walkers_eurypterus.js, where the reasons are), fitted to this era: the closed sleeves an armour is made of, the hard pieces
// of a limb with a step and a dark gap at every joint, and the compound eye that is part of the shell. (The room every animal of
// the mud keeps for itself is in walkers_euproops.js: only that one lives on the mud.)
const arF = (v) => (Number.isInteger(v) ? v + '.' : String(+v.toFixed(5))), arV3 = (v) => `vec3f(${v.map(arF).join(',')})`;
// (the same for any vector: a backtick inside a shader string would keep the build from shrinking it)
const arVec = (...v) => 'vec' + v.length + 'f(' + v.map((x) => (Number.isInteger(x) ? x + '.' : String(+x.toFixed(9)))).join(',') + ')';
const arSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], arCrs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const arUnit = (v) => { const l = hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

// ---------------------------------------------------------------- pieces the meshes are made of
// angles round a cross-section, n of them: closer together at the two edges (0 and PI), where the form turns
const arAng = (n) => Array.from({ length: n }, (_, k) => { const u = k / n * 4, q = floor(u), v = u - q; return (q + (q % 2 ? 1 - pow(1 - v, 1.6) : pow(v, 1.6))) * PI / 2; });
// rings of points, joined to a closed skin. R: the rings, each a closed loop of the same number of points. aux: a number, or
// what aux(ring, point) says. cap0, cap1: the ends are closed
function arLoft(m, R, aux, cap0, cap1) {
  const n = R[0].length, ax = (k, p) => (typeof aux === 'function' ? aux(k, p) : aux), I = R.map((r, k) => r.map((p) => m.v(p[0], p[1], p[2], ax(k, p))));
  for (let k = 0; k < R.length - 1; k++) for (let s = 0; s < n; s++) { const s2 = (s + 1) % n; m.quad(I[k][s], I[k][s2], I[k + 1][s2], I[k + 1][s]); }
  const cap = (k, flip) => {
    const c = [0, 0, 0]; for (const p of R[k]) for (let q = 0; q < 3; q++) c[q] += p[q] / n;
    const ci = m.v(c[0], c[1], c[2], ax(k, c)); for (let s = 0; s < n; s++) { const s2 = (s + 1) % n; if (flip) m.tri(I[k][s], I[k][s2], ci); else m.tri(I[k][s2], I[k][s], ci); }
  };
  if (cap0) cap(0, 0); if (cap1) cap(R.length - 1, 1);
}
// a loop of n points round c: ax wide along a, ay along b (two unit vectors); egg: thicker on the side against a
const arOval = (c, a, b, ax, ay, n, egg = 0) => Array.from({ length: n }, (_, k) => { const f = k / n * TAU, u = ax * cos(f), v = ay * sin(f) * (1 - egg * cos(f)); return [c[0] + a[0] * u + b[0] * v, c[1] + a[1] * u + b[1] * v, c[2] + a[2] * u + b[2] * v]; });
// a limb along the line pts, rad(k) thick at its point k, both ends closed
function arTube(m, pts, rad, sides, aux) {
  const R = []; let up = [0.31, 0.9, 0.3];
  for (let k = 0; k < pts.length; k++) { const t = arUnit(arSub(pts[min(k + 1, pts.length - 1)], pts[max(k - 1, 0)])), s = arUnit(arCrs(up, t)); up = arCrs(t, s); R.push(arOval(pts[k], s, up, rad(k), rad(k), sides)); }
  arLoft(m, R, aux, true, true);
}
// One hard piece of a limb, from P0 to P1: a closed sleeve, wide along a and high along b (two unit vectors across it), its two
// half widths at u along it (0 to 1) from W. o.bow: how far its middle is bent out along b, in shares of its length. It begins with a narrow neck that lies inside the collar of the piece before it,
// swells a little toward its far end and ends there in a collar with a hollow face, out of which the next piece comes. lv: its
// number, in 127ths: one more on the neck, in the shade of the collar before it, one less on its own collar. o.end 'tip': it
// runs out in a point; 'round': W alone says how it ends. o.egg: as arOval. o.col: how much of the flare of the collar it has; o.neck: how
// much wider than usual its neck is (0 to 1: a softer step)
function arPiece(m, P0, P1, a, b, W, lv, sides, o = {}) {
  const U = o.end === 'tip' ? [[-0.10, 0.50, 1], [0.03, 0.72, 1], [0.12, 0.90, 0], [0.40, 0.94, 0], [0.68, 0.70, 0], [0.88, 0.40, 0], [1, 0.12, 0]]
    : o.end === 'round' ? [[-0.08, 0.50, 1], [0.03, 0.74, 1], [0.11, 0.92, 0], [0.28, 1, 0], [0.48, 1, 0], [0.66, 1, 0], [0.80, 1, 0], [0.90, 1, 0], [0.96, 1, 0], [0.99, 1, 0]]
      : [[-0.10, 0.50, 1], [0.03, 0.72, 1], [0.12, 0.90, 0], [0.45, 1, 0], [0.80, 1.02, 0], [0.93, 1.07, -1], [0.995, 1.055, -1], [0.985, 0.86, 1]];
  const cf = (f, k) => (f > 1 ? 1 + (f - 1) * (o.col === undefined ? 1 : o.col) : k < 3 && o.neck ? mix(f, 0.96, o.neck) : f), ln = hypot(...arSub(P1, P0)) * (o.bow || 0);
  arLoft(m, U.map(([u, f], k) => { const w = W(clamp(u, 0, 1)); return arOval([0, 1, 2].map((q) => P0[q] + (P1[q] - P0[q]) * u + b[q] * ln * 4 * u * (1 - u)), a, b, w[0] * cf(f, k), w[1] * cf(f, k), sides, o.egg || 0); }), (k) => (lv + U[k][2]) / 127, true, true);
}
// the number that a row of pairs [at, number] has at v, between its neighbours
const arRow = (T, v) => { let k = 0; while (k < T.length - 2 && v > T[k + 1][0]) k++; return mix(T[k][1], T[k + 1][1], clamp((v - T[k][0]) / (T[k + 1][0] - T[k][0]), 0, 1)); };
// a round spine from the point o the way d, h long and r thick at its root, bent down by dn of its length
function arSpine(m, o, d, h, r, dn, aux, sides = 5) {
  const e1 = arUnit(arCrs(d, abs(d[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0])), e2 = arCrs(d, e1), R = [[-0.15, 1.15], [0.12, 0.92], [0.5, 0.6], [0.82, 0.3], [1, 0.05]];
  arLoft(m, R.map(([u, f]) => arOval([0, 1, 2].map((q) => o[q] + d[q] * h * u - (q === 1 ? dn * h * u * u : 0)), e1, e2, r * f, r * f, sides)), aux, true, true);
}

// ---------------------------------------------------------------- the compound eye
// The eye is part of the shell, not a piece laid on it: the mesh raises a low dome out of the shell's own surface, and the
// shader says what is eye from where a place lies in the plane of the eye (seaEyeR, here and in S_ARM: change one, change the
// other). So there is no seam and no line where eye and shell meet. seaEyeR: where a place is in the eye, 0 at its middle and 1
// on its outline; u along the eye and v across it, in half axes of the eye; k bends the oval to a kidney. seaEyeH: how high the
// dome stands at r
const seaEyeR = (u, v, k) => hypot(u, v + k * (u * u - 0.35)), seaEyeH = (r) => { const q = max(1 - r * r, 0); return q * q; };
// An eye E of a kind, for its right side: eye its middle on the shell, ea and eb the two ways along the shell there (along the
// eye and across it), en the way out of it; eA and eB its half axes, eK how far it is bent, eH how far it bulges. seaEyeAt sets
// the first four for the place t, f of a shell S(t, f); seaEyeLift gives a point P of the shell with the dome on it. E.dir
// (optional): the way along the eye, in place of the way of t
const seaEyeAt = (E, S, t, f, dt, df) => {
  const a0 = arUnit(arSub(S(t + dt, f), S(t - dt, f))), F0 = arSub(S(t, f + df), S(t, f - df)); let n = arUnit(arCrs(F0, a0)); if (n[1] < 0) n = n.map((v) => -v);
  const w = E.dir || a0, k = w[0] * n[0] + w[1] * n[1] + w[2] * n[2], a = arUnit(w.map((v, q) => v - n[q] * k));
  E.eye = S(t, f); E.ea = a; E.eb = arCrs(n, a); E.en = n;
};
const seaEyeLift = (P, E, deep = 0.012) => {
  const sx = P[0] < 0 ? -1 : 1, d = [P[0] * sx - E.eye[0], P[1] - E.eye[1], P[2] - E.eye[2]], on = (v) => d[0] * v[0] + d[1] * v[1] + d[2] * v[2];
  if (abs(on(E.en)) > deep) return P;
  const h = E.eH * seaEyeH(seaEyeR(on(E.ea) / E.eA, on(E.eb) / E.eB, E.eK) / 1.3); return h > 0 ? [P[0] + E.en[0] * h * sx, P[1] + E.en[1] * h, P[2] + E.en[2] * h] : P;
};

// ---------------------------------------------------------------- shaders
const S_ARM = /*wgsl*/`
fn arRx(v: vec3f, a: f32) -> vec3f { let c = cos(a); let s = sin(a); return vec3f(v.x, v.y * c - v.z * s, v.y * s + v.z * c); }
fn arRy(v: vec3f, a: f32) -> vec3f { let c = cos(a); let s = sin(a); return vec3f(v.x * c - v.z * s, v.y, v.x * s + v.z * c); }
fn arRz(v: vec3f, a: f32) -> vec3f { let c = cos(a); let s = sin(a); return vec3f(v.x * c - v.y * s, v.x * s + v.y * c, v.z); }
fn arRk(v: vec3f, k: vec3f, a: f32) -> vec3f { let c = cos(a); return v * c + cross(k, v) * sin(a) + k * (dot(k, v) * (1. - c)); }
fn seaEyeR(q: vec2f, k: f32) -> f32 { return length(vec2f(q.x, q.y + k * (q.x * q.x - .35))); }
// Small raised scales that point to the rear, the nearest one to the place q (in cells of its layer; q.y grows to the rear).
// A scale sits where it likes in its cell and has a size of its own, and of all cells only the share fill has one. A low
// half-moon, long before its top and steep behind it: 0 to 1
fn arGrain(q: vec2f, sd: f32, fill: f32) -> f32 {
  let c = floor(q); let f = q - c; let h = h31(vec3f(c, sd)); let h2 = fract(h * 57.31 + .37); let h3 = fract(h * 113.7 + .71);
  let d = f - vec2f(.34 + .32 * h2, .40 + .26 * h3); let r = length(vec2f(d.x / (.20 + .10 * h), (d.y + .9 * d.x * d.x) / select(.30, .11, d.y > 0.)));
  return step(fract(h * 31.7), fill) * sat(1. - r * r);
}
// The light on the smooth wet dome of an eye, on top of the light of the shell: the sun as one soft highlight, the bright water
// above as a broad sheen on what of it faces up. Both move over the dome with the eye of the viewer: that makes a dome of it
fn arEyeShine(ns: vec3f, wp: vec3f) -> vec3f {
  let V = normalize(g.cam.xyz - wp); let z = zone(wp); let H = normalize(V + g.sun.xyz); let R = reflect(0. - V, ns);
  return sunE(wp.y, z) * shadow4(wp + ns * .02) * (pow(sat(dot(ns, H)), 90.) * .16) + amb(wp, vec3f(0., 1., 0.), 1., z) * (pow(sat(R.y), 3.) * .10);
}
`;
