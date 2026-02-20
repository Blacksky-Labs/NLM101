import { useState, useRef, useEffect } from 'react';
import type { SimConfig, SimSnapshot, Checkpoint } from '../simulation/config';
import { ConfigPanel } from './ConfigPanel';
import { Gallery } from './Gallery';
import { FooterContent } from './FooterContent';

interface Props {
  config: SimConfig;
  onConfigChange: (c: SimConfig) => void;
  onStartSolo: () => void;
  onJoinRoom: (roomId: string, wsUrl: string) => void;
  onReplay: (config: SimConfig, snapshot: SimSnapshot, checkpoints?: Checkpoint[], simId?: string) => void;
}

export function Lobby({ config, onConfigChange, onStartSolo, onJoinRoom, onReplay }: Props) {
  const [joinId, setJoinId] = useState('');
  const [wsUrl, setWsUrl] = useState('');
  const [showConfig, setShowConfig] = useState(false);
  const [footerSection, setFooterSection] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!showConfig) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowConfig(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showConfig]);

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      background: '#000',
      color: '#B0B5C9',
      fontFamily: "'Courier New', monospace",
    }}>
      {/* Left Sidebar */}
      <div style={sidebarStyle}>
        <h1 style={{ color: '#0af', fontSize: 24, marginBottom: 4, letterSpacing: 3 }}>
          SLIMEHIVE
        </h1>
        <p style={{ color: '#999', marginBottom: 24, fontSize: 12 }}>
          Multi-User Swarm Simulation
        </p>

        <button onClick={onStartSolo} style={primaryBtn}>
          START SOLO
        </button>
        <div style={{ color: '#777', fontSize: 11, marginTop: 4, marginBottom: 24, textAlign: 'center' }}>
          No server needed
        </div>

        {/* Config toggle */}
        <div ref={menuRef} style={{ position: 'relative', marginBottom: 16 }}>
          <button
            onClick={() => setShowConfig(!showConfig)}
            style={{ ...sidebarBtn, color: showConfig ? '#0af' : '#B0B5C9', borderColor: showConfig ? '#0af' : '#333' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}>
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
            CONFIGURE
          </button>

          {showConfig && (
            <div style={configDropdownStyle}>
              <ConfigPanel
                config={config}
                onChange={(partial) => {
                  const newConfig = { ...config };
                  for (const [key, val] of Object.entries(partial)) {
                    (newConfig as any)[key] = { ...(newConfig as any)[key], ...val };
                  }
                  onConfigChange(newConfig);
                }}
                configMode="advanced"
              />
            </div>
          )}
        </div>

        {/* Footer links in sidebar */}
        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {(['about', 'getting-started', 'faq', 'blacksky'] as const).map(id => (
            <span
              key={id}
              onClick={() => setFooterSection(footerSection === id ? null : id)}
              style={{
                ...footerLink,
                color: footerSection === id ? '#0af' : '#555',
              }}
            >
              {id.replace('-', ' ').toUpperCase()}
            </span>
          ))}
        </div>
      </div>

      {/* Main content — full width gallery */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
        <Gallery onReplay={onReplay} onEdit={(editConfig) => {
          onConfigChange(editConfig);
          onStartSolo();
        }} />
        <FooterContent section={footerSection} onClose={() => setFooterSection(null)} />
      </div>
    </div>
  );
}

const sidebarStyle: React.CSSProperties = {
  width: 200,
  minWidth: 200,
  display: 'flex',
  flexDirection: 'column',
  padding: '24px 16px',
  borderRight: '1px solid #222',
  background: '#050505',
  overflowY: 'auto',
};

const primaryBtn: React.CSSProperties = {
  width: '100%',
  background: '#020',
  color: '#0f0',
  border: '2px solid #0f0',
  fontFamily: 'monospace',
  fontSize: 15,
  padding: '10px 0',
  cursor: 'pointer',
  letterSpacing: 2,
};

const sidebarBtn: React.CSSProperties = {
  width: '100%',
  background: '#111',
  border: '1px solid #333',
  fontFamily: 'monospace',
  fontSize: 11,
  padding: '6px 8px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  letterSpacing: 1,
};

const configDropdownStyle: React.CSSProperties = {
  position: 'absolute',
  top: '100%',
  left: 0,
  width: 260,
  maxHeight: 'calc(100vh - 120px)',
  overflowY: 'auto',
  background: '#0a0a0a',
  border: '1px solid #333',
  padding: 12,
  fontFamily: "'Courier New', monospace",
  zIndex: 100,
};

const footerLink: React.CSSProperties = {
  fontFamily: "'Courier New', monospace",
  fontSize: 11,
  letterSpacing: 1,
  cursor: 'pointer',
  textTransform: 'uppercase',
};
