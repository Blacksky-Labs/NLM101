import { useState } from 'react';
import type { SimConfig, SimSnapshot, Checkpoint } from '../simulation/config';
import { saveSim, captureThumbnail, overwriteSim, updateSim, deleteSim } from '../storage/db';
import type { SavedSimulation, SimulationMeta } from '../storage/db';

export type SaveMode = 'new' | 'edit-existing';

interface Props {
  snapshot: SimSnapshot;
  config: SimConfig;
  canvas: HTMLCanvasElement;
  checkpoints?: Checkpoint[];
  mode: SaveMode;
  isDirty?: boolean;
  existingId?: string;
  existingMeta?: SimulationMeta;
  onSaved: () => void;
  onDiscard: () => void;
  onCancel: () => void;
  onDeleted?: () => void;
}

export function SaveDialog({ snapshot, config, canvas, checkpoints, mode, isDirty, existingId, existingMeta, onSaved, onDiscard, onCancel, onDeleted }: Props) {
  // Sub-flow: when user clicks SAVE AS NEW from edit-existing, show the full save form
  const [saveAsNew, setSaveAsNew] = useState(false);

  // For the save form (used by both new saves and save-as-new forks)
  const defaultName = (mode === 'edit-existing' && existingMeta)
    ? `${existingMeta.name} (copy)`
    : `Sim ${new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`;
  const [name, setName] = useState(defaultName);
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'private'>('private');
  const [saving, setSaving] = useState(false);
  const [thumbnail] = useState(() => captureThumbnail(canvas));

  // Metadata-only edit fields (pre-filled from existing)
  const [metaName, setMetaName] = useState(existingMeta?.name ?? '');
  const [metaDesc, setMetaDesc] = useState(existingMeta?.description ?? '');
  const [metaTags, setMetaTags] = useState<string[]>(existingMeta?.tags ?? []);
  const [metaTagInput, setMetaTagInput] = useState('');

  // Delete confirmation
  const [confirmDelete, setConfirmDelete] = useState(false);

  const addTag = (raw: string, setter: React.Dispatch<React.SetStateAction<string[]>>, current: string[]) => {
    const tag = raw.trim().toLowerCase();
    if (tag && !current.includes(tag) && current.length < 10) {
      setter(prev => [...prev, tag]);
    }
  };

  const handleSaveNew = async () => {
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

  const handleUpdateAll = async () => {
    if (!existingId) return;
    setSaving(true);
    await overwriteSim(existingId, {
      snapshot,
      config,
      checkpoints,
      thumbnail,
    });
    // Also save any metadata edits
    await updateSim(existingId, {
      name: metaName,
      description: metaDesc.trim() || undefined,
      tags: metaTags.length > 0 ? metaTags : undefined,
    });
    onSaved();
  };

  const handleSaveMeta = async () => {
    if (!existingId) return;
    setSaving(true);
    await updateSim(existingId, {
      name: metaName,
      description: metaDesc.trim() || undefined,
      tags: metaTags.length > 0 ? metaTags : undefined,
    });
    onSaved();
  };

  const handleDelete = async () => {
    if (!existingId) return;
    setSaving(true);
    await deleteSim(existingId);
    onDeleted?.();
  };

  // ── Edit-existing: single-screen edit dialog ──
  if (mode === 'edit-existing' && !saveAsNew) {
    return (
      <div style={overlayStyle} onClick={onCancel}>
        <div style={dialogStyle} onClick={e => e.stopPropagation()}>
          <div style={{ fontSize: 14, color: '#0af', marginBottom: 16, letterSpacing: 2 }}>
            EDIT SIMULATION
          </div>

          <label style={labelStyle}>NAME</label>
          <input value={metaName} onChange={e => setMetaName(e.target.value)} style={inputStyle} autoFocus />

          <label style={{ ...labelStyle, marginTop: 12 }}>DESCRIPTION</label>
          <textarea
            value={metaDesc}
            onChange={e => setMetaDesc(e.target.value)}
            rows={3}
            placeholder="Optional notes..."
            style={{ ...inputStyle, resize: 'vertical', fontSize: 13 }}
          />

          <label style={{ ...labelStyle, marginTop: 12 }}>
            TAGS {metaTags.length > 0 && `(${metaTags.length}/10)`}
          </label>
          {metaTags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 6 }}>
              {metaTags.map(tag => (
                <span key={tag} style={tagChipStyle}>
                  {tag}
                  <span onClick={() => setMetaTags(prev => prev.filter(t => t !== tag))} style={{ marginLeft: 4, cursor: 'pointer', color: '#f44' }}>x</span>
                </span>
              ))}
            </div>
          )}
          <input
            value={metaTagInput}
            onChange={e => setMetaTagInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(metaTagInput, setMetaTags, metaTags); setMetaTagInput(''); } }}
            onBlur={() => { if (metaTagInput.trim()) { addTag(metaTagInput, setMetaTags, metaTags); setMetaTagInput(''); } }}
            placeholder="Add tags (enter or comma)"
            disabled={metaTags.length >= 10}
            style={{ ...inputStyle, fontSize: 13, marginBottom: 16 }}
          />

          {/* Action buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {/* Primary row: Save Metadata + Update All */}
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={handleSaveMeta} disabled={saving || !metaName.trim()} style={{ ...btnBase, color: '#0af', borderColor: '#0af', flex: 1 }}>
                {saving ? 'SAVING...' : 'SAVE METADATA'}
              </button>
              {isDirty && (
                <button onClick={handleUpdateAll} disabled={saving || !metaName.trim()} style={{ ...btnBase, color: '#0f0', borderColor: '#0f0', flex: 1 }}>
                  {saving ? 'SAVING...' : 'UPDATE ALL'}
                </button>
              )}
            </div>

            {/* Secondary row: Save As New + Delete */}
            <div style={{ display: 'flex', gap: 8 }}>
              {isDirty && (
                <button onClick={() => setSaveAsNew(true)} style={{ ...btnBase, color: '#0af', borderColor: '#0af', flex: 1 }}>
                  SAVE AS NEW
                </button>
              )}
              {!confirmDelete ? (
                <button onClick={() => setConfirmDelete(true)} style={{ ...btnBase, color: '#f44', borderColor: '#f44', flex: 1 }}>
                  DELETE
                </button>
              ) : (
                <button onClick={handleDelete} disabled={saving} style={{ ...btnBase, color: '#f44', borderColor: '#f44', background: '#200', flex: 1 }}>
                  {saving ? 'DELETING...' : 'CONFIRM DELETE'}
                </button>
              )}
            </div>

            {/* Tertiary row: Discard + Cancel */}
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              {isDirty && (
                <button onClick={onDiscard} style={{ ...btnBase, color: '#f80', borderColor: '#f80', flex: 1 }}>
                  DISCARD
                </button>
              )}
              <button onClick={onCancel} style={{ ...btnBase, flex: 1 }}>
                CANCEL
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Full save form (new sim or save-as-new fork from edit-existing) ──
  return (
    <div style={overlayStyle} onClick={onCancel}>
      <div style={dialogStyle} onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: 14, color: '#0af', marginBottom: 16, letterSpacing: 2 }}>
          {saveAsNew ? 'SAVE AS NEW SIMULATION' : 'SAVE SIMULATION'}
        </div>

        <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
          <img src={thumbnail} alt="Preview" style={{ width: 120, height: 120, border: '1px solid #333', imageRendering: 'pixelated' }} />
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>NAME</label>
            <input value={name} onChange={e => setName(e.target.value)} style={inputStyle} autoFocus />
            <div style={{ marginTop: 12, fontSize: 13, color: '#999', lineHeight: 1.8 }}>
              <div>TICK: {snapshot.tick}</div>
              <div>DRONES: {Object.keys(snapshot.drones).length}</div>
              <div>QUEEN FOOD: {snapshot.queenFood.toFixed(1)}</div>
              <div>TRIPS: {snapshot.tripsCompleted}</div>
              <div>MODE: {snapshot.mode}</div>
              {checkpoints && checkpoints.length > 0 && <div>CHECKPOINTS: {checkpoints.length}</div>}
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label style={labelStyle}>DESCRIPTION</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={3}
            placeholder="Optional notes about this simulation..."
            style={{ ...inputStyle, resize: 'vertical', fontSize: 13 }}
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>
            TAGS {tags.length > 0 && `(${tags.length}/10)`}
          </label>
          {tags.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 6 }}>
              {tags.map(tag => (
                <span key={tag} style={tagChipStyle}>
                  {tag}
                  <span onClick={() => setTags(prev => prev.filter(t => t !== tag))} style={{ marginLeft: 4, cursor: 'pointer', color: '#f44' }}>x</span>
                </span>
              ))}
            </div>
          )}
          <input
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagInput, setTags, tags); setTagInput(''); } }}
            onBlur={() => { if (tagInput.trim()) { addTag(tagInput, setTags, tags); setTagInput(''); } }}
            placeholder="Add tags (enter or comma to add)"
            disabled={tags.length >= 10}
            style={{ ...inputStyle, fontSize: 13 }}
          />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>VISIBILITY</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => setVisibility('private')}
              style={{ ...btnBase, flex: 1, color: visibility === 'private' ? '#0af' : '#555', borderColor: visibility === 'private' ? '#0af' : '#333' }}
            >
              PRIVATE
            </button>
            <button
              onClick={() => setVisibility('public')}
              style={{ ...btnBase, flex: 1, color: visibility === 'public' ? '#0af' : '#555', borderColor: visibility === 'public' ? '#0af' : '#333' }}
            >
              PUBLIC
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={handleSaveNew} disabled={saving || !name.trim()} style={{ ...btnBase, color: '#0f0', borderColor: '#0f0', flex: 1 }}>
            {saving ? 'SAVING...' : 'SAVE'}
          </button>
          {saveAsNew ? (
            <button onClick={() => setSaveAsNew(false)} style={{ ...btnBase, flex: 1 }}>BACK</button>
          ) : (
            <>
              <button onClick={onDiscard} style={{ ...btnBase, color: '#f80', borderColor: '#f80', flex: 1 }}>DISCARD</button>
              <button onClick={onCancel} style={{ ...btnBase, flex: 1 }}>CANCEL</button>
            </>
          )}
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

const labelStyle: React.CSSProperties = {
  color: '#999',
  fontSize: 13,
  display: 'block',
  marginBottom: 4,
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
