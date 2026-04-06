interface Props {
  section: string | null;
  onClose: () => void;
}

export function FooterContent({ section, onClose }: Props) {
  if (!section) return null;

  return (
    <div style={{ fontFamily: "'Courier New', monospace", color: '#B0B5C9' }}>
      {section === 'nlm' && <NlmSection />}
      {section === 'about' && <AboutSection />}
      {section === 'getting-started' && <GettingStartedSection />}
      {section === 'faq' && <FaqSection />}
      {section === 'blacksky' && <BlackskySection />}
    </div>
  );
}

function NlmSection() {
  return (
    <>
      <h2 style={titleStyle}>NLM</h2>
      <p style={{ ...bodyStyle, fontSize: 15, color: '#B0B5C9', fontStyle: 'italic', marginBottom: 20 }}>
        A Manifesto for Intelligence Without Words
      </p>

      <p style={bodyStyle}>
        We built machines that talk. Now we've confused talking with thinking.
      </p>
      <p style={bodyStyle}>
        Large Language Models predict the next word. They do it beautifully — so beautifully that we've started to believe prediction is comprehension, that fluency is intelligence, that if something can explain how to navigate a maze, it understands what it means to be lost.
      </p>
      <p style={bodyStyle}>
        It doesn't.
      </p>
      <p style={bodyStyle}>
        Meanwhile, a fire ant with a brain smaller than a pinhead navigates flood waters, builds living bridges from its own body, constructs ventilated underground cities, and wages coordinated war — all without a single word. No training data. No parameters. No prompts. The ant doesn't understand what it's doing. It doesn't need to.
      </p>

      <h3 style={subHeadingStyle}>This is NLM. No Language Models. Natural Learning Mechanisms.</h3>
      <p style={bodyStyle}>
        NLM is intelligence that never learned to speak and never needed to. It's the slime mold that solves shortest-path problems that take human engineers days to optimize. It's the termite mound that maintains a stable internal temperature without a thermostat — or an architect. It's the murmuration of starlings that moves as one organism with no leader, no plan, no communication beyond the simple rule: <em>match your nearest neighbor</em>.
      </p>
      <p style={bodyStyle}>
        We are living through an era obsessed with one kind of intelligence — the kind that sounds like us. LLMs generate text, images, code, music. They pass bar exams and write poetry. And because they mirror our own cognitive output, we've made the fundamental error of assuming they mirror our cognition.
      </p>
      <p style={bodyStyle}>
        They don't. And more importantly: <strong style={labelStyle}>language-based cognition isn't the only game in town. It isn't even the dominant one.</strong>
      </p>
      <p style={bodyStyle}>
        The vast majority of intelligent behavior on Earth is non-linguistic. Roots solve resource allocation problems. Immune systems learn to recognize threats they've never encountered. Octopuses solve novel puzzles with zero social learning. Ant colonies optimize foraging routes through stigmergy — communication through environmental traces rather than direct signals. None of these systems understand what they're doing. All of them are intelligent.
      </p>
      <p style={bodyStyle}>
        NLM asks a simple question: <strong style={labelStyle}>What if we built AI that way?</strong>
      </p>
      <p style={bodyStyle}>
        Not AI that talks about navigation, but AI that navigates. Not AI that describes adaptation, but AI that adapts. Not models trained on the sum of human text, but agents trained on nothing — dropped into an environment with simple sensors and forced to figure it out through experience alone.
      </p>
      <p style={bodyStyle}>
        This is what SlimeHive does. Twelve autonomous rovers with ultrasonic "bug vision" and noisy BLE signals must find energy, avoid a predator, and navigate a terrain that's constantly being reshaped by builders. They carry TinyML neural networks — not billions of parameters, but thousands. Models so small they fit in 100 kilobytes. Models that don't predict words. They predict: <em>Is this signal getting stronger? Should I turn left? Is this charging station worth the risk?</em>
      </p>
      <p style={bodyStyle}>
        Day one, the rovers wander. They bump into walls. They miss charging stations. They run out of power in the open.
      </p>
      <p style={bodyStyle}>
        Week two, something happens. Routes get smoother. Stations get found faster. The predator gets avoided more often. Not because anyone programmed better behavior — but because the tiny networks learned from experience. From failure. From the environment itself.
      </p>
      <p style={bodyStyle}>
        No one told them how. No one could. There's no language for what they're learning. There's no dataset of "correct rover behavior." There's just a glass box, some obstacles, and the oldest optimization algorithm on Earth: <em>survive, or don't</em>.
      </p>

      <h3 style={subHeadingStyle}>This is the intelligence we've been ignoring.</h3>
      <p style={bodyStyle}>
        While Silicon Valley races to build machines that think like humans, nature has spent 3.8 billion years perfecting machines that think like everything else. Ants. Fungi. Slime molds. Immune cells. Root networks. Flocking birds. Schooling fish.
      </p>
      <p style={bodyStyle}>
        These systems share a common architecture: simple agents, local rules, no central control, no language, no comprehension — and yet, collectively, they solve problems that our most sophisticated algorithms struggle with. They're resilient. They're adaptive. They scale. And they've been running autonomously for longer than our species has existed.
      </p>
      <p style={bodyStyle}>
        NLM isn't anti-LLM. Language models are extraordinary tools. But the cultural conversation has collapsed "artificial intelligence" into "things that talk," and in doing so, we've blinded ourselves to the deeper question:
      </p>
      <p style={bodyStyle}>
        <strong style={labelStyle}>What is intelligence without understanding?</strong>
      </p>
      <p style={bodyStyle}>
        An ant doesn't understand pheromone gradients. It follows them. A rover doesn't understand BLE signal propagation. It tracks it. Neither system has a model of the world. Neither needs one. They have something more fundamental: a feedback loop between action and environment, sensation and response, trial and error and adaptation.
      </p>
      <p style={bodyStyle}>
        This is how most cognition works. Not through internal models or symbolic reasoning, but through embodied interaction with a complex world. It's messy. It's slow. It's often wrong. But it's robust in a way that language-based AI may never be — because it doesn't depend on the world matching its training data. It learns from the world as it finds it.
      </p>
      <p style={bodyStyle}>
        NLM is a bet. A bet that the future of artificial intelligence isn't just about making machines that talk to us — it's about making machines that navigate alongside us. Machines that learn from physics, not from text. That adapt to environments, not to prompts. That fail, recover, and improve without anyone telling them how.
      </p>
      <p style={bodyStyle}>
        SlimeHive is a proof of concept. A terrarium full of scrappy robots made from electronic waste, learning to survive in a glass box. It's small. It's imperfect. It's exactly the point.
      </p>
      <p style={bodyStyle}>
        Intelligence doesn't require comprehension. Navigation doesn't require maps. Adaptation doesn't require language.
      </p>
      <p style={{ ...bodyStyle, fontSize: 18, color: '#B0B5C9', fontWeight: 'bold', marginTop: 24 }}>
        NLM.
      </p>
      <p style={{ ...bodyStyle, fontStyle: 'italic', color: '#666', marginTop: 24 }}>
        Mario Moorhead — Blacksky Labs — Baltimore, 2026
      </p>
    </>
  );
}

