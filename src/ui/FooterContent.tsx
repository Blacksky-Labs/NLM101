interface Props {
  section: string | null;
  onClose: () => void;
}

export function FooterContent({ section, onClose }: Props) {
  if (!section) return null;

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={dialogStyle} onClick={e => e.stopPropagation()}>
        <button onClick={onClose} style={closeBtn}>&times;</button>
        <div style={{ overflowY: 'auto', maxHeight: 'calc(80vh - 48px)', paddingRight: 8 }}>
          {section === 'about' && <AboutSection />}
          {section === 'getting-started' && <GettingStartedSection />}
          {section === 'faq' && <FaqSection />}
          {section === 'blacksky' && <BlackskySection />}
        </div>
      </div>
    </div>
  );
}

function AboutSection() {
  return (
    <>
      <h2 style={titleStyle}>ABOUT</h2>

      <h3 style={subHeadingStyle}>What is SlimeHive?</h3>
      <p style={bodyStyle}>
        SlimeHive is a real-time colony simulation inspired by slime mold intelligence.
        Simple agents (drones) follow local rules — depositing and sensing pheromone trails,
        seeking food, avoiding collisions — and from these interactions, complex collective
        behavior emerges. Everything runs in your browser with no server required.
      </p>

      <h3 style={subHeadingStyle}>Drone Types</h3>
      <p style={bodyStyle}>
        <strong style={labelStyle}>Workers</strong> — Move one cell per tick, follow behavior rules,
        deposit pheromones on the hive grid, and search for or carry food back to the queen.
        When carrying food, they deposit pheromone at 4x strength, creating trails for others to follow.
      </p>
      <p style={bodyStyle}>
        <strong style={labelStyle}>Hoppers</strong> — Scout drones that teleport long distances to
        find food sources. They deposit strong pheromone beacons on the ghost grid, guiding
        workers toward distant resources.
      </p>

      <h3 style={subHeadingStyle}>Pheromone System</h3>
      <p style={bodyStyle}>
        <strong style={labelStyle}>Hive Grid</strong> — The primary communication layer. All drones
        deposit pheromone here, with carriers leaving stronger trails. Pheromone decays over time,
        so only actively-used paths remain visible.
      </p>
      <p style={bodyStyle}>
        <strong style={labelStyle}>Ghost Grid</strong> — A long-range communication layer used by
        hoppers. When a hopper finds food, it deposits a beacon that workers can sense from far away.
      </p>

      <h3 style={subHeadingStyle}>Behavior Modes</h3>
      <ul style={listStyle}>
        <li><strong style={labelStyle}>FEED_QUEEN</strong> — Primary mode combining BOIDS flocking with food foraging and queen delivery</li>
        <li><strong style={labelStyle}>BOIDS</strong> — Classic flocking: separation, cohesion, and alignment forces</li>
        <li><strong style={labelStyle}>FORAGE</strong> — Active food seeking with pheromone trail following</li>
        <li><strong style={labelStyle}>RANDOM</strong> — Pure random walk exploration</li>
        <li><strong style={labelStyle}>AVOID</strong> — Steering away from nearby drones</li>
        <li><strong style={labelStyle}>FLOCK</strong> — Movement toward the center of nearby drones</li>
        <li><strong style={labelStyle}>ALIGN</strong> — Matching velocity of neighboring drones</li>
        <li><strong style={labelStyle}>SCATTER</strong> — Dispersing away from grid center</li>
        <li><strong style={labelStyle}>SWARM</strong> — Converging toward the center of all drones</li>
      </ul>

      <h3 style={subHeadingStyle}>Visualization Modes</h3>
      <ul style={listStyle}>
        <li><strong style={labelStyle}>Fuzzy</strong> — Soft, glowing pheromone trails with smooth color blending (default)</li>
        <li><strong style={labelStyle}>Hard</strong> — Sharp, high-contrast pheromone rendering as solid blocks</li>
        <li><strong style={labelStyle}>Ghost</strong> — Shows the ghost grid instead of hive grid, useful for seeing hopper beacons</li>
        <li><strong style={labelStyle}>Heat</strong> — Heat map visualization of pheromone concentration intensity</li>
      </ul>
    </>
  );
}

