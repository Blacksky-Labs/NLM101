# SlimeHive Simulation Guide

## Overview

SlimeHive is a colony simulation inspired by slime mold behavior. A queen sits at a fixed position on a grid while worker drones explore the environment searching for food. Drones communicate indirectly through **pheromone trails** — chemical signals deposited on the grid that other drones can follow. Specialized **hopper** drones scout ahead with long-range jumps, marking food locations for workers to find.

The simulation runs on a discrete 2D grid. Each tick, every drone moves, deposits pheromones, and interacts with food sources. The goal in the default mode (FEED_QUEEN) is for drones to locate food, pick it up, and deliver it back to the queen.

If all drones die, the simulation ends automatically.

---

## Drone Types

### Workers
Standard drones that move one cell per tick. They follow behavior rules (flocking, avoiding, foraging) and leave pheromone trails as they move. In FEED_QUEEN mode, workers search for food, pick it up, and carry it back to the queen.

**States:**
- **Searching** — Moving through the grid looking for food, following pheromone trails and flocking behavior
- **Carrying** — Has picked up food and is heading directly back to the queen to deliver it

### Hoppers
Scout drones that teleport long distances instead of walking. They jump to a random location within their hop distance, then wait on a cooldown before jumping again. When hoppers land near food, they deposit strong pheromone beacons on the ghost grid, creating trails that guide workers toward food sources.

**State:**
- **Scouting** — Always scouting; hops to random positions and marks food discoveries

---

## Pheromone System

The simulation uses two invisible grids layered on top of the main grid:

### Hive Grid
The primary pheromone layer. All drones deposit here as they move. Drones carrying food deposit 4x the normal amount, creating strong trails back to the queen that other drones can follow.

### Ghost Grid
A secondary pheromone layer used for long-range communication. Hoppers deposit large amounts here when they find food, creating beacons visible from far away. Workers in foraging mode follow ghost grid gradients to navigate toward food they can't yet see.

Both grids decay every tick — pheromone values are multiplied by the decay rate, so trails gradually fade unless refreshed by ongoing drone traffic.

---

## Behavior Modes

The **Behavior Mode** setting determines how drones decide where to move each tick. Modes can be combined (comma-separated) and their effects are blended using weighted contributions.

### FEED_QUEEN (Default)
The primary gameplay mode. Combines BOIDS flocking behavior with food foraging:
- **Searching drones** move as a flock (separation + cohesion + alignment) while also being drawn toward detected food and pheromone trails
- **Carrying drones** ignore flocking and head straight to the queen at increased speed
- When a drone reaches food, it picks up a portion and switches to carrying
- When a carrying drone reaches the queen, it deposits the food and resumes searching

### BOIDS
Classic boids flocking algorithm. Drones balance three forces:
- **Separation** — Steer away from nearby drones to avoid crowding
- **Cohesion** — Steer toward the average position of nearby drones
- **Alignment** — Match the velocity direction of nearby drones

The relative strength of each force is controlled by the Boids Params section.

### FORAGE
Drones actively search for food sources:
1. If food is within detection radius, move directly toward the nearest source
2. If desperate (low hunger), move erratically to search a wider area
3. Otherwise, follow ghost grid pheromone trails toward marked food locations
4. If no pheromone signal exists, explore randomly based on the Exploration setting

### RANDOM
Pure random walk. Each tick, drones move 0 or 1 cells in each axis direction. Useful as a baseline or mixed with other modes for added noise.

### AVOID
Steer away from nearby drones. The closer another drone is, the stronger the repulsion. The avoidance weight decreases as drones get desperate (hungry drones care less about personal space).

### FLOCK
Move toward the center of nearby drones. If no neighbors are within range, move toward the overall swarm center. This is the cohesion component of BOIDS on its own.

### ALIGN
Match the velocity of nearby drones. Drones tend to move in the same direction as their neighbors, creating coordinated streams of movement.

### SCATTER
Move away from the center of the grid. Drones spread outward in all directions from the midpoint. Useful for exploring the full grid quickly.

### SWARM
Move toward the center of all drones. The entire colony converges into a tight cluster. The opposite of SCATTER.

