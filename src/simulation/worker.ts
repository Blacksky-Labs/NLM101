/**
 * Web Worker — runs the simulation tick loop off the main thread.
 *
 * Messages IN:
 *   { type: 'start', config: SimConfig }
 *   { type: 'restore', config: SimConfig, snapshot: SimSnapshot }
 *   { type: 'stop' }
 *   { type: 'config', partial: Partial<SimConfig> }
 *   { type: 'speed', speed: number }
 *   { type: 'getCheckpoints' }
 *
 * Messages OUT:
 *   { type: 'snapshot', snapshot: SimSnapshot }
 *   { type: 'checkpointCount', count: number }
 *   { type: 'checkpoints', checkpoints: Checkpoint[] }
 */
import { Simulation } from './engine';
import type { SimConfig, SimSnapshot, Checkpoint } from './config';

const CHECKPOINT_INTERVAL = 100;
const MAX_CHECKPOINTS = 200;

let sim: Simulation | null = null;
let intervalId: ReturnType<typeof setInterval> | null = null;
let checkpoints: Checkpoint[] = [];
let speedMultiplier = 1;
let currentConfig: SimConfig | null = null;

function startTickLoop(config: SimConfig) {
  const effectiveRate = config.simulation.tickRate * speedMultiplier;
  const tickMs = 1000 / effectiveRate;
  let frameCounter = 0;
  const ticksPerFrame = Math.max(1, Math.floor(effectiveRate / 30));

  if (intervalId !== null) clearInterval(intervalId);

  intervalId = setInterval(() => {
    if (!sim) return;
    sim.tick();
    frameCounter++;

    // All drones dead → end simulation
    if (Object.keys(sim.drones).length === 0) {
      self.postMessage({ type: 'snapshot', snapshot: sim.getSnapshot() });
      self.postMessage({ type: 'finished' });
      if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
      }
      return;
    }

    // Checkpoint recording
    const tickCount = sim.getSnapshot().tick;
    if (tickCount % CHECKPOINT_INTERVAL === 0) {
      checkpoints.push({ tick: tickCount, snapshot: structuredClone(sim.getSnapshot()) });
      if (checkpoints.length > MAX_CHECKPOINTS) {
        checkpoints.shift();
      }
      self.postMessage({ type: 'checkpointCount', count: checkpoints.length });
    }

    if (frameCounter >= ticksPerFrame) {
      frameCounter = 0;
      self.postMessage({ type: 'snapshot', snapshot: sim.getSnapshot() });
    }
  }, tickMs);
}

self.onmessage = (e: MessageEvent) => {
  const msg = e.data;

  if (msg.type === 'start') {
    const config: SimConfig = msg.config;
    sim = new Simulation(config);
    sim.init();
    checkpoints = [];
    speedMultiplier = 1;
    currentConfig = config;
    startTickLoop(config);
  }

  if (msg.type === 'restore') {
    const config: SimConfig = msg.config;
    const snapshot: SimSnapshot = msg.snapshot;
    sim = new Simulation(config);
    sim.restoreFromSnapshot(snapshot);
    checkpoints = [];
    speedMultiplier = 1;
    currentConfig = config;
    startTickLoop(config);
  }

  if (msg.type === 'speed') {
    speedMultiplier = msg.speed;
    if (currentConfig && sim) startTickLoop(currentConfig);
  }

  if (msg.type === 'stop') {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
    sim = null;
  }

  if (msg.type === 'config' && sim) {
    sim.applyConfigUpdate(msg.partial);
  }

  if (msg.type === 'getCheckpoints') {
    self.postMessage({ type: 'checkpoints', checkpoints });
  }
};
