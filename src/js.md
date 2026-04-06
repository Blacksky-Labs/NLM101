# SlimeHive-Web JavaScript/TypeScript Architecture

## Overview

React 19 + TypeScript + Vite. No external state management (pure React hooks). Simulation runs in a Web Worker. Canvas 2D for rendering. IndexedDB for persistence.

---

## Directory Structure

```
src/
├── main.tsx                    # React entry point
├── ui/                         # UI components (React)
│   ├── App.tsx                 # Root component, page routing
│   ├── Lobby.tsx               # Landing page (sidebar + gallery)
│   ├── SimulationView.tsx      # Main sim screen (largest file ~707 lines)
│   ├── ConfigPanel.tsx         # Settings UI (~500 lines)
│   ├── Gallery.tsx             # Saved sims + demo presets
│   ├── SaveDialog.tsx          # Save modal
│   ├── DroneRegistry.tsx       # Live drone stats table
│   ├── FooterContent.tsx       # Info pages (About, FAQ, etc.)
│   └── useIsMobile.ts          # Mobile detection hook (< 640px)
├── simulation/                 # Simulation engine (runs in Worker)
│   ├── config.ts               # Types, interfaces, DEFAULT_CONFIG
│   ├── engine.ts               # Core Simulation class (~500 lines)
│   ├── behaviors.ts            # Drone AI / movement (~300 lines)
│   ├── pheromones.ts           # Pheromone grid system
│   ├── food.ts                 # Food spawning & consumption
│   ├── worker.ts               # Web Worker entry point
│   └── demos.ts                # 3 demo preset configs
├── renderer/
│   └── canvas.ts               # Canvas 2D rendering (~300 lines)
├── storage/
│   └── db.ts                   # IndexedDB persistence (~200 lines)
└── multiplayer/                # Scaffolding (not active in UI)
    ├── protocol.ts             # WebSocket message types
    ├── client.ts               # WS client
    └── room.ts                 # Room state
```

---

## Application Flow

### Page Routing (App.tsx)

```
App.tsx state: page = 'lobby' | 'solo' | 'room'

lobby  → Lobby.tsx
solo   → SimulationView.tsx (local worker)
room   → SimulationView.tsx (multiplayer, scaffolding)
```

No router library — just a `page` state variable. URL params parsed on mount for shareable configs.

### State Flow

```
App.tsx
├── config: SimConfig           — current simulation config
├── page: string                — which screen to show
├── replaySnapshot              — snapshot to restore when replaying
├── replayCheckpoints           — checkpoint history for replay
│
├── Lobby
│   ├── onConfigChange(c)       — updates config in App
│   ├── onStartSolo()           — sets page='solo'
│   └── onReplay(config, snap)  — sets config + snapshot, starts solo
│
└── SimulationView
    ├── running: boolean        — is simulation ticking
    ├── speed: number           — tick speed multiplier (0.25-4x)
    ├── vizMode: string         — rendering mode
    ├── snapshot: SimSnapshot   — latest frame from worker
    └── Web Worker              — runs Simulation engine off-thread
```

---

## Simulation Engine

### Lifecycle

1. **User clicks START** → Worker receives `{ type: 'start', config }`
2. **Worker creates `Simulation`** → calls `init()` (spawns drones, food, grids)
3. **Tick loop** runs at `config.simulation.tickRate` Hz (default 30)
4. **Each tick**: `simulation.tick()` → updates all drones, decays pheromones
5. **Snapshot sent** to main thread every frame → canvas renders it
6. **Checkpoints** saved every 100 ticks (max 200 kept in memory)
7. **User clicks STOP** → Worker receives `{ type: 'stop' }`, loop pauses

### Key Files

#### config.ts — Types & Defaults

```typescript
// Main config shape
interface SimConfig {
  simulation: { tickRate, durationSeconds, gridSize }
  drones:     { count, spawnPattern, behaviorMode, exploration }
  behaviorParams: { separationDistance, cohesionWeight, alignmentWeight, ... }
  pheromones: { depositAmount, ghostDeposit, decayRate }
  hunger:     { enabled, decayInterval, desperateThreshold, deathMode }
  food:       { enabled, sources, spread, amount, radius, ... }
  hoppers:    { enabled, count, hopDistance, ... }
  queen:      { x, y }
}

// Per-drone state
interface DroneData {
  x, y, vx, vy        // position & velocity
  trail                // position history
  state                // 'searching' | 'carrying' | 'scouting'
  carrying, hunger     // resource state
  type                 // 'worker' | 'hopper'
  hopCooldown          // hopper-specific
}

// Full simulation state (serializable)
interface SimSnapshot {
  gridSize, hiveGrid, ghostGrid, drones, foodSources,
  deathMarkers, foodMarkers, smellMarkers,
  queenPos, queenFood, tripsCompleted, tick, mode, deadDrones
}
```

#### engine.ts — Simulation Class

```typescript
class Simulation {
  init()                    // Spawn food + drones based on config
  tick()                    // One simulation step
  getSnapshot(): SimSnapshot
  restoreFromSnapshot(s)    // Load saved state
  applyConfigUpdate(c)      // Live config changes

  // Internal
  spawnDrones()             // Place drones by spawnPattern
  spawnHoppers()            // Place hoppers near queen
  updateDrone(id)           // Per-drone physics + behavior
}
```

#### behaviors.ts — Drone AI

Nine behavior modes, can be combined (comma-separated):

