/**
 * Randomized Polar-Grid Maze Generator for "The Minotaur's Labyrinth".
 * - Seedable PRNG (Mulberry32)
 * - Concentric rings x angular sectors (default 8 rings x 32 sectors = 256 cells)
 * - Iterative randomized DFS with backtracking
 * - Selective 5-10% internal wall removal for loops while preserving dead ends
 * - Randomized outer entrance & central chamber exit
 * - Strict BFS reachability verification + collectible golden key placement
 */

export const DIFFICULTY_PRESETS = {
  easy: {
    id: 'easy',
    label: 'Acolyte',
    subtitle: '6 Rings · Calm Tilt',
    rings: 6,
    sectors: 24,
    innerChamberRadius: 0.24,
    outerRadius: 0.9,
    wallHalfThick: 0.0045,
    ballRadius: 0.0175,
    loopRemovalRate: 0.095,
    keyCount: 3,
    gravity: 2.05,
    airDrag: 1.55,
    rollingFriction: 0.26,
    restitution: 0.24,
    maxTiltRad: (20 * Math.PI) / 180,
  },
  normal: {
    id: 'normal',
    label: 'Strategos',
    subtitle: '8 Rings · 256 Cells',
    rings: 8,
    sectors: 32,
    innerChamberRadius: 0.28,
    outerRadius: 0.9,
    wallHalfThick: 0.004,
    ballRadius: 0.0155,
    loopRemovalRate: 0.072,
    keyCount: 4,
    gravity: 2.35,
    airDrag: 1.25,
    rollingFriction: 0.19,
    restitution: 0.28,
    maxTiltRad: (22 * Math.PI) / 180,
  },
  hard: {
    id: 'hard',
    label: 'Minotaur’s Trial',
    subtitle: '10 Rings · Swift Bronze',
    rings: 10,
    sectors: 36,
    innerChamberRadius: 0.29,
    outerRadius: 0.9,
    wallHalfThick: 0.0036,
    ballRadius: 0.0138,
    loopRemovalRate: 0.055,
    keyCount: 5,
    gravity: 3.85,
    airDrag: 0.72,
    rollingFriction: 0.09,
    restitution: 0.3,
    maxTiltRad: (28 * Math.PI) / 180,
  },
};

export function createRandomSeed() {
  return Math.floor(100000 + Math.random() * 900000);
}

function hashSeed(seed) {
  if (typeof seed === 'number' && Number.isFinite(seed)) {
    return (seed >>> 0) || 1337;
  }
  const str = String(seed || 'minerva');
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0 || 1337;
}

