import CuriexLogo, { BrandText } from './CuriexLogo.jsx';
import EntityLogo from './EntityLogo.jsx';
import { SPONSOR_TIERS } from '../data/eventData.js';

/**
 * Editorial Sponsorships & Collaborations ledger continuing seamlessly on CURIE X's
 * Warm Marble Alabaster light editorial band (matching BeachHack's Venue -> Sponsors rhythm).
 */
export default function SponsorsSection() {
  return (
    <section id="sponsors" className="section section--marble section--sponsors" aria-labelledby="sponsors-heading">
      <div className="container">
        <header className="section-header section-header--center reveal-header">
          <p className="eyebrow eyebrow--wine">VI / PATRONS &amp; ALLIANCES</p>
          <h2 id="sponsors-heading" className="section-title section-title--editorial section-title--marble">
            Backed by <em>the best.</em>
          </h2>
          <p className="section-subtitle section-subtitle--marble">
            Anchored by IEEE Signal Processing Society leadership and open to visionary industry patrons, research labs, and community allies empowering women engineers.
          </p>
        </header>

        <ul className="sponsor-ledger sponsor-ledger--marble">
          {SPONSOR_TIERS.map((tier, tierIdx) => (
            <li key={tier.id} className="sponsor-ledger-row reveal-card" style={{ '--card-idx': tierIdx }}>
              <div className="sponsor-ledger-row__aside">
                <span className="sponsor-ledger-row__index">{String(tierIdx + 1).padStart(2, '0')}</span>
                <h3 className="sponsor-tier-title">{tier.tierLabel}</h3>
                <p className="sponsor-tier-desc"><BrandText text={tier.description} /></p>
              </div>

              <div className={`sponsor-grid sponsor-grid--${tier.id}`}>
                {tier.items.map((item, idx) => {
                  const isExternal = item.href?.startsWith('http');
                  const isPlaceholder = item.logoType === 'placeholder';
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className={`sponsor-card sponsor-card--marble ${isPlaceholder ? 'sponsor-card--open sponsor-card--mosaic' : 'sponsor-card--logo-only sponsor-card--crest-plate'}`}
                      style={{ '--card-idx': idx }}
                      title={isPlaceholder ? undefined : `${item.name} — ${item.role}`}
                      aria-label={isPlaceholder ? `${item.name} — Coming Soon` : `${item.name} — ${item.role}`}
                    >
                      {isPlaceholder ? (
                        <div className="sponsor-mosaic-slot">
                          <span className="sponsor-mosaic-mono" aria-hidden="true">{item.monogram}</span>
                          <span className="sponsor-mosaic-pill">Coming Soon</span>
                        </div>
                      ) : (
                        <div className="sponsor-card__inner">
                          <EntityLogo entity={item} compact={false} />
                        </div>
                      )}
                    </a>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>

        <aside className="sponsor-cta-banner sponsor-cta-banner--marble reveal-card" aria-label="Sponsorship inquiry">
          <div className="sponsor-cta-banner__copy">
            <p className="eyebrow eyebrow--gold">PARTNER WITH <CuriexLogo variant="inline" ariaLabel="CURIE X" /></p>
            <h3>Put your emblem under the <em>Aegis.</em></h3>
            <p className="body-copy">
              Partner with IEEE SPS Kerala Chapter, WISP, and IEEE SPS SBC RIT through Buildathon track sponsorships, hardware kits, cloud credits, mentorship, or community outreach.
            </p>
          </div>
          <div className="sponsor-cta-banner__actions">
            <a
              href="mailto:ieeespskerala@gmail.com?subject=CurieX%20Sponsorship%20%26%20Collaboration%20Inquiry"
              className="btn btn--pearl"
            >
              <span>Become a Sponsor</span>
              <span className="btn__disc" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                  <path d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </a>
            <a
              href="mailto:ieeespskerala@gmail.com?subject=CurieX%20Sponsorship%20Brochure%20Request"
              className="btn btn--ghost-light"
            >
              Request Prospectus
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}
