// ============================================================================
// carboniferous: gas from the mud
// ============================================================================
// Rotting leaves under mud give off gas. It comes up here and there in a string of bubbles of 1 to 4 cm, one after
// the other from one hole, up to the surface. (That the mud of this bay did so is our conclusion from swamps of
// today; sizes, numbers and speeds are estimates.) The engine's own bubbles take the colour of the water round them
// and are lost in brown water, so these have a shader of their own: silver where the wall of a bubble mirrors the
// light from above, brown where it mirrors the mud. They rise as fast as bubbles of that size do, about 0.2 m a
// second, and the tide takes them along: a string leans the way the water goes, stands upright when the tide turns,
// and leans the other way.
// An instance is one bubble: the hole it comes from (x, y, z), its radius; where in its round it is (0 to 1), its
// speed, how high it rises (it is gone at the surface), how far it wobbles
const S_GAS = /*wgsl*/`
@vertex fn vsGas(i: VI) -> VO {
  var o: VO;
  let t = g.cam.w; let up = i.b.z / i.b.y;
  let age = fract(t / up + i.b.x) * up;
  let st = tide(t) * age;
  let wob = i.b.w * ss(0., 1.5, age);
  let c = i.a.xyz + vec3f(DRIFT.x * st + wob * sin(age * 5.1 + i.b.x * 50.), age * i.b.y, DRIFT.z * st + wob * cos(age * 4.3 + i.b.x * 71.));
  // (a little larger the higher it is, as the weight of the water on it gets less; a large one is never quite round)
  let r = i.a.w * (.85 + .3 * age / up) * ss(0., .3, age) * step(c.y, -.01);
  let q = 1. + .22 * ss(.008, .02, i.a.w) * sin(age * 11. + i.b.x * 90.);
  let w = c + g.right.xyz * (i.p.x * r * q) + g.up.xyz * (i.p.y * r / q);
  o.cp = g.vp * vec4f(w, 1.); o.wp = w; o.n = c; o.op = i.p; o.sd = i.b.x; o.lt = r;
  return o;
}
@fragment fn fsGas(i: VO) -> @location(0) vec4f {
  let q = i.op.xy; let r = length(q); let aa = fwidth(r) * 1.2;
  if (r > 1. + aa) { discard; }
  let V = normalize(g.cam.xyz - i.wp); let z = zone(i.wp);
  let N = normalize(g.right.xyz * q.x + g.up.xyz * q.y + V * sqrt(max(1. - r * r, .02)));
  let R = reflect(0. - V, N);
  // what its wall mirrors: the bright water under the surface, the water beside it, the dark of the mud
  let E = sunE(i.wp.y, z);
  let side_ = fogIn(i.wp, vec3f(0., 1., 0.), 6., z, g.sun.xyz) * 1.4;
  var c = mix(side_ * .35, side_ * 1.2 + amb(i.wp, vec3f(0., 1., 0.), 1., z) * 1.7 + E * .12, ss(-.25, .75, R.y));
  c += E * (pow(max(dot(R, g.sun.xyz), 0.), 60.) * 3.);
  // from half way out the wall mirrors all of the light, in the middle one looks through it
  let a = mix(.16, .92, ss(.35, .86, r)) * (1. - ss(1. - aa, 1. + aa, r));
  return vec4f(fog(c, i.wp, z) * a, a);
}
`;
const GAS = kind({ glass: 1, mesh: () => { const m = new Mesh(), v = [[-1.1, -1.1], [1.1, -1.1], [1.1, 1.1], [-1.1, 1.1]].map((p) => m.v(p[0], p[1], 0, 0)); m.tri(v[0], v[1], v[2]); m.tri(v[0], v[2], v[3]); return m.build(); }, wgsl: S_GAS, vs: 'vsGas', fs: 'fsGas' });