function mulberry32(seedInt) {
  let a = seedInt >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cellIndex(ring, sector, sectors) {
  return ring * sectors + sector;
}

function shuffleInPlace(arr, rng) {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Computes the normalized (x, y) center of polar cell (ring, sector).
 */
export function getCellCenter(ring, sector, geometry) {
  const { innerChamberRadius, ringWidth, sectorAngle } = geometry;
  const r = innerChamberRadius + (ring + 0.5) * ringWidth;
  const theta = (sector + 0.5) * sectorAngle;
  return {
    r,
    theta,
    x: r * Math.cos(theta),
    y: r * Math.sin(theta),
  };
}

function getOpenNeighbors(cells, ring, sector, rings, sectors) {
  const cell = cells[ring][sector];
  const neighbors = [];
  const cwSector = (sector + 1) % sectors;
  const ccwSector = (sector - 1 + sectors) % sectors;

  if (!cell.cw) neighbors.push({ ring, sector: cwSector });
  if (!cell.ccw) neighbors.push({ ring, sector: ccwSector });
  if (!cell.outer && ring < rings - 1) neighbors.push({ ring: ring + 1, sector });
  if (!cell.inner && ring > 0) neighbors.push({ ring: ring - 1, sector });
  return neighbors;
}

function countOpenDegree(cell) {
  let deg = 0;
  if (!cell.inner) deg += 1;
  if (!cell.outer) deg += 1;
  if (!cell.cw) deg += 1;
  if (!cell.ccw) deg += 1;
  return deg;
}

/**
 * Validates that the central exit chamber is reachable from the entrance via BFS
 * and returns the shortest path distance map for every reachable cell.
 */
export function runReachabilityBFS(cells, entrance, exitSectors, rings, sectors) {
  const total = rings * sectors;
  const dist = new Int32Array(total).fill(-1);
  const queue = [];

  const startIdx = cellIndex(entrance.ring, entrance.sector, sectors);
  dist[startIdx] = 0;
  queue.push(entrance);

  let head = 0;
  let exitDistance = -1;
  const exitSet = new Set(exitSectors);

  while (head < queue.length) {
    const curr = queue[head++];
    const currDist = dist[cellIndex(curr.ring, curr.sector, sectors)];

    if (curr.ring === 0 && exitSet.has(curr.sector) && exitDistance === -1) {
      exitDistance = currDist + 1;
    }

    const neighbors = getOpenNeighbors(cells, curr.ring, curr.sector, rings, sectors);
    for (let i = 0; i < neighbors.length; i += 1) {
      const next = neighbors[i];
      const nextIdx = cellIndex(next.ring, next.sector, sectors);
      if (dist[nextIdx] === -1) {
        dist[nextIdx] = currDist + 1;
        queue.push(next);
      }
    }
  }

  let visitedCount = 0;
  for (let i = 0; i < total; i += 1) {
    if (dist[i] !== -1) visitedCount += 1;
  }

  return {
    reachable: exitDistance > 0,
    fullyConnected: visitedCount === total,
    visitedCount,
    shortestPathSteps: exitDistance,
    distMap: dist,
  };
}

/**
 * Builds static polar collision wall primitives (concentric arcs and radial segments)
 * plus a per-ring/sector spatial lookup table for O(1) physics collision checks.
 */
function buildWallPrimitives(cells, rings, sectors, geometry) {
  const { innerChamberRadius, ringWidth, sectorAngle, wallHalfThick } = geometry;
  const arcWalls = [];
  const radialWalls = [];

  // Ring boundaries: rIdx = 0..rings (0 = central chamber rim, rings = outer perimeter)
  for (let rIdx = 0; rIdx <= rings; rIdx += 1) {
    const radius = innerChamberRadius + rIdx * ringWidth;
    for (let s = 0; s < sectors; s += 1) {
      let hasWall = false;
      if (rIdx === 0) {
        hasWall = cells[0][s].inner;
      } else if (rIdx === rings) {
        // Keep outer boundary closed for physics containment; entrance doorway is rendered visually
        hasWall = true;
      } else {
        hasWall = cells[rIdx][s].inner;
      }

      if (hasWall) {
        const a0 = s * sectorAngle;
        const a1 = (s + 1) * sectorAngle;
        arcWalls.push({
          ringBoundary: rIdx,
          sector: s,
          radius,
          a0,
          a1,
          aMid: (a0 + a1) * 0.5,
          halfSpan: sectorAngle * 0.5,
          halfThick: wallHalfThick,
        });
      }
    }
  }

  // Radial spoke walls between sector s and (s + 1) % sectors
  for (let r = 0; r < rings; r += 1) {
    const r0 = innerChamberRadius + r * ringWidth;
    const r1 = innerChamberRadius + (r + 1) * ringWidth;
    for (let s = 0; s < sectors; s += 1) {
      if (cells[r][s].cw) {
        const theta = ((s + 1) % sectors) * sectorAngle;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        radialWalls.push({
          ring: r,
          sector: s,
          theta,
          cosT,
          sinT,
          r0,
          r1,
          ax: r0 * cosT,
          ay: r0 * sinT,
          bx: r1 * cosT,
          by: r1 * sinT,
          length: r1 - r0,
          halfThick: wallHalfThick,
        });
      }
    }
  }

  // Spatial buckets per ring for ultra-fast collision queries
  const arcsByBoundary = Array.from({ length: rings + 1 }, () => []);
  for (let i = 0; i < arcWalls.length; i += 1) {
    arcsByBoundary[arcWalls[i].ringBoundary].push(arcWalls[i]);
  }

  const radialsByRing = Array.from({ length: rings }, () => []);
  for (let i = 0; i < radialWalls.length; i += 1) {
    radialsByRing[radialWalls[i].ring].push(radialWalls[i]);
  }

  return { arcWalls, radialWalls, arcsByBoundary, radialsByRing };
}

/**
 * Generates a validated polar labyrinth for the given difficulty and seed.
 */
export function generatePolarMaze(difficultyId = 'normal', rawSeed = createRandomSeed()) {
  const preset = DIFFICULTY_PRESETS[difficultyId] || DIFFICULTY_PRESETS.normal;
  const { rings, sectors, innerChamberRadius, outerRadius, wallHalfThick, ballRadius } = preset;

  const ringWidth = (outerRadius - innerChamberRadius) / rings;
  const sectorAngle = (Math.PI * 2) / sectors;
  const geometry = {
    rings,
    sectors,
    innerChamberRadius,
    outerRadius,
    ringWidth,
    sectorAngle,
    wallHalfThick,
    ballRadius,
    minClearArcOpening: innerChamberRadius * sectorAngle - wallHalfThick * 2,
    minClearRadialOpening: ringWidth - wallHalfThick * 2,
  };

  let attemptSeed = hashSeed(rawSeed);

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const rng = mulberry32(attemptSeed + attempt * 9973);

    // 1. Initialize polar grid with all walls closed
    const cells = Array.from({ length: rings }, (_, r) =>
      Array.from({ length: sectors }, (_, s) => ({
        ring: r,
        sector: s,
        inner: true,
        outer: true,
        cw: true,
        ccw: true,
        visited: false,
      }))
    );

    // 2. Randomized iterative DFS with backtracking starting from a random cell
    const startRing = Math.floor(rng() * rings);
    const startSector = Math.floor(rng() * sectors);
    const stack = [{ ring: startRing, sector: startSector }];
    cells[startRing][startSector].visited = true;

    while (stack.length > 0) {
      const current = stack[stack.length - 1];
      const { ring, sector } = current;
      const cwSector = (sector + 1) % sectors;
      const ccwSector = (sector - 1 + sectors) % sectors;

      const unvisited = [];
      if (!cells[ring][cwSector].visited) {
        unvisited.push({ ring, sector: cwSector, dir: 'cw' });
      }
      if (!cells[ring][ccwSector].visited) {
        unvisited.push({ ring, sector: ccwSector, dir: 'ccw' });
      }
      if (ring > 0 && !cells[ring - 1][sector].visited) {
        unvisited.push({ ring: ring - 1, sector, dir: 'inner' });
      }
      if (ring < rings - 1 && !cells[ring + 1][sector].visited) {
        unvisited.push({ ring: ring + 1, sector, dir: 'outer' });
      }

      if (unvisited.length === 0) {
        stack.pop();
        continue;
      }

      const chosen = unvisited[Math.floor(rng() * unvisited.length)];
      const currCell = cells[ring][sector];
      const nextCell = cells[chosen.ring][chosen.sector];

      if (chosen.dir === 'cw') {
        currCell.cw = false;
        nextCell.ccw = false;
      } else if (chosen.dir === 'ccw') {
        currCell.ccw = false;
        nextCell.cw = false;
      } else if (chosen.dir === 'inner') {
        currCell.inner = false;
        nextCell.outer = false;
      } else if (chosen.dir === 'outer') {
        currCell.outer = false;
        nextCell.inner = false;
      }

      nextCell.visited = true;
      stack.push({ ring: chosen.ring, sector: chosen.sector });
    }

    // 3. Collect remaining internal walls and remove 5-10% to create strategic loops while preserving dead ends
    const internalWalls = [];
    for (let r = 0; r < rings; r += 1) {
      for (let s = 0; s < sectors; s += 1) {
        const cell = cells[r][s];
        const cwSector = (s + 1) % sectors;
        if (cell.cw) {
          internalWalls.push({ type: 'cw', r, s, nr: r, ns: cwSector });
        }
        if (r > 0 && cell.inner) {
          internalWalls.push({ type: 'inner', r, s, nr: r - 1, ns: s });
        }
      }
    }

    shuffleInPlace(internalWalls, rng);
    const targetRemovals = Math.max(4, Math.round(internalWalls.length * preset.loopRemovalRate));
    let removedCount = 0;

    for (let i = 0; i < internalWalls.length && removedCount < targetRemovals; i += 1) {
      const w = internalWalls[i];
      const cA = cells[w.r][w.s];
      const cB = cells[w.nr][w.ns];
      // Preserve some dead ends by avoiding opening walls into already-open 3-way hubs
      if (countOpenDegree(cA) >= 3 || countOpenDegree(cB) >= 3) continue;

      if (w.type === 'cw') {
        cA.cw = false;
        cB.ccw = false;
      } else {
        cA.inner = false;
        cB.outer = false;
      }
      removedCount += 1;
    }

    // 4. Randomize entrance on outer ring and open exit doorway(s) into the central sanctuary
    const entranceSector = Math.floor(rng() * sectors);
    const entrance = { ring: rings - 1, sector: entranceSector };
    // Mark visual outer entrance gap (physics outer rim keeps ball safely inside the board)
    cells[entrance.ring][entrance.sector].outer = false;

    // Place primary central exit on the opposite hemisphere for a rewarding journey
    const exitSectorA = (entranceSector + Math.floor(sectors / 2) + Math.floor(rng() * 5) - 2 + sectors) % sectors;
    const exitSectors = [exitSectorA];
    cells[0][exitSectorA].inner = false;

    // On Easy difficulty, add a second opposite sanctuary doorway
    if (preset.id === 'easy') {
      const exitSectorB = (exitSectorA + Math.floor(sectors / 2)) % sectors;
      cells[0][exitSectorB].inner = false;
      exitSectors.push(exitSectorB);
    }

    // 5. Validate reachability & full connectivity via BFS
    const bfs = runReachabilityBFS(cells, entrance, exitSectors, rings, sectors);
    if (!bfs.reachable || !bfs.fullyConnected) {
      continue;
    }

    // Count dead ends for metadata
    let deadEndCount = 0;
    for (let r = 0; r < rings; r += 1) {
      for (let s = 0; s < sectors; s += 1) {
        if (countOpenDegree(cells[r][s]) === 1) deadEndCount += 1;
      }
    }

    // 6. Place optional collectible golden keys across distinct rings & sectors
    const keyCandidates = [];
    for (let r = 1; r < rings - 1; r += 1) {
      for (let s = 0; s < sectors; s += 1) {
        const d = bfs.distMap[cellIndex(r, s, sectors)];
        if (d >= 4) {
          keyCandidates.push({ ring: r, sector: s, dist: d });
        }
      }
    }
    shuffleInPlace(keyCandidates, rng);

    const keys = [];
    const usedRings = new Set();
    for (let i = 0; i < keyCandidates.length && keys.length < preset.keyCount; i += 1) {
      const cand = keyCandidates[i];
      if (usedRings.has(cand.ring) && keyCandidates.length > preset.keyCount * 3) continue;
      const pos = getCellCenter(cand.ring, cand.sector, geometry);
      const tooClose = keys.some((k) => Math.hypot(k.x - pos.x, k.y - pos.y) < ringWidth * 2.2);
      if (tooClose) continue;
      usedRings.add(cand.ring);
      keys.push({
        id: `key-${keys.length + 1}`,
        ring: cand.ring,
        sector: cand.sector,
        x: pos.x,
        y: pos.y,
        collected: false,
      });
    }

    const startPos = getCellCenter(entrance.ring, entrance.sector, geometry);
    const walls = buildWallPrimitives(cells, rings, sectors, geometry);

    return {
      seed: rawSeed,
      difficulty: preset,
      geometry,
      cells,
      entrance,
      exitSectors,
      startPos,
      keys,
      walls,
      stats: {
        cellCount: rings * sectors,
        loopsAdded: removedCount,
        deadEnds: deadEndCount,
        shortestPathSteps: bfs.shortestPathSteps,
        reachable: bfs.reachable,
        fullyConnected: bfs.fullyConnected,
      },
    };
  }

  throw new Error('Failed to generate a reachable polar labyrinth.');
}