function AboutSection() {
  return (
    <>
      <h2 style={titleStyle}>ABOUT</h2>
      <AboutHeaderSVG />

      <h3 style={subHeadingStyle}>What is SlimeHive?</h3>
      <p style={bodyStyle}>
        SlimeHive is a real-time colony simulation inspired by slime mold intelligence.
        Simple agents (drones) follow local rules — depositing and sensing pheromone trails,
        seeking food, avoiding collisions — and from these interactions, complex collective
        behavior emerges. Everything runs in your browser with no server required.
      </p>

      <h3 style={subHeadingStyle}>Drone Types</h3>
      <WorkerDroneSVG />
      <p style={bodyStyle}>
        <strong style={labelStyle}>Workers</strong> — Move one cell per tick, follow behavior rules,
        deposit pheromones on the hive grid, and search for or carry food back to the queen.
        When carrying food, they deposit pheromone at 4x strength, creating trails for others to follow.
      </p>
      <HopperDroneSVG />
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
      <h2 style={titleStyle}>LETS GO</h2>
      <GettingStartedHeaderSVG />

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
      <FaqHeaderSVG />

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
      <BlackskyHeaderSVG />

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

/* ── SVG Header Illustrations ── */

function AboutHeaderSVG() {
  return (
    <svg width="100%" height="140" viewBox="0 0 600 140" style={{ display: 'block', marginBottom: 16, border: '1px solid #333' }}>
      <rect width="600" height="140" fill="#0a2a3a" />
      {/* Slime mold network — interconnected nodes with organic trails */}
      <circle cx="80" cy="70" r="6" fill="#0af" opacity="0.3" />
      <circle cx="160" cy="40" r="4" fill="#0af" opacity="0.25" />
      <circle cx="220" cy="90" r="5" fill="#0af" opacity="0.35" />
      <circle cx="300" cy="55" r="7" fill="#0af" opacity="0.3" />
      <circle cx="370" cy="100" r="4" fill="#0af" opacity="0.2" />
      <circle cx="440" cy="45" r="5" fill="#0af" opacity="0.3" />
      <circle cx="520" cy="80" r="6" fill="#0af" opacity="0.25" />
      {/* Trails between nodes */}
      <line x1="80" y1="70" x2="160" y2="40" stroke="#0af" strokeWidth="1" opacity="0.15" />
      <line x1="160" y1="40" x2="220" y2="90" stroke="#0af" strokeWidth="1" opacity="0.12" />
      <line x1="220" y1="90" x2="300" y2="55" stroke="#0af" strokeWidth="1.5" opacity="0.18" />
      <line x1="300" y1="55" x2="370" y2="100" stroke="#0af" strokeWidth="1" opacity="0.12" />
      <line x1="370" y1="100" x2="440" y2="45" stroke="#0af" strokeWidth="1" opacity="0.15" />
      <line x1="440" y1="45" x2="520" y2="80" stroke="#0af" strokeWidth="1.5" opacity="0.18" />
      <line x1="80" y1="70" x2="300" y2="55" stroke="#0af" strokeWidth="0.5" opacity="0.08" />
      <line x1="220" y1="90" x2="440" y2="45" stroke="#0af" strokeWidth="0.5" opacity="0.08" />
      {/* Pheromone glow dots scattered */}
      <circle cx="120" cy="55" r="2" fill="#0af" opacity="0.15" />
      <circle cx="260" cy="72" r="2" fill="#0af" opacity="0.12" />
      <circle cx="340" cy="78" r="1.5" fill="#0af" opacity="0.1" />
      <circle cx="480" cy="62" r="2" fill="#0af" opacity="0.15" />
      <circle cx="190" cy="65" r="1.5" fill="#0af" opacity="0.1" />
      <circle cx="410" cy="70" r="1.5" fill="#0af" opacity="0.12" />
      {/* Central queen node */}
      <circle cx="300" cy="55" r="10" fill="none" stroke="#0af" strokeWidth="1" opacity="0.2" />
      <circle cx="300" cy="55" r="16" fill="none" stroke="#0af" strokeWidth="0.5" opacity="0.1" />
    </svg>
  );
}

function GettingStartedHeaderSVG() {
  return (
    <svg width="100%" height="140" viewBox="0 0 600 140" style={{ display: 'block', marginBottom: 16, border: '1px solid #333' }}>
      <rect width="600" height="140" fill="#0a2a1a" />
      {/* Grid cells */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
        <rect key={`v${i}`} x={180 + i * 30} y="25" width="1" height="90" fill="#0f6" opacity="0.08" />
      ))}
      {[0, 1, 2, 3].map(i => (
        <rect key={`h${i}`} x="180" y={25 + i * 30} width="240" height="1" fill="#0f6" opacity="0.08" />
      ))}
      {/* Drones on grid */}
      <circle cx="225" cy="55" r="4" fill="#0f6" opacity="0.4" />
      <circle cx="285" cy="85" r="4" fill="#0f6" opacity="0.35" />
      <circle cx="345" cy="55" r="4" fill="#0f6" opacity="0.3" />
      {/* Pheromone trail */}
      <line x1="225" y1="55" x2="285" y2="85" stroke="#0f6" strokeWidth="2" opacity="0.15" strokeDasharray="4 3" />
      <line x1="285" y1="85" x2="345" y2="55" stroke="#0f6" strokeWidth="2" opacity="0.12" strokeDasharray="4 3" />
      {/* Play arrow hint */}
      <polygon points="100,50 100,90 130,70" fill="#0f6" opacity="0.15" />
      {/* Config gear hint */}
      <circle cx="500" cy="70" r="14" fill="none" stroke="#0f6" strokeWidth="1" opacity="0.15" />
      <circle cx="500" cy="70" r="6" fill="none" stroke="#0f6" strokeWidth="1" opacity="0.15" />
      {[0, 1, 2, 3, 4, 5].map(i => {
        const a = (i * 60 * Math.PI) / 180;
        return <rect key={`g${i}`} x={498 + Math.cos(a) * 14} y={67 + Math.sin(a) * 14} width="4" height="6" fill="#0f6" opacity="0.15" transform={`rotate(${i * 60} ${500 + Math.cos(a) * 14} ${70 + Math.sin(a) * 14})`} />;
      })}
    </svg>
  );
}

