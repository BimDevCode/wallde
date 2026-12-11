# Botanika 5M2 — 3D apartment

An interactive 3D model of apartment 5M2 (Botanika, osiedle Niezapominajek), traced from the developer's
plan: three levels, 109.94 m². Walk through it, change the lighting, restyle every surface, and export
the building to Revit.

## Run it

Needs Node 22.18 or newer. With nvm: `nvm use` (the repo pins 22 in `.nvmrc`).

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the app with hot reload |
| `npm run build` | Type-check and build to `dist/` |
| `npm run export:ifc` | Write `exports/botanika-5M2.ifc` without opening the app (`-- --furnished` adds the sample furniture) |
| `npm run validate:ifc` | Parse that file with web-ifc and tessellate every element |

## Using the app

- **Overview** — drag to orbit, right-drag to pan, scroll to zoom. *Show up to* lifts off the storeys
  above the one you pick. Double-click a floor to drop into walk mode there.
- **Walk through** — click the view to capture the mouse, then `W A S D` to move, `Shift` to run,
  `Esc` to release. Stairs, doors, walls and balcony rails behave as you would expect. Browsers refuse
  mouse capture for about a second after `Esc`; the app then asks you to click once more. Where capture
  is not available at all, drag to look and click to select.
- **Walk camera** — in walk mode, View has sliders for the field of view (40–100°), the eye height
  (90–210 cm) and the mouse sensitivity. A narrower view shows rooms closer to how they feel in person.
- **Measure** — switch from Select to Measure at the top of the view (or press `M`) and click two
  points. Ends catch on corners and edges; hold `Shift` to measure square to the walls and `Alt` to
  place a point freely. Every room's width and depth is also listed next to its area.
- **Light** — time of day moves the sun. Add ceiling lights, pendants, downlights and floor lamps, drag
  them into place, and set each one's brightness, colour, hanging height or beam angle.
- **Furnish** — about 30 resizable pieces (sofas, tables, kitchen units, beds, wardrobes, bathroom
  fittings). Pick one and click a floor; drag to move, `R` to turn, `Delete` to remove. The flat opens
  furnished with a sample layout that follows the developer's plan; *Sample layout* brings it back and
  *Clear* empties the flat. Furniture is solid when you walk.
- **Finishes** — click any floor, wall or ceiling, then choose a material, tint it, resize or turn the
  pattern, or upload your own texture image. A wall can be styled alone, with its room, its storey, or
  the whole flat. In walk mode `Q`/`E` step through materials and `L` switches the room light.
- **Export** — the layout file (see below), IFC for Revit, GLB for everything else.

### Keeping an arrangement with the project

Finishes, lights and furniture you change are remembered in the browser between visits — but only in
that browser. To keep an arrangement with the project, save it as a layout file:

- **Save to project** (Export tab, shown while running `npm run dev`) writes `layout.json` into the
  project folder. Commit that file and the arrangement travels with the repository.
- **Download** saves the same file wherever you like; **Load file…** shows a layout from disk. Loading
  replaces what is on screen, so it asks first.

The app opens with the project's `layout.json` when there is one, and with the sample layout when there
is not. The repository comes with a `layout.json` holding the sample arrangement; saving replaces it. If your browser holds changes that are not in the file, it keeps them and the Export tab says
that the two differ; *Go back to the file* drops your changes. When the file itself changes — after a
`git pull`, say — a browser that had nothing unsaved picks the new version up by itself. A build
(`npm run build`) carries a copy of the file as it was when it was built.

`layout.json` is plain text with one piece of furniture or one light per line, so a commit shows exactly
what moved. It holds the furniture, the lights, the time of day and brightness, the imported product
list, and every surface whose finish differs from the one it comes with. It cannot carry a texture
image you uploaded: those surfaces are saved with their original finish, and the Export tab says how
many. Screen settings such as render quality and the walk-through camera stay in the browser.

## Rendering speed

**View ▸ Rendering** has three presets. *Balanced* is the default; pick *Fast* on a slower machine and
*High* for stills.

| | Lamps lit at once | Resolution up to | Screen-space ambient occlusion |
| --- | --- | --- | --- |
| Fast | 3 | ×1 | off |
| Balanced | 6 | ×1.5 | off |
| High | 12 | ×2 | on |

What keeps it fast:

- **A fixed pool of lights.** Every lit pixel pays for every light, so the scene holds a small set of
  real lights and lends them to the lamps nearest to you (the room you are in first). Lamps beyond that
  still glow but do not light their surroundings. Only the leading light of each kind casts shadows.
- **Baked corner shading.** Soft dark strips along wall, floor and ceiling junctions and under furniture
  stand in for ambient occlusion at almost no cost. Switching on screen-space ambient occlusion replaces
  them with the real thing, at several times the frame time.
- **Resolution that adapts.** If the frame rate stays low while you move, the resolution drops a step;
  it climbs back when there is headroom. Switch this off to pin the resolution.
- **Drawing on demand.** The overview only redraws when something changes, so an idle window uses no
  GPU. Walk mode draws continuously.
