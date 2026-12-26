# Motion: the rest of the Devonian, then the Cambrian (plan of 2026-12-18)

Mario, 2026-12-18: every sea is to be as alive as the Ordovician. This is the plan for it, written for Fable in
Claude Code (VS Code), one session per step.

## Where the three seas stand (read in the code on 2026-12-18, not run)

| Sea | Current with gusts | How the animals move |
|---|---|---|
| Ordovician | yes | each kind its own way, varied over time. Passed by Mario on 2026-12-03 |
| Devonian | yes (`qa/devonian.md`, W) | Dunkleosteus and Titanichthys roam long paths of their own. The other six kinds circle rings of 7 to 22 m radius for ever, the rings centred within 35 m of the middle of a sea 300 m across |
| Cambrian | no | each kind has a behaviour of its own, on a small fixed round; none of it was checked against the rules below |

## The steps

| # | What | Brief | Kinds |
|---|---|---|---|
| 1 | The sharks of the Devonian | `qa/devonian.md`, section S | `cladoselache`, `stethacanthus`, `ctenacanthus` |
| 2 | The small swimmers of the Devonian | `qa/devonian.md`, section K | `kentuckia`, `concavicaris`, `goniatite` |
| 3 | The Cambrian gets a current | `cambrian-life.md`, stage A | specks, `siphusauctum`, `vauxia`, `algae`, `burgessomedusa` |
| 4 | The two hunters of the Cambrian | `cambrian-life.md`, stage B | `anomalocaris`, `opabinia` |
| 5 | Swarm, shoal and jellyfish | `cambrian-life.md`, stage C | `marrella`, `metaspriggina`, `burgessomedusa` |
| 6 | The walkers | `cambrian-life.md`, stage D | `hallucigenia`, `olenoides` |
| 7 | One small Cambrian sea, alive everywhere | `cambrian-life.md`, stage E | all kinds of the Cambrian |

One step, one new session. After each step Mario looks in the game and commits; the next step starts from his
commit.

## Rules for every step

They are what worked for the Ordovician and for the two giants of the Devonian.

1. **Read first.** The files you will change, as they are now, and the era's brief (`era-devonian.md`,
   `era-cambrian.md`). A decision written there stays; if a point here goes against one, ask before building.
2. **Before and after.** Print for each kind, before any change and at the end: length of its path, time for a
   round, range of depth, range of speed, time of one beat (tail, flap, paddle, jet or step) at cruising speed.
3. **An animal is a function of the time.** No state. Its line for the zoo gives the same place as its shader,
   and allocates nothing per frame.
4. **Nothing jumps.** Poses and places come from smooth functions of the time. Where `fract`, `floor` or `step`
   of the time picks an event, place and pose are the same on both sides of the seam. List every such seam of
   the kinds in the step and print the largest step across each: under a thousandth of the body length and
   under half a degree.
5. **Each individual has its own clocks:** no two of a kind do the same thing at the same moment.
6. **The animal goes as fast as it works:** the speed over the ground follows the beat. Print the largest
   difference along a whole round (target: under 15 %).
7. **It stays in open water:** off the floor, the rock and the surface by the margins the section names.
   `node tools/ways.mjs <era>` passes.
8. **What is not known is an estimate.** How these animals moved is in no fossil. Every number here is ours
   unless a source is named; where you take a fact from a source, name it in the era's research note. No new
   behaviour that the era's brief rules out.
9. **Checks:** `node tools/wgsl.mjs <era>` after every change to a shader; `node tools/bench.mjs <era>` before
   and after; `--qa` of `tools/turntable.mjs` with `swim-0..7.png` for each kind in the step, plus the picture
   series the section names (give the era and the tool what they need for these). The load of the graphics
   card never stops a run (`CLAUDE.md`).
10. **No critic for motion:** stills cannot judge it. You check the numbers and your own picture series, then
    Mario looks in the game.
11. **One hand-over at the end:** the before and after table, what you chose where the section left a choice,
    what is still open, the changed files, one commit message. Git is Mario's.
12. If the context runs short, finish the kind in hand, say what is left, and stop there.
13. **From step 1** (`qa/devonian.md`, S-2), for every later step:
    - One function says what an animal does at a time, in WGSL and again in JavaScript; shader, zoo and checks
      read it. `node tools/motion.mjs <era>` prints the tables of rules 2, 4 and 6 from it and says whether the
      two agree: give each kind of the step its `qaMotion` entry.
    - Time runs for hours and is a float. Whatever grows with it (rounds of a path, beats, cycles) is counted
      the way `seaTurns` does it, so that nothing shivers after half an hour. The Cambrian gets its own copy.
    - Paths come from one table per era, as `SEA_WAYS` and `seaWay` in the Devonian's `swimmers.js`.

## The prompts (one new session each, Fable)

Step 1:

```
Read docs/briefs/motion-plan.md and section S of docs/briefs/qa/devonian.md. Build section S for the three
sharks of the Devonian, following the rules of the plan, without waiting for anyone. One hand-over at the end.
Do not change Git state.
```

Step 2:

```
Read docs/briefs/motion-plan.md and section K of docs/briefs/qa/devonian.md. Build section K for kentuckia,
concavicaris and goniatite, following the rules of the plan, without waiting for anyone. One hand-over at the
end. Do not change Git state.
```

Step 3:

```
Read docs/briefs/motion-plan.md and stage A of docs/briefs/cambrian-life.md, then stages J, K and L of
docs/briefs/ordovician-life.md and section W of docs/briefs/qa/devonian.md for how it was done there. Build
stage A: the Cambrian gets its current. One hand-over at the end. Do not change Git state.
```

Step 4:

```
Read docs/briefs/motion-plan.md and stage B of docs/briefs/cambrian-life.md. Build stage B for anomalocaris and
opabinia, following the rules of the plan, without waiting for anyone. One hand-over at the end. Do not change
Git state.
```

Step 5:

```
Read docs/briefs/motion-plan.md and stage C of docs/briefs/cambrian-life.md. Build stage C for marrella,
metaspriggina and the jellyfish, following the rules of the plan, without waiting for anyone. One hand-over at
the end. Do not change Git state.
```

Step 6:

```
Read docs/briefs/motion-plan.md and stage D of docs/briefs/cambrian-life.md. Build stage D for hallucigenia and
olenoides, following the rules of the plan, without waiting for anyone. One hand-over at the end. Do not change
Git state.
```

Step 7 (the last one; Mario, 2026-12-18):

```
Read docs/briefs/motion-plan.md and stage E of docs/briefs/cambrian-life.md, then stage G of
docs/briefs/ordovician-life.md for how a sea was made smaller and fuller there. Build stage E: the Cambrian
becomes one small sea with life spread through all of it, in place of the gardens. One hand-over at the end.
Do not change Git state.
```

## Not in this plan

- The look of the six smaller kinds of the Devonian (skin, fins, eyes at the level of the two giants): a plan
  of its own, after Mario has seen them move.
- Animals that react to each other: fish that flee from a Dunkleosteus, a hunter that strikes where prey is.
  An animal here is a function of the time alone; that needs a design first.
- The look of the Cambrian animals, sound, menu texts.
