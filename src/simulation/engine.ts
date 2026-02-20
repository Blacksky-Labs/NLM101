import type { SimConfig, DroneData, FoodSource, Marker, SimSnapshot } from './config';
import { createGrid, decayGrid, deposit, depositArea } from './pheromones';
import { spawnFood, consumeFood, isInsideFood, isTooCloseToFood, detectFood } from './food';
import { calculateMovement } from './behaviors';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min)) + min;
}

export class Simulation {
  config: SimConfig;
  gridSize: number;
  margin: number;

  hiveGrid: number[][];
  ghostGrid: number[][];
  drones: Record<string, DroneData>;
  foodSources: FoodSource[];
  queenPos: [number, number];
  queenFood: number;
  tripsCompleted: number;
  deathMarkers: Marker[];
  foodMarkers: Marker[];
  smellMarkers: Marker[];
  deadDrones: Record<string, DroneData>;
  tickCounter: number;

  constructor(config: SimConfig) {
    this.config = config;
    this.gridSize = config.simulation.gridSize;
    this.margin = 10;

    this.hiveGrid = createGrid(this.gridSize);
    this.ghostGrid = createGrid(this.gridSize);
    this.drones = {};
    this.foodSources = [];
    this.queenPos = [config.queen.x, config.queen.y];
    this.queenFood = 0;
    this.tripsCompleted = 0;
    this.deathMarkers = [];
    this.foodMarkers = [];
    this.smellMarkers = [];
    this.deadDrones = {};
    this.tickCounter = 0;
  }

  init(): void {
    this.foodSources = spawnFood(this.config);
    this.spawnDrones();
    this.spawnHoppers();
  }

  spawnDrones(): void {
    const { count, spawnPattern } = this.config.drones;
    for (let i = 0; i < count; i++) {
      const did = `S-${String(i).padStart(3, '0')}`;
      let x: number, y: number;

      for (let attempt = 0; attempt < 50; attempt++) {
        if (spawnPattern === 'random') {
          x = randInt(this.margin, this.gridSize - this.margin);
          y = randInt(this.margin, this.gridSize - this.margin);
        } else if (spawnPattern === 'center') {
          x = (this.gridSize >> 1) + randInt(-5, 6);
          y = (this.gridSize >> 1) + randInt(-5, 6);
        } else if (spawnPattern === 'corners') {
          const corner = i % 4;
          const offsets: [number, number][] = [
            [this.margin + 5, this.margin + 5],
            [this.gridSize - this.margin - 5, this.margin + 5],
            [this.margin + 5, this.gridSize - this.margin - 5],
            [this.gridSize - this.margin - 5, this.gridSize - this.margin - 5],
          ];
          [x, y] = offsets[corner];
          x += randInt(-3, 4);
          y += randInt(-3, 4);
        } else if (spawnPattern === 'line') {
          x = this.margin + (i * (this.gridSize - 2 * this.margin) / Math.max(count - 1, 1));
          y = this.gridSize >> 1;
        } else if (spawnPattern === 'queen') {
          const [qx, qy] = this.queenPos;
          x = qx + randInt(-3, 4);
          y = qy + randInt(-3, 4);
        } else {
          x = randInt(this.margin, this.gridSize - this.margin);
          y = randInt(this.margin, this.gridSize - this.margin);
        }

        if (!this.foodSources.length || !isTooCloseToFood(x!, y!, this.foodSources, 10)) {
          break;
        }
      }

      this.drones[did] = {
        x: x!,
        y: y!,
        vx: 0,
        vy: 0,
        trail: [],
        state: 'searching',
        carrying: 0,
        hunger: 100,
        maxHunger: 100,
        type: 'worker',
        hopCooldown: 0,
      };
    }
  }

  spawnHoppers(): void {
    if (!this.config.hoppers.enabled) return;
    const count = this.config.hoppers.count;
    if (count === 0) return;

    const [qx, qy] = this.queenPos;
    for (let i = 0; i < count; i++) {
      const hid = `H-${String(i).padStart(3, '0')}`;
      let x = qx + randInt(-3, 4);
      let y = qy + randInt(-3, 4);
      x = Math.max(this.margin, Math.min(this.gridSize - this.margin, x));
      y = Math.max(this.margin, Math.min(this.gridSize - this.margin, y));

      this.drones[hid] = {
        x,
        y,
        vx: 0,
        vy: 0,
        trail: [],
        state: 'scouting',
        carrying: 0,
        hunger: 100,
        maxHunger: 100,
        type: 'hopper',
        hopCooldown: 0,
      };
    }
  }

