import type { DroneData, FoodSource, SimConfig, FoodSpread } from './config';

export function spawnFood(config: SimConfig): FoodSource[] {
  const fc = config.food;
  if (!fc.enabled) return [];

  const gridSize = config.simulation.gridSize;
  const margin = 10;
  const sources: FoodSource[] = [];

  for (let i = 0; i < fc.sources; i++) {
    let x: number, y: number;
    const spread: FoodSpread = fc.spread;

    if (spread === 'scattered') {
      x = randInt(margin + 5, gridSize - margin - 5);
      y = randInt(margin + 5, gridSize - margin - 5);
    } else if (spread === 'clustered') {
      const cx = gridSize >> 1;
      const cy = gridSize >> 1;
      x = cx + randInt(-20, 21);
      y = cy + randInt(-20, 21);
    } else if (spread === 'corners') {
      const corner = i % 4;
      const offsets: [number, number][] = [
        [margin + 10, margin + 10],
        [gridSize - margin - 10, margin + 10],
        [margin + 10, gridSize - margin - 10],
        [gridSize - margin - 10, gridSize - margin - 10],
      ];
      [x, y] = offsets[corner];
      x += randInt(-5, 6);
      y += randInt(-5, 6);
    } else if (spread === 'center') {
      x = (gridSize >> 1) + randInt(-10, 11);
      y = (gridSize >> 1) + randInt(-10, 11);
    } else if (spread === 'perimeter') {
      const edge = i % 4;
      if (edge === 0) {
        x = randInt(margin, gridSize - margin);
        y = margin + 5;
      } else if (edge === 1) {
        x = gridSize - margin - 5;
        y = randInt(margin, gridSize - margin);
      } else if (edge === 2) {
        x = randInt(margin, gridSize - margin);
        y = gridSize - margin - 5;
      } else {
        x = margin + 5;
        y = randInt(margin, gridSize - margin);
      }
    } else {
      x = randInt(margin + 5, gridSize - margin - 5);
      y = randInt(margin + 5, gridSize - margin - 5);
    }

    sources.push({
      id: `F-${String(i).padStart(3, '0')}`,
      x,
      y,
      amount: fc.amount,
      maxAmount: fc.amount,
      radius: fc.radius,
      consumed: false,
    });
  }

  return sources;
}

export function detectFood(
  drone: DroneData,
  foodSources: FoodSource[],
  detectionRadius: number,
): { food: FoodSource; distance: number; dirX: number; dirY: number }[] {
  const detected: { food: FoodSource; distance: number; dirX: number; dirY: number }[] = [];

  for (const food of foodSources) {
    if (food.consumed) continue;
    const distCenter = Math.hypot(food.x - drone.x, food.y - drone.y);
    const distEdge = Math.max(0, distCenter - food.radius);
    if (distEdge <= detectionRadius) {
      detected.push({
        food,
        distance: distEdge,
        dirX: food.x - drone.x,
        dirY: food.y - drone.y,
      });
    }
  }

  detected.sort((a, b) => a.distance - b.distance);
  return detected;
}

export function consumeFood(
  drone: DroneData,
  foodSources: FoodSource[],
  consumptionRate: number,
): boolean {
  for (const food of foodSources) {
    if (food.consumed) continue;
    const distCenter = Math.hypot(food.x - drone.x, food.y - drone.y);
    const distEdge = Math.max(0, distCenter - food.radius);
    if (distEdge <= 1) {
      const amount = consumptionRate * (1 - distEdge / 2);
      food.amount -= amount;
      if (food.amount <= 0) {
        food.amount = 0;
        food.consumed = true;
      }
      return true;
    }
  }
  return false;
}

export function isInsideFood(x: number, y: number, foodSources: FoodSource[]): boolean {
  for (const food of foodSources) {
    if (food.consumed) continue;
    if (Math.hypot(food.x - x, food.y - y) < food.radius) return true;
  }
  return false;
}

export function isTooCloseToFood(x: number, y: number, foodSources: FoodSource[], minDist = 10): boolean {
  for (const food of foodSources) {
    if (Math.hypot(food.x - x, food.y - y) < minDist) return true;
  }
  return false;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min)) + min;
}
