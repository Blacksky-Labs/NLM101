# SlimeHive-Web

## What Is SlimeHive?

SlimeHive is a browser-based, real-time swarm simulation platform. You configure ant-like colony behavior — how drones move, eat, communicate via pheromone trails, and deliver food to a queen — then watch emergent patterns unfold on a canvas. The entire simulation runs client-side in a Web Worker, so nothing hits a server unless you opt into multiplayer rooms.

The visual style is retro-terminal: monospace fonts, ASCII-flavored UI, color-coded pheromone trails rendered on a 2D canvas.

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| UI | React 19 + TypeScript 5.6 | Component-based interface |
| Build | Vite 6 | Dev server (port 3000), production bundler |
| Simulation | Web Worker (ES modules) | Off-main-thread tick loop |
| Rendering | Canvas 2D API | Real-time pheromone/drone visualization |
| Storage | IndexedDB | Local gallery of saved simulations |
| Multiplayer | WebSocket (ws) | Optional room-based state relay |
| Server | Node.js + tsx | WebSocket relay server |

### Dependencies

**Runtime**: `react`, `react-dom`, `ws`
**Dev**: `typescript`, `vite`, `@vitejs/plugin-react`, `tsx`

That's it. No state management library, no CSS framework, no ORM. The simulation math is vanilla TypeScript.

---

## How It Works

### The Simulation Loop

```
[Main Thread]                    [Web Worker]
     |                                |
     |-- { type: 'start', config } -->|
     |                                |-- creates Simulation(config)
     |                                |-- calls sim.init()
     |                                |-- starts setInterval loop:
     |                                |     sim.tick()
     |                                |     every 100 ticks: save checkpoint
     |                                |     postMessage(snapshot)
     |<-- { type: 'snapshot' } -------|
     |                                |
     |-- renderFrame(canvas, snap) ---|
```

1. The UI thread sends a config to the Web Worker.
2. The worker creates a `Simulation` instance, initializes the grid, spawns drones and food.
3. Every tick (~33ms at 30 tick/sec), the engine:
   - Decays hunger on all drones (if enabled)
   - Handles death and respawn
   - Calculates movement for each drone using the active behavior mode(s)
   - Deposits pheromones on the grid
   - Detects and consumes food
   - Decays pheromone grids
4. The worker posts a serialized `SimSnapshot` back to the main thread.
5. The renderer paints that snapshot onto the canvas.

### Behavior Modes

SlimeHive has 9 behavior modes that can be combined:

| Mode | What It Does |
|------|-------------|
| **RANDOM** | Unpredictable movement |
| **AVOID** | Repel from nearby neighbors (separation) |
| **FLOCK** | Pull toward center of nearby neighbors (cohesion) |
| **ALIGN** | Match velocity of nearby neighbors |
| **BOIDS** | Classic boids: separation + cohesion + alignment |
| **FORAGE** | Follow pheromone gradients toward food, explore when lost |
| **FEED_QUEEN** | Two-state loop: find food, carry it back to the queen |
| **SCATTER** | Repel from the grid center |
| **SWARM** | Attract toward the center of all drones |

Modes are weighted and summed — you can run `BOIDS,SCATTER` to get flocking with centrifugal push, for example.

### Pheromone System

Two independent grids overlay the simulation:

- **Hive Grid** — primary trails. Workers deposit pheromones as they move (4x more when carrying food). Decays by 0.95 per tick.
- **Ghost Grid** — scout beacons. Hoppers deposit at 10x intensity when they find food. Creates "smell markers" that guide workers.

Drones follow pheromone gradients by sampling the 8 neighboring cells and moving toward the strongest signal.

### Food & Hunger

- **Food sources** spawn in configurable patterns (scattered, clustered, corners, center, perimeter).
- Drones detect food within a configurable radius, approach it, consume it over multiple ticks.
- **Hunger** decays over time. Below the desperate threshold, drones move faster and explore more aggressively. Death modes: none, permanent, or respawn after delay.

### Hoppers

Scout drones that teleport random distances on cooldown. When a hopper lands near food, it deposits a massive ghost pheromone beacon that attracts workers. They burn hunger at 0.25x the normal rate.

### Queen

A fixed position on the grid. In FEED_QUEEN mode, drones carry food back to the queen and deposit it. The queen tracks total food received and trips completed.

### Visualization Modes

| Mode | Style |
|------|-------|
| **Fuzzy** | Soft radial gradient halos per drone |
| **Hard** | Crisp circles on a clean grid |
| **Ghost** | Fading trail circles weighted by age |
| **Heat** | Glowing trail lines with additive blending |

Pheromone intensity renders as a heatmap: black -> red -> orange -> yellow -> white.

---

## Project Structure