  updateDrone(droneId: string): void {
    const drone = this.drones[droneId];
    const pherConfig = this.config.pheromones;

    // Starving drones freeze (90% chance to skip)
    if (this.config.hunger.enabled && drone.hunger <= 0) {
      if (Math.random() > 0.1) return;
    }

    // Move probability
    if (Math.random() > this.config.behaviorParams.moveProbability) return;

    const [dx, dy] = calculateMovement(
      droneId, this.drones, this.config,
      this.ghostGrid, this.foodSources, this.queenPos,
    );

    let newX = Math.max(this.margin, Math.min(this.gridSize - this.margin, drone.x + dx));
    let newY = Math.max(this.margin, Math.min(this.gridSize - this.margin, drone.y + dy));

    // Block movement into food squares
    if (isInsideFood(newX, newY, this.foodSources)) {
      if (!isInsideFood(drone.x + dx, drone.y, this.foodSources)) {
        newX = Math.max(this.margin, Math.min(this.gridSize - this.margin, drone.x + dx));
        newY = drone.y;
      } else if (!isInsideFood(drone.x, drone.y + dy, this.foodSources)) {
        newX = drone.x;
        newY = Math.max(this.margin, Math.min(this.gridSize - this.margin, drone.y + dy));
      } else {
        newX = drone.x;
        newY = drone.y;
      }
    }

    newX = Math.round(newX);
    newY = Math.round(newY);

    drone.vx = newX - drone.x;
    drone.vy = newY - drone.y;
    drone.x = newX;
    drone.y = newY;

    drone.trail.push([newX, newY]);
    if (drone.trail.length > 10) drone.trail.shift();

    // Deposit pheromones (stronger when carrying)
    let dep = pherConfig.depositAmount;
    let ghostDep = pherConfig.ghostDeposit;
    if (drone.carrying > 0) {
      dep *= 4;
      ghostDep *= 4;
    }
    deposit(this.hiveGrid, newX, newY, dep);
    deposit(this.ghostGrid, newX, newY, ghostDep);
  }

  updateHopper(droneId: string): void {
    const drone = this.drones[droneId];
    const hc = this.config.hoppers;
    const ghostMult = hc.ghostDepositMultiplier;

    if (this.config.hunger.enabled && drone.hunger <= 0) {
      if (Math.random() > 0.1) return;
    }

    if (drone.hopCooldown > 0) {
      drone.hopCooldown--;
      return;
    }

    const angle = Math.random() * Math.PI * 2;
    const dx = Math.round(Math.cos(angle) * hc.hopDistance);
    const dy = Math.round(Math.sin(angle) * hc.hopDistance);

    const newX = Math.max(this.margin, Math.min(this.gridSize - this.margin, drone.x + dx));
    const newY = Math.max(this.margin, Math.min(this.gridSize - this.margin, drone.y + dy));

    drone.vx = newX - drone.x;
    drone.vy = newY - drone.y;
    drone.x = newX;
    drone.y = newY;
    drone.hopCooldown = hc.cooldownTicks;

    drone.trail.push([newX, newY]);
    if (drone.trail.length > 20) drone.trail.shift();

    const nearbyFood = detectFood(drone, this.foodSources, hc.hopDistance + 2);

    if (consumeFood(drone, this.foodSources, this.config.food.consumptionRate)) {
      drone.hunger = 100;
      const baseGhost = this.config.pheromones.ghostDeposit;
      const beaconDeposit = baseGhost * ghostMult;

      this.foodMarkers.push({
        x: newX, y: newY, droneId, tick: this.tickCounter,
      });

      deposit(this.ghostGrid, newX, newY, beaconDeposit);
      depositArea(this.ghostGrid, newX, newY, 2, beaconDeposit);
    } else if (nearbyFood.length > 0) {
      this.smellMarkers.push({
        x: newX, y: newY, droneId, tick: this.tickCounter,
        distance: nearbyFood[0].distance,
      });

      const baseGhost = this.config.pheromones.ghostDeposit;
      const smellDeposit = baseGhost * ghostMult * 0.25;
      deposit(this.ghostGrid, newX, newY, smellDeposit);
      depositArea(this.ghostGrid, newX, newY, 1, smellDeposit);
    }
  }

