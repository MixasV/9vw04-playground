# 9vw04 Playground

An interactive browser-based tool for exploring the original 9vw04 puzzle grid, investigating patterns, and analyzing its 525 letter-digit pairs.

**[Open the live Playground →](https://9vw04.mixas.pro/)**

If you find this project useful or enjoy exploring the puzzle, please consider giving this repository a ⭐. Your support is appreciated!

<p align="center">
  <a href="https://9vw04.mixas.pro/"><img src="9vw04-PG.gif" alt="9vw04 Playground interactive demo" width="900"></a>
</p>

## Features

- **Original artwork:** explore the original grid with zoom and fullscreen viewing.
- **Grid layouts:** view the original arrangement or align physical rows, columns, and cells.
- **Pair sorting:** sort letters or digits within rows or columns, use a compact alphabetical layout, or align matching letters in 26 shared columns with dashes for missing letters.
- **Custom sorting:** choose a starting letter and reverse the sort order.
- **Cyclic alignment:** unwrap all 525 pairs into 26 columns following the original repeating letter order `OBMJKHLXQNPACDEFGISTUVWYZR`. Choose any starting letter (O by default); incomplete edge rows retain empty cells, and the original sequence is preserved.
- **Interactive filters:** highlight letters, digits, and color classes independently, adjust dimming, and highlight overlapping letter and digit matches.
- **Sequence search:** find letter-digit sequences using strict or relaxed matching across original rows or the current view's rows or columns.
- **Statistics:** explore pair counts, highlighted shares, overlaps, and distributions by row or column.

The viewer rearranges original raster fragments while preserving their colors and pixels. Sorting does not modify the source image, and placeholders are excluded from pair statistics.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `F` | Toggle fullscreen mode |
| `Esc` | Exit fullscreen mode |
| `←` | Previous sorting method (fullscreen only) |
| `→` | Next sorting method (fullscreen only) |

The six sorting and alignment methods cycle in both directions. The active layout is displayed above the grid, and the table automatically fits the available screen space.

## Run locally

Clone the repository:

```bash
git clone https://github.com/MixasV/9vw04-playground.git
cd 9vw04-playground
```

Open `index.html` in your browser. The Playground is a static website built with HTML, CSS, vanilla JavaScript, and Canvas. No package installation, build step, or backend is required.

## Credits

Made by [Mixas](https://mixas.pro/).

Explore the grid online at [9vw04.mixas.pro](https://9vw04.mixas.pro/), and [star the repository](https://github.com/MixasV/9vw04-playground) if you would like to support the project.
