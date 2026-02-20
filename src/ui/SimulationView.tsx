import { useEffect, useRef, useState, useCallback } from 'react';
import type { SimConfig, SimSnapshot, Checkpoint } from '../simulation/config';
import { renderFrame, type VizMode } from '../renderer/canvas';
import { ConfigPanel } from './ConfigPanel';
import { DroneRegistry } from './DroneRegistry';
import { SaveDialog } from './SaveDialog';
import { saveSim, captureThumbnail, getSim, updateSim } from '../storage/db';
import type { SavedSimulation, SimulationMeta } from '../storage/db';

interface Props {
  config: SimConfig;
  onConfigChange: (c: SimConfig) => void;
  onBack: () => void;
  mode: 'solo' | 'room';
  roomId?: string;
  wsUrl?: string;
  initialSnapshot?: SimSnapshot;
  initialCheckpoints?: Checkpoint[];
  replaySimId?: string;
}

function requestCheckpoints(worker: Worker): Promise<Checkpoint[]> {
  return new Promise((resolve) => {
    const handler = (e: MessageEvent) => {
      if (e.data.type === 'checkpoints') {
        worker.removeEventListener('message', handler);
        resolve(e.data.checkpoints);
      }
    };
    worker.addEventListener('message', handler);
    worker.postMessage({ type: 'getCheckpoints' });
  });
}