```
SlimeHive-Web/
├── index.html              # Entry point (loads src/main.tsx)
├── vite.config.ts          # Vite: base path /slimeHive/, port 3000
├── tsconfig.json           # TypeScript: ES2020, strict, react-jsx
├── package.json            # Dependencies & scripts
│
├── src/
│   ├── main.tsx            # React root mount
│   │
│   ├── simulation/
│   │   ├── config.ts       # SimConfig type + DEFAULT_CONFIG
│   │   ├── engine.ts       # Simulation class (grid, drones, food, tick loop)
│   │   ├── behaviors.ts    # 9 behavior modes, movement calculation
│   │   ├── pheromones.ts   # Grid deposit, decay, gradient sampling
│   │   ├── food.ts         # Food spawning, detection, consumption
│   │   ├── worker.ts       # Web Worker message handler + tick interval
│   │   └── demos.ts        # 3 built-in demo presets
│   │
│   ├── renderer/
│   │   └── canvas.ts       # Canvas 2D rendering (4 viz modes)
│   │
│   ├── ui/
│   │   ├── App.tsx             # Top-level router (lobby / solo / room)
│   │   ├── Lobby.tsx           # Home page: sidebar, gallery, info
│   │   ├── SimulationView.tsx  # Canvas + controls + config panel
│   │   ├── ConfigPanel.tsx     # Basic/advanced config forms
│   │   ├── DroneRegistry.tsx   # Live drone stats list
│   │   ├── Gallery.tsx         # Browse saved sims & demos
│   │   ├── SaveDialog.tsx      # Save/edit/delete dialog
│   │   ├── FooterContent.tsx   # About/NLM/FAQ content
│   │   └── useIsMobile.ts      # Responsive breakpoint hook (640px)
│   │
│   ├── storage/
│   │   └── db.ts           # IndexedDB wrapper (save, list, get, delete)
│   │
│   └── multiplayer/
│       ├── protocol.ts     # Message type definitions
│       ├── client.ts       # WebSocket client class
│       └── room.ts         # Room state manager
│
├── server/
│   ├── index.ts            # WebSocket relay server (port 8080)
│   └── rooms.ts            # Room create/join/disconnect logic
│
├── public/
│   └── .htaccess           # Apache SPA rewrite rules
│
└── dist/                   # Production build output (after npm run build)
```

---

## Key Data Structures

### SimConfig (Master Configuration)

```typescript
{
  simulation: { tickRate, durationSeconds, gridSize }
  drones:     { count, spawnPattern, behaviorMode, exploration }
  behaviorParams: {
    separationDistance, separationWeight, cohesionWeight,
    alignmentWeight, neighborRadius, moveProbability
  }
  pheromones: { depositAmount, ghostDeposit, decayRate }
  hunger:     { enabled, decayInterval, desperateThreshold, deathMode }
  food:       { enabled, sources, spread, amount, radius, detectionRadius, consumptionRate, pheromoneBoost }
  hoppers:    { enabled, count, hopDistance, hungerDecayMultiplier, ghostDepositMultiplier, cooldownTicks }
  queen:      { x, y }
}
```

### SimSnapshot (Full State at a Tick)

Contains: drone positions/velocities/states, pheromone grids (hive + ghost), food sources, death/food/smell markers, queen stats, tick number.

### DroneData (Individual Drone)

Position, velocity, trail history, state (searching/carrying/scouting), hunger level, type (worker/hopper), hop cooldown.

---

## Running Locally

### Prerequisites

- Node.js 18+
- npm

### Install & Dev Server

```bash
git clone <repo-url>
cd SlimeHive-Web
npm install
npm run dev
```

Opens at **http://localhost:3000/slimeHive/**

### Build for Production

```bash
npm run build
```

Output goes to `dist/`. The build is a static SPA — just HTML, JS, and an `.htaccess` file.

### Run the Multiplayer Server (Optional)

```bash
npm run server
```

Starts a WebSocket relay on port 8080 (or `$PORT`).

---

## Deploying to the Cloud

### Option A: Shared Hosting / LAMP Stack (e.g. A2 Hosting, Bluehost, HostGator)

This is the simplest path. SlimeHive builds to static files — no Node.js needed on the server for solo mode.

**1. Build locally:**

```bash
npm run build
```

**2. Upload `dist/` contents to your server:**

Upload via FTP, SFTP, or cPanel File Manager. The target directory should match the base path:

```
public_html/
  slimeHive/           <-- upload dist/ contents HERE
    index.html
    .htaccess
    assets/
      index-XXXXX.js
      worker-XXXXX.js
```

**Do NOT** put them in `public_html/slimeHive/dist/` — the contents of `dist/` go directly into the `slimeHive/` folder.

**3. Verify Apache config:**

The included `.htaccess` handles SPA routing:

