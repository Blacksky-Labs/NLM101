/**
 * Canvas 2D rendering — ported from hive-core.js
 */
import type { SimSnapshot, DroneData, FoodSource, Marker } from '../simulation/config';

export type VizMode = 'fuzzy' | 'hard' | 'ghost' | 'heat';

let gridSize = 100;
let scale = 8;

export function updateScale(canvas: HTMLCanvasElement, gs: number): void {
  gridSize = gs;
  scale = canvas.width / gridSize;
}

function stringToHue(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash % 360);
}

function getColor(value: number): string {
  if (value < 5) return 'rgb(0,0,0)';
  if (value < 50) return `rgb(${value * 5},0,0)`;
  if (value < 150) return `rgb(255,${value},0)`;
  return `rgb(255,255,${Math.min(255, value - 100)})`;
}

function gridToCanvas(gx: number, gy: number): { x: number; y: number } {
  return {
    x: gx * scale + scale / 2,
    y: (gridSize - 1 - gy) * scale + scale / 2,
  };
}

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  snapshot: SimSnapshot,
  vizMode: VizMode,
): void {
  updateScale(canvas, snapshot.gridSize);

  // Clear
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Pheromone map
  drawMap(ctx, snapshot.hiveGrid, snapshot.ghostGrid);

  // Boundary
  drawBoundary(ctx, snapshot.margin, snapshot.gridSize);

  // Food
  drawFood(ctx, snapshot.foodSources);

  // Markers
  drawMarkers(ctx, snapshot.deathMarkers, '#f00', 6);
  drawMarkers(ctx, snapshot.foodMarkers, '#ff0', 10);
  drawMarkers(ctx, snapshot.smellMarkers, '#fff', 6);

  // Queen + Sentinel
  drawQueen(ctx, snapshot.queenPos);
  drawSentinel(ctx, snapshot.gridSize, snapshot.margin);

  // Drones
  drawDrones(ctx, snapshot.drones, vizMode);
}

function drawMap(
  ctx: CanvasRenderingContext2D,
  grid: number[][],
  ghostGrid: number[][],
): void {
  if (!grid || grid.length < gridSize) return;
  const hasGhost = ghostGrid && ghostGrid.length === gridSize;

  for (let x = 0; x < gridSize; x++) {
    for (let y = 0; y < gridSize; y++) {
      const active = grid[x][y];
      if (active > 5) {
        ctx.fillStyle = getColor(active);
        ctx.fillRect(x * scale, (gridSize - 1 - y) * scale, scale, scale);
      } else if (hasGhost) {
        const ghost = ghostGrid[x][y];
        if (ghost > 10) {
          const g = Math.min(255, Math.floor(ghost));
          ctx.fillStyle = `rgba(255,255,255,${g / 400})`;
          ctx.fillRect(x * scale, (gridSize - 1 - y) * scale, scale, scale);
        }
      }
    }
  }
}

function drawBoundary(ctx: CanvasRenderingContext2D, margin: number, gs: number): void {
  const x1 = margin * scale;
  const y1 = (gs - 1 - (gs - margin)) * scale;
  const width = (gs - 2 * margin) * scale;
  const height = (gs - 2 * margin) * scale;

  ctx.strokeStyle = '#333';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.strokeRect(x1, y1, width, height);
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  ctx.fillRect(x1, y1, width, height);
}

function drawFood(ctx: CanvasRenderingContext2D, sources: FoodSource[]): void {
  for (const food of sources) {
    const { x: cx, y: cy } = gridToCanvas(food.x, food.y);
    const size = food.radius * scale * 2;

    if (food.consumed) {
      ctx.strokeStyle = '#888';
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - size / 2, cy - size / 2, size, size);
      continue;
    }

    const ratio = food.amount / food.maxAmount;
    const hue = ratio * 120;

    const glowSize = size * 1.4;
    ctx.fillStyle = `hsla(${hue},100%,50%,0.2)`;
    ctx.fillRect(cx - glowSize / 2, cy - glowSize / 2, glowSize, glowSize);

    ctx.fillStyle = `hsla(${hue},100%,50%,0.7)`;
    ctx.fillRect(cx - size / 2, cy - size / 2, size, size);

    ctx.strokeStyle = `hsl(${hue},100%,30%)`;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - size / 2, cy - size / 2, size, size);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(Math.round(food.amount)), cx, cy + 3);
  }
}

function drawMarkers(ctx: CanvasRenderingContext2D, markers: Marker[], color: string, size: number): void {
  if (!markers.length) return;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;

  for (const m of markers) {
    const { x, y } = gridToCanvas(m.x, m.y);
    ctx.beginPath();
    ctx.moveTo(x - size, y - size);
    ctx.lineTo(x + size, y + size);
    ctx.moveTo(x + size, y - size);
    ctx.lineTo(x - size, y + size);
    ctx.stroke();
  }
}

