# Bryozoan (moss animal colony)

Rebuilt 2026-11-28 after `docs/briefs/qa/ordovician.md`, section S2. Before it: two or three twigs that fork once,
5.6 mm thick, the only one of the four forms the brief names.
Living model for everything the fossils do not show: a living branching moss animal colony.

## Sources, checked 2026-11-28

- Colonies grew as free mounds, as branches, or as crusts on the shells of other animals (Digital Atlas of
  Ordovician Life, "Bryozoa", https://www.ordovicianatlas.org/atlas/bryozoa/).
- Its page "Colony Growth Forms" names branching colonies with a round cross-section (Parvohallopora ramosa),
  leaf-like flattened ones (Homotrypa flabellaris) and crusts.
- For one genus the Atlas gives 5 to 10 mm as the diameter (Atlas, "Amplexopora").
- Moss animals are the one large group of animals that does not go back to the Cambrian: they appear in the
  Ordovician (the zoo text of the exhibit; not re-checked today).

## The middle forms (step 1 of the recipe in `quality-gate.md`)

For a colony of 10 cm, these are the forms of 2 to 10 mm that the living model has, and each of them is modelled:

1. the encrusting foot that grips the rock, flared and lobed, its rim a hair under the stone;
2. the swelling where a twig leaves its fork, a third thicker than the twig above it;
3. the blunt, bulbed growing tip (the far end of a twig is never a cone and never a cut);
4. the knobbly relief of low mounds a few millimetres apart, along every twig and over every mound and crust;
5. the rolled, thickened margin of a frond and of a crust, round on the outside;
6. the lobes of a frond's outline and of a crust's, deepening towards the margin;
7. the crease where two swellings of a mound have grown together;
8. the rim and the dark core of a snapped twig.

## What is modelled (`standing_bryozoan.js`)

| Form | Share of a ledge | Size | Near mesh |
|---|---|---|---|
| Bushes (3 variants) | 45 % | 5 to 15 cm high, twigs 5 to 8 mm thick, forking three times | 910 to 1,610 vertices |
| Fronds (2 variants) | 22 % | 5 to 10 cm high, 2 to 4 mm thick, 3 to 5 lobes | 416 vertices |
| Mounds (2 variants) | 9 % | 5 to 27 cm across with the instance scale, a third to half as high | 200 vertices |
| Crusts (1) | 24 % | 4 to 16 cm across, 1.5 to 4 mm thick | 200 vertices |
| Broken twigs | under every second bush, 1 or 2 | 1 to 4 cm long | 51 vertices |

- Far meshes from 4 to 6 m: 22 to 238 vertices.
- **The surface** (material 3 in `look.js`): one surface for all four forms, as S2 asks. Tone at three sizes from
  the colony's own noise, the low bumps as the middle size (gone past 2.6 m), the pores as the finest grain (gone
  past 0.9 m), the growing tips paler, the worn base dusted with mud, the broken core dark. The bumps tilt the
  light along a twig as well, which is what makes a round twig read as a knobbly one.
- **How they stand** (`makeWorld` in `world.js`): bushes and fronds rise out of the rock, mounds and crusts are
  laid over with the slope of the ledge they lie on (`qFromY` of the terrain normal). A frond spreads its fan
  across the current (`FLOWA` plus a right angle, ±0.5 rad).
- **No sway.** Stage K2 of `ordovician-life.md`: short stiff things do not move.
- **Crusts on other animals:** built into one dead lamp shell and one dead horn coral as a patch that follows the
  host's surface (`crustPatch` in `standing_brachiopod.js`), so its rim lies ON the host and there is no gap.

## What stays an estimate

Every height and thickness inside the ranges above, the fork angles and the taper, the low bumps and the pores,
the lobes of a frond and of a crust, the crease of a mound, the broken twigs, the share of each form on a ledge,
the way a frond faces the current, and every colour.

## Not modelled, and why

- **Crusts on the loose stones.** S2 names stones as one of the things a crust grows on. An instance cannot ask
  the shape of the stone beside it, and a flat patch laid on a lumpy stone either floats or sinks into it. The
  crusts lie on the ledge rock instead, and on a dead shell and a dead horn coral, where the patch follows the
  host's own surface.
- **The pores as holes.** They are under a millimetre; they are the finest grain of the surface, not geometry.
