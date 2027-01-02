import CuriexLogo from './CuriexLogo.jsx';

/**
 * Visual-First 12-column Bento Showcase ("The Curie X experience.")
 * Inspired by isometric technical blueprint line-art cards with crisp 1.3px strokes,
 * a single luminous antique-gold / crimson accent pop per tile, and subtle hover-assemble motion.
 */
const TOP_TILES = [
  {
    id: 'buildathon',
    span: 'span-7',
    accent: 'crimson',
    stat: 'INNOVATE · 24 HRS',
    title: 'Build Together',
    caption: 'Collaborate in an overnight 24-hour Buildathon to turn ideas into working prototypes with mentors.',
    visual: (
      <svg viewBox="0 0 420 156" className="pack-art pack-art--wide pack-iso" aria-hidden="true">
        {/* Isometric ground grid */}
        <g stroke="rgba(244,216,147,0.16)" strokeWidth="1" fill="none">
          <path d="M40 112 L210 144 L380 112 L210 80 Z" />
          <path d="M125 96 L295 128 M125 128 L295 96" strokeDasharray="3 5" />
        </g>
        {/* Isometric Buildathon Kit Box (Open Lid + Glowing Signal Core) */}
        <g className="iso-base" stroke="#F2E7E1" strokeWidth="1.35" strokeLinejoin="round" fill="none">
          {/* Box bottom faces */}
          <path d="M148 82 L210 108 L272 82 L272 116 L210 142 L148 116 Z" fill="rgba(16,6,10,0.62)" />
          <path d="M210 108 V142" />
          {/* Open flaps */}
          <path d="M148 82 L120 68 L182 42 L210 56" fill="rgba(242,231,225,0.04)" />
          <path d="M272 82 L300 68 L238 42 L210 56" fill="rgba(242,231,225,0.04)" />
          <path d="M148 82 L210 56 L272 82" />
        </g>
        {/* Floating Aegis Core (lifts gently on hover) */}
        <g className="iso-float">
          <path
            d="M192 34 H228 V60 C228 74 218 83 210 88 C202 83 192 74 192 60 Z"
            fill="rgba(223,182,100,0.22)"
            stroke="#F4D893"
            strokeWidth="1.75"
          />
          <path d="M210 42 V78 M200 58 H220" stroke="#FFF0C4" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="210" cy="58" r="3.4" fill="#F4D893" />
        </g>
        {/* Side oscilloscope trace echoes */}
        <path
          d="M28 76 Q 60 52, 86 76 T 134 76"
          fill="none"
          stroke="rgba(244,216,147,0.52)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M286 76 Q 314 100, 342 76 T 392 76"
          fill="none"
          stroke="rgba(244,216,147,0.52)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: 'cohort',
    span: 'span-5',
    accent: 'gold-rim',
    stat: 'GET INSPIRED',
    title: 'Learn from Women in Tech',
    caption: 'Hear pioneering women share their journeys, experiences, and insights.',
    visual: (
      <svg viewBox="0 0 280 156" className="pack-art pack-art--wide pack-iso" aria-hidden="true">
        {/* Isometric Delegate Pass + Badge Lanyard */}
        <g className="iso-base" stroke="#F2E7E1" strokeWidth="1.3" strokeLinejoin="round" fill="none">
          <path d="M62 84 L154 44 L218 72 L126 112 Z" fill="rgba(20,10,14,0.8)" />
          <path d="M62 84 V90 L126 118 L218 78 V72" fill="rgba(127,18,45,0.38)" />
          <line x1="94" y1="78" x2="148" y2="55" stroke="rgba(242,231,225,0.45)" />
          <line x1="106" y1="86" x2="150" y2="67" stroke="rgba(242,231,225,0.3)" />
        </g>
        {/* Glowing Gold Seal Stamp (floats on hover) */}
        <g className="iso-float">
          <ellipse cx="164" cy="76" rx="22" ry="12" fill="rgba(223,182,100,0.28)" stroke="#F4D893" strokeWidth="1.6" />
          <text
            x="164"
            y="80"
            textAnchor="middle"
            fill="#FFF0C4"
            fontFamily="JetBrains Mono, monospace"
            fontSize="9.5"
            fontWeight="600"
            letterSpacing="0.8"
          >
            100%
          </text>
        </g>
        <path d="M108 42 C122 26, 152 24, 168 38" fill="none" stroke="#DFB664" strokeWidth="1.35" strokeDasharray="3 4" />
      </svg>
    ),
  },
];

const MID_TILES = [
  {
    id: 'agentic',
    stat: 'EXPERIMENT · 3 HRS',
    title: 'Try Agentic AI',
    caption: 'Three-hour hands-on workshop introducing Agentic AI and intelligent systems.',
    visual: (
      <svg viewBox="0 0 220 116" className="pack-art pack-iso" aria-hidden="true">
        {/* Isometric neural cube assembly */}
        <g className="iso-base" stroke="#F2E7E1" strokeWidth="1.25" strokeLinejoin="round" fill="none">
          <path d="M64 66 L110 88 L156 66 L110 44 Z" fill="rgba(242,231,225,0.05)" />
          <path d="M64 66 V84 L110 106 L156 84 V66" />
          <path d="M110 88 V106" />
        </g>
        {/* Floating upper processor cube */}
        <g className="iso-float">
          <path d="M78 36 L110 52 L142 36 L110 20 Z" fill="rgba(223,182,100,0.24)" stroke="#F4D893" strokeWidth="1.5" />
          <path d="M78 36 V52 L110 68 L142 52 V36" fill="rgba(127,18,45,0.52)" stroke="#F4D893" strokeWidth="1.4" />
          <path d="M110 52 V68" stroke="#FFF0C4" strokeWidth="1.3" />
          <circle cx="110" cy="36" r="3.5" fill="#FFF0C4" className="pack-pulse-dot" />
        </g>
      </svg>
    ),
  },
  {
    id: 'sps-intro',
    stat: 'EXPLORE · DSP',
    title: 'Discover Signal Processing',
    caption: 'Learn Signal Processing fundamentals and real-world signal applications.',
    visual: (
      <svg viewBox="0 0 220 116" className="pack-art pack-art--spectrum pack-iso" aria-hidden="true">
        {/* Isometric oscilloscope base deck */}
        <path d="M24 88 L110 108 L196 88 L110 68 Z" fill="rgba(242,231,225,0.04)" stroke="rgba(242,231,225,0.32)" strokeWidth="1.15" />
        {/* 11 Crisp spectral bars rising from baseline */}
        {[42, 56, 70, 84, 98, 112, 126, 140, 154, 168, 182].map((x, idx) => {
          const hs = [18, 30, 46, 36, 62, 74, 58, 44, 54, 34, 22];
          const h = hs[idx];
          const peak = idx >= 4 && idx <= 6;
          return (
            <rect
              key={x}
              x={x - 3.5}
              y={88 - h}
              width="7"
              height={h}
              rx="3"
              fill={peak ? '#DFB664' : 'rgba(242,231,225,0.22)'}
              stroke={peak ? '#FFF0C4' : 'rgba(242,231,225,0.45)'}
              strokeWidth="0.9"
            />
          );
        })}
      </svg>
    ),
  },
  {
    id: 'mentors',
    stat: 'CONNECT',
    title: 'Meet, Discuss & Mentors',
    caption: 'Women entrepreneurs panel and mentoring circles on careers and opportunities.',
    visual: (
      <svg viewBox="0 0 220 116" className="pack-art pack-iso" aria-hidden="true">
        {/* Isometric mentoring round table blueprint */}
        <g className="iso-base" stroke="#F2E7E1" strokeWidth="1.25" fill="none">
          <ellipse cx="110" cy="64" rx="48" ry="20" fill="rgba(16,6,10,0.48)" />
          <path d="M62 64 V71 A48 20 0 0 0 158 71 V64" />
          <line x1="110" y1="84" x2="110" y2="100" />
          <ellipse cx="110" cy="100" rx="18" ry="6" />
          {/* 4 surrounding seat cylinders */}
          <ellipse cx="42" cy="72" rx="10" ry="4.5" />
          <ellipse cx="178" cy="72" rx="10" ry="4.5" />
          <ellipse cx="64" cy="94" rx="10" ry="4.5" />
          <ellipse cx="156" cy="94" rx="10" ry="4.5" />
        </g>
        {/* Glowing blueprint prototype floating above table */}
        <g className="iso-float">
          <path d="M92 34 L110 42 L128 34 L110 26 Z" fill="rgba(223,182,100,0.34)" stroke="#F4D893" strokeWidth="1.4" />
          <path d="M92 34 V48 L110 56 L128 48 V34" fill="rgba(127,18,45,0.55)" stroke="#F4D893" strokeWidth="1.3" />
          <circle cx="110" cy="34" r="3" fill="#FFF0C4" className="pack-pulse-dot" />
        </g>
      </svg>
    ),
  },
];

const BOTTOM_TILES = [
  {
    id: 'campfire',
    stat: 'NIGHT 1',
    title: 'Campfire & Denoise',
    caption: 'Dinner, campfire session & midnight Signal Processing game.',
    visual: (
      <svg viewBox="0 0 132 92" className="pack-art pack-art--compact pack-iso" aria-hidden="true">
        {/* Isometric stone fire ring + crossed logs */}
        <g stroke="#F2E7E1" strokeWidth="1.2" fill="none">
          <ellipse cx="66" cy="70" rx="34" ry="12" strokeDasharray="6 4" stroke="rgba(242,231,225,0.55)" />
          <path d="M46 66 L86 74 M86 66 L46 74" strokeWidth="2.4" strokeLinecap="round" stroke="rgba(242,231,225,0.68)" />
        </g>
        <g className="iso-float">
          <path
            d="M66 14 C80 30, 86 44, 81 58 C78 66, 72 69, 66 69 C60 69, 54 66, 51 58 C46 44, 52 30, 66 14 Z"
            fill="rgba(127,18,45,0.78)"
            stroke="#F4D893"
            strokeWidth="1.5"
          />
          <path
            d="M66 36 C71 44, 74 52, 71 58 C69 62, 68 64, 66 64 C64 64, 63 62, 61 58 C58 52, 61 44, 66 36 Z"
            fill="#F4D893"
          />
        </g>
      </svg>
    ),
  },
  {
    id: 'meals',
    stat: '50 SEATS',
    title: 'Women-Only Conclave',
    caption: 'Supportive peer learning, collaboration & full event refreshments.',
    visual: (
      <svg viewBox="0 0 132 92" className="pack-art pack-art--compact pack-iso" aria-hidden="true">
        {/* Isometric stacked 3-tier tiffin vessel + steaming tea tumbler */}
        <g stroke="#F2E7E1" strokeWidth="1.25" fill="none">
          <path d="M40 34 V68 A18 7 0 0 0 76 68 V34" fill="rgba(20,8,12,0.55)" />
          <ellipse cx="58" cy="34" rx="18" ry="7" fill="rgba(223,182,100,0.32)" stroke="#F4D893" strokeWidth="1.5" />
          <path d="M40 46 A18 7 0 0 0 76 46 M40 58 A18 7 0 0 0 76 58" stroke="rgba(242,231,225,0.55)" />
          {/* Handle arch */}
          <path d="M44 32 V22 A14 8 0 0 1 72 22 V32" stroke="rgba(242,231,225,0.7)" />
          {/* Tea tumbler */}
          <path d="M88 54 L91 74 A8 3 0 0 0 107 74 L110 54" />
          <ellipse cx="99" cy="54" rx="11" ry="3.5" fill="rgba(127,18,45,0.65)" stroke="#F4D893" />
          <path d="M96 46 C96 41, 100 40, 100 35 M103 47 C103 42, 106 41, 106 37" stroke="#F4D893" strokeLinecap="round" />
        </g>
      </svg>
    ),
  },
];

export default function ExperiencePackSection({ onRegister }) {
  return (
    <section id="experience" className="section section--sheet section--pack" aria-labelledby="pack-heading">
      <div className="container">
        <header className="section-header section-header--center reveal-header">
          <h2 id="pack-heading" className="section-title section-title--editorial">
            The <CuriexLogo variant="inline" ariaLabel="CURIE X" /> <em>experience.</em>
          </h2>
          <p className="section-subtitle">
            A two-day experience built around five connected opportunities.
          </p>
        </header>

        <div className="pack-bento" aria-label="What every CURIE X delegate experiences">
          {TOP_TILES.map((tile) => (
            <article key={tile.id} className={`pack-card pack-card--${tile.span} pack-card--${tile.accent}`}>
              <div className="pack-card__topbar">
                <span className="pack-stat-pill">{tile.stat}</span>
              </div>
              <div className="pack-card__canvas">{tile.visual}</div>
              <div className="pack-card__caption">
                <h3>{tile.title}</h3>
                <p>{tile.caption}</p>
              </div>
            </article>
          ))}

          {MID_TILES.map((tile, idx) => (
            <article
              key={tile.id}
              className={`pack-card pack-card--span-4 ${idx === 2 ? 'pack-card--wine' : 'pack-card--obsidian'}`}
            >
              <div className="pack-card__topbar">
                <span className="pack-stat-pill">{tile.stat}</span>
              </div>
              <div className="pack-card__canvas">{tile.visual}</div>
              <div className="pack-card__caption">
                <h3>{tile.title}</h3>
                <p>{tile.caption}</p>
              </div>
            </article>
          ))}

          {BOTTOM_TILES.map((tile) => (
            <article key={tile.id} className="pack-card pack-card--span-6 pack-card--horizontal pack-card--obsidian">
              <div className="pack-card__side-art">{tile.visual}</div>
              <div className="pack-card__caption">
                <span className="pack-stat-pill">{tile.stat}</span>
                <h3>{tile.title}</h3>
                <p>{tile.caption}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="pack-footer-cta">
          <p className="pack-footer-note">21–22 February 2027 · RIT Kottayam · 50 Seats</p>
          <button type="button" className="btn btn--primary" onClick={onRegister}>
            <span>Register for CURIE X</span>
            <span className="btn__disc" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
