import { useState } from 'react';
import { SimulationView } from './SimulationView';
import { Lobby } from './Lobby';
import type { SimConfig, SimSnapshot, Checkpoint } from '../simulation/config';
import { DEFAULT_CONFIG } from '../simulation/config';

type Page = 'lobby' | 'solo' | 'room';

export function App() {
  const [page, setPage] = useState<Page>('lobby');
  const [config, setConfig] = useState<SimConfig>(() => {
    // Parse URL params for shareable config
    const params = new URLSearchParams(window.location.search);
    const cfg = { ...DEFAULT_CONFIG };
    if (params.has('drones')) cfg.drones.count = Number(params.get('drones'));
    if (params.has('mode')) cfg.drones.behaviorMode = params.get('mode')!;
    if (params.has('food')) {
      cfg.food.enabled = true;
      cfg.food.sources = Number(params.get('food'));
    }
    if (params.has('hunger')) cfg.hunger.enabled = params.get('hunger') === 'true';
    if (params.has('grid')) cfg.simulation.gridSize = Number(params.get('grid'));
    if (params.has('tickRate')) cfg.simulation.tickRate = Number(params.get('tickRate'));
    if (params.has('spawn')) cfg.drones.spawnPattern = params.get('spawn') as any;
    if (params.has('hoppers')) cfg.hoppers.count = Number(params.get('hoppers'));

    // Auto-start solo if URL has params
    if (params.toString()) {
      setTimeout(() => setPage('solo'), 0);
    }
    return cfg;
  });
  const [replaySnapshot, setReplaySnapshot] = useState<SimSnapshot | null>(null);
  const [replayCheckpoints, setReplayCheckpoints] = useState<Checkpoint[] | undefined>(undefined);
  const [replaySimId, setReplaySimId] = useState<string | null>(null);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [wsUrl, setWsUrl] = useState<string>('');

  if (page === 'solo') {
    return (
      <SimulationView
        config={config}
        onConfigChange={setConfig}
        onBack={() => { setReplaySnapshot(null); setReplayCheckpoints(undefined); setReplaySimId(null); setPage('lobby'); }}
        mode="solo"
        initialSnapshot={replaySnapshot ?? undefined}
        initialCheckpoints={replayCheckpoints}
        replaySimId={replaySimId ?? undefined}
      />
    );
  }

  if (page === 'room' && roomId) {
    return (
      <SimulationView
        config={config}
        onConfigChange={setConfig}
        onBack={() => { setPage('lobby'); setRoomId(null); }}
        mode="room"
        roomId={roomId}
        wsUrl={wsUrl}
      />
    );
  }

  return (
    <Lobby
      config={config}
      onConfigChange={setConfig}
      onStartSolo={() => setPage('solo')}
      onJoinRoom={(id, url) => {
        setRoomId(id);
        setWsUrl(url);
        setPage('room');
      }}
      onReplay={(replayConfig, snapshot, checkpoints, simId) => {
        setConfig(replayConfig);
        setReplaySnapshot(snapshot);
        setReplayCheckpoints(checkpoints);
        setReplaySimId(simId ?? null);
        setPage('solo');
      }}
    />
  );
}