function GettingStartedSection() {
  return (
    <>
      <h2 style={titleStyle}>GETTING STARTED</h2>

      <h3 style={subHeadingStyle}>Quick Start</h3>
      <ol style={{ ...listStyle, paddingLeft: 20 }}>
        <li style={{ marginBottom: 8 }}>Click <strong style={labelStyle}>START SOLO SIMULATION</strong> to launch with default settings</li>
        <li style={{ marginBottom: 8 }}>Watch the colony emerge — drones will begin foraging, laying pheromone trails, and feeding the queen</li>
        <li style={{ marginBottom: 8 }}>Experiment by opening the config gear (top-right) to change modes, drone counts, food layouts, and more</li>
      </ol>

      <h3 style={subHeadingStyle}>Parameters Reference</h3>

      <h4 style={sectionLabel}>SIMULATION</h4>
      <ul style={listStyle}>
        <li><strong style={labelStyle}>Behavior Mode</strong> — Controls drone AI (default: FEED_QUEEN). Modes can be combined</li>
        <li><strong style={labelStyle}>Drone Count</strong> — Number of worker drones (1–500, default: 7)</li>
        <li><strong style={labelStyle}>Grid Size</strong> — World size in cells (20–500, default: 100)</li>
        <li><strong style={labelStyle}>Tick Rate</strong> — Updates per second (1–120, default: 30)</li>
        <li><strong style={labelStyle}>Spawn Pattern</strong> — Where drones start: random, center, corners, line, or queen (default: queen)</li>
        <li><strong style={labelStyle}>Exploration</strong> — How actively drones explore: low, medium, or high (default: medium). Higher values increase random movement chance and speed</li>
      </ul>

      <h4 style={sectionLabel}>PHEROMONES</h4>
      <ul style={listStyle}>
        <li><strong style={labelStyle}>Decay Rate</strong> — Trails lose this fraction of strength per tick (default: 0.95, meaning 5% decay)</li>
        <li><strong style={labelStyle}>Deposit Amount</strong> — Base pheromone deposited per step. Carriers deposit 4x this value (default: 5.0)</li>
        <li><strong style={labelStyle}>Ghost Deposit</strong> — Pheromone deposited on the ghost grid by hoppers (default: 0.5)</li>
      </ul>

      <h4 style={sectionLabel}>BOIDS</h4>
      <ul style={listStyle}>
        <li><strong style={labelStyle}>Separation Distance</strong> — Minimum distance before separation force kicks in (default: 3 cells)</li>
        <li><strong style={labelStyle}>Separation Weight</strong> — Strength of avoidance force (default: 2.0)</li>
        <li><strong style={labelStyle}>Cohesion Weight</strong> — Strength of pull toward group center (default: 0.5)</li>
        <li><strong style={labelStyle}>Alignment Weight</strong> — Strength of velocity matching (default: 1.0)</li>
        <li><strong style={labelStyle}>Neighbor Radius</strong> — How far drones look for neighbors (default: 15 cells)</li>
      </ul>

      <h4 style={sectionLabel}>FOOD</h4>
      <ul style={listStyle}>
        <li><strong style={labelStyle}>Sources</strong> — Number of food patches (default: 5)</li>
        <li><strong style={labelStyle}>Amount</strong> — Food units per source (default: 100)</li>
        <li><strong style={labelStyle}>Spread</strong> — Distribution: scattered, clustered, corners, center, or perimeter (default: scattered)</li>
        <li><strong style={labelStyle}>Detection Radius</strong> — How far drones can sense food (default: 20 cells)</li>
      </ul>

      <h4 style={sectionLabel}>HUNGER</h4>
      <ul style={listStyle}>
        <li><strong style={labelStyle}>Decay Interval</strong> — Ticks between hunger increases (default: 10)</li>
        <li><strong style={labelStyle}>Desperate Threshold</strong> — Hunger level that triggers desperation behavior (default: 20). Desperate drones get a pheromone detection boost</li>
        <li><strong style={labelStyle}>Death Mode</strong> — What happens at max hunger: no (immortal), yes (permanent death), or respawn (default: yes)</li>
      </ul>

      <h4 style={sectionLabel}>HOPPERS</h4>
      <ul style={listStyle}>
        <li><strong style={labelStyle}>Count</strong> — Number of hopper scouts (default: 3)</li>
        <li><strong style={labelStyle}>Hop Distance</strong> — Teleport range in cells (default: 15)</li>
        <li><strong style={labelStyle}>Cooldown</strong> — Ticks between hops (default: 50)</li>
      </ul>
    </>
  );
}

