// ============================================================================
// devonian: what surfaces and leaves look like
// ============================================================================
// See today's look.js for what the engine reads from LOOK. Material 0 is the terrain (black mud).
const LOOK = {
  mats: /*wgsl*/`
  let ca = caus(i.wp, dist);
  let hgt = A.h * .5 + B.h * .35 + C.h * .15;
  var sgro = 0.; var bump = .15; var gloss = .4; var alb = vec3f(0.); var emi = vec3f(0.); var vao = 1.; var flu = 0.;
  // black mud: nearly uniform dark, smooth and wet, slight warm tone where the texture has height
  alb = mix(vec3f(.02, .02, .018), vec3f(.04, .038, .03), hgt);
  alb *= .4 + .7 * B.h;
  let rip = 0.;
`,
  // What the water does to what stands or hangs and sways (a solid kind whose last instance number is below 0; see
  // the engine's shaders.js). In this sea it is the one current of air.js with its gusts (qa/devonian.md, section
  // W): a thing leans down the current by the square of the gust's strength where it is, as much of it as reaches
  // its depth (gustY), further the farther a place is from its foot (for what hangs: from where it holds on) and a
  // little later, so that the end follows the foot; across the current a small quick flutter that grows with the
  // gust. Nothing bends at its foot and nothing moves in y. No kind of this era sways this way yet: the black mud
  // is bare, and the sea lilies under the driftwood are part of its own shader (vsDrift), which reads the same gust
  move: /*wgsl*/`
fn standSway(p: vec3f, a: vec4f, m: vec4f, aux: f32, t: f32) -> vec2f {
  let h = abs(p.y);
  let gf = 1. + (gust(a.xz, t - h * 1.1 - m.y * .7) - 1.) * gustY(a.y);
  let ph = dot(a.xz, FLOW) * .55 + m.y * 6.;
  let fl = (sin(t * 2.3 - ph) + .5 * sin(t * 3.7 - ph * 1.6 + 1.1)) * .12 * gf;
  return (0. - m.w) * h * h * (FLOW * (gf * gf * .36) + vec2f(0. - FLOW.y, FLOW.x) * fl);
}
`,
  pal: /*wgsl*/`
fn pal(h: f32) -> vec3f { return vec3f(.5); }
`,
  types: /*wgsl*/`
    default { col = vec3f(.1); pr = vec4f(0.); spc = vec3f(.5); shp = vec2f(.5); }
`,
};