| Mode | Behavior |
|------|----------|
| `RANDOM` | Random walk |
| `AVOID` | Separation from neighbors |
| `FLOCK` | Cohesion toward group center |
| `ALIGN` | Match neighbor velocities |
| `BOIDS` | AVOID + FLOCK + ALIGN combined |
| `FORAGE` | Follow pheromone trails to food |
| `FEED_QUEEN` | Forage + deliver food to queen |
| `SCATTER` | Disperse from center |
| `SWARM` | Converge to center |

Key function: `calculateMovement(drone, neighbors, config, grids)` → returns `{ dx, dy }`

#### pheromones.ts — Grid System

Two grids: **hive** (worker trails) and **ghost** (hopper beacons).

```typescript
createGrid(size)              // Initialize 2D Float64Array
decayGrid(grid, rate)         // Exponential decay each tick
deposit(grid, x, y, amount)   // Single cell deposit
depositArea(grid, x, y, r, a) // Gaussian falloff deposit
sampleGradient(grid, x, y)    // Best direction from 8 neighbors
```

#### food.ts — Food System

```typescript
spawnFood(config)         // Create sources by spread pattern
detectFood(drone, foods)  // Find nearby food within detection radius
consumeFood(drone, food)  // Eat food, reduce amount
```

Spread patterns: `scattered`, `clustered`, `corners`, `center`, `perimeter`

#### worker.ts — Web Worker

Messages received:
- `start { config }` — init new simulation
- `restore { snapshot, config }` — load saved state
- `stop` — pause tick loop
- `speed { value }` — change tick speed
- `config { update }` — live config changes
- `getCheckpoints` — return checkpoint array

Messages sent:
- `snapshot { data }` — current frame for rendering
- `checkpointCount { count }` — checkpoint count update
- `finished` — all drones dead

#### demos.ts — Demo Presets

```typescript
interface DemoPreset {
  id: string          // e.g. 'demo-boids'
  name: string        // e.g. 'BOIDS Flock'
  description: string // one-liner
  config: SimConfig   // full config (spread from DEFAULT_CONFIG)
  tags: string[]      // mode chips
}

DEMO_PRESETS: DemoPreset[]  // 3 demos exported
```

---

## Renderer (canvas.ts)

Pure Canvas 2D — no WebGL or libraries.

```typescript
renderFrame(ctx, snapshot, vizMode, canvasSize)
```

Viz modes:
- **fuzzy** — soft pheromone blending (default)
- **hard** — sharp high-contrast
- **ghost** — ghost grid visualization (hopper beacons)
- **heat** — heat map intensity

Draw layers (in order): pheromone map → boundary → food → markers → queen → drones

---

## Storage (db.ts)

IndexedDB database `slimehive-db`, store `simulations`.

```typescript
saveSim(sim)           // Store new simulation
listSims()             // All sims, newest first
getSim(id)             // Full sim with snapshot + checkpoints
deleteSim(id)          // Remove
overwriteSim(id, data) // Full overwrite (snapshot, config, thumbnail)
updateSim(id, meta)    // Metadata only (name, tags, visibility)
captureThumbnail()     // Canvas → data URL for card preview
```

Schema:
```typescript
interface SimulationMeta {
  id, name, description, tags, timestamp, thumbnail,
  visibility: 'public' | 'private',
  config: SimConfig,
  stats: { mode, tick, droneCount, deadDroneCount, queenFood, tripsCompleted, gridSize }
}

interface SavedSimulation extends SimulationMeta {
  snapshot: SimSnapshot
  checkpoints: Checkpoint[]
}
```

---

## UI Components

### App.tsx (85 lines)
Root component. Manages `page`, `config`, replay state. Parses URL params.

### Lobby.tsx (~380 lines)
Landing page. Desktop: sidebar + gallery. Mobile: hamburger drawer + gallery. Contains START SOLO, CONFIGURE dropdown, info links. Passes `onStartDemo` to Gallery for demo presets.

### SimulationView.tsx (~707 lines)
Largest component. Desktop: 3-panel layout (config | canvas | drones). Mobile: canvas + top bar + bottom drawer with tabs. Manages Worker lifecycle, speed control, save/load.

### ConfigPanel.tsx (~500 lines)
Two modes: basic (core settings) and advanced (all params). Renders labeled inputs with min/max constraints.

### Gallery.tsx (~500 lines)
Two sections: collapsible DEMOS (3 presets) and SAVED SIMULATIONS. Search, mode/tag filters. Cards with thumbnails, expand-to-see-details (desktop) or tap-to-replay (mobile).

### SaveDialog.tsx (~315 lines)
Modal for saving. Name, description, tags, visibility. Supports new save and overwrite existing.

### DroneRegistry.tsx (86 lines)
Live drone list during simulation. Color-coded IDs, hunger %, state labels. Dead drones shown separately.

### FooterContent.tsx (~500 lines)
Info pages rendered as overlays. Sections: About, Getting Started, FAQ, Blacksky.

### useIsMobile.ts (13 lines)
Hook: `useIsMobile(breakpoint = 640): boolean`. Listens to window resize.

---

## Key Patterns

### No External Dependencies for State
Everything is `useState` / `useEffect` / `useRef`. No Redux, Zustand, or Context providers.

### Worker Communication
```typescript
// Main thread → Worker
workerRef.current.postMessage({ type: 'start', config });

// Worker → Main thread (in SimulationView)
worker.onmessage = (e) => {
  if (e.data.type === 'snapshot') setSnapshot(e.data.data);
};
```

### Mobile vs Desktop
Components check `useIsMobile()` and return entirely different JSX trees — not CSS-hidden elements.

### Config Propagation
```
App.tsx (config state)
  → Lobby (onConfigChange callback)
    → ConfigPanel (onChange per-section)
  → SimulationView (reads config, sends to Worker)
```