export function SimulationView({ config, onConfigChange, onBack, mode, initialSnapshot, initialCheckpoints, replaySimId }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const workerRef = useRef<Worker | null>(null);
  const snapshotRef = useRef<SimSnapshot | null>(initialSnapshot ?? null);
  const animRef = useRef<number>(0);
  const hasStartedRef = useRef(false);
  const [vizMode, setVizMode] = useState<VizMode>('fuzzy');
  const [running, setRunning] = useState(false);
  const [snapshot, setSnapshot] = useState<SimSnapshot | null>(initialSnapshot ?? null);
  const [viewing, setViewing] = useState(!!initialSnapshot);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<'lobby' | null>(null);
  const [checkpointCount, setCheckpointCount] = useState(0);
  const [pendingCheckpoints, setPendingCheckpoints] = useState<Checkpoint[] | undefined>(undefined);

  // Metadata edit state for saved sims
  const [simMeta, setSimMeta] = useState<SimulationMeta | null>(null);
  const [editingMeta, setEditingMeta] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editTags, setEditTags] = useState<string[]>([]);
  const [editTagInput, setEditTagInput] = useState('');
  const [configMode, setConfigMode] = useState<'basic' | 'advanced'>('basic');

  // Load metadata for replayed sims
  useEffect(() => {
    if (!replaySimId) return;
    getSim(replaySimId).then(full => {
      if (full) {
        const { snapshot: _, checkpoints: _c, ...meta } = full;
        setSimMeta(meta);
      }
    });
  }, [replaySimId]);

  // Resize canvas to fit viewport
  useEffect(() => {
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const parent = canvas.parentElement;
      if (!parent) return;
      const size = Math.min(parent.clientWidth, parent.clientHeight);
      canvas.width = size;
      canvas.height = size;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // Render loop
  useEffect(() => {
    const draw = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const snap = snapshotRef.current;
      if (canvas && ctx && snap) {
        renderFrame(ctx, canvas, snap, vizMode);
      }
      animRef.current = requestAnimationFrame(draw);
    };
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [vizMode]);

  const start = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
    }
    const worker = new Worker(
      new URL('../simulation/worker.ts', import.meta.url),
      { type: 'module' },
    );
    worker.onmessage = (e) => {
      if (e.data.type === 'snapshot') {
        snapshotRef.current = e.data.snapshot;
        setSnapshot(e.data.snapshot);
      }
      if (e.data.type === 'checkpointCount') {
        setCheckpointCount(e.data.count);
      }
      if (e.data.type === 'finished') {
        setRunning(false);
      }
    };
    if (initialSnapshot && !hasStartedRef.current) {
      worker.postMessage({ type: 'restore', config, snapshot: initialSnapshot });
    } else {
      worker.postMessage({ type: 'start', config });
    }
    hasStartedRef.current = true;
    workerRef.current = worker;
    setRunning(true);
    setViewing(false);
    setCheckpointCount(0);
  }, [config, initialSnapshot]);

  const stop = useCallback(() => {
    workerRef.current?.postMessage({ type: 'stop' });
    setRunning(false);
  }, []);

  const reset = useCallback(() => {
    workerRef.current?.terminate();
    workerRef.current = null;
    snapshotRef.current = null;
    setSnapshot(null);
    setRunning(false);
    setViewing(false);
    setCheckpointCount(0);
    hasStartedRef.current = true; // after reset, start fresh (don't restore)
  }, []);

  const updateConfig = useCallback((partial: Partial<SimConfig>) => {
    const newConfig = { ...config };
    for (const [key, val] of Object.entries(partial)) {
      (newConfig as any)[key] = { ...(newConfig as any)[key], ...val };
    }
    onConfigChange(newConfig);
    workerRef.current?.postMessage({ type: 'config', partial });
  }, [config, onConfigChange]);

  // Cleanup
  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      cancelAnimationFrame(animRef.current);
    };
  }, []);

  const openSaveDialog = useCallback(async (action: 'lobby' | null) => {
    if (running) stop();
    let cps: Checkpoint[] | undefined;
    if (workerRef.current) {
      cps = await requestCheckpoints(workerRef.current);
    }
    setPendingCheckpoints(cps);
    setPendingAction(action);
    setSaveDialogOpen(true);
  }, [running, stop]);

  const shareUrl = () => {
    const params = new URLSearchParams();
    params.set('drones', String(config.drones.count));
    params.set('mode', config.drones.behaviorMode);
    if (config.food.enabled) params.set('food', String(config.food.sources));
    params.set('hunger', String(config.hunger.enabled));
    params.set('grid', String(config.simulation.gridSize));
    params.set('tickRate', String(config.simulation.tickRate));
    return `${window.location.origin}${window.location.pathname}?${params}`;
  };

  // Metadata edit handlers
  const startMetaEdit = () => {
    if (!simMeta) return;
    setEditName(simMeta.name);
    setEditDescription(simMeta.description ?? '');
    setEditTags(simMeta.tags ?? []);
    setEditTagInput('');
    setEditingMeta(true);
  };

  const cancelMetaEdit = () => {
    setEditingMeta(false);
    setEditTagInput('');
  };

  const addEditTag = (raw: string) => {
    const tag = raw.trim().toLowerCase();
    if (tag && !editTags.includes(tag) && editTags.length < 10) {
      setEditTags(prev => [...prev, tag]);
    }
    setEditTagInput('');
  };

  const removeEditTag = (tag: string) => {
    setEditTags(prev => prev.filter(t => t !== tag));
  };

  const handleEditTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addEditTag(editTagInput);
    }
  };

  const saveMetaEdit = async () => {
    if (!replaySimId) return;
    const updates = {
      name: editName,
      description: editDescription.trim() || undefined,
      tags: editTags.length > 0 ? editTags : undefined,
    };
    await updateSim(replaySimId, updates);
    // Refresh local meta
    const full = await getSim(replaySimId);
    if (full) {
      const { snapshot: _, checkpoints: _c, ...meta } = full;
      setSimMeta(meta);
    }
    setEditingMeta(false);
  };

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#000', color: '#B0B5C9', fontFamily: "'Courier New', monospace" }}>
      {/* Left panel — Config */}
      <div style={{ width: '33%', overflow: 'auto', borderRight: '1px solid #222', padding: 10 }}>
        <div style={{ marginBottom: 12 }}>
          <button onClick={() => {
            if (snapshotRef.current) {
              openSaveDialog('lobby');
            } else {
              onBack();
            }
          }} style={btnStyle}>&lt; LOBBY</button>
        </div>

        <div style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', gap: 4 }}>
            {!running ? (
              <button onClick={start} style={{ ...btnStyle, background: '#020', color: '#0f0', border: '1px solid #0f0', flex: 1 }}>START</button>
            ) : (
              <button onClick={stop} style={{ ...btnStyle, background: '#200', color: '#f44', border: '1px solid #f44', flex: 1 }}>STOP</button>
            )}
            <button onClick={reset} style={{ ...btnStyle, background: '#220', color: '#f80', border: '1px solid #f80' }}>RST</button>
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={{ color: '#999', fontSize: 13 }}>VIZ MODE</label>
          <select
            value={vizMode}
            onChange={(e) => setVizMode(e.target.value as VizMode)}
            style={selectStyle}
          >
            <option value="fuzzy">Fuzzy</option>
            <option value="hard">Hard</option>
            <option value="ghost">Ghost</option>
            <option value="heat">Heat</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: 0, marginBottom: 12 }}>
          {(['basic', 'advanced'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setConfigMode(m)}
              style={{
                flex: 1,
                background: '#111',
                color: configMode === m ? '#0af' : '#555',
                border: `1px solid ${configMode === m ? '#0af' : '#333'}`,
                fontFamily: 'monospace',
                fontSize: 13,
                padding: '5px 0',
                cursor: 'pointer',
                letterSpacing: 1,
              }}
            >
              {m.toUpperCase()}
            </button>
          ))}
        </div>

        <ConfigPanel config={config} onChange={updateConfig} configMode={configMode} />

        <div style={{ marginTop: 12, borderTop: '1px solid #333', paddingTop: 8 }}>
          <button
            onClick={() => navigator.clipboard.writeText(shareUrl())}
            style={{ ...btnStyle, width: '100%', fontSize: 13 }}
          >
            COPY SHARE URL
          </button>
        </div>

        {!running && snapshot && (
          <div style={{ marginTop: 8 }}>
            <button
              onClick={() => openSaveDialog(null)}
              style={{ ...btnStyle, width: '100%', fontSize: 13, color: '#0af', borderColor: '#0af' }}
            >
              SAVE SIMULATION
            </button>
          </div>
        )}

        {snapshot && (
          <div style={{ marginTop: 12, fontSize: 13, color: '#999' }}>
            <div>TICK: {snapshot.tick}</div>
            <div>DRONES: {Object.keys(snapshot.drones).length}</div>
            <div>QUEEN FOOD: {snapshot.queenFood.toFixed(1)}</div>
            <div>TRIPS: {snapshot.tripsCompleted}</div>
            {checkpointCount > 0 && <div>CHECKPOINTS: {checkpointCount}</div>}
          </div>
        )}

        {/* Saved Simulation Metadata Panel */}
        {replaySimId && simMeta && (
          <div style={{ marginTop: 12, borderTop: '1px solid #333', paddingTop: 8 }}>
            <div style={{ fontSize: 11, color: '#999', letterSpacing: 1, marginBottom: 6 }}>
              SAVED SIMULATION
            </div>
            {editingMeta ? (
              <div>
                <label style={metaLabelStyle}>NAME</label>
                <input
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  style={{ ...metaInputStyle, marginBottom: 6 }}
                  autoFocus
                />
                <label style={metaLabelStyle}>DESCRIPTION</label>
                <textarea
                  value={editDescription}
                  onChange={e => setEditDescription(e.target.value)}
                  rows={3}
                  placeholder="Optional notes..."
                  style={{ ...metaInputStyle, resize: 'vertical', marginBottom: 6 }}
                />
                <label style={metaLabelStyle}>
                  TAGS {editTags.length > 0 && `(${editTags.length}/10)`}
                </label>
                {editTags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, marginBottom: 4 }}>
                    {editTags.map(tag => (
                      <span key={tag} style={metaTagChipStyle}>
                        {tag}
                        <span
                          onClick={() => removeEditTag(tag)}
                          style={{ marginLeft: 3, cursor: 'pointer', color: '#f44' }}
                        >
                          x
                        </span>
                      </span>
                    ))}
                  </div>
                )}
                <input
                  value={editTagInput}
                  onChange={e => setEditTagInput(e.target.value)}
                  onKeyDown={handleEditTagKeyDown}
                  onBlur={() => { if (editTagInput.trim()) addEditTag(editTagInput); }}
                  placeholder="Add tags..."
                  disabled={editTags.length >= 10}
                  style={{ ...metaInputStyle, marginBottom: 8 }}
                />
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    onClick={saveMetaEdit}
                    disabled={!editName.trim()}
                    style={{ ...btnStyle, color: '#0f0', borderColor: '#0f0', flex: 1, fontSize: 12 }}
                  >
                    SAVE
                  </button>
                  <button
                    onClick={cancelMetaEdit}
                    style={{ ...btnStyle, flex: 1, fontSize: 12 }}
                  >
                    CANCEL
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ fontSize: 14, color: '#0af', marginBottom: 4 }}>
                  {simMeta.name}
                </div>
                {simMeta.description && (
                  <div style={{ fontSize: 12, color: '#aaa', fontStyle: 'italic', marginBottom: 4 }}>
                    {simMeta.description}
                  </div>
                )}
                {simMeta.tags && simMeta.tags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, marginBottom: 6 }}>
                    {simMeta.tags.map(tag => (
                      <span key={tag} style={metaTagReadOnlyStyle}>{tag}</span>
                    ))}
                  </div>
                )}
                <button
                  onClick={startMetaEdit}
                  style={{ ...btnStyle, width: '100%', fontSize: 12, color: '#0af', borderColor: '#0af' }}
                >
                  EDIT DETAILS
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Center — Canvas */}
      <div style={{ width: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 10, position: 'relative' }}>
        <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: '100%' }} />
        {viewing && (
          <div style={{
            position: 'absolute',
            top: 20,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(0,170,255,0.15)',
            border: '1px solid #0af',
            color: '#0af',
            padding: '6px 16px',
            fontSize: 14,
            fontFamily: 'monospace',
            letterSpacing: 1,
          }}>
            VIEWING SAVED STATE — PRESS START TO RESUME
          </div>
        )}
      </div>

      {/* Right panel — Drone Registry */}
      <div style={{ flex: 1, overflow: 'auto', borderLeft: '1px solid #222', padding: 10 }}>
        <DroneRegistry snapshot={snapshot} />
      </div>

      {saveDialogOpen && snapshot && canvasRef.current && (
        <SaveDialog
          snapshot={snapshot}
          config={config}
          canvas={canvasRef.current}
          checkpoints={pendingCheckpoints}
          onSaved={() => {
            setSaveDialogOpen(false);
            setPendingCheckpoints(undefined);
            if (pendingAction === 'lobby') onBack();
            setPendingAction(null);
          }}
          onDiscard={() => {
            setSaveDialogOpen(false);
            setPendingCheckpoints(undefined);
            if (pendingAction === 'lobby') onBack();
            setPendingAction(null);
          }}
          onCancel={() => {
            setSaveDialogOpen(false);
            setPendingCheckpoints(undefined);
            setPendingAction(null);
          }}
        />
      )}
    </div>
  );
}

