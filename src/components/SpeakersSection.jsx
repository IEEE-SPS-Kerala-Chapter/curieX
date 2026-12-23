import { useState } from 'react';
import { BrandText } from './CuriexLogo.jsx';
import { SPEAKER_CATEGORIES, SPEAKERS_LIST } from '../data/eventData.js';

/**
 * Intentional pixel-mosaic silhouette inspired by beachhack.in's teaser aesthetic —
 * replaces muddy CSS blur boxes with crisp, deliberate geometric halftone portraits.
 */
function PixelMosaicPortrait({ seed = 0 }) {
  // 8x8 stylized head-and-shoulders pixel silhouette
  const mask = [
    [0, 0, 1, 2, 2, 1, 0, 0],
    [0, 1, 2, 3, 3, 2, 1, 0],
    [0, 1, 2, 3, 3, 2, 1, 0],
    [0, 0, 1, 2, 2, 1, 0, 0],
    [0, 1, 2, 2, 2, 2, 1, 0],
    [1, 2, 3, 2, 2, 3, 2, 1],
    [1, 2, 2, 1, 1, 2, 2, 1],
    [1, 1, 1, 1, 1, 1, 1, 1],
  ];
  const fills = [
    'transparent',
    'rgba(223, 182, 100, 0.16)',
    'rgba(223, 182, 100, 0.34)',
    seed % 2 === 0 ? 'rgba(181, 46, 78, 0.65)' : 'rgba(244, 216, 147, 0.56)',
  ];

  return (
    <svg viewBox="0 0 80 80" className="speaker-mosaic-svg" aria-hidden="true">
      {mask.map((row, r) =>
        row.map((val, c) =>
          val > 0 ? (
            <rect
              key={`${r}-${c}`}
              x={c * 10 + 1}
              y={r * 10 + 1}
              width="8"
              height="8"
              rx="1.5"
              fill={fills[val]}
            />
          ) : null
        )
      )}
    </svg>
  );
}

/**
 * Curated showcase separating Confirmed Voices prominently at top from a sleek,
 * uncluttered Upcoming Reveals pixel-mosaic strip below.
 */
export default function SpeakersSection() {
  const [activeCategory, setActiveCategory] = useState('all');

  const visibleSpeakers =
    activeCategory === 'all'
      ? SPEAKERS_LIST
      : SPEAKERS_LIST.filter((person) => person.category === activeCategory);

  const confirmedVoices = visibleSpeakers.filter((p) => !p.isPlaceholder);
  const upcomingVoices = visibleSpeakers.filter((p) => p.isPlaceholder);

  return (
    <section id="speakers" className="section section--sheet section--speakers" aria-labelledby="speakers-heading">
      <div className="container">
        <header className="section-header section-header--center reveal-header">
          <p className="eyebrow eyebrow--gold">V / ORACLES, PANELISTS &amp; MENTORS</p>
          <h2 id="speakers-heading" className="section-title section-title--editorial">
            Oracles, panelists &amp; <em>mentors.</em>
          </h2>
          <p className="section-subtitle">
            Confirmed guest voices, community energizers, and WeSat mentoring circles — with LOUD panelists and Agentic AI workshop leads unveiling soon.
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

        {/* CONFIRMED VOICES — Crisp, Confident 3-Up Showcase */}
        {confirmedVoices.length > 0 && (
          <div className="speakers-confirmed-grid" aria-live="polite" key={`conf-${activeCategory}`}>
            {confirmedVoices.map((person, idx) => (
              <article
                key={person.id}
                className="speaker-confirmed-card panel-enter"
                style={{ animationDelay: `${idx * 65}ms` }}
              >
                <div className="speaker-confirmed-card__visual">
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
                    <div className="speaker-crest-stage" aria-hidden="true">
                      <svg viewBox="0 0 220 140" className="speaker-crest-bg">
                        <defs>
                          <pattern id={`spk-dots-${person.id}`} width="12" height="12" patternUnits="userSpaceOnUse">
                            <circle cx="6" cy="6" r="1.4" fill="rgba(244,216,147,0.22)" />
                          </pattern>
                        </defs>
                        <rect width="220" height="140" fill={`url(#spk-dots-${person.id})`} />
                        <circle cx="110" cy="70" r="44" fill="rgba(127,18,45,0.34)" stroke="rgba(223,182,100,0.52)" strokeWidth="1.2" />
                        <circle cx="110" cy="70" r="54" fill="none" stroke="rgba(223,182,100,0.22)" strokeWidth="1" strokeDasharray="3 5" />
                      </svg>
                      <span className="speaker-crest-monogram">{person.initials}</span>
                    </div>
                  )}
                  <span className="speaker-cat-pill">{person.categoryLabel}</span>
                </div>

                <div className="speaker-confirmed-card__body">
                  <h3>{person.name}</h3>
                  <p className="speaker-role">{person.role}</p>
                  <p className="speaker-org"><BrandText text={person.org} /></p>
                  <div className="speaker-session-box">
                    <span className="speaker-session-label">Session</span>
                    <p className="speaker-session-title">{person.sessionTitle}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* UPCOMING REVEALS — Clean Pixel-Mosaic Ledger Strip */}
        {upcomingVoices.length > 0 && (
          <div className="speakers-upcoming-panel reveal-card" aria-label="Upcoming speaker reveals">
            <div className="speakers-upcoming-panel__head">
              <div>
                <span className="speakers-upcoming-kicker">UNVEILING SOON</span>
                <h3>More voices joining the <em>Agora.</em></h3>
              </div>
              <span className="speakers-upcoming-count">
                {String(upcomingVoices.length).padStart(2, '0')} REVEALS PENDING
              </span>
            </div>

            <ul className="speakers-upcoming-list">
              {upcomingVoices.map((person, idx) => (
                <li key={person.id} className="speaker-reveal-row">
                  <div className="speaker-reveal-row__avatar">
                    <PixelMosaicPortrait seed={idx} />
                  </div>
                  <div className="speaker-reveal-row__info">
                    <span className="speaker-reveal-row__cat">{person.categoryLabel}</span>
                    <strong>{person.sessionTitle}</strong>
                    <span className="speaker-reveal-row__org"><BrandText text={person.org} /></span>
                  </div>
                  <span className="speaker-reveal-row__badge">Revealing Soon</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
