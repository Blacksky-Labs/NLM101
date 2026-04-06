import { useEffect, useRef, useState, useCallback } from 'react';
import type { SimConfig, SimSnapshot, Checkpoint } from '../simulation/config';
import { renderFrame, type VizMode } from '../renderer/canvas';
import { ConfigPanel } from './ConfigPanel';
import { DroneRegistry } from './DroneRegistry';
import { SaveDialog } from './SaveDialog';
import { getSim } from '../storage/db';
import type { SimulationMeta } from '../storage/db';
import type { SaveMode } from './SaveDialog';
import { useIsMobile } from './useIsMobile';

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
  const [isDirty, setIsDirty] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [simEnded, setSimEnded] = useState(false);

  // Metadata edit state for saved sims
  const [simMeta, setSimMeta] = useState<SimulationMeta | null>(null);
  const [configMode, setConfigMode] = useState<'basic' | 'advanced'>('basic');

  // Mobile state
  const isMobile = useIsMobile();
  const [bottomDrawerOpen, setBottomDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'config' | 'drones'>('config');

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
        setSimEnded(true);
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
    setSpeed(1);
    setIsSaved(false);
    setSimEnded(false);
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
    setSpeed(1);
    hasStartedRef.current = true; // after reset, start fresh (don't restore)
  }, []);

  const changeSpeed = useCallback((newSpeed: number) => {
    setSpeed(newSpeed);
    workerRef.current?.postMessage({ type: 'speed', speed: newSpeed });
  }, []);

  const updateConfig = useCallback((partial: Partial<SimConfig>) => {
    const newConfig = { ...config };
    for (const [key, val] of Object.entries(partial)) {
      (newConfig as any)[key] = { ...(newConfig as any)[key], ...val };
    }
    onConfigChange(newConfig);
    workerRef.current?.postMessage({ type: 'config', partial });
    setIsDirty(true);
    setIsSaved(false);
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
    return `${window.location.origin}${window.location.pathname}?${params}`;
  };

  const handleBack = () => {
    if (replaySimId && !isDirty) {
      onBack();
      return;
    }
    if (isSaved && !isDirty) {
      onBack();
      return;
    }
    if (snapshotRef.current) {
      openSaveDialog('lobby');
    } else {
      onBack();
    }
  };

  // ─── MOBILE LAYOUT ──────────────────────────────────
  if (isMobile) {
    return (
      <div style={{ position: 'relative', width: '100vw', height: '100vh', background: '#000', color: '#B0B5C9', fontFamily: "'Courier New', monospace", overflow: 'hidden' }}>
        {/* Top bar */}
        <div style={mobileTopBarStyle}>
          <button onClick={handleBack} style={mobileTopBtnStyle}>&lt; LOBBY</button>
          <div style={{ display: 'flex', gap: 0 }}>
            {[0.5, 1, 2, 4].map((s) => (
              <button
                key={s}
                onClick={() => changeSpeed(s)}
                style={{
                  background: speed === s ? '#1a2a1a' : '#111',
                  color: speed === s ? '#0f0' : '#666',
                  border: `1px solid ${speed === s ? '#0f0' : '#333'}`,
                  fontFamily: 'monospace',
                  fontSize: 11,
                  padding: '2px 6px',
                  cursor: 'pointer',
                  borderRight: s === 4 ? undefined : 'none',
                }}
              >
                {s}x
              </button>
            ))}
          </div>
          <select
            value={vizMode}
            onChange={(e) => setVizMode(e.target.value as VizMode)}
            style={{ ...selectStyle, width: 'auto', fontSize: 11, padding: '2px 4px' }}
          >
            <option value="fuzzy">Fuzzy</option>
            <option value="hard">Hard</option>
            <option value="ghost">Ghost</option>
            <option value="heat">Heat</option>
          </select>
        </div>

        {/* Canvas fills remaining space */}
        <div style={{ position: 'absolute', top: 44, left: 0, right: 0, bottom: 'calc(33vh + 58px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: '100%' }} />
          {viewing && (
            <div style={{
              position: 'absolute',
              top: 8,
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'rgba(0,170,255,0.15)',
              border: '1px solid #0af',
              color: '#0af',
              padding: '4px 10px',
              fontSize: 11,
              fontFamily: 'monospace',
              letterSpacing: 1,
              whiteSpace: 'nowrap',
            }}>
              VIEWING — PRESS START
            </div>
          )}
        </div>

        {/* Stats overlay line at bottom of canvas area (when drawer closed) */}
        {!bottomDrawerOpen && snapshot && (
          <div style={mobileStatsOverlayStyle}>
            <span>T{snapshot.tick}</span>
            <span>{Object.keys(snapshot.drones).length}D</span>
            <span>Q{snapshot.queenFood.toFixed(0)}</span>
            <span>{snapshot.tripsCompleted}T</span>
          </div>
        )}

        {/* Player controls bar below canvas */}
        <div style={{ position: 'absolute', left: '20%', right: '15%', bottom: '33vh', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '5px 0', zIndex: 15 }}>
          {!running ? (
            <button onClick={start} style={mobileFabStyle('#0f0', '#020')}>&#9654;</button>
          ) : (
            <button onClick={stop} style={mobileFabStyle('#f44', '#200')}>&#9724;</button>
          )}
          <button onClick={() => setBottomDrawerOpen(!bottomDrawerOpen)} style={mobileFabStyle('#0af', '#002')}>
            {bottomDrawerOpen ? '\u25BC' : '\u25B2'}
          </button>
        </div>

        {/* Bottom drawer */}
        <div style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '33vh',
          background: '#0a0a0a',
          borderTop: '1px solid #333',
          transform: bottomDrawerOpen ? 'translateY(0)' : 'translateY(100%)',
          transition: 'transform 0.3s ease',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
        }}>
          {/* Drawer header: action buttons + tabs */}
          <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #222', padding: '6px 8px', gap: 4 }}>
            {!running && snapshot && (
              <button onClick={() => openSaveDialog(null)} style={{ ...mobileDrawerBtnStyle, color: '#0af', borderColor: '#0af' }}>SAVE</button>
            )}
            {replaySimId && simMeta && (
              <button onClick={() => openSaveDialog(null)} style={mobileDrawerBtnStyle}>EDIT</button>
            )}
            <button onClick={() => navigator.clipboard.writeText(shareUrl())} style={mobileDrawerBtnStyle}>SHARE</button>
            <button onClick={reset} style={{ ...mobileDrawerBtnStyle, color: '#f80', borderColor: '#f80' }}>RESTART</button>
            <div style={{ flex: 1 }} />
            {(['config', 'drones'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setDrawerTab(tab)}
                style={{
                  background: '#111',
                  color: drawerTab === tab ? '#0af' : '#555',
                  border: `1px solid ${drawerTab === tab ? '#0af' : '#333'}`,
                  fontFamily: 'monospace',
                  fontSize: 11,
                  padding: '4px 8px',
                  cursor: 'pointer',
                  letterSpacing: 1,
                }}
              >
                {tab.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Drawer body */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 10 }}>
            {drawerTab === 'config' && (
              <>
                <div style={{ display: 'flex', gap: 0, marginBottom: 8 }}>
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
                        fontSize: 12,
                        padding: '4px 0',
                        cursor: 'pointer',
                        letterSpacing: 1,
                      }}
                    >
                      {m.toUpperCase()}
                    </button>
                  ))}
                </div>
                <ConfigPanel config={config} onChange={updateConfig} configMode={configMode} isMobile />
              </>
            )}
            {drawerTab === 'drones' && (
              <DroneRegistry snapshot={snapshot} />
            )}
          </div>
        </div>

        {saveDialogOpen && snapshot && canvasRef.current && (
          <SaveDialog
            snapshot={snapshot}
            config={config}
            canvas={canvasRef.current}
            checkpoints={pendingCheckpoints}
            mode={replaySimId ? 'edit-existing' : 'new'}
            isDirty={isDirty}
            existingId={replaySimId}
            existingMeta={simMeta ?? undefined}
            onSaved={() => {
              setSaveDialogOpen(false);
              setPendingCheckpoints(undefined);
              setIsDirty(false);
              setIsSaved(true);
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
            onDeleted={() => {
              setSaveDialogOpen(false);
              setPendingCheckpoints(undefined);
              onBack();
            }}
          />
        )}

        {simEnded && snapshot && (
          <SimEndedDialog
            snapshot={snapshot}
            config={config}
            onReplay={() => { setSimEnded(false); start(); }}
            onLobby={onBack}
          />
        )}
      </div>
    );
  }

  // ─── DESKTOP LAYOUT (unchanged) ──────────────────────
  return (
    <div style={{ display: 'flex', height: '100vh', background: '#000', color: '#B0B5C9', fontFamily: "'Courier New', monospace" }}>
      {/* Left panel — Config */}
      <div style={{ width: '33%', overflow: 'auto', borderRight: '1px solid #222', padding: 10 }}>
        <div style={{ marginBottom: 12 }}>
          <button onClick={handleBack} style={btnStyle}>&lt; LOBBY</button>
        </div>

        <div style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', gap: 4 }}>
            {!running ? (
              <button onClick={start} style={{ ...btnStyle, background: '#020', color: '#0f0', border: '1px solid #0f0', flex: 2 }}>START</button>
            ) : (
              <button onClick={stop} style={{ ...btnStyle, background: '#200', color: '#f44', border: '1px solid #f44', flex: 2 }}>STOP</button>
            )}
            <button onClick={reset} style={{ ...btnStyle, background: '#220', color: '#f80', border: '1px solid #f80', flex: 1 }}>RESTART</button>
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

        <div style={{ marginTop: 12, borderTop: '1px solid #333', paddingTop: 8, display: 'flex', gap: 4 }}>
          {!running && snapshot && (
            <button
              onClick={() => openSaveDialog(null)}
              style={{ ...btnStyle, flex: 1, fontSize: 11, color: '#0af', borderColor: '#0af', padding: '6px 4px' }}
            >
              SAVE
            </button>
          )}
          {replaySimId && simMeta && (
            <button
              onClick={() => openSaveDialog(null)}
              style={{ ...btnStyle, flex: 1, fontSize: 11, padding: '6px 4px' }}
            >
              EDIT
            </button>
          )}
          <button
            onClick={() => navigator.clipboard.writeText(shareUrl())}
            style={{ ...btnStyle, flex: 1, fontSize: 11, padding: '6px 4px' }}
          >
            SHARE
          </button>
        </div>

        {snapshot && (
          <div style={{ marginTop: 12, fontSize: 13, color: '#999' }}>
            <div>TICK: {snapshot.tick}</div>
            <div>DRONES: {Object.keys(snapshot.drones).length}</div>
            <div>QUEEN FOOD: {snapshot.queenFood.toFixed(1)}</div>
            <div>TRIPS: {snapshot.tripsCompleted}</div>
            {checkpointCount > 0 && <div>CHECKPOINTS: {checkpointCount}</div>}
          </div>
        )}

        {/* Saved Simulation Info */}
        {replaySimId && simMeta && (
          <div style={{ marginTop: 12, borderTop: '1px solid #333', paddingTop: 8 }}>
            <div style={{ fontSize: 14, color: '#0af', marginBottom: 4 }}>
              {simMeta.name}
            </div>
            {simMeta.description && (
              <div style={{ fontSize: 12, color: '#aaa', fontStyle: 'italic', marginBottom: 4 }}>
                {simMeta.description}
              </div>
            )}
            {simMeta.tags && simMeta.tags.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                {simMeta.tags.map(tag => (
                  <span key={tag} style={metaTagReadOnlyStyle}>{tag}</span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Center — Canvas */}
      <div style={{ width: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 10, position: 'relative' }}>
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
        <div style={{ display: 'flex', gap: 0, marginTop: 8 }}>
          {[0.25, 0.5, 1, 2, 4].map((s) => (
            <button
              key={s}
              onClick={() => changeSpeed(s)}
              style={{
                background: speed === s ? '#1a2a1a' : '#111',
                color: speed === s ? '#0f0' : '#666',
                border: `1px solid ${speed === s ? '#0f0' : '#333'}`,
                fontFamily: 'monospace',
                fontSize: 13,
                padding: '4px 10px',
                cursor: 'pointer',
                borderRight: s === 4 ? undefined : 'none',
              }}
            >
              {s}x
            </button>
          ))}
        </div>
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
          mode={replaySimId ? 'edit-existing' : 'new'}
          isDirty={isDirty}
          existingId={replaySimId}
          existingMeta={simMeta ?? undefined}
          onSaved={() => {
            setSaveDialogOpen(false);
            setPendingCheckpoints(undefined);
            setIsDirty(false);
            setIsSaved(true);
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
          onDeleted={() => {
            setSaveDialogOpen(false);
            setPendingCheckpoints(undefined);
            onBack();
          }}
        />
      )}

      {simEnded && snapshot && (
        <SimEndedDialog
          snapshot={snapshot}
          config={config}
          onReplay={() => { setSimEnded(false); start(); }}
          onLobby={onBack}
        />
      )}
    </div>
  );
}

// ─── Sim Ended Dialog ─────────────────────────────────

function SimEndedDialog({ snapshot, config, onReplay, onLobby }: {
  snapshot: SimSnapshot;
  config: SimConfig;
  onReplay: () => void;
  onLobby: () => void;
}) {
  const deadCount = Object.keys(snapshot.deadDrones).length;
  const totalFood = snapshot.foodSources.reduce((sum, f) => sum + f.amount, 0);
  const allFoodGone = snapshot.foodSources.every(f => f.consumed || f.amount <= 0);
  const hasHoppers = config.hoppers.enabled;
  const unconsumedSources = snapshot.foodSources.filter(f => !f.consumed && f.amount > 0);

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    }}>
      <div style={{
        background: '#0a0a0a',
        border: '1px solid #333',
        padding: 24,
        width: 400,
        maxWidth: '90vw',
        fontFamily: "'Courier New', monospace",
        color: '#B0B5C9',
      }}>
        <div style={{ fontSize: 18, color: '#f44', marginBottom: 20, letterSpacing: 3, fontWeight: 'bold' }}>
          SIMULATION ENDED
        </div>

        <div style={{ fontSize: 13, color: '#999', marginBottom: 8 }}>
          All {deadCount} drones have died at tick {snapshot.tick}.
        </div>

        <div style={{ fontSize: 13, color: '#777', marginBottom: 20 }}>
          Trips completed: {snapshot.tripsCompleted} | Queen food: {snapshot.queenFood.toFixed(0)}
        </div>

        <div style={{ fontSize: 12, color: '#0af', letterSpacing: 2, marginBottom: 10 }}>
          POSSIBLE CAUSES
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
          {allFoodGone && (
            <div style={reasonStyle}>
              <span style={{ color: '#f80' }}>FOOD DEPLETED</span>
              <span style={{ color: '#777' }}> — All food sources were consumed</span>
            </div>
          )}
          {!allFoodGone && unconsumedSources.length > 0 && (
            <div style={reasonStyle}>
              <span style={{ color: '#f80' }}>UNREACHABLE FOOD</span>
              <span style={{ color: '#777' }}> — {unconsumedSources.length} source{unconsumedSources.length > 1 ? 's' : ''} with {totalFood.toFixed(0)} food remaining</span>
            </div>
          )}
          {!hasHoppers && (
            <div style={reasonStyle}>
              <span style={{ color: '#f80' }}>NO HOPPERS</span>
              <span style={{ color: '#777' }}> — Scout drones help locate distant food</span>
            </div>
          )}
          {deadCount > 0 && snapshot.tripsCompleted === 0 && (
            <div style={reasonStyle}>
              <span style={{ color: '#f80' }}>NO FOOD DELIVERED</span>
              <span style={{ color: '#777' }}> — Drones starved before finding food</span>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onReplay} style={{
            flex: 1,
            background: '#020',
            color: '#0f0',
            border: '2px solid #0f0',
            fontFamily: 'monospace',
            fontSize: 15,
            padding: '10px 0',
            cursor: 'pointer',
            letterSpacing: 2,
          }}>
            REPLAY
          </button>
          <button onClick={onLobby} style={{
            flex: 1,
            background: '#111',
            color: '#B0B5C9',
            border: '1px solid #333',
            fontFamily: 'monospace',
            fontSize: 15,
            padding: '10px 0',
            cursor: 'pointer',
            letterSpacing: 2,
          }}>
            LOBBY
          </button>
        </div>
      </div>
    </div>
  );
}

const reasonStyle: React.CSSProperties = {
  fontSize: 12,
  lineHeight: 1.5,
  padding: '6px 10px',
  background: '#111',
  border: '1px solid #222',
};

// ─── Shared styles ─────────────────────────────────────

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

const metaTagReadOnlyStyle: React.CSSProperties = {
  background: '#1a1a2a',
  border: '1px solid #0af',
  color: '#0af',
  fontSize: 10,
  padding: '1px 5px',
  fontFamily: 'monospace',
};

// ─── Mobile styles ─────────────────────────────────────

const mobileTopBarStyle: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  height: 44,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0 8px',
  background: 'rgba(0,0,0,0.85)',
  borderBottom: '1px solid #222',
  zIndex: 5,
  gap: 4,
};

const mobileTopBtnStyle: React.CSSProperties = {
  background: '#111',
  color: '#B0B5C9',
  border: '1px solid #333',
  fontFamily: 'monospace',
  fontSize: 11,
  padding: '4px 8px',
  cursor: 'pointer',
};

const mobileStatsOverlayStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 8,
  left: '50%',
  transform: 'translateX(-50%)',
  display: 'flex',
  gap: 12,
  background: 'rgba(0,0,0,0.7)',
  border: '1px solid #333',
  padding: '4px 12px',
  fontSize: 11,
  fontFamily: 'monospace',
  color: '#999',
  zIndex: 5,
  whiteSpace: 'nowrap',
};

function mobileFabStyle(color: string, bg: string): React.CSSProperties {
  return {
    width: 48,
    height: 48,
    borderRadius: '50%',
    background: bg,
    color: color,
    border: `2px solid ${color}`,
    fontFamily: 'monospace',
    fontSize: 18,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };
}

const mobileDrawerBtnStyle: React.CSSProperties = {
  background: '#111',
  color: '#B0B5C9',
  border: '1px solid #333',
  fontFamily: 'monospace',
  fontSize: 10,
  padding: '4px 6px',
  cursor: 'pointer',
  letterSpacing: 1,
};