```apache
RewriteEngine On
RewriteBase /slimeHive/
RewriteRule ^index\.html$ - [L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /slimeHive/index.html [L]
```

Requirements:
- `mod_rewrite` enabled (most shared hosts have this on)
- `AllowOverride All` for the directory (usually default on shared hosting)

**4. Visit `yourdomain.com/slimeHive/`**

If you see a blank page, open the browser console (F12) and check for 404 errors on the JS files.

### Option B: VPS / Cloud Server (e.g. DigitalOcean, AWS EC2, Linode)

Same as Option A, but you serve with Nginx or Apache yourself.

**Nginx example config:**

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location /slimeHive/ {
        alias /var/www/slimeHive/;
        try_files $uri $uri/ /slimeHive/index.html;
    }
}
```

**With multiplayer:** Run the WebSocket server as a background service:

```bash
# Install dependencies on server
npm install

# Run with a process manager
npx pm2 start "npx tsx server/index.ts" --name slimehive-ws

# Or with systemd, Docker, etc.
```

### Option C: Static Hosting (Netlify, Vercel, GitHub Pages, Cloudflare Pages)

**Netlify / Vercel:**

```bash
# Build command: npm run build
# Publish directory: dist
# Base path may need configuration in platform settings
```

Add a `_redirects` file (Netlify) or `vercel.json` (Vercel) for SPA routing:

```
# Netlify _redirects (place in public/)
/slimeHive/*  /slimeHive/index.html  200
```

```json
// Vercel vercel.json
{
  "rewrites": [{ "source": "/slimeHive/(.*)", "destination": "/slimeHive/index.html" }]
}
```

**GitHub Pages:**

Set the base path in `vite.config.ts` to match your repo name, then push the `dist/` folder to the `gh-pages` branch.

---

## URL Sharing

Simulations can be shared via query parameters:

```
https://yourdomain.com/slimeHive/?drones=50&mode=BOIDS&food=5&hunger=true&grid=150&spawn=center&hoppers=3
```

| Param | Maps To | Example |
|-------|---------|---------|
| `drones` | Drone count | `50` |
| `mode` | Behavior mode(s) | `BOIDS` or `FEED_QUEEN` |
| `food` | Food source count (enables food) | `5` |
| `hunger` | Enable hunger | `true` |
| `grid` | Grid size | `150` |
| `spawn` | Spawn pattern | `center`, `random`, `corners`, `line`, `queen` |
| `hoppers` | Hopper count (enables hoppers) | `3` |

URLs with params auto-start the simulation.

---

## Built-In Demos

| Demo | Drones | Mode | Features |
|------|--------|------|----------|
| **BOIDS Flock** | 30 | BOIDS | Classic flocking, no food/hunger |
| **Queen's Colony** | 12 workers + 3 hoppers | FEED_QUEEN | Food foraging, hunger, permanent death |
| **Swarm Chaos** | 50 | SWARM + SCATTER | Competing forces, emergent turbulence |

Demos are accessible from the Lobby gallery and auto-start on click.

---

## Saved Simulations

Simulations are saved to the browser's IndexedDB (local to each device). A save includes:

- **Metadata**: name, description, tags, timestamp, thumbnail, visibility
- **Stats**: tick count, drone count, queen food, trips completed, grid size, mode
- **Full config**: the SimConfig used
- **Snapshot**: complete simulation state at time of save
- **Checkpoints**: up to 200 snapshots recorded every 100 ticks (for replay scrubbing)

Browse and replay saved simulations from the Gallery.

---

## Multiplayer (Optional)

SlimeHive supports optional room-based multiplayer via WebSocket:

1. **Host** creates a room — their browser runs the simulation.
2. **Viewers** join with a room code — they see the simulation in real-time but don't control it.
3. Viewers can request config changes; the host approves/applies them.
4. The WebSocket server is a lightweight relay — it doesn't run any simulation logic.

Multiplayer requires the Node.js WebSocket server (`npm run server`). Solo mode needs no server at all.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Blank page after deploy | Open browser console (F12). Look for 404s on JS files. Ensure files are in the right directory. |
| 404 on page refresh | `.htaccess` not working. Check `mod_rewrite` is enabled and `AllowOverride All` is set. |
| Simulation won't start | Check browser console for Worker errors. Some hosts block `type="module"` workers — ensure your server sends correct MIME types for `.js` files. |
| Old version showing | Hard refresh (Ctrl+Shift+R) or clear browser cache. Vite uses content hashes in filenames, so old cached HTML may reference deleted JS files. |
| Slow on large grids | Grid sizes above 300-400 may lag. Reduce drone count or switch to Hard viz mode (cheapest to render). |
| Gallery empty on new device | Saves are in IndexedDB, local to each browser. They don't sync across devices. |