  tick(): void {
    this.tickCounter++;

    const modes = this.config.drones.behaviorMode.split(',').map(m => m.trim().toUpperCase());
    const foodEnabled = this.config.food.enabled;
    const hungerEnabled = this.config.hunger.enabled;
    const hungerInterval = this.config.hunger.decayInterval;
    const hopperHungerMult = this.config.hoppers.hungerDecayMultiplier;

    // Hunger decay
    if (hungerEnabled && this.tickCounter % hungerInterval === 0) {
      for (const drone of Object.values(this.drones)) {
        if (drone.type === 'hopper') {
          if (Math.random() < hopperHungerMult) {
            drone.hunger = Math.max(0, drone.hunger - 1);
          }
        } else {
          drone.hunger = Math.max(0, drone.hunger - 1);
        }
      }
    }

    // Death/respawn
    const deathMode = this.config.hunger.deathMode;
    if (hungerEnabled && deathMode !== 'no') {
      const deadIds = Object.keys(this.drones).filter(id => this.drones[id].hunger <= 0);
      for (const droneId of deadIds) {
        const drone = this.drones[droneId];
        this.deathMarkers.push({
          x: drone.x, y: drone.y, droneId, tick: this.tickCounter, type: drone.type,
        });

        if (deathMode === 'yes') {
          this.deadDrones[droneId] = { ...drone };
          delete this.drones[droneId];
        } else if (deathMode === 'respawn') {
          const [qx, qy] = this.queenPos;
          const droneType = drone.type;
          this.drones[droneId] = {
            x: qx + randInt(-2, 3),
            y: qy + randInt(-2, 3),
            vx: 0, vy: 0,
            trail: [],
            state: droneType === 'hopper' ? 'scouting' : 'searching',
            carrying: 0,
            hunger: 100,
            maxHunger: 100,
            type: droneType,
            hopCooldown: 0,
          };
        }
      }
    }

    // Update all drones
    for (const droneId of Object.keys(this.drones)) {
      const drone = this.drones[droneId];
      if (drone.type === 'hopper') {
        this.updateHopper(droneId);
      } else {
        this.updateDrone(droneId);
      }

      // FEED_QUEEN logic (skip hoppers)
      if (modes.includes('FEED_QUEEN') && foodEnabled && drone.type !== 'hopper') {
        if (drone.state === 'searching') {
          for (const food of this.foodSources) {
            if (food.consumed) continue;
            const dist = Math.hypot(food.x - drone.x, food.y - drone.y);
            if (dist <= food.radius + 2) {
              const pickupAmount = Math.min(2.0, food.amount);
              if (pickupAmount > 0) {
                food.amount -= pickupAmount;
                drone.carrying = pickupAmount;
                drone.state = 'carrying';
                drone.hunger = 100;
                if (food.amount <= 0) {
                  food.amount = 0;
                  food.consumed = true;
                }
              }
              break;
            }
          }
        } else if (drone.state === 'carrying') {
          const [qx, qy] = this.queenPos;
          const distQ = Math.hypot(qx - drone.x, qy - drone.y);
          if (distQ <= 3) {
            this.queenFood += drone.carrying;
            drone.carrying = 0;
            drone.state = 'searching';
            this.tripsCompleted++;
          }
        }
      } else if (foodEnabled && !modes.includes('FEED_QUEEN') && drone.type !== 'hopper') {
        if (consumeFood(drone, this.foodSources, this.config.food.consumptionRate)) {
          drone.hunger = 100;
          const boost = this.config.pheromones.depositAmount * this.config.food.pheromoneBoost;
          deposit(this.hiveGrid, drone.x, drone.y, boost);
          deposit(this.ghostGrid, drone.x, drone.y, boost * 0.5);
        }
      }
    }

    // Decay hive grid
    decayGrid(this.hiveGrid, this.config.pheromones.decayRate);
  }

  getSnapshot(): SimSnapshot {
    return {
      gridSize: this.gridSize,
      margin: this.margin,
      hiveGrid: this.hiveGrid,
      ghostGrid: this.ghostGrid,
      drones: this.drones,
      foodSources: this.foodSources,
      deathMarkers: this.deathMarkers,
      foodMarkers: this.foodMarkers,
      smellMarkers: this.smellMarkers,
      queenPos: this.queenPos,
      queenFood: this.queenFood,
      tripsCompleted: this.tripsCompleted,
      tick: this.tickCounter,
      mode: this.config.drones.behaviorMode,
      deadDrones: this.deadDrones,
    };
  }

  restoreFromSnapshot(snapshot: SimSnapshot): void {
    this.hiveGrid = snapshot.hiveGrid;
    this.ghostGrid = snapshot.ghostGrid;
    this.drones = snapshot.drones;
    this.foodSources = snapshot.foodSources;
    this.deathMarkers = snapshot.deathMarkers;
    this.foodMarkers = snapshot.foodMarkers;
    this.smellMarkers = snapshot.smellMarkers;
    this.queenPos = snapshot.queenPos;
    this.queenFood = snapshot.queenFood;
    this.tripsCompleted = snapshot.tripsCompleted;
    this.tickCounter = snapshot.tick;
    this.deadDrones = snapshot.deadDrones;
  }

  applyConfigUpdate(partial: Partial<SimConfig>): void {
    if (partial.pheromones) {
      Object.assign(this.config.pheromones, partial.pheromones);
    }
    if (partial.food) {
      Object.assign(this.config.food, partial.food);
    }
    if (partial.hunger) {
      Object.assign(this.config.hunger, partial.hunger);
    }
    if (partial.drones) {
      Object.assign(this.config.drones, partial.drones);
    }
    if (partial.behaviorParams) {
      Object.assign(this.config.behaviorParams, partial.behaviorParams);
    }
  }
}
