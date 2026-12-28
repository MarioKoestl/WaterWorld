// ============================================================================
// silurian: what stands still (what its meshes share)
// ============================================================================
// Step 2 of docs/briefs/silurian-plan.md: the reef builders and the sea lilies. Each is modelled at true size in
// metres (one unit is one metre), with its foot at y = 0. aux (the fourth number of a vertex) tells the material in
// look.js what part of the thing a place is. One file per kind, in the order the build reads them:
// standing_crinoid.js, standing_favosites.js, standing_halysites.js, standing_stromatoporoid.js. This file holds
// what they share: the small vector helpers and the two skins over a chain of cross-sections (as the Ordovician
// has them).
const _nrm = (v) => { const l = hypot(v[0], v[1], v[2]); return l > 1e-9 ? [v[0] / l, v[1] / l, v[2] / l] : [1, 0, 0]; };
const _add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];
const _crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// a unit vector across d: from d and a, or from d and the spare b where those two point the same way
const _side = (d, a, b) => { const c = _crs(d, a); return hypot(c[0], c[1], c[2]) > 0.08 ? _nrm(c) : _nrm(_crs(d, b)); };
// v turned by the angle an about the axis ax (Rodrigues): the plane of a fork turns at every fork
const _rot = (v, ax, an) => {
  const c = cos(an), s = sin(an), k = _crs(ax, v), d = (ax[0] * v[0] + ax[1] * v[1] + ax[2] * v[2]) * (1 - c);
  return [v[0] * c + k[0] * s + ax[0] * d, v[1] * c + k[1] * s + ax[1] * d, v[2] * c + k[2] * s + ax[2] * d];
};

// One skin over a chain of cross-sections along any path in space. The frame is carried from one station to the
// next (never rebuilt from a fixed up-vector), so the skin does not twist and does not flip where the path turns
// upward. rf(k, an) is the radius at station k in the direction an round the axis, so a cross-section is never a
// circle; af(k) the aux there. cap: close the last ring with two shrinking rings and a point, so a tip is blunt and
// round instead of a cone. Returns the rings, the first and the last left open.
function skinPath(m, pts, sides, rf, af, cap) {
  let u = [0.31, 0.9, 0.3], T = [0, 0, 1], S = [1, 0, 0];
  const rings = [], last = pts.length - 1;
  for (let k = 0; k <= last; k++) {
    const p = pts[k], a = pts[max(k - 1, 0)], b = pts[min(k + 1, last)];
    T = _nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    S = _crs(u, T);
    let sl = hypot(S[0], S[1], S[2]);
    if (sl < 1e-7) { u = abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; S = _crs(u, T); sl = hypot(S[0], S[1], S[2]) || 1; }
    S = [S[0] / sl, S[1] / sl, S[2] / sl];
    u = _crs(T, S);
    const ring = [];
    for (let j = 0; j < sides; j++) {
      const an = j / sides * TAU, c = cos(an), d = sin(an), r = rf(k, an);
      ring.push(m.v(p[0] + (S[0] * c + u[0] * d) * r, p[1] + (S[1] * c + u[1] * d) * r, p[2] + (S[2] * c + u[2] * d) * r, af(k)));
    }
    rings.push(ring);
  }
  for (let k = 0; k < last; k++) for (let j = 0; j < sides; j++) {
    const j2 = (j + 1) % sides; m.quad(rings[k][j], rings[k][j2], rings[k + 1][j2], rings[k + 1][j]);
  }
  if (cap) {
    const p = pts[last], aL = af(last);
    let prev = rings[last];
    for (const [sh, fw] of [[0.74, 0.42], [0.38, 0.72]]) {
      const ring = [];
      for (let j = 0; j < sides; j++) {
        const an = j / sides * TAU, c = cos(an), d = sin(an), r = rf(last, an);
        ring.push(m.v(p[0] + (S[0] * c + u[0] * d) * r * sh + T[0] * r * fw, p[1] + (S[1] * c + u[1] * d) * r * sh + T[1] * r * fw,
          p[2] + (S[2] * c + u[2] * d) * r * sh + T[2] * r * fw, aL));
      }
      for (let j = 0; j < sides; j++) { const j2 = (j + 1) % sides; m.quad(prev[j], prev[j2], ring[j2], ring[j]); }
      prev = ring;
    }
    const r0 = rf(last, 0), c = m.v(p[0] + T[0] * r0 * 0.9, p[1] + T[1] * r0 * 0.9, p[2] + T[2] * r0 * 0.9, aL);
    for (let j = 0; j < sides; j++) m.tri(prev[j], prev[(j + 1) % sides], c);
  }
  return rings;
}

// One skin over a chain of cross-sections whose centre line bends in the x-y plane: the holdfast, the stalk and the
// cup of a sea lily are one skin, so there is no seam anywhere along it. rf(k, angle) is the radius at station k,
// af(k) the aux there. The frame takes +z as the binormal, so nothing twists along the line.
function skinXY(m, pts, sides, rf, af) {
  const rings = [];
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k], a = pts[max(k - 1, 0)], b = pts[min(k + 1, pts.length - 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2];
    const tl = hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    let sx = 0 - ty, sy = tx; const sl = hypot(sx, sy) || 1; sx /= sl; sy /= sl;
    const ux = 0 - tz * sy, uy = tz * sx, uz = tx * sy - ty * sx;
    const ring = [];
    for (let s = 0; s < sides; s++) {
      const an = s / sides * TAU, c = cos(an), d = sin(an), r = rf(k, an);
      ring.push(m.v(p[0] + (sx * c + ux * d) * r, p[1] + (sy * c + uy * d) * r, p[2] + uz * d * r, af(k)));
    }
    rings.push(ring);
  }
  for (let k = 0; k < rings.length - 1; k++) for (let s = 0; s < sides; s++) {
    const s2 = (s + 1) % sides; m.quad(rings[k][s], rings[k][s2], rings[k + 1][s2], rings[k + 1][s]);
  }
  return rings;
}
