import type { SimConfig } from './config';
import { DEFAULT_CONFIG } from './config';

export interface DemoPreset {
  id: string;
  name: string;
  description: string;
  config: SimConfig;
  tags: string[];
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'demo-boids',
    name: 'BOIDS Flock',
    description: 'Pure flocking swarm — 30 drones with classic boids separation, cohesion & alignment.',
    tags: ['BOIDS', '30 drones'],
    config: {
      ...DEFAULT_CONFIG,
      drones: {
        ...DEFAULT_CONFIG.drones,
        count: 30,
        spawnPattern: 'random',
        behaviorMode: 'BOIDS',
      },
      hunger: {
        ...DEFAULT_CONFIG.hunger,
        enabled: false,
      },
      food: {
        ...DEFAULT_CONFIG.food,
        enabled: false,
      },
      hoppers: {
        ...DEFAULT_CONFIG.hoppers,
        enabled: false,
      },
    },
  },
  {
    id: 'demo-queen',
    name: "Queen's Colony",
    description: 'Full foraging ecosystem — drones & hoppers feed the queen from scattered food.',
    tags: ['FEED_QUEEN', '12+3 units'],
    config: {
      ...DEFAULT_CONFIG,
      drones: {
        ...DEFAULT_CONFIG.drones,
        count: 12,
        spawnPattern: 'queen',
        behaviorMode: 'FEED_QUEEN',
      },
      hunger: {
        ...DEFAULT_CONFIG.hunger,
        enabled: true,
        deathMode: 'yes',
      },
      food: {
        ...DEFAULT_CONFIG.food,
        enabled: true,
        sources: 5,
        spread: 'scattered',
      },
      hoppers: {
        ...DEFAULT_CONFIG.hoppers,
        enabled: true,
        count: 3,
      },
    },
  },
  {
    id: 'demo-chaos',
    name: 'Swarm Chaos',
    description: 'Large-scale emergent patterns — 50 drones with competing swarm & scatter modes.',
    tags: ['SWARM+SCATTER', '50 drones'],
    config: {
      ...DEFAULT_CONFIG,
      drones: {
        ...DEFAULT_CONFIG.drones,
        count: 50,
        spawnPattern: 'random',
        behaviorMode: 'SWARM,SCATTER',
      },
      hunger: {
        ...DEFAULT_CONFIG.hunger,
        enabled: false,
      },
      food: {
        ...DEFAULT_CONFIG.food,
        enabled: false,
      },
      hoppers: {
        ...DEFAULT_CONFIG.hoppers,
        enabled: false,
      },
    },
  },
];
