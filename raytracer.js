// Grid-based optical raycaster for mirrors, prisms, walls, rangoli petals, and diyas
const DIR_VECTORS = {
  UP: { dc: 0, dr: -1 },
  DOWN: { dc: 0, dr: 1 },
  LEFT: { dc: -1, dr: 0 },
  RIGHT: { dc: 1, dr: 0 }
};

// Mirror type '/' reflects: RIGHT->UP, DOWN->LEFT, LEFT->DOWN, UP->RIGHT
const REFLECT_SLASH = {
  RIGHT: "UP",
  DOWN: "LEFT",
  LEFT: "DOWN",
  UP: "RIGHT"
};

// Mirror type '\' reflects: RIGHT->DOWN, UP->LEFT, LEFT->UP, DOWN->RIGHT
const REFLECT_BACKSLASH = {
  RIGHT: "DOWN",
  UP: "LEFT",
  LEFT: "UP",
  DOWN: "RIGHT"
};

// Prism splits beam into two perpendicular directions
const PRISM_SPLIT = {
  UP: ["LEFT", "RIGHT"],
  DOWN: ["LEFT", "RIGHT"],
  LEFT: ["UP", "DOWN"],
  RIGHT: ["UP", "DOWN"]
};

export function traceLightBeams(level, mirrorsMap) {
  const segments = [];
  const litDiyas = new Set();
  const litRangolis = new Set();
  const visitedStates = new Set(); // Prevent infinite loops: "col,row,dir"

  const queue = level.sourceDirs.map((src) => ({
    col: src.col,
    row: src.row,
    dir: src.dir
  }));

  while (queue.length > 0) {
    let { col, row, dir } = queue.shift();
    const stateKey = `${col},${row},${dir}`;
    if (visitedStates.has(stateKey)) continue;
    visitedStates.add(stateKey);

    const vec = DIR_VECTORS[dir];
    let currCol = col;
    let currRow = row;

    while (true) {
      const nextCol = currCol + vec.dc;
      const nextRow = currRow + vec.dr;

      // Out of bounds check
      if (
        nextCol < 0 ||
        nextCol >= level.cols ||
        nextRow < 0 ||
        nextRow >= level.rows
      ) {
        // Extend slightly to border edge
        segments.push({
          from: { col: currCol, row: currRow },
          to: { col: currCol + vec.dc * 0.48, row: currRow + vec.dr * 0.48 }
        });
        break;
      }

      // Add beam segment from current cell center to next cell center
      segments.push({
        from: { col: currCol, row: currRow },
        to: { col: nextCol, row: nextRow }
      });

      currCol = nextCol;
      currRow = nextRow;

      const cell = level.grid[currRow][currCol];
      const cellKey = `${currCol},${currRow}`;

      // Check player-placed mirror first
      if (mirrorsMap.has(cellKey)) {
        const mirrorType = mirrorsMap.get(cellKey); // "/" or "\"
        const nextDir =
          mirrorType === "/" ? REFLECT_SLASH[dir] : REFLECT_BACKSLASH[dir];
        queue.push({ col: currCol, row: currRow, dir: nextDir });
        break;
      }

      // Check static board elements
      if (cell === "#" || cell === "S") {
        // Blocked by obsidian pillar or another source lamp
        break;
      }

      if (cell === "D") {
        litDiyas.add(cellKey);
        // Light continues through diya so chained diyas are possible
      }

      if (cell === "R") {
        litRangolis.add(cellKey);
      }

      if (cell === "P") {
        const splitDirs = PRISM_SPLIT[dir];
        splitDirs.forEach((sDir) => {
          queue.push({ col: currCol, row: currRow, dir: sDir });
        });
        break;
      }
    }
  }

  return { segments, litDiyas, litRangolis };
}
