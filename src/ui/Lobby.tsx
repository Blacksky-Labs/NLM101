import { useState, useRef, useEffect } from 'react';
import type { SimConfig, SimSnapshot, Checkpoint } from '../simulation/config';
import { ConfigPanel } from './ConfigPanel';
import { Gallery } from './Gallery';
import { FooterContent } from './FooterContent';
import { useIsMobile } from './useIsMobile';

const SLIME_LETTERS = 'SLIMEHIVE'.split('');
const GREENS = ['#0a0', '#0d0', '#0f0', '#2e2', '#4a4', '#3c3', '#1b1', '#080'];

function SlimehiveLogo() {
  const [colors, setColors] = useState(() => SLIME_LETTERS.map(() => '#0c0'));

  useEffect(() => {
    const id = setInterval(() => {
      setColors(prev => {
        const next = [...prev];
        const i = Math.floor(Math.random() * next.length);
        next[i] = GREENS[Math.floor(Math.random() * GREENS.length)];
        return next;
      });
    }, 400);
    return () => clearInterval(id);
  }, []);

  return (
    <h1 style={{ fontSize: 24, marginBottom: 4, letterSpacing: 3, display: 'flex' }}>
      {SLIME_LETTERS.map((ch, i) => (
        <span key={i} style={{ color: colors[i], transition: 'color 0.8s ease' }}>{ch}</span>
      ))}
    </h1>
  );
}

interface Props {
  config: SimConfig;
  onConfigChange: (c: SimConfig) => void;
  onStartSolo: () => void;
  onJoinRoom: (roomId: string, wsUrl: string) => void;
  onReplay: (config: SimConfig, snapshot: SimSnapshot, checkpoints?: Checkpoint[], simId?: string) => void;
}

