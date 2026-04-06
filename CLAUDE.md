# SlimeHive-Web

## What This Is

SlimeHive is a browser-based, real-time swarm simulation platform. Users configure ant-like colony behavior and watch emergent patterns unfold on a canvas. The simulation runs entirely client-side in a Web Worker. There is optional multiplayer room support via WebSocket but the primary deployment is solo mode.

The visual style is retro-terminal: monospace fonts, ASCII characters, color-coded pheromone trails.

## Tech Stack

- **React 19 + TypeScript 5.6** — UI
- **Vite 6** — build tool, dev server on port 3000, base path `/slimeHive/`
- **Web Workers** — simulation ticking off the main thread
- **Canvas 2D** — real-time rendering
- **IndexedDB** — persistent local gallery storage
- **WebSockets** — multiplayer rooms (optional)

## Core Features

### Simulation Engine (`src/simulation/`)
- **9 behavior modes**: RANDOM, AVOID, FLOCK, ALIGN, BOIDS, FORAGE, FEED_QUEEN, SCATTER, SWARM
- **Pheromone system**: dual grids (hive + ghost), deposit/decay per tick
- **Food sources**: scattered/clustered, with detection radius and consumption
- **Hoppers**: scout drones that teleport; configurable distance and cooldown
- **Hunger/starvation**: optional, with no-death / permanent-death / respawn modes
- **Queen**: central depot that drones deliver food to
- **Spawn patterns**: random, center, corners, line, queen-centric

### Visualization (`src/renderer/canvas.ts`)
4 modes: Fuzzy (soft heatmap), Hard (crisp grid), Ghost (dual trails), Heat (intensity gradient)

### UI (`src/ui/`)
- **Lobby** — home page with sidebar, gallery, info sections, demo presets
- **SimulationView** — controls, canvas, config panel, drone registry
- **ConfigPanel** — basic/advanced config (boids params, pheromone rates, hunger, food, hoppers)
- **Gallery** — browse/search saved sims and demos; replay from snapshots
- **SaveDialog** — save with name, description, tags, thumbnail, stats
- **Mobile-responsive** — bottom drawers, hamburger menu, touch-friendly

### Storage (`src/storage/db.ts`)
IndexedDB wrapper for saving full simulation snapshots, checkpoints (every 100 ticks), and metadata. Supports search/filter by name, description, tags, behavior mode.

### Multiplayer (`src/multiplayer/`, `server/`)
WebSocket protocol for room creation, joining, state sync, config negotiation. Not the primary focus of current deployment.

### Demos (`src/simulation/demos.ts`)
3 built-in presets: BOIDS Flock, Queen's Colony, Swarm Chaos. Auto-load and start from the lobby.

### URL Sharing
Configs shareable via query params: `?drones=50&mode=BOIDS&food=5&hunger=true&grid=150&spawn=center&hoppers=3`

## Directory Structure

```
src/
  simulation/   — engine, behaviors, config types, food, pheromones, worker, demos
  ui/           — React components (App, Lobby, SimulationView, ConfigPanel, Gallery, SaveDialog, etc.)
  renderer/     — Canvas 2D drawing
  storage/      — IndexedDB wrapper
  multiplayer/  — WebSocket client & protocol
  main.tsx      — React entry point
server/         — WebSocket server (rooms, index)
```

## Key Data Structures

- **SimConfig** — master config object (simulation, drones, behaviorParams, pheromones, hunger, food, hoppers, queen)
- **SimSnapshot** — full state at a tick (drones map, food sources, pheromone grids, markers, queen stats, tick number)
- **DroneData** — position, velocity, trail, state (searching/carrying/scouting), hunger, type (worker/hopper)

## Commands

- `npm run dev` — dev server on :3000
- `npm run build` — TypeScript compile + Vite bundle to `dist/`
- `npm run server` — WebSocket multiplayer server

## Current Context

This is a **promo mini site** for the SlimeHive project. The goal is to showcase the simulation's capabilities in an engaging, self-contained web experience.
