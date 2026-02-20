export type BehaviorMode =
  | 'RANDOM'
  | 'AVOID'
  | 'FLOCK'
  | 'ALIGN'
  | 'BOIDS'
  | 'FORAGE'
  | 'FEED_QUEEN'
  | 'SCATTER'
  | 'SWARM';

export type SpawnPattern = 'random' | 'center' | 'corners' | 'line' | 'queen';
export type FoodSpread = 'scattered' | 'clustered' | 'corners' | 'center' | 'perimeter';
export type DeathMode = 'no' | 'yes' | 'respawn';
export type Exploration = 'low' | 'medium' | 'high';
export type DroneType = 'worker' | 'hopper';
export type DroneState = 'searching' | 'carrying' | 'scouting';

export interface SimConfig {
  simulation: {
    tickRate: number;
    durationSeconds: number;
    gridSize: number;
  };
  drones: {
    count: number;
    spawnPattern: SpawnPattern;
    behaviorMode: string; // comma-separated BehaviorModes
    exploration: Exploration;
  };
  behaviorParams: {
    separationDistance: number;
    separationWeight: number;
    cohesionWeight: number;
    alignmentWeight: number;
    neighborRadius: number;
    moveProbability: number;
  };
  pheromones: {
    depositAmount: number;
    ghostDeposit: number;
    decayRate: number;
  };
  hunger: {
    enabled: boolean;
    decayInterval: number;
    desperateThreshold: number;
    deathMode: DeathMode;
  };
  food: {
    enabled: boolean;
    sources: number;
    spread: FoodSpread;
    amount: number;
    radius: number;
    detectionRadius: number;
    consumptionRate: number;
    pheromoneBoost: number;
  };
  hoppers: {
    enabled: boolean;
    count: number;
    hopDistance: number;
    hungerDecayMultiplier: number;
    ghostDepositMultiplier: number;
    cooldownTicks: number;
  };
  queen: {
    x: number;
    y: number;
  };
}

export interface DroneData {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: [number, number][];
  state: DroneState;
  carrying: number;
  hunger: number;
  maxHunger: number;
  type: DroneType;
  hopCooldown: number;
}

export interface FoodSource {
  id: string;
  x: number;
  y: number;
  amount: number;
  maxAmount: number;
  radius: number;
  consumed: boolean;
}

export interface Marker {
  x: number;
  y: number;
  droneId: string;
  tick: number;
  type?: DroneType;
  distance?: number;
}

export interface SimSnapshot {
  gridSize: number;
  margin: number;
  hiveGrid: number[][];
  ghostGrid: number[][];
  drones: Record<string, DroneData>;
  foodSources: FoodSource[];
  deathMarkers: Marker[];
  foodMarkers: Marker[];
  smellMarkers: Marker[];
  queenPos: [number, number];
  queenFood: number;
  tripsCompleted: number;
  tick: number;
  mode: string;
  deadDrones: Record<string, DroneData>;
}

export interface Checkpoint {
  tick: number;
  snapshot: SimSnapshot;
}

export const DEFAULT_CONFIG: SimConfig = {
  simulation: {
    tickRate: 30,
    durationSeconds: 60,
    gridSize: 100,
  },
  drones: {
    count: 7,
    spawnPattern: 'queen',
    behaviorMode: 'FEED_QUEEN',
    exploration: 'medium',
  },
  behaviorParams: {
    separationDistance: 3,
    separationWeight: 2.0,
    cohesionWeight: 0.5,
    alignmentWeight: 1.0,
    neighborRadius: 15,
    moveProbability: 1.0,
  },
  pheromones: {
    depositAmount: 5.0,
    ghostDeposit: 0.5,
    decayRate: 0.95,
  },
  hunger: {
    enabled: true,
    decayInterval: 10,
    desperateThreshold: 20,
    deathMode: 'yes',
  },
  food: {
    enabled: true,
    sources: 5,
    spread: 'scattered',
    amount: 50,
    radius: 3,
    detectionRadius: 20,
    consumptionRate: 0.5,
    pheromoneBoost: 3.0,
  },
  hoppers: {
    enabled: true,
    count: 3,
    hopDistance: 15,
    hungerDecayMultiplier: 0.25,
    ghostDepositMultiplier: 10.0,
    cooldownTicks: 50,
  },
  queen: {
    x: 10,
    y: 10,
  },
};