export function Lobby({ config, onConfigChange, onStartSolo, onJoinRoom, onReplay }: Props) {
  const [showConfig, setShowConfig] = useState(false);
  const [footerSection, setFooterSection] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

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

  if (isMobile) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        background: '#000',
        color: '#B0B5C9',
        fontFamily: "'Courier New', monospace",
      }}>
        {/* Top header bar */}
        <div style={mobileHeaderStyle}>
          <button
            onClick={() => setDrawerOpen(!drawerOpen)}
            style={hamburgerBtnStyle}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {drawerOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
          </button>
          <h1 style={{ color: '#0af', fontSize: 18, margin: 0, letterSpacing: 3, flexShrink: 0 }}>
            SLIMEHIVE
          </h1>
          <input
            value={mobileSearch}
            onChange={e => setMobileSearch(e.target.value)}
            placeholder="Search..."
            style={mobileHeaderSearchStyle}
          />
        </div>

        {/* Backdrop overlay */}
        {drawerOpen && (
          <div
            onClick={() => setDrawerOpen(false)}
            style={backdropStyle}
          />
        )}

        {/* Slide-over drawer */}
        <div style={{
          ...mobileDrawerStyle,
          transform: drawerOpen ? 'translateX(0)' : 'translateX(-100%)',
        }}>
          <button onClick={() => { onStartSolo(); setDrawerOpen(false); }} style={primaryBtn}>
            START SOLO
          </button>
          <div style={{ color: '#777', fontSize: 11, marginTop: 4, marginBottom: 20, textAlign: 'center' }}>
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
              <div style={mobileConfigDropdownStyle}>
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
                  isMobile
                />
              </div>
            )}
          </div>

          {/* Info links */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 24 }}>
            {([['nlm', 'NLM'], ['about', 'ABOUT'], ['getting-started', 'LETS GO'], ['faq', 'FAQ'], ['blacksky', 'BLACKSKY']] as const).map(([id, label]) => (
              <span
                key={id}
                onClick={() => setFooterSection(footerSection === id ? null : id)}
                style={{
                  ...footerLink,
                  color: footerSection === id ? '#0af' : '#555',
                }}
              >
                {label}
              </span>
            ))}
          </div>

          <div style={{ flex: 1 }} />
          <a
            href="https://blackskymedia.org"
            target="_blank"
            rel="noopener noreferrer"
            className="blacksky-pulse"
            style={{ ...sidebarBtn, textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', letterSpacing: 2, marginTop: 24 }}
          >
            BLACK$KY
          </a>
        </div>

        {/* Right slideout for info content */}
        {footerSection && (
          <div
            onClick={() => setFooterSection(null)}
            style={backdropStyle}
          />
        )}
        <div style={{
          ...rightSlideoutStyle,
          transform: footerSection ? 'translateX(0)' : 'translateX(100%)',
        }}>
          <button onClick={() => setFooterSection(null)} style={{ background: '#111', border: '1px solid #555', color: '#999', fontFamily: 'monospace', fontSize: 13, cursor: 'pointer', alignSelf: 'flex-end', padding: '6px 14px', letterSpacing: 2 }}>
            CLOSE
          </button>
          {footerSection && (
            <FooterContent section={footerSection} onClose={() => setFooterSection(null)} />
          )}
        </div>

        {/* Gallery — full width */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 12 }}>
          <Gallery onReplay={onReplay} onStartDemo={(cfg) => { onConfigChange(cfg); onStartSolo(); }} searchQuery={mobileSearch} onSearchChange={setMobileSearch} />
        </div>
      </div>
    );
  }

  // Desktop layout (unchanged)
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
        <SlimehiveLogo />
        <p style={{ color: '#999', marginBottom: 4, fontSize: 12, fontWeight: 'bold', letterSpacing: 0.5, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>
          NLM SWARM SIMULATION
        </p>
        <div style={{ color: '#777', fontSize: 11, marginBottom: 40, textAlign: 'center' }}>
          No server needed
        </div>

        <button onClick={onStartSolo} style={primaryBtn}>
          START SOLO
        </button>
        <div style={{ marginBottom: 20 }} />

        {/* Config toggle */}
        <div ref={menuRef} style={{ position: 'relative', marginBottom: 40 }}>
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

        {/* Info links */}
        <div style={{ marginTop: '20%', display: 'flex', flexDirection: 'column', gap: 18 }}>
          {([['nlm', 'NLM'], ['about', 'ABOUT'], ['getting-started', 'LETS GO'], ['faq', 'FAQ'], ['blacksky', 'BLACKSKY']] as const).map(([id, label]) => (
            <span
              key={id}
              onClick={() => setFooterSection(footerSection === id ? null : id)}
              style={{
                ...footerLink,
                color: footerSection === id ? '#0af' : '#555',
              }}
            >
              {label}
            </span>
          ))}
        </div>

        <div style={{ flex: 1 }} />
        <a
          href="https://blackskymedia.org"
          target="_blank"
          rel="noopener noreferrer"
          className="blacksky-pulse"
          style={{ ...sidebarBtn, textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', letterSpacing: 2 }}
        >
          BLACK$KY
        </a>
        <style>{`
          @keyframes blacksky-pulse {
            0%, 100% { color: #444; }
            50% { color: #eee; }
          }
          .blacksky-pulse {
            animation: blacksky-pulse 3s ease-in-out infinite;
          }
        `}</style>
      </div>

      {/* Main content — full width gallery */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
        <Gallery onReplay={onReplay} onStartDemo={(cfg) => { onConfigChange(cfg); onStartSolo(); }} />
      </div>

      {/* Right slideout for info content */}
      {footerSection && (
        <div
          onClick={() => setFooterSection(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 40 }}
        />
      )}
      <div style={{
        ...rightSlideoutStyle,
        width: '50vw',
        transform: footerSection ? 'translateX(0)' : 'translateX(100%)',
      }}>
        <button onClick={() => setFooterSection(null)} style={{ background: 'none', border: 'none', color: '#555', fontFamily: 'monospace', fontSize: 14, cursor: 'pointer', alignSelf: 'flex-end', padding: '0 0 8px' }}>
          CLOSE X
        </button>
        {footerSection && (
          <FooterContent section={footerSection} onClose={() => setFooterSection(null)} />
        )}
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

const mobileHeaderStyle: React.CSSProperties = {
  height: 56,
  minHeight: 56,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: 10,
  padding: '0 12px',
  paddingTop: 'max(2vh, env(safe-area-inset-top))',
  borderBottom: '1px solid #222',
  background: '#050505',
  zIndex: 20,
};

const mobileHeaderSearchStyle: React.CSSProperties = {
  flex: 1,
  background: '#111',
  color: '#0af',
  border: '1px solid #333',
  padding: '6px 10px',
  fontFamily: 'monospace',
  fontSize: 13,
  boxSizing: 'border-box',
  minWidth: 0,
};

const hamburgerBtnStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: '#B0B5C9',
  cursor: 'pointer',
  padding: 4,
};

const mobileDrawerStyle: React.CSSProperties = {
  position: 'fixed',
  top: 56,
  left: 0,
  bottom: 0,
  width: '85%',
  background: '#050505',
  borderRight: '1px solid #222',
  padding: '20px 16px',
  overflowY: 'auto',
  zIndex: 30,
  transition: 'transform 0.25s ease',
  display: 'flex',
  flexDirection: 'column',
};

const backdropStyle: React.CSSProperties = {
  position: 'fixed',
  top: 56,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'rgba(0,0,0,0.6)',
  zIndex: 25,
};

const mobileConfigDropdownStyle: React.CSSProperties = {
  position: 'absolute',
  top: '100%',
  left: 0,
  width: 228,
  maxHeight: 'calc(100vh - 200px)',
  overflowY: 'auto',
  background: '#0a0a0a',
  border: '1px solid #333',
  padding: 12,
  fontFamily: "'Courier New', monospace",
  zIndex: 100,
};

const primaryBtn: React.CSSProperties = {
  width: '100%',
  background: '#200',
  color: '#c44',
  border: '2px solid #c44',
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

const rightSlideoutStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  right: 0,
  bottom: 0,
  width: '85%',
  background: '#0a0a0a',
  borderLeft: '1px solid #333',
  padding: '24px 20px',
  overflowY: 'auto',
  zIndex: 50,
  transition: 'transform 0.3s ease',
  display: 'flex',
  flexDirection: 'column',
  fontFamily: "'Courier New', monospace",
  color: '#B0B5C9',
};

const footerLink: React.CSSProperties = {
  fontFamily: "'Courier New', monospace",
  fontSize: 14,
  fontWeight: 'bold',
  letterSpacing: 2,
  cursor: 'pointer',
  textTransform: 'uppercase',
};