const btnStyle: React.CSSProperties = {
  background: '#111',
  color: '#B0B5C9',
  border: '1px solid #333',
  fontFamily: 'monospace',
  padding: '6px 12px',
  cursor: 'pointer',
  fontSize: 15,
};

const selectStyle: React.CSSProperties = {
  width: '100%',
  background: '#111',
  color: '#0af',
  border: '1px solid #333',
  padding: 5,
  fontFamily: 'monospace',
  fontSize: 14,
  cursor: 'pointer',
};

const metaLabelStyle: React.CSSProperties = {
  color: '#999',
  fontSize: 11,
  display: 'block',
  marginBottom: 2,
};

const metaInputStyle: React.CSSProperties = {
  width: '100%',
  background: '#0a0a0a',
  color: '#0af',
  border: '1px solid #333',
  padding: '4px 6px',
  fontFamily: 'monospace',
  fontSize: 12,
  boxSizing: 'border-box' as const,
};

const metaTagChipStyle: React.CSSProperties = {
  background: '#1a1a2a',
  border: '1px solid #0af',
  color: '#0af',
  fontSize: 11,
  padding: '1px 5px',
  fontFamily: 'monospace',
};

const metaTagReadOnlyStyle: React.CSSProperties = {
  background: '#1a1a2a',
  border: '1px solid #0af',
  color: '#0af',
  fontSize: 10,
  padding: '1px 5px',
  fontFamily: 'monospace',
};
