# Studwell

[![test](https://github.com/johanthegoatt/studwell/actions/workflows/test.yml/badge.svg)](https://github.com/johanthegoatt/studwell/actions/workflows/test.yml)

What to buy to frame and board an internal stud partition wall. Put in the wall length and height, pick the stud spacing, and Studwell works out the timber — the studs, the head and sole plates and the noggins — the plasterboard for both faces, the insulation to fill the gap, and the screws, with the frame drawn to scale and any door opening allowed for.

It runs in the browser and there is nothing to set up.

## What it works out

- **The studs.** One at each end of the wall, the rest filled in at the spacing you choose (400 mm is the safe default, 600 mm the most under 12.5 mm board). The count is the number of gaps plus one, in metres of timber.
- **The plates.** A head plate and a sole plate, each the full length of the wall.
- **The noggins.** A row of short horizontal pieces between every pair of studs — one row up to a 2.4 m wall, two rows taller — to stiffen the frame and to back the plasterboard joints. Each is the stud gap less a stud thickness.
- **A door.** If there's an opening it adds a stud each side and a header across the top, and the opening comes off the board and the insulation.
- **The plasterboard.** The wall area, less any door, over the sheet size, for both faces and however many layers, with a waste allowance.
- **The insulation and screws.** The square metres of wool to fill the gap once, and a rough screw count from the framing lines at 300 mm.

## Where the figures come from

- **Stud spacing.** 400 mm or 600 mm centres, with 400 mm the safe choice under 12.5 mm board, from the British Gypsum White Book for timber stud partitions.
- **Noggins.** A mid-height row that also backs the board joints is standard timber-trade practice (Screwfix / DIY Doctor stud-wall guides).
- **Screws.** 300 mm centres down the studs for a partition (200 mm at external angles), the British Gypsum and NHBC dry-lining figure.

Section sizes, board size, stud spacing and waste are all inputs you can edit. The quantities are a planning guide — check the section size, the noggin layout and any fire or sound requirement against your drawings and building control.

## Noggin

Noggin, the little timber offcut in the corner, offers a tip when tapped and grins once the frame is worked out.

## Run the tests

```
npm test
```

Pure functions in `src/core.js`, no build step, tested with the Node test runner.

## Licence

MIT