function drawQueen(ctx: CanvasRenderingContext2D, pos: [number, number]): void {
  const { x: px, y: py } = gridToCanvas(pos[0], pos[1]);

  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(px, py - 8);
  ctx.lineTo(px + 8, py);
  ctx.lineTo(px, py + 8);
  ctx.lineTo(px - 8, py);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#000';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('Q', px, py + 3.5);
}

function drawSentinel(ctx: CanvasRenderingContext2D, gs: number, margin: number): void {
  const { x: px, y: py } = gridToCanvas(gs - margin, gs - margin);

  ctx.fillStyle = '#0af';
  ctx.beginPath();
  ctx.moveTo(px, py - 8);
  ctx.lineTo(px + 8, py + 8);
  ctx.lineTo(px - 8, py + 8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('S', px, py + 6);
}

function drawDrones(
  ctx: CanvasRenderingContext2D,
  drones: Record<string, DroneData>,
  vizMode: VizMode,
): void {
  for (const [id, drone] of Object.entries(drones)) {
    const hue = stringToHue(id);
    const { x: cx, y: cy } = gridToCanvas(drone.x, drone.y);
    const trail = drone.trail.length > 0 ? drone.trail : [[drone.x, drone.y] as [number, number]];

    if (drone.type === 'hopper') {
      drawHopper(ctx, cx, cy);
      if (trail.length > 1) {
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(0,255,255,0.5)';
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 2;
        const s = gridToCanvas(trail[0][0], trail[0][1]);
        ctx.moveTo(s.x, s.y);
        for (let i = 1; i < trail.length; i++) {
          const p = gridToCanvas(trail[i][0], trail[i][1]);
          ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }
    } else {
      const color = `hsla(${hue},100%,50%,1)`;
      switch (vizMode) {
        case 'fuzzy':
          drawFuzzyDrone(ctx, cx, cy, hue);
          break;
        case 'hard':
          drawHardDrone(ctx, cx, cy, color);
          break;
        case 'ghost':
          drawGhostDrone(ctx, trail, hue);
          break;
        case 'heat':
          drawHeatTrail(ctx, trail, hue);
          break;
        default:
          drawFuzzyDrone(ctx, cx, cy, hue);
      }
    }

    // Carrying indicator
    if (vizMode !== 'heat' && drone.state === 'carrying' && drone.carrying > 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0,255,100,0.9)';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = 'rgba(0,255,100,0.8)';
      ctx.fillRect(cx - 3, cy - 3, 6, 6);
    }

    // Trail for fuzzy/hard
    if ((vizMode === 'fuzzy' || vizMode === 'hard') && drone.trail.length > 1) {
      ctx.beginPath();
      ctx.strokeStyle = `hsla(${hue},100%,50%,0.4)`;
      ctx.lineWidth = 1;
      const s = gridToCanvas(drone.trail[0][0], drone.trail[0][1]);
      ctx.moveTo(s.x, s.y);
      for (let i = 1; i < drone.trail.length; i++) {
        const p = gridToCanvas(drone.trail[i][0], drone.trail[i][1]);
        ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
  }
}

function drawFuzzyDrone(ctx: CanvasRenderingContext2D, cx: number, cy: number, hue: number): void {
  const radius = 12;
  const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  gradient.addColorStop(0, `hsla(${hue},100%,50%,1)`);
  gradient.addColorStop(0.33, `hsla(${hue},100%,50%,0.8)`);
  gradient.addColorStop(0.6, `hsla(${hue},100%,50%,0.3)`);
  gradient.addColorStop(1.0, `hsla(${hue},100%,50%,0)`);

  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawHardDrone(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string): void {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawGhostDrone(ctx: CanvasRenderingContext2D, trail: [number, number][], hue: number): void {
  const len = trail.length;
  for (let i = 0; i < len; i++) {
    const age = (len - i) / len;
    const alpha = age * 0.6;
    const r = 4 + age * 4;
    const { x, y } = gridToCanvas(trail[i][0], trail[i][1]);

    ctx.fillStyle = `hsla(${hue},100%,50%,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHeatTrail(ctx: CanvasRenderingContext2D, trail: [number, number][], hue: number): void {
  if (trail.length < 2) return;

  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `hsla(${hue},100%,50%,0.3)`;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';

  ctx.beginPath();
  const s = gridToCanvas(trail[0][0], trail[0][1]);
  ctx.moveTo(s.x, s.y);
  for (let i = 1; i < trail.length; i++) {
    const p = gridToCanvas(trail[i][0], trail[i][1]);
    ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
}

function drawHopper(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
  const size = 10;

  ctx.fillStyle = 'rgba(0,255,255,0.3)';
  ctx.beginPath();
  ctx.moveTo(cx, cy - size * 1.5);
  ctx.lineTo(cx + size * 1.2, cy + size);
  ctx.lineTo(cx - size * 1.2, cy + size);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0ff';
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.lineTo(cx + size * 0.8, cy + size * 0.6);
  ctx.lineTo(cx - size * 0.8, cy + size * 0.6);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#0aa';
  ctx.lineWidth = 1;
  ctx.stroke();
}