---

## Parameters Reference

### SIMULATION

| Parameter | Type | Default | Range | Description |
|-----------|------|---------|-------|-------------|
| Behavior Mode | select | FEED_QUEEN | 9 modes | The movement algorithm drones use (see Behavior Modes above) |
| Spawn Pattern | select | queen | 5 patterns | Where drones appear when the simulation starts |
| Exploration | select | medium | low/medium/high | How actively drones wander when there are no pheromone trails to follow |
| Drone Count | number | 7 | 1-500 | Number of worker drones to spawn |
| Tick Rate | number | 30 | 1-120 | Simulation steps per second. Higher = faster simulation |
| Grid Size | number | 100 | 20-500 | Width and height of the simulation grid in cells |

#### Spawn Patterns

- **random** — Drones placed at random positions across the grid, avoiding food sources
- **center** — Drones clustered near the grid center
- **corners** — Drones distributed evenly across the four corners
- **line** — Drones spaced in a horizontal line across the middle of the grid
- **queen** — Drones spawn near the queen's position (default, best for FEED_QUEEN mode)

#### Exploration Levels

Controls random wandering when drones have no pheromone signal to follow:

- **Low** — 15% chance per tick to wander, speed 1. Drones mostly wait for pheromone signals. Efficient when hoppers are active but risky without them.
- **Medium** — 35% chance per tick, speed 1.5. Balanced approach; drones will gradually spread out and find food on their own.
- **High** — 60% chance per tick, speed 2. Aggressive exploration; drones actively roam the grid. Good when hoppers are disabled or food is scarce.

---

### PHEROMONES

| Parameter | Type | Default | Range | Description |
|-----------|------|---------|-------|-------------|
| Decay Rate | number | 0.95 | 0-1 | Multiplier applied to all pheromone values each tick. At 0.95, trails lose 5% strength per tick. Lower = trails fade faster. At 1.0, trails never fade. |
| Deposit | number | 5.0 | 0-50 | Amount of pheromone a drone deposits on the hive grid each tick. Drones carrying food deposit 4x this amount. |
| Ghost Deposit | number | 0.5 | 0-10 | Amount deposited on the ghost grid each tick. The ghost grid is used for long-range navigation signals. |

---

### BOIDS PARAMS

These control the BOIDS flocking algorithm, which is also used as the base movement in FEED_QUEEN mode.

| Parameter | Type | Default | Range | Description |
|-----------|------|---------|-------|-------------|
| Separation Dist | number | 3 | 1-20 | Distance in cells at which drones start pushing away from each other. Drones closer than this distance experience repulsion. |
| Sep Weight | number | 2.0 | 0-10 | Strength of the separation force. Higher values make drones keep more distance from each other. |
| Cohesion Weight | number | 0.5 | 0-10 | Strength of the cohesion force (attraction to flock center). Higher values make drones clump together more tightly. |
| Align Weight | number | 1.0 | 0-10 | Strength of the alignment force (matching neighbor velocity). Higher values make drones move in more coordinated streams. |
| Neighbor Radius | number | 15 | 1-50 | How far away (in cells) a drone looks when finding neighbors for flocking calculations. Larger radius = bigger, looser flocks. |

---

### FOOD

Toggle the enable switch in the section header to turn food on or off entirely. When disabled, no food sources are spawned.

| Parameter | Type | Default | Range | Description |
|-----------|------|---------|-------|-------------|
| Spread | select | scattered | 5 patterns | How food sources are distributed across the grid |
| Sources | number | 5 | 1-20 | Number of food sources to spawn |
| Amount | number | 100 | 10-1000 | Starting food units in each source. Each pickup/consumption reduces this. When a source reaches 0, it is consumed and disappears. |
| Detect Radius | number | 20 | 5-50 | Base distance (in cells) at which drones can sense a food source. This radius expands when drones are desperate (up to 50% larger at maximum desperation). |

#### Food Spread Patterns

- **scattered** — Food placed randomly across the entire grid
- **clustered** — Food grouped near the center of the grid
- **corners** — Food placed near the four corners (cycles through corners if more than 4 sources)
- **center** — Food tightly packed around the grid center
- **perimeter** — Food placed along the edges of the grid (cycles through the four edges)

