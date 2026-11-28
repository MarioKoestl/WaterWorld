# Brachiopod (lamp shell)

Rebuilt 2026-11-28 after `docs/briefs/qa/ordovician.md`, section S4. Before it: an oval dome, twice, with no hinge
line and ribs half a millimetre high. From above, a pavement of shells is what the diver sees, so the outline and
the ribs decide. Living model for everything the fossils do not show: a living lamp shell.

## Sources

Digital Atlas of Ordovician Life, and the figures below as they stood when the kind was first built; not re-checked
on 2026-11-28 (section S says so). What S4 adds about the two outlines is the Atlas's as well.

- **Rafinesquina**: concavo-convex, nearly flat; the straight hinge is the widest line of the shell, which reads as
  a D from above; one valve gently hollow over the other, which is gently domed; fine lines fanning from the hinge
  with growth lines round them; about 3.5 cm across.
- **Platystrophia**: plump and biconvex; a short straight hinge; about 14 sharp ribs that meet at the front edge in
  a zigzag line, 1 to 2 mm high; about 3 cm across.
- Living ones gape a hair's width at the front (S4).

## The shell's own coordinates

Both kinds are built in the coordinates of their growth, which is what makes the ornament right: the beak sits at
the origin, the hinge is the line z = 0, the shell grows forward in +z and the two valves meet in the plane y = 0.
A point of a valve is (a, t): a from -PI/2 (the left end of the hinge) through 0 (straight ahead) to +PI/2 (the
right end), t from the beak (0) to the margin (1). The rings of equal t ARE the growth lines, the rays of equal a
ARE the radial lines, and the aux of the vertex carries t, so the shader can draw both.

## The middle forms (step 1 of the recipe in `quality-gate.md`)

For a shell of 3.5 cm, these are the forms of 0.7 to 3.5 mm, and each of them is modelled:

1. the beak, standing a little proud over the hinge;
2. the flat triangular face on each side of it, between the beak and the hinge;
3. the hinge line itself, the two valves meeting in it exactly, with its two square corners;
4. the two growth halts, each a step in the surface;
5. the 14 ribs of Platystrophia and the zigzag they meet in at the front;
6. the fold along the middle of its upper valve and the hollow in the lower one;
7. the edge of the shell, with its own thickness, open a hair's width at the front on a living one;
8. the hollow of a dead valve, with a wall and a rim and the inside in its own shade.

## What is modelled (`standing_brachiopod.js`)

| | Rafinesquina | Platystrophia |
|---|---|---|
| Width at full size | 4.0 cm | 3.2 cm |
| Length | 3.4 cm | 2.7 cm |
| Upper valve, over the plane | 2.0 mm hollow | 5.1 mm domed |
| Lower valve | 4.2 mm domed | 6.1 mm domed |
| Hinge | the widest line, with a small ear at each end | 0.56 of the widest line |
| Ribs | none; fine lines fanning from the hinge, in tone | 14, 1.8 mm high, in the mesh |
| Near mesh | 596 vertices, 1,144 triangles | 1,256 vertices, 2,464 triangles |
| Far mesh (from 2.5 m) | 106 vertices | 138 vertices |

- **Sizes from half to full** (S4): the instance scale is 0.5 to 1, so 2.0 to 4.0 cm and 1.6 to 3.2 cm. The zoo
  card's "2 to 5 cm" covers the lamp shells of this sea, not these two alone.
- **Dead valves** (three in ten of all shells): the deeper, convex valve, lying hollow side down (36 %) or up
  (36 %, the mesh mirrored so that no instance has to be turned over), one broken along a jagged line from the
  hinge to the margin (16 %), one with a crust of moss animals on it (12 %).
- **Every mesh rests on y = 0** (`sitOnY0`), because a concavo-convex shell reaches well below the plane its two
  valves meet in. A shell on the mud is never level: it is turned any way about y and tilted up to 0.12 rad about
  its beak (a dead one up to 0.26), which digs one end of it in.
- **The surface** (material 2 in `look.js`): calcite in cream and grey-brown, each shell a little different in
  tone, tone at three sizes; growth lines that stand closer together the older the shell is; for Rafinesquina the
  fine lines fanning from the hinge, about a millimetre apart at the margin; the beak and the hinge worn and
  darker, the margin palest; the inside of a dead valve in its own darker shade, the edge of the shell palest of
  all.

## What stays an estimate

The heights of the valves, the ear of Rafinesquina's hinge, the fold and the hollow of Platystrophia, the two
growth halts, the thickness of the shell's edge, the hair's width of the gape, the tilt of a shell on the mud, the
share of dead and broken ones, and every colour.

## Not modelled, and why

- **The inside of a living shell** (the coiled feathery arm the zoo text names, the muscle scars, the teeth of the
  hinge): the two valves gape 0.3 mm, so nothing of it can be seen. A dead valve has its hollow, its wall and its
  rim, but no muscle scars as form.
- **Platystrophia's ribs in tone as well as in the mesh.** The shader would have to know the angle a of the
  parametrization, and all it has is the direction from the beak, which is not the same angle. Drawn from that
  direction the tone would drift out of step with the ribs of the mesh and beat against them. The ribs are form;
  only the growth lines are drawn on top of them.