function FaqSection() {
  return (
    <>
      <h2 style={titleStyle}>FAQ</h2>

      <h3 style={subHeadingStyle}>Why do my drones stay in one place?</h3>
      <p style={bodyStyle}>
        Try increasing the exploration level to "high" — this adds more random movement so drones
        break out of local clusters. Adding hoppers also helps: they teleport ahead and drop
        pheromone beacons that pull workers toward new areas. If pheromone decay is too low,
        old trails can also trap drones in loops.
      </p>

      <h3 style={subHeadingStyle}>What do hoppers do?</h3>
      <p style={bodyStyle}>
        Hoppers are scout drones that teleport long distances instead of walking. When they find
        food, they deposit strong pheromone beacons on the ghost grid. Workers sense these beacons
        and navigate toward the food source, even if it's far from the queen.
      </p>

      <h3 style={subHeadingStyle}>What happens when all drones die?</h3>
      <p style={bodyStyle}>
        The simulation ends. If you want drones to survive longer, try setting death mode to
        "respawn" (dead drones reappear at the queen) or "no" (drones never die from hunger).
        You can also increase food sources or lower the hunger decay interval.
      </p>

      <h3 style={subHeadingStyle}>How do I share my simulation?</h3>
      <p style={bodyStyle}>
        Use the "Copy Share URL" button after running a simulation. This encodes your configuration
        into the URL so anyone with the link can replay the same setup in their browser.
      </p>

      <h3 style={subHeadingStyle}>What is FEED_QUEEN mode?</h3>
      <p style={bodyStyle}>
        FEED_QUEEN is the default and most complex behavior mode. It combines BOIDS flocking
        (separation, cohesion, alignment) with food foraging and queen delivery. Drones flock
        together, search for food, carry it back to the queen, and lay pheromone trails along
        the way — creating emergent supply chains.
      </p>

      <h3 style={subHeadingStyle}>How does hunger work?</h3>
      <p style={bodyStyle}>
        Every drone has a hunger level that increases at a regular interval (controlled by decay
        interval). When hunger crosses the desperate threshold, drones get a pheromone detection
        boost and prioritize food-seeking. At maximum hunger, the death mode setting determines
        what happens: permanent death, respawn at the queen, or nothing.
      </p>

      <h3 style={subHeadingStyle}>What are the visualization modes?</h3>
      <p style={bodyStyle}>
        <strong style={labelStyle}>Fuzzy</strong> renders soft, glowing pheromone trails — the default view.{' '}
        <strong style={labelStyle}>Hard</strong> uses sharp, high-contrast blocks.{' '}
        <strong style={labelStyle}>Ghost</strong> switches to the ghost grid so you can see hopper beacons.{' '}
        <strong style={labelStyle}>Heat</strong> shows cumulative pheromone concentration as a heat map.
      </p>
    </>
  );
}

function BlackskySection() {
  return (
    <>
      <h2 style={titleStyle}>BLACKSKY</h2>

      <p style={bodyStyle}>
        Blacksky builds tools for emergent intelligence — systems where simple agents following
        local rules produce complex collective behavior. We explore how decentralized coordination,
        pheromone-based communication, and multi-agent dynamics can solve problems that top-down
        approaches cannot.
      </p>

      <p style={bodyStyle}>
        SlimeHive is a research sandbox for exploring swarm dynamics in the browser. It models
        colony behavior inspired by slime mold: drones forage, communicate through chemical
        trails, and self-organize into supply chains — all without central control. Every
        parameter is tunable, making it a platform for experimentation and discovery.
      </p>

      <p style={bodyStyle}>
        Our work sits at the intersection of biological computation, agent-based modeling, and
        interactive simulation. We believe the next generation of intelligent systems will be
        built from the bottom up — and tools like SlimeHive help us understand how.
      </p>
    </>
  );
}

/* ── Styles ── */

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
  position: 'relative',
  background: '#0a0a0a',
  border: '1px solid #333',
  padding: '32px 24px 24px',
  width: 600,
  maxWidth: '90vw',
  maxHeight: '80vh',
  fontFamily: "'Courier New', monospace",
  color: '#B0B5C9',
};

const closeBtn: React.CSSProperties = {
  position: 'absolute',
  top: 8,
  right: 12,
  background: 'none',
  border: 'none',
  color: '#555',
  fontSize: 24,
  cursor: 'pointer',
  fontFamily: 'monospace',
  lineHeight: 1,
};

const titleStyle: React.CSSProperties = {
  color: '#0af',
  fontSize: 16,
  letterSpacing: 3,
  marginTop: 0,
  marginBottom: 20,
};

const subHeadingStyle: React.CSSProperties = {
  color: '#B0B5C9',
  fontSize: 13,
  letterSpacing: 1,
  marginTop: 20,
  marginBottom: 8,
};

const sectionLabel: React.CSSProperties = {
  color: '#0af',
  fontSize: 11,
  letterSpacing: 2,
  marginTop: 20,
  marginBottom: 8,
};

const bodyStyle: React.CSSProperties = {
  color: '#999',
  fontSize: 13,
  lineHeight: 1.7,
  margin: '0 0 12px',
};

const labelStyle: React.CSSProperties = {
  color: '#B0B5C9',
};

const listStyle: React.CSSProperties = {
  color: '#999',
  fontSize: 13,
  lineHeight: 1.7,
  paddingLeft: 16,
  margin: '0 0 12px',
};