function FaqHeaderSVG() {
  return (
    <svg width="100%" height="140" viewBox="0 0 600 140" style={{ display: 'block', marginBottom: 16, border: '1px solid #333' }}>
      <rect width="600" height="140" fill="#1a0a2a" />
      {/* Question marks at varying sizes and opacities */}
      <text x="80" y="80" fontFamily="'Courier New', monospace" fontSize="48" fill="#a0f" opacity="0.12">?</text>
      <text x="180" y="60" fontFamily="'Courier New', monospace" fontSize="32" fill="#a0f" opacity="0.1">?</text>
      <text x="280" y="95" fontFamily="'Courier New', monospace" fontSize="56" fill="#a0f" opacity="0.15">?</text>
      <text x="400" y="70" fontFamily="'Courier New', monospace" fontSize="36" fill="#a0f" opacity="0.1">?</text>
      <text x="500" y="90" fontFamily="'Courier New', monospace" fontSize="44" fill="#a0f" opacity="0.12">?</text>
      <text x="140" y="110" fontFamily="'Courier New', monospace" fontSize="28" fill="#a0f" opacity="0.08">?</text>
      <text x="460" y="50" fontFamily="'Courier New', monospace" fontSize="24" fill="#a0f" opacity="0.08">?</text>
      {/* Decorative dots */}
      <circle cx="120" cy="100" r="2" fill="#a0f" opacity="0.1" />
      <circle cx="350" cy="40" r="2" fill="#a0f" opacity="0.12" />
      <circle cx="540" cy="110" r="2" fill="#a0f" opacity="0.1" />
    </svg>
  );
}