- **Shadow maps on demand**, redrawn only when a light or an object moves.
- **A depth pre-pass** on graphics cards that need it (not Apple's, which sort this out themselves), so
  surfaces hidden behind walls are never shaded.

## Shopping and Leroy Merlin

Leroy Merlin publishes no catalogue API, its website turns away automated requests, and its 3D models
are only distributed inside the CAD Decor design programs — so the app cannot pull their catalogue in
directly. What it does instead:

- **Find on Leroy Merlin** — every piece of furniture, light and finish has a button that opens
  leroymerlin.pl's own search for that kind of product in a new tab.
- **Product link** — paste the name, link and price of the product you chose onto the item, and set
  the item's width, depth and height to match it.
- **Your product list** — load a CSV or JSON file of products (name, link, price, width, depth,
  height in cm) and place them at their real size. *Template* downloads a starter file. This is also
  where a retailer's product feed would plug in, should you get access to one.
- **Shopping list** — a CSV of everything placed, plus each finish with the area it covers in m².

A product-list file looks like this (`;` or `,` both work, Polish column names too):

```
name;url;price;width;depth;height;kind
Sofa Oslo;https://www.leroymerlin.pl/...;1299;220;95;80;sofa-3
```

`kind` picks the 3D stand-in (see `src/model/furniture.ts` for the names); leave it out and the app
guesses from the product name, falling back to a plain block.

## Into Revit

1. In the app: **Export ▸ Download IFC for Revit** (or run `npm run export:ifc`).
2. In Revit: **File ▸ Open ▸ IFC**, pick `botanika-5M2.ifc`. To reference it from an existing project
   use **Insert ▸ Link IFC** instead.

The file is IFC2x3 and contains the three levels, 46 walls (as `IfcWallStandardCase` with axis lines and
layer sets), 14 door and window openings with their doors and windows, the floor slabs and roof, both
stair flights, balcony balustrades, and 13 rooms as `IfcSpace` with names and areas. Furniture and
lights you placed go along as plain blocks of the right size in the right place
(`IfcFurnishingElement`), not as detailed models.

It carries the building, not the look: materials, textures and lights chosen in the app are not part of
IFC. The file validates with IfcOpenShell (schema and rules) and web-ifc; it has not been opened in Revit
itself, which only runs on Windows.

## Accuracy

The model is traced from the developer's flat card for M2/G9 (building 5), whose drawing is 100 px per
metre against its own scale bar, so walls sit within about a centimetre of the drawing. Compared with
the card's schedule:

| | Card | Model |
| --- | --- | --- |
| Overall width | — | 7.31 m |
| Salon z aneksem kuchennym | 27.47 m² | 27.31 m² |
| Pokój / Pokój 2 / Pokój 3 | 11.21 / 12.88 / 23.76 m² | 11.50 / 13.06 / 24.17 m² |
| Łazienka / Łazienka 2 / WC | 4.42 / 4.17 / 1.83 m² | 4.58 / 4.32 / 1.91 m² |
| Pom. gospodarcze | 2.49 m² | 2.61 m² |
| Balkon / Taras | 4.15 / 6.14 m² | 4.13 / 6.15 m² |

The small rooms read 3–5 % larger in the model because the card measures between finished (plastered)
surfaces, about 1.5 cm in from the wall lines it draws; allowing for that, every room agrees within
about 1 %. The card's hall, corridor and vestibule figures also count the stairs, so they are not
comparable one to one.

Three things are not on the card and are assumed — change them in `src/model/apartment.ts`:

- Storey height: 2.90 m floor to floor, 2.65 m clear (`F2F`, `SLAB`). The card does show the stairs:
  16 risers in the lower flight and 17 in the upper, 27 cm treads.
- Window sills at 0.85 m, window and balcony-door heads at 2.35 m, internal doors 2.05 m.
- A short wall closing the low space under the upper flight.

### Ceiling height

No drawing gives the ceiling height, so the 2.65 m is a placeholder. Two of the developer's renders were
measured against their door leaves (taken as a standard 2.03 m leaf) after solving each camera from its
perspective lines:

| Room | Ceiling ÷ door leaf | Ceiling |
| --- | --- | --- |
| Living room, 1 piętro | 1.27 | about 2.58 m |
| Pokój 3, 2 piętro | 1.23 | about 2.50 m |

Both renders solve to the same lens and the same camera height (about 1.39 m), and in the living room
the distance from the west wall to the corner of the WC block comes out at 4.57 m against 4.51 m on the
card. With 17 cm risers the stairs agree: 17 risers make 2.89 m floor to floor above 1 piętro (2.58 m of
room plus about 0.31 m of slab and floor) and 16 make 2.72 m below it, which would leave roughly 2.40 m
clear on the parter.

These are estimates of what the visualiser modelled, good to a few centimetres, not as-built figures: a
door leaf modelled at 2.00 m or 2.05 m would move both by −4 or +3 cm. **The model does not use them
yet** — it still has 2.65 m on every level.

The sample furniture follows the arrangement drawn on the card, which the card itself calls indicative.
The grey blocks around the flat stand in for neighbouring units; they are context only.

## How it is put together

| Path | Role |
| --- | --- |
| `src/model/apartment.ts` | The plan as data: walls, openings, rooms, stairs, slabs — all in metres |
| `src/model/build.ts` | Turns that data into meshes, one surface per room face so each can be restyled |
| `src/model/walk.ts` | Collision boxes and walkable heights for first-person movement |
| `src/model/furniture.ts` | Furniture and lamp catalogue: parametric models and the sample layout |
| `src/shop/` | Leroy Merlin search links, product-list import, shopping list |
| `src/export/ifc.ts` | IFC2x3 writer (plain text, no dependencies) |
| `src/materials/` | Procedural textures drawn on canvases, and the material library |
| `src/scene/` | The three.js scene: model, sun and lamps, orbit and walk cameras, render pipeline and presets |
| `src/ui/` | The control panel, minimap and on-screen hints |
| `src/state/store.ts` | App state |
| `src/state/layout.ts` | The layout file: its format, and the checks on anything read from one |
| `src/state/project.ts` | Reading and writing the project's `layout.json`; which wins on opening, file or browser |
| `vite.config.ts` | Besides the build: serves `layout.json` and lets the page on this computer write it |

Built with Vite 8, React 19, TypeScript 7, three.js r187 with React Three Fiber 9 and drei 10,
Mantine 9 for the interface, and Zustand for state.
