# SlimeHive

**Real-time swarm simulation that runs entirely in your browser.**

Configure ant-like colony behavior — flocking, foraging, pheromone trails, queen feeding — and watch emergent patterns unfold on a retro-terminal canvas.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)

[**Live Demo**](https://blackskymedia.org/slimehive/slimehive-simulation/)

**Public GitHub**: [Blacksky-Labs/NLM101](https://github.com/Blacksky-Labs/NLM101)

---

## Quick Start

```bash
git clone https://github.com/Blacksky-Labs/NLM101.git
cd NLM101
npm install
npm run dev
```

Opens at **http://localhost:3000/slimehive/slimehive-simulation/**

## Build for Production

```bash
npm run build
```

Static output in `dist/` — deploy to any web server. See [info.md](info.md) for detailed deployment guides (LAMP, VPS, Netlify, etc.).

---

## What You Get

- **9 behavior modes** — RANDOM, AVOID, FLOCK, ALIGN, BOIDS, FORAGE, FEED_QUEEN, SCATTER, SWARM (combinable)
- **Pheromone system** — dual grids with deposit, decay, and gradient following
- **Food & hunger** — scattered/clustered sources, starvation mechanics, death modes
- **Hoppers** — scout drones that teleport and beacon food locations
- **Queen** — central depot for food delivery with trip tracking
- **4 visualization modes** — Fuzzy, Hard, Ghost, Heat
- **Save & replay** — full simulation snapshots stored in IndexedDB
- **URL sharing** — shareable configs via query params
- **Mobile-responsive** — touch-friendly with bottom drawers
- **Optional multiplayer** — WebSocket room-based state relay

## Built-In Demos

| Demo | Description |
|------|------------|
| **BOIDS Flock** | 30 drones, classic flocking behavior |
| **Queen's Colony** | Workers + hoppers foraging with hunger and permanent death |
| **Swarm Chaos** | 50 drones with competing SWARM + SCATTER forces |

## URL Sharing

```
https://blackskymedia.org/slimehive/slimehive-simulation/?drones=50&mode=BOIDS&food=5&hunger=true&grid=150&spawn=center&hoppers=3
```

## Tech Stack

| Layer | Tech |
|-------|------|
| UI | React 19 + TypeScript 5.6 |
| Build | Vite 6 |
| Simulation | Web Worker (ES modules) |
| Rendering | Canvas 2D |
| Storage | IndexedDB |
| Multiplayer | WebSocket (optional) |

## Documentation

See **[info.md](info.md)** for the full technical deep-dive: architecture, data structures, behavior modes, deployment guides, and troubleshooting.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

[MIT](LICENSE)

---

A [BlackSky Labs](https://blackskymedia.org) project.
