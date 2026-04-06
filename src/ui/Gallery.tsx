import { useEffect, useMemo, useState } from 'react';
import type { SimConfig } from '../simulation/config';
import { DEMO_PRESETS } from '../simulation/demos';
import { listSims, getSim, deleteSim, updateSim } from '../storage/db';
import type { SimulationMeta } from '../storage/db';
import { useIsMobile } from './useIsMobile';

interface Props {
  onReplay: (config: SimConfig, snapshot: any, checkpoints?: any[], simId?: string) => void;
  onStartDemo?: (config: SimConfig) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

export function Gallery({ onReplay, onStartDemo, searchQuery: externalSearch, onSearchChange }: Props) {
  const [sims, setSims] = useState<SimulationMeta[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);

  // Search & filter state — use external if provided
  const [internalSearch, setInternalSearch] = useState('');
  const searchQuery = externalSearch ?? internalSearch;
  const setSearchQuery = onSearchChange ?? setInternalSearch;
  const [activeMode, setActiveMode] = useState<string | null>(null);
  const [activeTag, setActiveTag] = useState<string | null>(null);

  // Delete confirmation state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Demos section collapse — auto-expanded when no saved sims
  const [demosCollapsed, setDemosCollapsed] = useState<boolean | null>(null);

  const isMobile = useIsMobile();

  useEffect(() => {
    listSims().then(setSims);
  }, []);

  // Set initial demos collapsed state once sims are loaded
  useEffect(() => {
    if (demosCollapsed === null) {
      setDemosCollapsed(sims.length > 0);
    }
  }, [sims, demosCollapsed]);

  // Derived filter data
  const allModes = useMemo(() => [...new Set(sims.map(s => s.stats.mode))].sort(), [sims]);
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    sims.forEach(s => s.tags?.forEach(t => tagSet.add(t)));
    return [...tagSet].sort();
  }, [sims]);

  const filteredSims = useMemo(() => {
    let result = sims;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.description?.toLowerCase().includes(q) ||
        s.tags?.some(t => t.includes(q))
      );
    }
    if (activeMode) {
      result = result.filter(s => s.stats.mode === activeMode);
    }
    if (activeTag) {
      result = result.filter(s => s.tags?.includes(activeTag));
    }
    return result;
  }, [sims, searchQuery, activeMode, activeTag]);

  const handleExpand = (id: string) => {
    if (expanded === id) {
      setExpanded(null);
      setConfirmDeleteId(null);
      return;
    }
    setExpanded(id);
    setConfirmDeleteId(null);
  };

  const handleDelete = async (id: string) => {
    await deleteSim(id);
    setSims(prev => prev.filter(s => s.id !== id));
    if (expanded === id) {
      setExpanded(null);
    }
    setConfirmDeleteId(null);
  };

  const handleReplay = async (id: string, config: SimConfig) => {
    const full = await getSim(id);
    if (full) {
      onReplay(config, full.snapshot, full.checkpoints, id);
    }
  };

  const handleCardClick = (sim: SimulationMeta) => {
    if (isMobile) {
      handleReplay(sim.id, sim.config);
    } else {
      handleExpand(sim.id);
    }
  };

  const demosSection = onStartDemo && (
    <div style={{ marginBottom: 16 }}>
      <div
        onClick={() => setDemosCollapsed(!demosCollapsed)}
        style={{
          color: '#0f0',
          fontSize: 13,
          letterSpacing: 1,
          marginBottom: demosCollapsed ? 0 : 12,
          cursor: 'pointer',
          userSelect: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <span style={{ fontSize: 10, display: 'inline-block', transform: demosCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}>
          &#x25BC;
        </span>
        DEMOS ({DEMO_PRESETS.length})
      </div>
      {!demosCollapsed && (
        <div style={isMobile ? mobileGridStyle : gridStyle}>
          {DEMO_PRESETS.map(demo => (
            <div
              key={demo.id}
              onClick={() => onStartDemo(demo.config)}
              style={{
                ...cardStyle,
                borderColor: '#0f0',
                ...(isMobile ? {} : { minWidth: 160, maxWidth: 160 }),
              }}
            >
              {/* Placeholder icon area */}
              <div style={{
                width: '100%',
                aspectRatio: '1',
                background: '#030a03',
                borderBottom: '1px solid #0f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 32,
                color: '#0f0',
              }}>
                {demo.id === 'demo-boids' ? '◊' : demo.id === 'demo-queen' ? '♛' : '✦'}
              </div>
              <div style={{ padding: 8 }}>
                <div style={{ fontSize: 14, color: '#0f0', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {demo.name}
                </div>
                <div style={{ fontSize: 11, color: '#999', lineHeight: 1.5, marginBottom: 6 }}>
                  {demo.description}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                  {demo.tags.map(tag => (
                    <span key={tag} style={{ fontSize: 10, color: '#0f0', background: '#0a1a0a', padding: '1px 4px', border: '1px solid #0f03' }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (sims.length === 0) {
    return (
      <div>
        {demosSection}
        <div style={{ textAlign: 'center', color: '#777', fontSize: 15, padding: '24px 0' }}>
          No saved simulations yet. Run a simulation and save it to see it here.
        </div>
      </div>
    );
  }

  return (
    <div>
      {demosSection}

      <div style={{ color: '#aaa', fontSize: 13, letterSpacing: 1, marginBottom: 12 }}>
        SAVED SIMULATIONS ({filteredSims.length}/{sims.length})
      </div>

      {/* Search & Filter Bar */}
      <div style={{ marginBottom: 12 }}>
        {!onSearchChange && (
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search name, description, tags..."
            style={{ ...searchInputStyle }}
          />
        )}
        {(allModes.length > 1 || allTags.length > 0) && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
            {allModes.length > 1 && allModes.map(mode => (
              <span
                key={`mode-${mode}`}
                onClick={() => setActiveMode(activeMode === mode ? null : mode)}
                style={{
                  ...filterChipStyle,
                  borderColor: activeMode === mode ? '#0af' : '#333',
                  color: activeMode === mode ? '#0af' : '#999',
                }}
              >
                {mode}
              </span>
            ))}
            {allTags.map(tag => (
              <span
                key={`tag-${tag}`}
                onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                style={{
                  ...filterChipStyle,
                  borderColor: activeTag === tag ? '#0af' : '#333',
                  color: activeTag === tag ? '#0af' : '#999',
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div style={isMobile ? mobileGridStyle : gridStyle}>
        {filteredSims.map(sim => {
          const isExpanded = expanded === sim.id;
          return (
            <div
              key={sim.id}
              style={{
                ...cardStyle,
                ...(isMobile
                  ? {}
                  : {
                      minWidth: isExpanded ? 320 : 160,
                      maxWidth: isExpanded ? 320 : 160,
                      transition: 'min-width 0.25s ease, max-width 0.25s ease',
                    }),
              }}
              onClick={() => handleCardClick(sim)}
            >
              <img
                src={sim.thumbnail}
                alt={sim.name}
                style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', imageRendering: 'pixelated', borderBottom: '1px solid #333' }}
              />
              <div style={{ padding: 8 }}>
                <div style={{ fontSize: 14, color: '#0af', marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {sim.name}
                </div>
                <div style={{ fontSize: 11, color: '#999', lineHeight: 1.6 }}>
                  <div>{sim.stats.mode} &middot; T{sim.stats.tick}</div>
                  <div>{new Date(sim.timestamp).toLocaleDateString()}</div>
                  <div style={{ fontSize: 10, color: (sim.visibility ?? 'private') === 'public' ? '#0f0' : '#666' }}>
                    {(sim.visibility ?? 'private') === 'public' ? 'PUBLIC' : 'PRIVATE'}
                  </div>
                  {(sim as any).checkpointCount > 0 && (
                    <div>{(sim as any).checkpointCount} checkpoints</div>
                  )}
                </div>

                {/* Collapsed: tag preview */}
                {!isExpanded && sim.tags && sim.tags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 2, marginTop: 4 }}>
                    {sim.tags.slice(0, 3).map(tag => (
                      <span key={tag} style={{ fontSize: 10, color: '#0af', background: '#1a1a2a', padding: '0 3px' }}>
                        {tag}
                      </span>
                    ))}
                    {sim.tags.length > 3 && (
                      <span style={{ fontSize: 10, color: '#666' }}>+{sim.tags.length - 3}</span>
                    )}
                  </div>
                )}

                {/* Expanded content */}
                {isExpanded && (
                  <div onClick={e => e.stopPropagation()} style={{ marginTop: 8 }}>
                    {/* Description */}
                    {sim.description && (
                      <div style={{ fontSize: 12, color: '#aaa', marginBottom: 8, fontStyle: 'italic', borderBottom: '1px solid #222', paddingBottom: 6 }}>
                        {sim.description}
                      </div>
                    )}

                    {/* Visibility toggle */}
                    <div style={{ marginBottom: 8 }}>
                      <span
                        onClick={async () => {
                          const newVal = (sim.visibility ?? 'private') === 'public' ? 'private' as const : 'public' as const;
                          await updateSim(sim.id, { visibility: newVal });
                          setSims(prev => prev.map(s => s.id === sim.id ? { ...s, visibility: newVal } : s));
                        }}
                        style={{
                          fontSize: 11,
                          cursor: 'pointer',
                          padding: '2px 6px',
                          border: '1px solid',
                          borderColor: (sim.visibility ?? 'private') === 'public' ? '#0f0' : '#666',
                          color: (sim.visibility ?? 'private') === 'public' ? '#0f0' : '#666',
                          fontFamily: 'monospace',
                        }}
                      >
                        {(sim.visibility ?? 'private') === 'public' ? 'PUBLIC' : 'PRIVATE'}
                      </span>
                    </div>

                    {/* All tags as chips */}
                    {sim.tags && sim.tags.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, marginBottom: 8 }}>
                        {sim.tags.map(tag => (
                          <span key={tag} style={tagChipReadOnlyStyle}>{tag}</span>
                        ))}
                      </div>
                    )}

                    {/* Stats block */}
                    <div style={{ fontSize: 13, color: '#aaa', lineHeight: 1.8, marginBottom: 8 }}>
                      <div>DRONES: {sim.stats.droneCount} ({sim.stats.deadDroneCount} dead)</div>
                      <div>QUEEN FOOD: {sim.stats.queenFood.toFixed(1)}</div>
                      <div>TRIPS: {sim.stats.tripsCompleted}</div>
                      <div>GRID: {sim.stats.gridSize}</div>
                      <div>FOOD: {sim.config.food.enabled ? `${sim.config.food.sources} sources` : 'OFF'}</div>
                      <div>HUNGER: {sim.config.hunger.enabled ? sim.config.hunger.deathMode : 'OFF'}</div>
                    </div>

                    {/* Delete Confirmation */}
                    {confirmDeleteId === sim.id && (
                      <div style={deleteConfirmStyle}>
                        <div style={{ fontSize: 12, color: '#f44', marginBottom: 6, textAlign: 'center' }}>
                          DELETE THIS SIMULATION?
                        </div>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button
                            onClick={() => handleDelete(sim.id)}
                            style={{ ...btnBase, color: '#f44', borderColor: '#f44', flex: 1 }}
                          >
                            CONFIRM
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            style={{ ...btnBase, flex: 1 }}
                          >
                            CANCEL
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Button Row */}
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button
                        onClick={() => handleReplay(sim.id, sim.config)}
                        style={{ ...btnBase, color: '#0f0', borderColor: '#0f0', flex: 2 }}
                      >
                        REPLAY
                      </button>
<button
                        onClick={() => setConfirmDeleteId(sim.id)}
                        style={{ ...btnBase, color: '#f44', borderColor: '#f44', flex: 1, fontSize: 15 }}
                      >
                        &#x2715;
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const gridStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 12,
};

const mobileGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 8,
};

const cardStyle: React.CSSProperties = {
  background: '#0a0a0a',
  border: '1px solid #333',
  cursor: 'pointer',
  overflow: 'hidden',
};

const searchInputStyle: React.CSSProperties = {
  width: '100%',
  background: '#111',
  color: '#0af',
  border: '1px solid #333',
  padding: '6px 8px',
  fontFamily: 'monospace',
  fontSize: 13,
  boxSizing: 'border-box',
};

const filterChipStyle: React.CSSProperties = {
  fontSize: 11,
  padding: '2px 6px',
  border: '1px solid #333',
  background: '#0a0a0a',
  cursor: 'pointer',
  fontFamily: 'monospace',
};

const tagChipReadOnlyStyle: React.CSSProperties = {
  background: '#1a1a2a',
  border: '1px solid #0af',
  color: '#0af',
  fontSize: 10,
  padding: '1px 5px',
  fontFamily: 'monospace',
};

const deleteConfirmStyle: React.CSSProperties = {
  border: '1px solid #f44',
  padding: 8,
  marginBottom: 8,
  background: '#1a0a0a',
};

const btnBase: React.CSSProperties = {
  background: '#111',
  color: '#B0B5C9',
  border: '1px solid #333',
  fontFamily: 'monospace',
  padding: '6px 8px',
  cursor: 'pointer',
  fontSize: 13,
};
