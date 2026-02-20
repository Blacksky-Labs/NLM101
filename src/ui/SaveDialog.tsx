import { useState } from 'react';
import type { SimConfig, SimSnapshot, Checkpoint } from '../simulation/config';
import { saveSim, captureThumbnail } from '../storage/db';
import type { SavedSimulation } from '../storage/db';

interface Props {
  snapshot: SimSnapshot;
  config: SimConfig;
  canvas: HTMLCanvasElement;
  checkpoints?: Checkpoint[];
  onSaved: () => void;
  onDiscard: () => void;
  onCancel: () => void;
}

export function SaveDialog({ snapshot, config, canvas, checkpoints, onSaved, onDiscard, onCancel }: Props) {
  const [name, setName] = useState(() =>
    `Sim ${new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`
  );
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'private'>('private');
  const [saving, setSaving] = useState(false);
  const [thumbnail] = useState(() => captureThumbnail(canvas));

  const addTag = (raw: string) => {
    const tag = raw.trim().toLowerCase();
    if (tag && !tags.includes(tag) && tags.length < 10) {
      setTags(prev => [...prev, tag]);
    }
    setTagInput('');
  };

  const removeTag = (tag: string) => {
    setTags(prev => prev.filter(t => t !== tag));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const data: SavedSimulation = {
      id: crypto.randomUUID(),
      name,
      timestamp: Date.now(),
      thumbnail,
      ...(description.trim() && { description: description.trim() }),
      ...(tags.length > 0 && { tags }),
      stats: {
        tick: snapshot.tick,
        droneCount: Object.keys(snapshot.drones).length,
        queenFood: snapshot.queenFood,
        tripsCompleted: snapshot.tripsCompleted,
        gridSize: snapshot.gridSize,
        mode: snapshot.mode,
        deadDroneCount: Object.keys(snapshot.deadDrones).length,
      },
      visibility,
      config,
      snapshot,
      checkpoints,
      checkpointCount: checkpoints?.length ?? 0,
    };
    await saveSim(data);
    onSaved();
  };

  return (
    <div style={overlayStyle} onClick={onCancel}>
      <div style={dialogStyle} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 14, color: '#0af', marginBottom: 16, letterSpacing: 2 }}>
          SAVE SIMULATION
        </div>

        <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
          <img
            src={thumbnail}
            alt="Simulation preview"
            style={{ width: 120, height: 120, border: '1px solid #333', imageRendering: 'pixelated' }}
          />
          <div style={{ flex: 1 }}>
            <label style={{ color: '#999', fontSize: 13, display: 'block', marginBottom: 4 }}>NAME</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              style={inputStyle}
              autoFocus
            />
            <div style={{ marginTop: 12, fontSize: 13, color: '#999', lineHeight: 1.8 }}>
              <div>TICK: {snapshot.tick}</div>
              <div>DRONES: {Object.keys(snapshot.drones).length}</div>
              <div>QUEEN FOOD: {snapshot.queenFood.toFixed(1)}</div>
              <div>TRIPS: {snapshot.tripsCompleted}</div>
              <div>MODE: {snapshot.mode}</div>
              {checkpoints && checkpoints.length > 0 && (
                <div>CHECKPOINTS: {checkpoints.length}</div>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        <div style={{ marginBottom: 12 }}>
          <label style={{ color: '#999', fontSize: 13, display: 'block', marginBottom: 4 }}>DESCRIPTION</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={3}
            placeholder="Optional notes about this simulation..."
            style={{ ...inputStyle, resize: 'vertical', fontSize: 13 }}
          />
        </div>

        {/* Tags */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ color: '#999', fontSize: 13, display: 'block', marginBottom: 4 }}>
            TAGS {tags.length > 0 && `(${tags.length}/10)`}
          </label>
          {tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 6 }}>
              {tags.map(tag => (
                <span key={tag} style={tagChipStyle}>
                  {tag}
                  <span
                    onClick={() => removeTag(tag)}
                    style={{ marginLeft: 4, cursor: 'pointer', color: '#f44' }}
                  >
                    x
                  </span>
                </span>
              ))}
            </div>
          )}
          <input
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            onBlur={() => { if (tagInput.trim()) addTag(tagInput); }}
            placeholder="Add tags (enter or comma to add)"
            disabled={tags.length >= 10}
            style={{ ...inputStyle, fontSize: 13 }}
          />
        </div>

        {/* Visibility */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ color: '#999', fontSize: 13, display: 'block', marginBottom: 4 }}>VISIBILITY</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => setVisibility('private')}
              style={{
                ...btnBase,
                flex: 1,
                color: visibility === 'private' ? '#0af' : '#555',
                borderColor: visibility === 'private' ? '#0af' : '#333',
              }}
            >
              PRIVATE
            </button>
            <button
              onClick={() => setVisibility('public')}
              style={{
                ...btnBase,
                flex: 1,
                color: visibility === 'public' ? '#0af' : '#555',
                borderColor: visibility === 'public' ? '#0af' : '#333',
              }}
            >
              PUBLIC
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={handleSave} disabled={saving || !name.trim()} style={{ ...btnBase, color: '#0f0', borderColor: '#0f0', flex: 1 }}>
            {saving ? 'SAVING...' : 'SAVE'}
          </button>
          <button onClick={onDiscard} style={{ ...btnBase, color: '#f80', borderColor: '#f80', flex: 1 }}>
            DISCARD
          </button>
          <button onClick={onCancel} style={{ ...btnBase, flex: 1 }}>
            CANCEL
          </button>
        </div>
      </div>
    </div>
  );
}

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.8)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
};

const dialogStyle: React.CSSProperties = {
  background: '#0a0a0a',
  border: '1px solid #333',
  padding: 24,
  width: 420,
  maxWidth: '90vw',
  fontFamily: "'Courier New', monospace",
  color: '#B0B5C9',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: '#111',
  color: '#0af',
  border: '1px solid #333',
  padding: '6px 8px',
  fontFamily: 'monospace',
  fontSize: 15,
  boxSizing: 'border-box',
};

const tagChipStyle: React.CSSProperties = {
  background: '#1a1a2a',
  border: '1px solid #0af',
  color: '#0af',
  fontSize: 11,
  padding: '2px 6px',
  fontFamily: 'monospace',
};

const btnBase: React.CSSProperties = {
  background: '#111',
  color: '#B0B5C9',
  border: '1px solid #333',
  fontFamily: 'monospace',
  padding: '8px 12px',
  cursor: 'pointer',
  fontSize: 15,
};
