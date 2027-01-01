// ============================================================================
// permian: what is drawn, and where it stands (load-time only)
// ============================================================================
// The kinds are drawn in the order they are declared (see kind() in engine/tools.js). There is none yet: step 1 of
// docs/briefs/permian-plan.md is the place with nothing alive in it, and all of that is ground (ground.js), water and light.
function makeWorld(W) {
  // the ground made from the formula, in the place of the engine's (ground.js)
  pmGround(W.T);
  // --- the drifting specks: very few
  rseed(14);
  W.snow(9000);
}
