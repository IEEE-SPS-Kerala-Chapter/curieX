import { useState } from 'react';
import { SPEAKER_CATEGORIES, SPEAKERS_LIST } from '../data/eventData.js';

/**
 * Filterable showcase of Talk Session speakers, Panel Discussion members,
 * Agentic AI Workshop leads, and Buildathon mentors.
 */
export default function SpeakersSection() {
  const [activeCategory, setActiveCategory] = useState('all');

  const visibleSpeakers =
    activeCategory === 'all'
      ? SPEAKERS_LIST
      : SPEAKERS_LIST.filter((person) => person.category === activeCategory);

  return (
    <section id="speakers" className="section section--speakers" aria-labelledby="speakers-heading">
      <div className="container">
        <header className="section-header reveal-header">
          <p className="eyebrow">VII / ORACLES, PANELISTS &amp; MENTORS</p>
          <h2 id="speakers-heading" className="section-title">
            Speakers, Panelists &amp; Agentic Workshop Leads
          </h2>
          <p className="section-subtitle">
            Learn from pioneering researchers, industry signal-processing architects, panel voices, Agentic AI workshop facilitators, and dedicated Buildathon mentors.
          </p>
        </header>

        <div className="speakers-filter-bar reveal-card" role="group" aria-label="Filter speakers by session type">
          {SPEAKER_CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                className={`chip ${isSelected ? 'is-active' : ''}`}
                aria-pressed={isSelected}
                onClick={() => setActiveCategory(cat.id)}
              >
                {isSelected && <span className="chip-beacon" aria-hidden="true"></span>}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        <div className="speakers-grid" aria-live="polite" key={activeCategory}>
          {visibleSpeakers.map((person, idx) => (
            <article
              key={person.id}
              className={`speaker-card panel-enter ${person.isPlaceholder ? 'speaker-card--coming-soon coming-soon-wrap' : ''}`}
              style={{ animationDelay: `${Math.min(idx, 5) * 60}ms` }}
            >
              <div className="speaker-portrait-wrap">
                {person.photo ? (
                  <img
                    src={person.photo}
                    alt={`${person.name} — ${person.role}`}
                    className="speaker-portrait-img"
                    width="320"
                    height="320"
                    loading="lazy"
                  />
                ) : (
                  <div className="speaker-portrait-placeholder" aria-hidden="true">
                    <div className="coming-soon-blur speaker-portrait-blur">
                      <svg viewBox="0 0 180 180" className="speaker-placeholder-svg">
                        <defs>
                          <radialGradient id={`grad-${person.id}`} cx="50%" cy="35%" r="65%">
                            <stop offset="0%" stopColor="rgba(127, 18, 45, 0.55)" />
                            <stop offset="65%" stopColor="rgba(38, 13, 22, 0.9)" />
                            <stop offset="100%" stopColor="rgba(12, 12, 12, 0.98)" />
                          </radialGradient>
                        </defs>
                        <rect width="180" height="180" fill={`url(#grad-${person.id})`} />
                        <path
                          d="M36 170 V78 A54 54 0 0 1 144 78 V170"
                          fill="none"
                          stroke="rgba(184, 138, 59, 0.42)"
                          strokeWidth="1.2"
                        />
                        <circle
                          cx="90"
                          cy="66"
                          r="24"
                          fill="rgba(195, 179, 173, 0.08)"
                          stroke="rgba(195, 179, 173, 0.28)"
                          strokeWidth="1.1"
                        />
                        <path
                          d="M48 158 C52 122, 128 122, 132 158"
                          fill="rgba(195, 179, 173, 0.06)"
                          stroke="rgba(195, 179, 173, 0.22)"
                          strokeWidth="1.1"
                        />
                      </svg>
                      <span className="speaker-initials">{person.initials}</span>
                    </div>
                    {!person.isPlaceholder && (
                      <div className="coming-soon-veil">
                        <span className="coming-soon-badge coming-soon-badge--subtle">Coming Soon</span>
                      </div>
                    )}
                  </div>
                )}
                <span className="speaker-cat-pill">{person.categoryLabel}</span>
              </div>

              <div
                className={`speaker-card__content ${person.isPlaceholder ? 'coming-soon-blur' : ''}`}
                aria-hidden={person.isPlaceholder ? 'true' : undefined}
              >
                <h3>{person.name}</h3>
                <p className="speaker-role">{person.role}</p>
                <p className="speaker-org">{person.org}</p>
                <div className="speaker-session-box">
                  <span className="speaker-session-label">Session / Track</span>
                  <p className="speaker-session-title">{person.sessionTitle}</p>
                </div>
              </div>

              {person.isPlaceholder && (
                <div className="coming-soon-veil coming-soon-veil--card">
                  <span className="coming-soon-badge">Coming Soon</span>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
