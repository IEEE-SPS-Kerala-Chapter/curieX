import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { WOMEN_TRACKS } from '../data/eventData.js';

const TrackHologramCanvas = lazy(() => import('./TrackHologramCanvas.jsx'));

/**
 * Defers importing and generating each 3D point-cloud hologram canvas
 * until its dossier folder scrolls within 420px of the viewport.
 */
function LazyHologramStage({ trackId, theme, holoLabel }) {
  const hostRef = useRef(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || shouldMount) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setShouldMount(true);
      return undefined;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldMount(true);
          obs.disconnect();
        }
      },
      { rootMargin: '420px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [shouldMount]);

  return (
    <div ref={hostRef} className="dossier-folder__art-panel">
      <span className="dossier-art-label" aria-hidden="true">{holoLabel}</span>
      {shouldMount && (
        <Suspense fallback={null}>
          <TrackHologramCanvas trackId={trackId} theme={theme} />
        </Suspense>
      )}
    </div>
  );
}

/**
 * Distinct Minerva jewel palettes & topic-specific 3D hologram descriptors
 * for the five stacking dossier folders.
 */
const FOLDER_THEMES = [
  { theme: 'crimson', tabOffset: '0%', holoLabel: '3D HOLOGRAM · HEART & ECG BIOSIGNAL' },
  { theme: 'obsidian', tabOffset: '18%', holoLabel: '3D HOLOGRAM · AEGIS SHIELD & SOS RADAR' },
  { theme: 'gold', tabOffset: '36%', holoLabel: '3D HOLOGRAM · SCALES OF EQUITY' },
  { theme: 'marble', tabOffset: '54%', holoLabel: '3D HOLOGRAM · SERENITY LOTUS' },
  { theme: 'plum', tabOffset: '72%', holoLabel: '3D HOLOGRAM · SIGNAL TOWER & GLOBE' },
];

/**
 * Scroll-stacking Minerva Dossier Folder Deck for CURIE X's Five Women's Impact Tracks.
 * Each folder pairs clean editorial copy at the top with a live rotating 3D dot-matrix
 * topic hologram directly underneath.
 */
export default function TracksFolderDeck({ onRegisterTrack }) {
  return (
    <section id="tracks" className="section section--sheet section--tracks-deck" aria-labelledby="tracks-heading">
      <div className="container">
        <header className="section-header section-header--center reveal-header">
          <p className="eyebrow eyebrow--gold">III / THE FIVE WOMEN’S IMPACT TRACKS</p>
          <h2 id="tracks-heading" className="section-title section-title--editorial">
            Five tracks for <em>women.</em>
          </h2>
          <p className="section-subtitle">
            Scroll through the five Athena dossiers. Every Buildathon squad chooses one critical women-focused domain — final briefs unveil at kickoff.
          </p>
        </header>

        <div className="dossier-deck" role="list" aria-label="Five Women's Impact Tracks">
          {WOMEN_TRACKS.map((track, idx) => {
            const meta = FOLDER_THEMES[idx % FOLDER_THEMES.length];
            return (
              <article
                key={track.id}
                role="listitem"
                className={`dossier-folder dossier-folder--${meta.theme}`}
                style={{ '--folder-idx': idx, '--tab-offset': meta.tabOffset }}
              >
                {/* Physical top folder tab */}
                <div className="dossier-folder__tab-row" aria-hidden="true">
                  <div className="dossier-folder__tab">
                    <span className="dossier-folder__tab-code">{track.numeral}</span>
                  </div>
                </div>

                {/* Folder body: clean editorial header row + 3D dot hologram stage directly beneath */}
                <div className="dossier-folder__body">
                  <div className="dossier-folder__top">
                    <div className="dossier-folder__copy">
                      <h3 className="dossier-folder__title">{track.title}</h3>
                      <p className="dossier-folder__summary">{track.summary}</p>
                    </div>

                    <div className="dossier-folder__foot">
                      <button
                        type="button"
                        className="dossier-folder__cta"
                        onClick={() => onRegisterTrack?.(track.id)}
                      >
                        <span>Register for {track.numeral}</span>
                        <span className="dossier-folder__cta-disc" aria-hidden="true">
                          <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                            <path
                              d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      </button>
                    </div>
                  </div>

                  <LazyHologramStage trackId={track.id} theme={meta.theme} holoLabel={meta.holoLabel} />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