---

### HUNGER

Toggle the enable switch to turn the hunger system on or off. When disabled, drones never lose hunger, never get desperate, and never die of starvation.

| Parameter | Type | Default | Range | Description |
|-----------|------|---------|-------|-------------|
| Death Mode | select | Permanent | 3 modes | What happens when a drone's hunger reaches 0 |
| Decay Interval | number | 10 | 1-100 | Number of ticks between each hunger loss. Every this many ticks, each drone loses 1 hunger point. Lower = drones starve faster. |
| Desperate At | number | 20 | 1-100 | The hunger level at which drones start getting desperate. Above this threshold, drones behave normally. Below it, desperation scales from 0 (at the threshold) to maximum (at hunger 0). |

#### Death Modes

- **No Death** — Drones never die from hunger. At 0 hunger they freeze in place (90% chance to skip movement each tick) but remain alive.
- **Permanent** — Drones die when hunger reaches 0 and are permanently removed from the simulation. If all drones die, the simulation ends.
- **Respawn** — Drones die at 0 hunger but immediately respawn near the queen with full hunger. The colony persists but loses progress.

#### Desperation Effects

When a drone's hunger drops below the Desperate At threshold, it becomes increasingly desperate. Desperation is a 0-to-1 scale (0 at the threshold, 1 at hunger 0). Effects:

- **Food detection radius** expands by up to 50% (desperate drones "smell" food from further away)
- **Movement speed toward food** increases (desperate drones move faster toward detected food)
- **Erratic searching** triggers randomly (desperate drones jitter around to search a wider area)
- **Avoidance weight** decreases (desperate drones ignore personal space and push through crowds)
- **Cohesion weight** in BOIDS decreases (desperate drones break formation to search independently)

---

### HOPPERS

Toggle the enable switch to turn hoppers on or off. When disabled, no hopper drones are spawned. Hoppers are specialized scout drones that complement workers.

| Parameter | Type | Default | Range | Description |
|-----------|------|---------|-------|-------------|
| Count | number | 3 | 0-20 | Number of hopper drones to spawn |
| Hop Distance | number | 15 | 3-40 | Maximum distance (in cells) a hopper teleports each jump. The direction is random; the distance is fixed. |
| Cooldown | number | 50 | 1-200 | Number of ticks a hopper must wait between jumps. During cooldown, the hopper stays in place. Lower = more frequent jumps. |

#### How Hoppers Work

1. A hopper picks a random direction and teleports up to Hop Distance cells away
2. It enters cooldown for the specified number of ticks
3. If it lands on or near food, it deposits a strong pheromone beacon on the ghost grid (Ghost Deposit x Ghost Deposit Multiplier)
4. If it lands near food but not on it, it deposits a weaker "smell" marker
5. Workers following ghost grid trails are drawn toward these beacons, guiding them to food they couldn't otherwise detect

Hoppers have reduced hunger decay (25% chance per interval vs 100% for workers), so they survive longer in the field. They don't pick up or carry food — their role is purely scouting and signaling.

---

## Visualization Modes

The VIZ MODE dropdown (above the config panel) controls how the simulation is rendered:

- **Fuzzy** — Soft, glowing pheromone trails with smooth color blending. The default view.
- **Hard** — Sharp, high-contrast pheromone rendering. Trails appear as solid blocks.
- **Ghost** — Shows the ghost grid instead of the hive grid. Useful for seeing hopper beacons and long-range navigation signals.
- **Heat** — Heat map visualization showing pheromone concentration intensity.

---

## Quick Start

1. Press **START** with default settings to see FEED_QUEEN mode in action
2. Watch drones flock outward from the queen, find food, and carry it back
3. Hoppers jump around the grid marking food locations with pheromone beacons
4. Try increasing **Drone Count** to 50 and **Exploration** to High for a more active colony
5. Switch to **Ghost** viz mode to see the pheromone communication network
6. Disable **Hunger** to let drones explore indefinitely, or set **Death Mode** to Respawn for a more forgiving simulation
