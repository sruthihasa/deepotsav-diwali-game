// Grid legend:
// '.' = Empty Courtyard Tile
// '#' = Obsidian Pillar (Blocks Light)
// 'S' = Sacred Source Lamp (Emits Light) -> configured in sourceDirs
// 'D' = Unlit Clay Diya (Goal: Illuminate all Diyas)
// 'P' = Lotus Crystal Prism (Splits beam into two perpendicular beams)
// 'R' = Rangoli Bonus Petal (Awards +250 score when light passes through)

export const LEVELS = [
  {
    id: 1,
    name: "Courtyard of Awakening",
    subtitle: "Learn to reflect the sacred flame using brass mirrors.",
    maxMirrors: 3,
    cols: 13,
    rows: 8,
    sourceDirs: [{ col: 1, row: 3, dir: "RIGHT" }],
    grid: [
      ".............",
      ".............",
      "......#......",
      ".S....#....D.",
      "......#......",
      "......R......",
      ".............",
      "............."
    ]
  },
  {
    id: 2,
    name: "The Lotus Split",
    subtitle: "Channel light into a Lotus Prism to illuminate twin shrines.",
    maxMirrors: 3,
    cols: 13,
    rows: 8,
    sourceDirs: [{ col: 1, row: 6, dir: "UP" }],
    grid: [
      ".............",
      "......D......",
      ".............",
      "....P...R....",
      ".............",
      "......#......",
      ".S....#....D.",
      "............."
    ]
  },
  {
    id: 3,
    name: "Hall of Obsidian Pillars",
    subtitle: "Weave light around dark stone barriers and collect Rangoli blessings.",
    maxMirrors: 5,
    cols: 13,
    rows: 8,
    sourceDirs: [{ col: 0, row: 1, dir: "RIGHT" }],
    grid: [
      ".............",
      "S...#.......D",
      "....#...#....",
      "..R.....#....",
      "....#...#..R.",
      "....#........",
      "........#...D",
      "............."
    ]
  },
  {
    id: 4,
    name: "Twin Flames of Ayodhya",
    subtitle: "Harmonize two sacred light sources across a symmetrical courtyard.",
    maxMirrors: 6,
    cols: 13,
    rows: 8,
    sourceDirs: [
      { col: 1, row: 1, dir: "DOWN" },
      { col: 11, row: 6, dir: "UP" }
    ],
    grid: [
      ".............",
      ".S....D....R.",
      "....#...#....",
      "......P......",
      "......P......",
      "....#...#....",
      ".R....D....S.",
      "............."
    ]
  },
  {
    id: 5,
    name: "Grand Rangoli Sanctum",
    subtitle: "The final test: illuminate all four corner shrines to celebrate Diwali!",
    maxMirrors: 7,
    cols: 13,
    rows: 8,
    sourceDirs: [{ col: 6, row: 7, dir: "UP" }],
    grid: [
      ".D.........D.",
      ".....#.#.....",
      "..R..P.P..R..",
      ".............",
      ".....#.#.....",
      "..R..P.P..R..",
      ".D.........D.",
      "......S......"
    ]
  }
];