function BlackskyHeaderSVG() {
  return (
    <svg width="100%" height="140" viewBox="0 0 600 140" style={{ display: 'block', marginBottom: 16, border: '1px solid #333' }}>
      <rect width="600" height="140" fill="#1a1a1a" />
      {/* Constellation — stars with faint connecting lines */}
      <circle cx="60" cy="30" r="1.5" fill="#fff" opacity="0.3" />
      <circle cx="140" cy="80" r="2" fill="#fff" opacity="0.25" />
      <circle cx="200" cy="35" r="1" fill="#fff" opacity="0.2" />
      <circle cx="280" cy="100" r="2.5" fill="#fff" opacity="0.3" />
      <circle cx="340" cy="50" r="1.5" fill="#fff" opacity="0.2" />
      <circle cx="420" cy="110" r="2" fill="#fff" opacity="0.25" />
      <circle cx="480" cy="40" r="1" fill="#fff" opacity="0.2" />
      <circle cx="540" cy="90" r="2" fill="#fff" opacity="0.3" />
      <circle cx="100" cy="110" r="1" fill="#fff" opacity="0.15" />
      <circle cx="380" cy="25" r="1" fill="#fff" opacity="0.15" />
      <circle cx="500" cy="120" r="1.5" fill="#fff" opacity="0.2" />
      {/* Constellation lines */}
      <line x1="60" y1="30" x2="140" y2="80" stroke="#fff" strokeWidth="0.5" opacity="0.08" />
      <line x1="140" y1="80" x2="200" y2="35" stroke="#fff" strokeWidth="0.5" opacity="0.06" />
      <line x1="200" y1="35" x2="340" y2="50" stroke="#fff" strokeWidth="0.5" opacity="0.08" />
      <line x1="280" y1="100" x2="340" y2="50" stroke="#fff" strokeWidth="0.5" opacity="0.06" />
      <line x1="340" y1="50" x2="480" y2="40" stroke="#fff" strokeWidth="0.5" opacity="0.08" />
      <line x1="420" y1="110" x2="540" y2="90" stroke="#fff" strokeWidth="0.5" opacity="0.06" />
      <line x1="480" y1="40" x2="540" y2="90" stroke="#fff" strokeWidth="0.5" opacity="0.08" />
      {/* Dim nebula glow */}
      <circle cx="300" cy="70" r="60" fill="url(#bsGlow)" />
      <defs>
        <radialGradient id="bsGlow">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function WorkerDroneSVG() {
  return (
    <svg width="100%" height="100" viewBox="0 0 600 100" style={{ display: 'block', marginBottom: 16, border: '1px solid #333' }}>
      <rect width="600" height="100" fill="#0a1a2a" />
      {/* Worker drone — rounded body with legs and antennae */}
      <ellipse cx="300" cy="52" rx="18" ry="12" fill="none" stroke="#0af" strokeWidth="1.5" opacity="0.4" />
      <circle cx="300" cy="52" r="4" fill="#0af" opacity="0.2" />
      {/* Antennae */}
      <line x1="290" y1="42" x2="278" y2="28" stroke="#0af" strokeWidth="1" opacity="0.3" />
      <line x1="310" y1="42" x2="322" y2="28" stroke="#0af" strokeWidth="1" opacity="0.3" />
      <circle cx="278" cy="28" r="2" fill="#0af" opacity="0.25" />
      <circle cx="322" cy="28" r="2" fill="#0af" opacity="0.25" />
      {/* Legs */}
      <line x1="286" y1="60" x2="272" y2="74" stroke="#0af" strokeWidth="1" opacity="0.25" />
      <line x1="296" y1="63" x2="288" y2="78" stroke="#0af" strokeWidth="1" opacity="0.25" />
      <line x1="304" y1="63" x2="312" y2="78" stroke="#0af" strokeWidth="1" opacity="0.25" />
      <line x1="314" y1="60" x2="328" y2="74" stroke="#0af" strokeWidth="1" opacity="0.25" />
      {/* Food carry indicator */}
      <circle cx="325" cy="50" r="3" fill="#0f6" opacity="0.3" />
      {/* Pheromone trail behind */}
      <circle cx="260" cy="52" r="2" fill="#0af" opacity="0.1" />
      <circle cx="240" cy="54" r="1.5" fill="#0af" opacity="0.07" />
      <circle cx="222" cy="52" r="1" fill="#0af" opacity="0.04" />
      {/* Label */}
      <text x="300" y="96" textAnchor="middle" fontFamily="'Courier New', monospace" fontSize="9" letterSpacing="2" fill="#555">WORKER DRONE</text>
    </svg>
  );
}

function HopperDroneSVG() {
  return (
    <svg width="100%" height="100" viewBox="0 0 600 100" style={{ display: 'block', marginBottom: 16, border: '1px solid #333' }}>
      <rect width="600" height="100" fill="#1a0a1a" />
      {/* Hopper drone — angular body suggesting speed */}
      <polygon points="300,35 318,52 300,69 282,52" fill="none" stroke="#a0f" strokeWidth="1.5" opacity="0.4" />
      <circle cx="300" cy="52" r="4" fill="#a0f" opacity="0.2" />
      {/* Teleport motion lines */}
      <line x1="260" y1="52" x2="270" y2="52" stroke="#a0f" strokeWidth="1" opacity="0.2" />
      <line x1="245" y1="52" x2="252" y2="52" stroke="#a0f" strokeWidth="1" opacity="0.12" />
      <line x1="233" y1="52" x2="238" y2="52" stroke="#a0f" strokeWidth="1" opacity="0.07" />
      <line x1="330" y1="52" x2="340" y2="52" stroke="#a0f" strokeWidth="1" opacity="0.2" />
      <line x1="348" y1="52" x2="355" y2="52" stroke="#a0f" strokeWidth="1" opacity="0.12" />
      <line x1="362" y1="52" x2="367" y2="52" stroke="#a0f" strokeWidth="1" opacity="0.07" />
      {/* Ghost grid beacon */}
      <circle cx="300" cy="52" r="20" fill="none" stroke="#a0f" strokeWidth="0.5" opacity="0.12" />
      <circle cx="300" cy="52" r="30" fill="none" stroke="#a0f" strokeWidth="0.5" opacity="0.06" />
      {/* Destination ghost dot */}
      <circle cx="420" cy="52" r="3" fill="#a0f" opacity="0.15" />
      <circle cx="420" cy="52" r="8" fill="none" stroke="#a0f" strokeWidth="0.5" opacity="0.1" strokeDasharray="2 2" />
      {/* Label */}
      <text x="300" y="96" textAnchor="middle" fontFamily="'Courier New', monospace" fontSize="9" letterSpacing="2" fill="#555">HOPPER DRONE</text>
    </svg>
  );
}

/* ── Styles ── */

const titleStyle: React.CSSProperties = {
  color: '#185',
  fontSize: 36,
  fontWeight: 'bold',
  letterSpacing: 6,
  marginTop: 0,
  marginBottom: 20,
  whiteSpace: 'nowrap',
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
