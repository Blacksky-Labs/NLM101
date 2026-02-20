/**
 * Pheromone grid management — deposit, decay, gradient sampling.
 * Replaces numpy 2D arrays with plain number[][].
 */

export function createGrid(size: number): number[][] {
  const grid: number[][] = new Array(size);
  for (let x = 0; x < size; x++) {
    grid[x] = new Float64Array(size) as unknown as number[];
  }
  return grid;
}

export function decayGrid(grid: number[][], rate: number): void {
  const size = grid.length;
  for (let x = 0; x < size; x++) {
    const row = grid[x];
    for (let y = 0; y < size; y++) {
      row[y] *= rate;
    }
  }
}

export function deposit(
  grid: number[][],
  x: number,
  y: number,
  amount: number,
): void {
  const size = grid.length;
  if (x >= 0 && x < size && y >= 0 && y < size) {
    grid[x][y] = Math.min(255, grid[x][y] + amount);
  }
}

export function depositArea(
  grid: number[][],
  cx: number,
  cy: number,
  radius: number,
  amount: number,
): void {
  const size = grid.length;
  for (let ox = -radius; ox <= radius; ox++) {
    for (let oy = -radius; oy <= radius; oy++) {
      const bx = Math.max(0, Math.min(size - 1, cx + ox));
      const by = Math.max(0, Math.min(size - 1, cy + oy));
      const falloff = amount * (1 - (Math.abs(ox) + Math.abs(oy)) / (radius * 3));
      if (falloff > 0) {
        grid[bx][by] = Math.min(255, grid[bx][by] + falloff);
      }
    }
  }
}

/** Sample the best pheromone direction from the 8 neighbors */
export function sampleGradient(
  grid: number[][],
  x: number,
  y: number,
  margin: number,
  gridSize: number,
): [number, number] {
  let bestP = 0;
  let bestDx = 0;
  let bestDy = 0;

  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      if (dx === 0 && dy === 0) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx >= margin && nx < gridSize - margin && ny >= margin && ny < gridSize - margin) {
        const p = grid[nx][ny];
        if (p > bestP) {
          bestP = p;
          bestDx = dx;
          bestDy = dy;
        }
      }
    }
  }

  return [bestDx * 0.5, bestDy * 0.5];
}
