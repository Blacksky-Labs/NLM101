import type { DroneData, SimConfig, Exploration } from './config';
import { detectFood } from './food';
import { sampleGradient } from './pheromones';
import type { FoodSource } from './config';

const EXPLORATION_PARAMS: Record<Exploration, { chance: number; speed: number }> = {
  low:    { chance: 0.15, speed: 1 },
  medium: { chance: 0.35, speed: 1.5 },
  high:   { chance: 0.6,  speed: 2 },
};

interface Neighbor {
  distance: number;
  dx: number;
  dy: number;
  id: string;
}

function randChoice(arr: number[]): number {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getNeighbors(
  droneId: string,
  drones: Record<string, DroneData>,
  maxDistance: number,
): Neighbor[] {
  const drone = drones[droneId];
  if (!drone) return [];

  const neighbors: Neighbor[] = [];
  for (const [otherId, other] of Object.entries(drones)) {
    if (otherId === droneId) continue;
    const dx = other.x - drone.x;
    const dy = other.y - drone.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 0 && dist <= maxDistance) {
      neighbors.push({ distance: dist, dx, dy, id: otherId });
    }
  }
  return neighbors;
}

function getDesperation(drone: DroneData, threshold = 100): number {
  if (drone.hunger >= threshold) return 0;
  return 1.0 - drone.hunger / threshold;
}

export function behaviorAvoid(
  drone: DroneData,
  neighbors: Neighbor[],
  sepDist: number,
): [number, number] {
  let vx = 0, vy = 0;
  for (const n of neighbors) {
    if (n.distance < sepDist + 2) {
      const weight = 1 / Math.max(n.distance, 0.5);
      vx -= n.dx * weight;
      vy -= n.dy * weight;
    }
  }
  return [vx, vy];
}

export function behaviorFlock(
  drone: DroneData,
  neighbors: Neighbor[],
  drones: Record<string, DroneData>,
): [number, number] {
  if (neighbors.length > 0) {
    const avgDx = neighbors.reduce((s, n) => s + n.dx, 0) / neighbors.length;
    const avgDy = neighbors.reduce((s, n) => s + n.dy, 0) / neighbors.length;
    return [avgDx * 0.5, avgDy * 0.5];
  }
  // Move toward swarm center
  const allDrones = Object.values(drones);
  if (allDrones.length === 0) return [0, 0];
  const cx = allDrones.reduce((s, d) => s + d.x, 0) / allDrones.length;
  const cy = allDrones.reduce((s, d) => s + d.y, 0) / allDrones.length;
  return [(cx - drone.x) * 0.3, (cy - drone.y) * 0.3];
}

export function behaviorAlign(
  neighbors: Neighbor[],
  drones: Record<string, DroneData>,
): [number, number] {
  if (neighbors.length === 0) return [0, 0];
  let vxSum = 0, vySum = 0;
  for (const n of neighbors) {
    const d = drones[n.id];
    if (d) {
      vxSum += d.vx;
      vySum += d.vy;
    }
  }
  return [vxSum / neighbors.length, vySum / neighbors.length];
}

export function behaviorForage(
  drone: DroneData,
  foodSources: FoodSource[],
  config: SimConfig,
  ghostGrid: number[][],
): [number, number] {
  const desperation = getDesperation(drone, config.hunger.desperateThreshold);
  const baseRadius = config.food.detectionRadius;
  const detectionRadius = baseRadius * (1 + desperation * 0.5);

  const nearby = detectFood(drone, foodSources, detectionRadius);

  if (nearby.length > 0) {
    let vx = nearby[0].dirX;
    let vy = nearby[0].dirY;
    const mag = Math.max(Math.hypot(vx, vy), 1);
    const speed = 2 + desperation;
    return [vx / mag * speed, vy / mag * speed];
  }

  // Erratic search when desperate
  if (Math.random() < desperation * 0.5) {
    return [
      randChoice([-1, 0, 1]) * (1 + desperation),
      randChoice([-1, 0, 1]) * (1 + desperation),
    ];
  }

  // Follow pheromone trails
  const [gx, gy] = sampleGradient(ghostGrid, drone.x, drone.y, 10, config.simulation.gridSize);
  if (Math.abs(gx) > 0.01 || Math.abs(gy) > 0.01) return [gx, gy];

  // No pheromone signal — explore randomly based on exploration level
  const explore = EXPLORATION_PARAMS[config.drones.exploration] ?? EXPLORATION_PARAMS.medium;
  if (Math.random() < explore.chance) {
    return [
      randChoice([-1, 0, 1]) * explore.speed,
      randChoice([-1, 0, 1]) * explore.speed,
    ];
  }
  return [0, 0];
}

export function behaviorScatter(
  drone: DroneData,
  gridSize: number,
): [number, number] {
  const cx = gridSize >> 1;
  const cy = gridSize >> 1;
  let vx = drone.x - cx;
  let vy = drone.y - cy;
  const mag = Math.max(Math.hypot(vx, vy), 1);
  return [vx / mag, vy / mag];
}

export function behaviorSwarm(
  drone: DroneData,
  drones: Record<string, DroneData>,
): [number, number] {
  const all = Object.values(drones);
  if (all.length <= 1) return [0, 0];
  const cx = all.reduce((s, d) => s + d.x, 0) / all.length;
  const cy = all.reduce((s, d) => s + d.y, 0) / all.length;
  let vx = cx - drone.x;
  let vy = cy - drone.y;
  const mag = Math.max(Math.hypot(vx, vy), 1);
  return [vx / mag, vy / mag];
}

