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
 * Distinct jewel palettes & topic-specific 3D hologram descriptors
 * for the three stacking Buildathon track folders (SHIELD, VITALIS, NOVA).
 */
const FOLDER_THEMES = [
  { theme: 'crimson', tabOffset: '0%', holoLabel: '3D HOLOGRAM · SHIELD & SOS RADAR' },
  { theme: 'obsidian', tabOffset: '33%', holoLabel: '3D HOLOGRAM · VITALIS HEART & ECG' },
  { theme: 'gold', tabOffset: '66%', holoLabel: '3D HOLOGRAM · INCLUSION & OPPORTUNITY' },
];

/**
 * Scroll-stacking Dossier Folder Deck for CURIE X's Three Buildathon Tracks
 * (SHIELD, VITALIS, NOVA), pairing track scope and example areas with a live 3D hologram.
 */
export default function TracksFolderDeck({ onRegisterTrack }) {
  return (
    <section id="tracks" className="section section--sheet section--tracks-deck" aria-labelledby="tracks-heading">
      <div className="container">
        <header className="section-header section-header--center reveal-header">
          <h2 id="tracks-heading" className="section-title section-title--editorial">
            Three tracks for <em>women.</em>
          </h2>
        </header>

        <div className="dossier-deck" role="list" aria-label="CURIE X Buildathon Tracks">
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

                {/* Folder body: editorial copy + example areas + 3D dot hologram stage */}
                <div className="dossier-folder__body">
                  <div className="dossier-folder__top">
                    <div className="dossier-folder__copy">
                      <h3 className="dossier-folder__title">{track.title}</h3>
                      <p className="dossier-folder__summary">{track.summary}</p>
                      {track.tags?.length > 0 && (
                        <ul className="dossier-folder__tags" aria-label={`${track.shortCode} example areas`}>
                          {track.tags.map((tag) => (
                            <li key={tag}>{tag}</li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="dossier-folder__foot">
                      <button
                        type="button"
                        className="dossier-folder__cta"
                        onClick={() => onRegisterTrack?.(track.id)}
                      >
                        <span>Register for {track.shortCode || track.numeral}</span>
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

        <p className="dossier-deck__release-note">
          Problem statement release date and selection process will be confirmed by the organisers.
        </p>
      </div>
    </section>
  );
}
