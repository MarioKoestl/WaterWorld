# Crinoid (sea lily)

Rebuilt 2026-11-28 after `docs/briefs/qa/ordovician.md`, section S1. Two kinds stand in the same meadows.
Living model for everything the fossils do not show: a living stalked sea lily (a stalked crinoid).

## Sources, checked 2026-11-28

- **Feathery, after Glyptocrinus.** Twenty arms from the cup; Pycnocrinus has ten arms that branch at once to
  twenty (Digital Atlas of Ordovician Life, "Pycnocrinus",
  https://ordovicianatlas.org/atlas/echinodermata/crinoidea/monobathrida/glyptocrinidae/pycnocrinus).
  A slab of over 500 Glyptocrinus shows the pinnules on the arms; the animals probably stood in a dense patch,
  fastened to algae and to each other's stalks, the arms spread to catch what the bottom current carried
  (Cincinnati Museum Center, "A World-Class Crinoid Fossil Assemblage",
  https://www.cincymuseum.org/2020/01/20/a-world-class-crinoid-fossil-assemblage/).
- **Slender, after Cincinnaticrinus.** A very small cup on a stem approaching a metre, arms that branch several
  times in equal halves, no pinnules (Dry Dredgers, J. Kallmeyer, "A Beginners Guide To Identifying Cincinnatian
  Crinoids", https://drydredgers.org/crinoids_disparida.htm). Iocrinus: arms branching up to eight times (Atlas,
  "Iocrinus"). Ectenocrinus: stems of 460 to 500 mm (https://www.cambridge.org/core/product/15291594E21F7EE49E2B91E7AFC7B3D7/core-reader).
- **The current.** The arms of a living stalked sea lily spread into a bowl turned against the flow; the stalk
  bends downstream. General knowledge, not looked up. One current for the whole sea: `ordovician-life.md`, stage J.

## What is modelled (`meshSeaLily` in `source/eras/ordovician/standing.js`)

| | slender (material 5) | feathery (material 6) |
|---|---|---|
| Share of the meadow | 60 % open, 5 % with the crown closed | 35 % |
| Height, drawn | 0.52 to 0.98 m | 0.21 to 0.39 m |
| Stalk thickness (e) | 2 to 3 mm | 3 to 4 mm |
| Cup | hardly wider than the stalk, 2.3 stalk radii | a bud of 2.7 stalk radii with five low ribs |
| Arms | 5, forking four times in equal halves into ever thinner twigs | 20, each with 15 pinnules on both sides |
| Near mesh | 2,167 vertices, 3,340 triangles | 3,252 vertices, 3,960 triangles |
| Far mesh (from 8 m) | about 135 vertices | about 135 vertices |

- **The middle forms** (step 1 of the recipe in `quality-gate.md`): the stone or the dead shell half sunk in the
  mud, the lobed holdfast disc clasping its crown, the columnals of the stalk (relief in `look.js`), the swelling
  of the cup with its five low ribs, the tegmen that closes it with the mouth as a pit, the rim the arms leave
  from, the pinnules, the curl of the arm tips.
- **The lean.** Never a straight stalk: one curve downstream, strongest at the top, 7 to 25 % of the height, with
  its own small drift sideways. The mesh bends towards its own +x; `makeWorld` turns every instance from `FLOWA`
  (`air.js`) with a deviation of ±0.38 rad, so the lean is with the current.
- **The crown** is a bowl turned against the current, tilted 0.45 to 0.85 rad out of the stalk's plane; the arms
  spread and curl back at the tips. One slender variant stands with the crown nearly shut.
- **The foot.** A stone (or, in 40 % of cases, a dead shell) of 25 to 37 mm, half sunk, with a lobed disc of about
  1.5 cm clasping its crown. Every ring of the disc lies inside the stone, so nothing hangs over the mud. The
  instance is set on the drawn ground with `gyExact`, sunk 2.5 mm.
- **The sway** (`LOOK.move` in `look.js`, the engine hook `standSway`): along the current, little across it, the
  phase running along the current so that a slow wave travels through the meadow and neighbours move nearly
  together; the seed of the instance keeps them from being exactly in step. The crown gives 45 % more than the stalk.

## What stays an estimate

Both heights, both stalk thicknesses, the shape and the height of the cup, the spread and the curl of the arms,
the length of the pinnules, the tegmen and the mouth, the holdfast, the stone or shell under it, the spacing of
the columnals (2.6 mm), and every colour. The stalk is paled by 45 % over the arms because a stalk standing
upright under a sun 70 degrees high catches about a third of what the flat mud catches.

## Not modelled, and why

- **Cirri** (whorls of fine side branches down the stalk), which the visual critic asked for twice: no source for
  either kind of this sea names them, and section S1 names only "segments show as fine rings from close up".
  `quality-gate.md` step 4: where a fix of the critic contradicts the brief, the brief wins.
- **The food groove along the upper side of an arm**, and **tube feet**: no room in the vertex budget, and the
  arms are 1 to 1.5 mm thick.
- **The stalk wound round a neighbour's stalk** (the third foot of section S1): an instance cannot see its
  neighbours. The other two feet the section names, a disc on a stone and a disc on a dead shell, are built.

## Open after two rounds of the gate (2026-11-28)

The critic failed it twice; see `tools/out/qa/ordovician/verdicts.md` for both verdicts word for word. What it
asks for and what it would cost: a plated calyx with sockets for the arms; joint rims and a pinnule fringe along
every arm; root branches in place of the disc; more spread between the arms in length, thickness and fork angle.