export function behaviorRandom(): [number, number] {
  return [randChoice([-1, 0, 1]), randChoice([-1, 0, 1])];
}

export function behaviorFeedQueen(
  drone: DroneData,
  neighbors: Neighbor[],
  queenPos: [number, number],
  foodSources: FoodSource[],
  config: SimConfig,
  ghostGrid: number[][],
  drones: Record<string, DroneData>,
): [number, number] {
  const params = config.behaviorParams;

  // Carrying → head straight to queen
  if (drone.state === 'carrying') {
    const [qx, qy] = queenPos;
    let vx = qx - drone.x;
    let vy = qy - drone.y;
    const mag = Math.max(Math.hypot(vx, vy), 1);
    return [vx / mag * 3, vy / mag * 3];
  }

  // Searching → BOIDS movement as base, with foraging layered on top
  const [avX, avY] = behaviorAvoid(drone, neighbors, params.separationDistance);
  const [flX, flY] = behaviorFlock(drone, neighbors, drones);
  const [alX, alY] = behaviorAlign(neighbors, drones);
  let vx = avX * params.separationWeight + flX * params.cohesionWeight + alX * params.alignmentWeight;
  let vy = avY * params.separationWeight + flY * params.cohesionWeight + alY * params.alignmentWeight;

  // Layer foraging on top — if food is detected, bias toward it
  const [fx, fy] = behaviorForage(drone, foodSources, config, ghostGrid);
  vx += fx * 2;
  vy += fy * 2;

  return [vx, vy];
}

export function calculateMovement(
  droneId: string,
  drones: Record<string, DroneData>,
  config: SimConfig,
  ghostGrid: number[][],
  foodSources: FoodSource[],
  queenPos: [number, number],
): [number, number] {
  const drone = drones[droneId];
  const params = config.behaviorParams;
  const modeStr = config.drones.behaviorMode;
  const neighbors = getNeighbors(droneId, drones, params.neighborRadius);
  const modes = modeStr.split(',').map(m => m.trim().toUpperCase());
  const desperation = getDesperation(drone, config.hunger.desperateThreshold);

  // Priority: carrying in FEED_QUEEN -> head straight to queen
  if (modes.includes('FEED_QUEEN') && drone.state === 'carrying') {
    const [qx, qy] = queenPos;
    let dx = Math.sign(qx - drone.x) || 0;
    let dy = Math.sign(qy - drone.y) || 0;
    if (Math.random() < 0.1) {
      dx += randChoice([-1, 0, 1]);
      dy += randChoice([-1, 0, 1]);
      dx = dx !== 0 ? Math.sign(dx) : 0;
      dy = dy !== 0 ? Math.sign(dy) : 0;
    }
    return [dx, dy];
  }

  const weights: Record<string, number> = {
    AVOID: 2.0,
    FLOCK: 1.0,
    ALIGN: 0.5,
    FORAGE: 2.0,
    SCATTER: 1.0,
    SWARM: 1.0,
    RANDOM: 0.3,
    FEED_QUEEN: 3.0,
    BOIDS: 1.0,
  };

  let totalVx = 0, totalVy = 0;

  for (const mode of modes) {
    let vx = 0, vy = 0;
    let w = weights[mode] ?? 1.0;

    if (mode === 'AVOID') {
      w *= (1 - desperation);
      [vx, vy] = behaviorAvoid(drone, neighbors, params.separationDistance);
    } else if (mode === 'FLOCK') {
      [vx, vy] = behaviorFlock(drone, neighbors, drones);
    } else if (mode === 'ALIGN') {
      [vx, vy] = behaviorAlign(neighbors, drones);
    } else if (mode === 'FORAGE') {
      [vx, vy] = behaviorForage(drone, foodSources, config, ghostGrid);
    } else if (mode === 'SCATTER') {
      [vx, vy] = behaviorScatter(drone, config.simulation.gridSize);
    } else if (mode === 'SWARM') {
      [vx, vy] = behaviorSwarm(drone, drones);
    } else if (mode === 'RANDOM') {
      [vx, vy] = behaviorRandom();
    } else if (mode === 'FEED_QUEEN') {
      [vx, vy] = behaviorFeedQueen(drone, neighbors, queenPos, foodSources, config, ghostGrid, drones);
    } else if (mode === 'BOIDS') {
      const [avX, avY] = behaviorAvoid(drone, neighbors, params.separationDistance);
      const [flX, flY] = behaviorFlock(drone, neighbors, drones);
      const [alX, alY] = behaviorAlign(neighbors, drones);
      vx = avX * params.separationWeight + flX * params.cohesionWeight + alX * params.alignmentWeight;
      vy = avY * params.separationWeight + flY * params.cohesionWeight + alY * params.alignmentWeight;
    }

    totalVx += vx * w;
    totalVy += vy * w;
  }

  // Slight randomness
  if (Math.random() < 0.15) {
    totalVx += randChoice([-0.5, 0, 0.5]);
    totalVy += randChoice([-0.5, 0, 0.5]);
  }

  // Convert to discrete movement
  let dx = Math.abs(totalVx) > 0.1 ? Math.sign(totalVx) : 0;
  let dy = Math.abs(totalVy) > 0.1 ? Math.sign(totalVy) : 0;

  // Anti-stall
  if (dx === 0 && dy === 0 && Math.random() < 0.5) {
    dx = randChoice([-1, 0, 1]);
    dy = randChoice([-1, 0, 1]);
  }

  return [dx, dy];
}
