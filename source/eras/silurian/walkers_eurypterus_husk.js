// Silurian, step 7b of docs/briefs/silurian-plan.md: the shed skins of the sea scorpion of the mud (rule L10 of
// docs/briefs/era-silurian.md). Most fossils of this animal are shed skins, many of them in pieces
// (docs/research/silurian/eurypterus.md); the skin is thin, yellowish and lets light through.
// Until step 7 a skin was the living animal pressed flat, with holes torn into it by a noise. Seen from above that
// was a pale head on a dark trunk that ended in a straight cut (Mario, 2026-12-30): the shader took the outside of
// some plates for their inside and painted it dark, and the noise took the whole hind body away. Now a skin has a
// mesh of its own: an upper sheet that has sunk onto the lower one, in creases, its edges a little raised, open at
// the front where the animal left it (as a horseshoe crab leaves its skin; for this animal an estimate), the legs
// limp and flat on the mud. Where it is torn the edges are ragged, the two sides of a tear fit each other and the
// pieces lie side by side. How a skin sinks, tears and lies is an estimate, its outline is the animal's
// (EU_ZB, EU_WF, EU_WR, euHead, EU_LEGS in walkers_eurypterus.js).
//
// EU_SKINS: the five kinds of skin. s: a number for its noise; bend: how far the hind body lies bent to the side
// (radians); open: how far the front gapes; head: the way the head shield lies off the trunk with everything that
// hangs on it [turned by, to the side, forward]; cut: where the trunk is torn (body lengths, as z of the mesh) and
// how what is behind the tear lies [turned by, to the side, forward]; legs: how each side's legs are bent; loose:
// one paddle has come off and lies beside it [x, z, angle]
const EU_SKINS = [
  { s: 1.7, bend: 0.50, open: 0.8, head: [0.05, 0, 0], legs: [0.24, -0.13], pad: [0.10, 0.34] },
  { s: 4.1, bend: -0.24, open: 1, head: [0.36, 0.014, 0.046], legs: [-0.12, 0.22], pad: [0.30, 0.02] },
  { s: 7.9, bend: 0.12, open: 0.5, head: [-0.07, 0, 0.002], cut: 0.137, rear: [-0.42, -0.012, -0.036], legs: [0.15, 0.20], pad: [0.02, 0.24] },
  { s: 11.3, bend: -0.30, open: 0.9, head: [-0.30, -0.02, 0.052], cut: 0.044, rear: [0.62, 0.045, -0.040], legs: [0.26, -0.10], pad: [0.22, 9], loose: [-0.245, 0.10, 2.5] },
  { s: 15.2, bend: -1.05, open: 0.6, head: [-0.10, 0, 0], legs: [-0.18, 0.16], pad: [0.36, 0.08] },
];
// The mesh of skin v (lo: for further off). x across, z along the body, y up from the mud, in body lengths. aux:
// how much a place lies in the shade of what lies over it (0 to -1), and above 0 the clear skin of an eye.
// m.parts: the points of its pieces, for the shadow and for the room it takes (euSkinOf below)
function meshEuHusk(v, lo) {
  const S = EU_SKINS[v], m = new Mesh(), parts = []; let part = null;
  const nz = (x, z, f, k) => fbm(x * f + S.s * 3.1 + k, 2.7 + k, z * f + S.s * 1.3, 2), fold = (x, z, f, k) => 1 - min(abs(fbm(x * f + S.s * 1.9 + k, 5.3 + k, z * f + S.s * 4.7, 2) - 0.5) * 9, 1);
  // how the upper sheet lies over the lower one at a place: broad buckles, and creases with a sharp bottom
  const crump = (x, z) => 1.35 * (nz(x, z, 12, 0) - 0.5) + 0.30 * (nz(x, z, 33, 20) - 0.5) - 0.60 * fold(x, z, 7, 40) - 0.14 * fold(x, z, 17, 60);
  // the hind body bent as an arc that keeps its length (as euSkin bends it)
  const bend = (x, z) => {
    if (z >= EU.hz || !S.bend) return [x, z];
    const sa = EU.hz - z, sc = min(sa, EU.hind), a = S.bend * sc / EU.hind, R = EU.hind / S.bend, r = sa - sc;
    return [R * (1 - cos(a)) + r * sin(a) + x * cos(a), EU.hz - R * sin(a) - r * cos(a) + x * sin(a)];
  };
  const lay = (T, pz) => ([x, y, z, o]) => { const c = cos(T[0]), s = sin(T[0]), q = z - pz; return [x * c - q * s + T[1], y, pz + x * s + q * c + T[2], o]; };
  const onHead = lay(S.head, 0.36), onRear = S.rear ? lay(S.rear, S.cut) : (p) => p, one = (p) => p;
  const put = (p) => { part.push(p[0], p[2]); return m.v(p[0], p[1], p[2], p[3] || 0); };
  const piece = () => { parts.push(part = []); };
  // a sheet of nr rows by nc places, at(r, c) says where (nothing where it was torn away)
  const sheet = (nr, nc, at) => {
    const I = Array.from({ length: nr }, (_, r) => Array.from({ length: nc }, (_, c) => { const p = at(r, c); return [put(p), p[4] || 0]; }));
    for (let r = 0; r + 1 < nr; r++) for (let c = 0; c + 1 < nc; c++) {
      const a = I[r][c], b = I[r][c + 1], d = I[r + 1][c + 1], e = I[r + 1][c];
      if (a[1] && b[1] && d[1] && e[1]) continue;
      m.quad(a[0], b[0], d[0], e[0]);
    }
  };
  const across = (n) => Array.from({ length: n + 1 }, (_, k) => 0.55 * cos(PI * k / n) + 0.45 * (1 - 2 * k / n));
  // --- the head shield: two sheets, joined along the sides and at the rear corners, open at the front. zf: the
  // front of the shield at x across it (its outline is euHead's)
  piece();
  const wH = (t) => 0.112 * (1 - 0.045 * t) * pow(max(1 - pow(t, 3.2), 0), 0.36);
  const zf = (x) => { let a = 0, b = 1; for (let k = 0; k < 18; k++) { const t = (a + b) / 2; if (wH(t) > abs(x)) a = t; else b = t; } return a; };
  const AH = across(lo ? 10 : 38), TF = AH.map((a) => zf(a * 0.1119)), nH = lo ? 5 : 17;
  const ex = abs(EU.eye[0]), ez = EU.eye[2], bl = hypot(EU.eb[0], EU.eb[2]) || 1;
  for (const up of [1, 0]) sheet(up ? nH : lo ? 2 : 5, AH.length, (r, c) => {
    const a = AH[c], x0 = a * 0.1119, s = r / ((up ? nH : lo ? 2 : 5) - 1), t = TF[c] * (1 - pow(1 - s, 1.25)), rimS = pow(max(1 - pow(abs(a), 8), 0), 0.5), k = rimS * pow(max(1 - pow(s, 9), 0), 0.5);
    let x = x0, z = 0.343 + 0.157 * t, y = 0.0014, o = 0;
    if (up) {
      const g = S.open * (1 - sstep(0.45, 0.86, abs(a))) * sstep(0.62, 1, s), rm = exp(-pow((abs(a) - 0.86) / 0.13, 2));
      y = 0.0040 + k * (0.0085 * (0.62 + 0.38 * rm) + 0.0105 * crump(x0, z)) + 0.0150 * g * g + 0.0032 * (1 - sstep(0, 0.12, s));
      if (y < 0.0034) y = 0.0034;
      z -= g * (0.020 + 0.012 * (nz(x0, 0, 60, 5) - 0.5));
      if (s === 0) z += 0.0022 * (nz(x0, 0.4, 40, 9) - 0.5);
      const u = (z - ez) / EU.eA, q = (abs(x0) - ex) / EU.eB * Math.sign(EU.eb[0] || 1), rr2 = seaEyeR(u, q, EU.eK);
      if (rr2 < 1.25) { y += 0.0034 * seaEyeH(rr2); o = 0.9 * sstep(1.12, 0.78, rr2); }
    } else { y += 0.0030 * sstep(0.86, 1, s); o = -0.75 * (1 - sstep(0.90, 1, s)); }
    return onHead([x, y, z, o]);
  });
  // --- the twelve plates of the trunk, each two sheets joined at the sides. A plate comes out from under the lip
  // of the one before it. Where the trunk is torn (S.cut) the sheets end in a ragged line: the same one for what
  // is before the tear and what is behind it, and another for the lower sheet, which so looks out from under the
  // upper one. A skin whose head shield has come off has such an edge at the front of its trunk
  const tri = (x) => abs(x - floor(x) - 0.5) * 2;
  const rag = (x, low) => 0.026 * (nz(x, low, 24, 70 + low * 7) - 0.5) + 0.012 * tri(x * 31 + S.s + low * 0.4 + 0.9 * nz(x, 0, 30, 3)) + 0.007 * tri(x * 83 + S.s * 2.3 + low * 0.3) - 0.030 * exp(-pow((x - 0.045 * sin(S.s * 5 + low)) / 0.007, 2)) - 0.013 + 0.012 * low;
  const off = hypot(S.head[1], S.head[2]) > 0.02;
  piece();
  for (let j = 0; j < 12; j++) {
    const z0 = EU_ZB[j], L = z0 - EU_ZB[j + 1], wide = j < 7, hm = wide ? 0.0082 : 0.0125 - 0.0008 * (j - 7), ep = j < 6 ? 0.10 : j < 11 ? 0.24 : 0.44;
    const cutHere = S.cut !== undefined && S.cut < z0 + 0.03 && S.cut > EU_ZB[j + 1] - 0.03;
    const A = across(lo ? (wide ? 8 : 6) : wide ? (cutHere || (off && j === 0) ? 64 : 34) : cutHere ? 40 : 18), U = lo ? [-0.18, 0.05, 1] : [-0.2, 0, 0.12, 0.3, 0.5, 0.7, 0.86, 0.96, 1.0];
    const tx = 0.006 * (nz(j * 0.7, 1, 1, 80) - 0.5), ty = 0.05 * (nz(j * 0.9, 2, 1, 90) - 0.5);
    const sides = S.cut === undefined || S.cut < EU_ZB[j + 1] - 0.03 ? [0] : S.cut > z0 + 0.03 ? [1] : [0, 1];
    for (const rear of sides) {
      if (rear && parts.length === 2) piece();
      for (const up of [1, 0]) sheet(up ? U.length : lo ? 2 : 4, A.length, (r, c) => {
        const a = A[c], u = up ? U[r] : [lo ? -0.05 : -0.05, lo ? 1 : 0.3, 0.7, 1][r], cu = clamp(u, 0, 1), lip = sstep(0.7, 1, cu);
        const w = mix(EU_WF[j], EU_WR[j], cu) * (0.965 + 0.045 * cu) * (up ? 1 : 0.985) + (j === 11 ? 0.007 * lip : 0), aa = abs(a), k = pow(max(1 - pow(aa, wide ? 7 : 3), 0), 0.5);
        let x = a * w, z = z0 - u * L - lip * L * ep * pow(aa, 6) + 0.0018 * (nz(x, j, 45, 11) - 0.5) * lip, gone = 0, o = 0, y = 0.0012;
        z += ty * x; x += tx;
        if (up) {
          const rm = exp(-pow((aa - 0.80) / 0.16, 2)), mid = wide ? 0.60 + 0.40 * rm : 1 - 0.34 * exp(-pow(a / 0.24, 2));
          y = 0.0026 + 0.0034 * sstep(-0.1, 1, u) * (0.4 + 0.6 * k) + k * hm * (mid + 0.95 * crump(x, z));
          if (y < 0.0026) y = 0.0026;
          if (u < 0.001) y *= 0.62;
          o = -0.85 * sstep(0.12, 0, u) - 0.16 * sstep(0.6, 0.1, u) + 0.0;
        }
        if (off && j === 0) { const zc = z0 + 0.012 + 0.6 * rag(x, 1 - up); if (u < 0.5 && r === 0) z = zc; if (up && u < 0.12) { y = max(y, 0.004) + 0.003 * nz(x, 0, 50, 13); o *= 0.3; } else if (!up) o = -0.5; }
        if (S.cut !== undefined) {
          const zc = S.cut + rag(x, 1 - up);
          if (rear ? z > zc : z < zc) { z = zc; gone = 1; if (up) y += 0.0035 * nz(x, 0, 70, 17); else o = -0.35; }
        }
        const q = bend(x, z); return (rear ? onRear : one)([q[0], y, q[1], o, gone]);
      });
    }
  }
  // --- the tail spike: it is the hardest part and keeps its shape, a low ridge that lies on the mud
  {
    const V = lo ? [0, 0.4, 1] : [0, 0.06, 0.2, 0.4, 0.6, 0.8, 0.93, 1], Q = [[1, 0.2], [0.55, 0.75], [0, 0.45], [-0.55, 0.75], [-1, 0.2]];
    piece();
    sheet(V.length, Q.length, (r, c) => { const s = V[r], [px, py] = Q[c], a = 0.0165 * (1 - s) + 0.0008, q = bend(a * px + 0.012 * s * s * sin(S.s), -0.226 - 0.274 * s); return onRear([q[0], 0.0012 + (0.0100 * pow(1 - s, 0.8) + 0.001) * py, q[1], 0]); });
  }
  // --- the limbs: flat sleeves with a neck at every joint, limp on the mud. P: where one begins, an: the way it
  // points (0 ahead, turned outward), G: its pieces [length, half width], bd: how far it bends at each joint, h:
  // how high it lies, sx: the side, sp: the length of its spines. They have no under side: they lie on it
  const limb = (P, an, G, bd, h, sx, sp, to) => {
    let x = P[0], z = P[1], a = an;
    G.forEach(([len, w0, w1, end], k) => {
      const dx = sin(a) * sx, dz = cos(a), px = dz, pz = -dx, last = k === G.length - 1;
      const U = lo ? [[0, 0.8], [0.9, 1]] : end ? [[-0.06, 0.55], [0.08, 0.8], [0.3, 0.97], [0.55, 1], [0.75, 0.92], [0.9, 0.68], [0.97, 0.42], [1, 0.12]] : last ? [[-0.08, 0.6], [0.1, 0.9], [0.5, 0.7], [1, 0.1]] : [[-0.08, 0.55], [0.06, 0.8], [0.2, 0.95], [0.8, 1], [0.94, 1.1], [1, 0.9]];
      sheet(U.length, 5, (r, c) => {
        const [u, f] = U[r], w = mix(w0, w1, clamp(u, 0, 1)) * f, [e, y] = [[1, 0.3], [0.55, 1], [-0.05, 0.7], [-0.6, 1], [-1, 0.3]][c], xx = x + dx * len * u + px * w * e, zz = z + dz * len * u + pz * w * e;
        return to([xx, 0.0012 + h * y * (0.55 + 0.45 * f) * (0.75 + 0.7 * nz(xx, zz, 50, 31)) + (end && y > 0 ? 0.003 * crump(xx, zz) : 0), zz, u < 0.05 ? -0.45 : 0]);
      });
      if (sp && !lo && k > 0 && !last) for (const e of [1, -1]) {
        const bx = x + dx * len * 0.86 + px * w1 * 0.6 * e, bz = z + dz * len * 0.86 + pz * w1 * 0.6 * e, L = sp * (1 - 0.1 * k), tx = 0.72 * dx + 0.69 * px * e, tz = 0.72 * dz + 0.69 * pz * e, q = 0.0016;
        const T = [[bx - tz * q, 0.0016, bz + tx * q], [bx, 0.0042, bz], [bx + tz * q, 0.0016, bz - tx * q], [bx + tx * L, 0.0014, bz + tz * L]].map((p) => put(to(p)));
        m.tri(T[0], T[1], T[3]); m.tri(T[1], T[2], T[3]);
      }
      x += dx * len; z += dz * len; a += bd * (0.7 + 0.6 * nz(k * 1.3 + sx, an, 1, 100));
    });
  };
  piece();
  [1, -1].forEach((sx, i) => {
    EU_LEGS.forEach((G, j) => {
      const C = curve(G.S, 30), J = G.J.map((f) => C[round(f * 30)]), len = J.slice(1).map((p, k) => hypot(p[0] - J[k][0], p[1] - J[k][1], p[2] - J[k][2]));
      // (they come out from under the edge of the shield, fanned out to the front and the side, all legs of a side
      // bent the same way: as the water left them)
      const zE = [0.478, 0.448, 0.410, 0.372][j], xE = 0.93 * wH((zE - 0.343) / 0.157), an = [0.42, 0.86, 1.28, 1.72][j] + 0.55 * (nz(j, sx, 1.7, 110) - 0.5) + 0.45 * S.legs[i];
      const L = len.slice(1), k0 = 1.22, n = L.length;
      limb([sx * xE, zE], an, L.map((l, k) => [l * k0, 1.5 * G.r * (1 - 0.13 * k), 1.5 * G.r * (1 - 0.13 * (k + 1)), 0]), 2.1 * S.legs[i] * (3 / n), 0.0046, sx, j < 3 ? 0.021 : 0, onHead);
    });
    // the paddles: three broad pieces and the blade of two
    if (S.pad[i] < 9) limb([sx * 0.090, 0.352], 1.78 + S.pad[i], [[0.036, 0.0145, 0.0165, 0], [0.042, 0.0165, 0.0185, 0], [0.068, 0.0195, 0.0330, 0], [0.066, 0.0325, 0.0300, 1]], 0.10 * (i ? -1 : 1), 0.0040, sx, 0, onHead);
  });
  if (S.loose) { piece(); limb([S.loose[0], S.loose[1]], S.loose[2], [[0.036, 0.0125, 0.0150, 0], [0.037, 0.0145, 0.0165, 0], [0.042, 0.0165, 0.0185, 0], [0.068, 0.0195, 0.0330, 0], [0.066, 0.0325, 0.0300, 1]], 0.09, 0.0040, 1, 0, one); }
  m.parts = parts;
  return m;
}
// What is known of the five skins without drawing them (from their far meshes): mid, the middle of the room each
// takes; hull: its outline as the points furthest out in 24 directions, from that middle; disc: up to five ovals
// for its shadow, one under each piece [x, z, half length across, half length along, angle]
const EU_SKIN = EU_SKINS.map((_, v) => {
  const P = meshEuHusk(v, 1).parts, all = P.flat(); let x0 = 9, x1 = -9, z0 = 9, z1 = -9;
  for (let k = 0; k < all.length; k += 2) { x0 = min(x0, all[k]); x1 = max(x1, all[k]); z0 = min(z0, all[k + 1]); z1 = max(z1, all[k + 1]); }
  const mid = [(x0 + x1) / 2, (z0 + z1) / 2], hull = [];
  for (let e = 0; e < 24; e++) { const c = cos(e * TAU / 24), s = sin(e * TAU / 24); let b = -9, at = 0; for (let k = 0; k < all.length; k += 2) { const q = all[k] * c + all[k + 1] * s; if (q > b) { b = q; at = k; } } hull.push([all[at] - mid[0], all[at + 1] - mid[1]]); }
  const disc = P.filter((_, k) => k !== P.length - (EU_SKINS[v].loose ? 2 : 1)).slice(0, 5).map((p) => {
    const n = p.length / 2; let mx = 0, mz = 0, a = 0, b = 0, d = 0;
    for (let k = 0; k < p.length; k += 2) { mx += p[k] / n; mz += p[k + 1] / n; }
    for (let k = 0; k < p.length; k += 2) { const x = p[k] - mx, z = p[k + 1] - mz; a += x * x / n; b += x * z / n; d += z * z / n; }
    const an = 0.5 * atan2(2 * b, d - a), c = cos(an), s = sin(an); let hx = 0, hz = 0;
    for (let k = 0; k < p.length; k += 2) { const x = p[k] - mx, z = p[k + 1] - mz; hx = max(hx, abs(x * c - z * s)); hz = max(hz, abs(x * s + z * c)); }
    return [mx - mid[0], mz - mid[1], hx, hz, an];
  });
  while (disc.length < 5) disc.push([0, 0, 0, 0, 0]);
  return { mid, hull, disc };
});
const S_EUHUSK = /*wgsl*/`
const EU_SKM = array<vec2f, 5>(${EU_SKIN.map((k) => euVec(k.mid)).join(',')});
const EU_SKD = array<vec4f, 25>(${EU_SKIN.flatMap((k) => k.disc.map((d) => euVec(d.slice(0, 4)))).join(',')});
const EU_SKA = array<f32, 25>(${EU_SKIN.flatMap((k) => k.disc.map((d) => erF(d[4]))).join(',')});
// An instance of a skin: a = where its middle lies (y: the ground as it is drawn there, which is up to 2 mm off the
// formula of the floor: more than a skin is thick) and how far it reaches, b = the angle it lies at, which of the
// five it is (8 more: its mirror image), its length, its seed. euSkinAt: a place l of it (x across, y up, z along)
// in the world
fn euSkinAt(a: vec4f, b: vec4f, l: vec3f, k: i32) -> vec3f {
  let L = b.z * (1. - ss(${erF(EUF.far - 3)}, ${erF(EUF.far - 0.3)}, distance(g.cam.xyz, a.xyz)));
  let q = vec2f((l.x - EU_SKM[k].x) * select(1., -1., b.y > 7.5), l.z - EU_SKM[k].y); let c = cos(b.x); let s = sin(b.x);
  let xz = a.xz + L * vec2f(q.x * s + q.y * c, q.y * s - q.x * c);
  return vec3f(xz.x, sgFloor(xz) + a.y - sgFloor(a.xz) + L * l.y, xz.y);
}
// what lies flat on the mud is drawn as if it were d metres nearer to the viewer than it is: the shadow over the mud,
// the skin over its shadow
fn euNear(wp: vec3f, d: f32) -> vec4f {
  var c = g.vp * vec4f(wp, 1.); let V = g.cam.xyz - wp; let l = length(V);
  let e = g.vp * vec4f(wp + V / l * min(d, .2 * l), 1.); c.z = e.z / e.w * c.w; return c;
}
@vertex fn vsEuHusk(i: VI) -> VO {
  var o: VO; let mir = select(1., -1., i.b.y > 7.5); let k = i32(i.b.y - select(0., 8., i.b.y > 7.5) + .5);
  let wp = euSkinAt(i.a, i.b, i.p, k);
  o.cp = euNear(wp, .006); o.wp = wp; o.op = i.p; o.lt = i.n.w; o.sd = i.b.w * mir;
  o.n = euDir(vec3f(0., 0., i.b.x), vec3f(i.n.x * mir, i.n.y, i.n.z));
  return o;
}
// One pale tone all over, a little different from skin to skin; thin, so that light comes through it; dull. The
// mud has begun to settle in its creases. No scale and no dot: they are finer than this skin is seen
@fragment fn fsEuHusk(i: VO, @builtin(front_facing) ff: bool) -> @location(0) vec4f {
  let ns = normalize(i.n) * select(-1., 1., ff == (i.sd > 0.)); let sd = abs(i.sd); let p = i.op;
  let fw = fwidth(p.x) + fwidth(p.z);
  let w1 = fbm(vec3f(p.x, 0., p.z) * 26. + vec3f(sd * 19.), 3); let w2 = fbm(vec3f(p.x, 3., p.z) * 90. + vec3f(sd * 11.), 3);
  let ln = 1. - sat(abs(fbm(vec3f(p.x, 7., p.z) * 44. + vec3f(sd * 5.), 2) - .5) * 14.);
  let n = skinRelief(ns, i.wp, (.0007 * (w1 - .5) + .00022 * (w2 - .5) * ss(.010, .003, fw) - .00016 * ln * ss(.006, .002, fw)));
  var alb = mix(vec3f(.640, .560, .390), vec3f(.690, .630, .480), fract(sd * 13.7)) * (.86 + .28 * w1) * (.95 + .10 * w2);
  alb *= 1. - .10 * ln * ss(.010, .003, fw);
  let ey = sat(i.lt); let oc = sat(0. - i.lt);
  alb = mix(alb, alb * vec3f(.64, .63, .66), ey);
  alb = mix(alb, vec3f(.50, .47, .39), .22 * ss(.42, .66, fbm(vec3f(p.x, 9., p.z) * 12. + vec3f(sd * 31.), 3)) * ss(.0, .5, ns.y));
  alb *= 1. - .52 * oc;
  let c = skinLive(alb, n, ns, i.wp, .42 * (1. - oc), .15, .05 + .10 * ey);
  return fin(fog(c, i.wp, zone(i.wp)));
}
// The shadow of a skin: a dark edge round each of its pieces, none where nothing lies (the discs of meshEuShadow)
@vertex fn vsEuHuskShadow(i: VI) -> VO {
  var o: VO; let k = i32(i.b.y - select(0., 8., i.b.y > 7.5) + .5); let e = k * 5 + i32(i.n.w * 8. + .5);
  let D = EU_SKD[e]; let an = EU_SKA[e]; let c = cos(an); let s = sin(an);
  let q = vec2f(i.p.x * D.z * 1.12, i.p.z * D.w * 1.08);
  let l = vec3f(D.x + EU_SKM[k].x + q.x * c + q.y * s, 0., D.y + EU_SKM[k].y + q.y * c - q.x * s);
  let wp = euSkinAt(i.a, i.b, l, k) - vec3f(g.sun.x, 0., g.sun.z) / g.sun.y * (i.b.z * .008) + vec3f(0., .001, 0.);
  o.cp = euNear(wp, .003); o.wp = wp; o.n = vec3f(0., 1., 0.); o.op = i.p; o.sd = .85; o.lt = .55;
  return o;
}
`;
