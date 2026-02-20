import { useState } from 'react';
import type { SimConfig } from '../simulation/config';

interface Props {
  config: SimConfig;
  onChange: (partial: Partial<SimConfig>) => void;
  configMode: 'basic' | 'advanced';
}

const spinnerCSS = `
  input[type=number]::-webkit-inner-spin-button,
  input[type=number]::-webkit-outer-spin-button {
    opacity: 1;
    filter: invert(1);
  }
`;

export function ConfigPanel({ config, onChange, configMode }: Props) {
  if (configMode === 'basic') {
    return (
      <div style={{ fontSize: 14 }}>
        <style>{spinnerCSS}</style>
        <Row label="Behavior Mode">
          <select
            value={config.drones.behaviorMode}
            onChange={(e) => onChange({ drones: { ...config.drones, behaviorMode: e.target.value } })}
            style={selectStyle}
          >
            {['BOIDS', 'RANDOM', 'AVOID', 'FLOCK', 'ALIGN', 'FORAGE', 'FEED_QUEEN', 'SCATTER', 'SWARM'].map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </Row>
        <Row label="Drone Count">
          <NumInput value={config.drones.count} onChange={(v) => onChange({ drones: { ...config.drones, count: v } })} min={1} max={500} />
        </Row>
        <Row label="Grid Size">
          <NumInput value={config.simulation.gridSize} onChange={(v) => onChange({ simulation: { ...config.simulation, gridSize: v } })} min={20} max={500} step={10} />
        </Row>
        <Section
          label="FOOD"
          defaultOpen
          toggle={config.food.enabled}
          onToggle={(v) => onChange({ food: { ...config.food, enabled: v } })}
        >
          <Row label="Spread">
            <select
              value={config.food.spread}
              onChange={(e) => onChange({ food: { ...config.food, spread: e.target.value as any } })}
              style={selectStyle}
            >
              {['scattered', 'clustered', 'corners', 'center', 'perimeter'].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </Row>
          <Row label="Sources">
            <NumInput value={config.food.sources} onChange={(v) => onChange({ food: { ...config.food, sources: v } })} min={1} max={20} />
          </Row>
          <Row label="Amount">
            <NumInput value={config.food.amount} onChange={(v) => onChange({ food: { ...config.food, amount: v } })} min={10} max={1000} step={10} />
          </Row>
          <Row label="Detect Radius">
            <NumInput value={config.food.detectionRadius} onChange={(v) => onChange({ food: { ...config.food, detectionRadius: v } })} min={5} max={50} />
          </Row>
        </Section>
        <Section
          label="HOPPERS"
          defaultOpen
          toggle={config.hoppers.enabled}
          onToggle={(v) => onChange({ hoppers: { ...config.hoppers, enabled: v } })}
        >
          <Row label="Count">
            <NumInput value={config.hoppers.count} onChange={(v) => onChange({ hoppers: { ...config.hoppers, count: v } })} min={0} max={20} />
          </Row>
        </Section>
      </div>
    );
  }

  return (
    <div style={{ fontSize: 14 }}>
      <style>{spinnerCSS}</style>
      <Section label="SIMULATION" defaultOpen>
        <Row label="Behavior Mode">
          <select
            value={config.drones.behaviorMode}
            onChange={(e) => onChange({ drones: { ...config.drones, behaviorMode: e.target.value } })}
            style={selectStyle}
          >
            {['BOIDS', 'RANDOM', 'AVOID', 'FLOCK', 'ALIGN', 'FORAGE', 'FEED_QUEEN', 'SCATTER', 'SWARM'].map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </Row>
        <Row label="Spawn Pattern">
          <select
            value={config.drones.spawnPattern}
            onChange={(e) => onChange({ drones: { ...config.drones, spawnPattern: e.target.value as any } })}
            style={selectStyle}
          >
            {['random', 'center', 'corners', 'line', 'queen'].map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </Row>
        <Row label="Exploration">
          <select
            value={config.drones.exploration}
            onChange={(e) => onChange({ drones: { ...config.drones, exploration: e.target.value as any } })}
            style={selectStyle}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </Row>
        <Row label="Drone Count">
          <NumInput value={config.drones.count} onChange={(v) => onChange({ drones: { ...config.drones, count: v } })} min={1} max={500} />
        </Row>
        <Row label="Tick Rate">
          <NumInput value={config.simulation.tickRate} onChange={(v) => onChange({ simulation: { ...config.simulation, tickRate: v } })} min={1} max={120} />
        </Row>
        <Row label="Grid Size">
          <NumInput value={config.simulation.gridSize} onChange={(v) => onChange({ simulation: { ...config.simulation, gridSize: v } })} min={20} max={500} step={10} />
        </Row>
      </Section>

      <Section label="PHEROMONES">
        <Row label="Decay Rate">
          <NumInput value={config.pheromones.decayRate} onChange={(v) => onChange({ pheromones: { ...config.pheromones, decayRate: v } })} min={0} max={1} step={0.01} />
        </Row>
        <Row label="Deposit">
          <NumInput value={config.pheromones.depositAmount} onChange={(v) => onChange({ pheromones: { ...config.pheromones, depositAmount: v } })} min={0} max={50} step={0.5} />
        </Row>
        <Row label="Ghost Deposit">
          <NumInput value={config.pheromones.ghostDeposit} onChange={(v) => onChange({ pheromones: { ...config.pheromones, ghostDeposit: v } })} min={0} max={10} step={0.1} />
        </Row>
      </Section>

      <Section label="BOIDS PARAMS">
        <Row label="Separation Dist">
          <NumInput value={config.behaviorParams.separationDistance} onChange={(v) => onChange({ behaviorParams: { ...config.behaviorParams, separationDistance: v } })} min={1} max={20} />
        </Row>
        <Row label="Sep Weight">
          <NumInput value={config.behaviorParams.separationWeight} onChange={(v) => onChange({ behaviorParams: { ...config.behaviorParams, separationWeight: v } })} min={0} max={10} step={0.1} />
        </Row>
        <Row label="Cohesion Weight">
          <NumInput value={config.behaviorParams.cohesionWeight} onChange={(v) => onChange({ behaviorParams: { ...config.behaviorParams, cohesionWeight: v } })} min={0} max={10} step={0.1} />
        </Row>
        <Row label="Align Weight">
          <NumInput value={config.behaviorParams.alignmentWeight} onChange={(v) => onChange({ behaviorParams: { ...config.behaviorParams, alignmentWeight: v } })} min={0} max={10} step={0.1} />
        </Row>
        <Row label="Neighbor Radius">
          <NumInput value={config.behaviorParams.neighborRadius} onChange={(v) => onChange({ behaviorParams: { ...config.behaviorParams, neighborRadius: v } })} min={1} max={50} />
        </Row>
      </Section>

      <Section
        label="FOOD"
        toggle={config.food.enabled}
        onToggle={(v) => onChange({ food: { ...config.food, enabled: v } })}
      >
        <Row label="Spread">
          <select
            value={config.food.spread}
            onChange={(e) => onChange({ food: { ...config.food, spread: e.target.value as any } })}
            style={selectStyle}
          >
            {['scattered', 'clustered', 'corners', 'center', 'perimeter'].map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Row>
        <Row label="Sources">
          <NumInput value={config.food.sources} onChange={(v) => onChange({ food: { ...config.food, sources: v } })} min={1} max={20} />
        </Row>
        <Row label="Amount">
          <NumInput value={config.food.amount} onChange={(v) => onChange({ food: { ...config.food, amount: v } })} min={10} max={1000} step={10} />
        </Row>
        <Row label="Detect Radius">
          <NumInput value={config.food.detectionRadius} onChange={(v) => onChange({ food: { ...config.food, detectionRadius: v } })} min={5} max={50} />
        </Row>
      </Section>

      <Section
        label="HUNGER"
        toggle={config.hunger.enabled}
        onToggle={(v) => onChange({ hunger: { ...config.hunger, enabled: v } })}
      >
        <Row label="Death Mode">
          <select
            value={config.hunger.deathMode}
            onChange={(e) => onChange({ hunger: { ...config.hunger, deathMode: e.target.value as any } })}
            style={selectStyle}
          >
            <option value="no">No Death</option>
            <option value="yes">Permanent</option>
            <option value="respawn">Respawn</option>
          </select>
        </Row>
        <Row label="Decay Interval">
          <NumInput value={config.hunger.decayInterval} onChange={(v) => onChange({ hunger: { ...config.hunger, decayInterval: v } })} min={1} max={100} />
        </Row>
        <Row label="Desperate At">
          <NumInput value={config.hunger.desperateThreshold} onChange={(v) => onChange({ hunger: { ...config.hunger, desperateThreshold: v } })} min={1} max={100} />
        </Row>
      </Section>

      <Section
        label="HOPPERS"
        toggle={config.hoppers.enabled}
        onToggle={(v) => onChange({ hoppers: { ...config.hoppers, enabled: v } })}
      >
        <Row label="Count">
          <NumInput value={config.hoppers.count} onChange={(v) => onChange({ hoppers: { ...config.hoppers, count: v } })} min={0} max={20} />
        </Row>
        <Row label="Hop Distance">
          <NumInput value={config.hoppers.hopDistance} onChange={(v) => onChange({ hoppers: { ...config.hoppers, hopDistance: v } })} min={3} max={40} />
        </Row>
        <Row label="Cooldown">
          <NumInput value={config.hoppers.cooldownTicks} onChange={(v) => onChange({ hoppers: { ...config.hoppers, cooldownTicks: v } })} min={1} max={200} />
        </Row>
      </Section>
    </div>
  );
}

function Toggle({ value, onToggle }: { value: boolean; onToggle: (v: boolean) => void }) {
  const w = 28;
  const h = 15;
  const knob = 11;
  const pad = (h - knob) / 2;
  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onToggle(!value);
      }}
      style={{
        padding: 4,
        cursor: 'pointer',
        flexShrink: 0,
      }}
    >
      <div style={{
        width: w,
        height: h,
        borderRadius: h / 2,
        background: value ? '#2a8a2a' : '#333',
        position: 'relative',
        transition: 'background 0.15s',
      }}>
        <div style={{
          width: knob,
          height: knob,
          borderRadius: '50%',
          background: '#fff',
          position: 'absolute',
          top: pad,
          left: value ? w - knob - pad : pad,
          transition: 'left 0.15s',
        }} />
      </div>
    </div>
  );
}

function Section({ label, defaultOpen = false, toggle, onToggle, children }: {
  label: string;
  defaultOpen?: boolean;
  toggle?: boolean;
  onToggle?: (v: boolean) => void;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const enabled = toggle === undefined || toggle;
  return (
    <div style={{ marginBottom: 10, borderBottom: '1px solid #222', paddingBottom: 6 }}>
      <div
        onClick={() => setOpen(!open)}
        style={{ color: '#aaa', fontSize: 13, letterSpacing: 1, marginBottom: open ? 4 : 0, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, userSelect: 'none' }}
      >
        <span style={{ fontSize: 10, display: 'inline-block', transform: open ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 0.15s' }}>&#9654;</span>
        {label}
        {toggle !== undefined && onToggle && (
          <span style={{ marginLeft: 'auto' }}>
            <Toggle value={toggle} onToggle={onToggle} />
          </span>
        )}
      </div>
      {open && children}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
      <span style={{ color: '#999', fontSize: 13 }}>{label}</span>
      {children}
    </div>
  );
}

function NumInput({ value, onChange, min, max, step = 1 }: {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
}) {
  return (
    <input
      type="number"
      value={value}
      onChange={(e) => {
        const v = Number(e.target.value);
        if (!isNaN(v) && v >= min && v <= max) onChange(v);
      }}
      min={min}
      max={max}
      step={step}
      style={inputStyle}
    />
  );
}

const baseStyle: React.CSSProperties = {
  width: 90,
  height: 26,
  background: '#111',
  color: '#0f0',
  border: '1px solid #333',
  padding: '0 5px',
  fontFamily: 'monospace',
  fontSize: 13,
  borderRadius: 0,
  outline: 'none',
  boxSizing: 'border-box',
};

const inputStyle: React.CSSProperties = {
  ...baseStyle,
  textAlign: 'right',
};

const selectStyle: React.CSSProperties = {
  ...baseStyle,
  appearance: 'none',
  WebkitAppearance: 'none',
  cursor: 'pointer',
  textAlign: 'left',
};
