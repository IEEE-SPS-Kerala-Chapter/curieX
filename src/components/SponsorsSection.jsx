import EntityLogo from './EntityLogo.jsx';
import { SPONSOR_TIERS } from '../data/eventData.js';

/**
 * Sponsorships & Collaborations showcase with organizing chapter collaborators,
 * tiered sponsorship slots, and an inquiry CTA banner.
 */
export default function SponsorsSection() {
  return (
    <section id="sponsors" className="section section--sponsors" aria-labelledby="sponsors-heading">
      <div className="container">
        <header className="section-header reveal-header">
          <p className="eyebrow">VIII / PATRONS &amp; ALLIANCES</p>
          <h2 id="sponsors-heading" className="section-title">
            Sponsorships &amp; Collaborations
          </h2>
          <p className="section-subtitle">
            Backed by IEEE Signal Processing Society leadership and open to industry patrons, research labs, and community allies empowering women engineers.
          </p>
        </header>

        <div className="sponsors-tiers">
          {SPONSOR_TIERS.map((tier) => (
            <div key={tier.id} className="sponsor-tier-block">
              <div className="sponsor-tier-head reveal-header">
                <h3 className="sponsor-tier-title">{tier.tierLabel}</h3>
                <p className="sponsor-tier-desc">{tier.description}</p>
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
                      className={`sponsor-card reveal-card ${isPlaceholder ? 'sponsor-card--open coming-soon-wrap' : ''}`}
                      style={{ '--card-idx': idx }}
                      aria-label={isPlaceholder ? `${item.name} — Coming Soon` : item.name}
                    >
                      <div className={isPlaceholder ? 'sponsor-card__inner coming-soon-blur' : 'sponsor-card__inner'} aria-hidden={isPlaceholder ? 'true' : undefined}>
                        <EntityLogo entity={item} compact />
                        <div className="sponsor-card__meta">
                          <strong className="sponsor-card__name">{item.name}</strong>
                          <span className="sponsor-card__role">{item.role}</span>
                        </div>
                      </div>
                      {isPlaceholder && (
                        <div className="coming-soon-veil">
                          <span className="coming-soon-badge">Coming Soon</span>
                        </div>
                      )}
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <aside className="sponsor-cta-banner reveal-card" aria-label="Sponsorship inquiry">
          <div className="sponsor-cta-banner__copy">
            <p className="eyebrow eyebrow--gold">PARTNER WITH CURIΣX</p>
            <h3>Support Women Engineers Building Real-World Solutions</h3>
            <p className="body-copy">
              Partner with IEEE SPS Kerala Chapter, WISP, and IEEE SPS SBC RIT through Buildathon track sponsorships, hardware kits, cloud credits, mentorship, or community outreach.
            </p>
          </div>
          <div className="sponsor-cta-banner__actions">
            <a
              href="mailto:ieeespskerala@gmail.com?subject=CurieX%20Sponsorship%20%26%20Collaboration%20Inquiry"
              className="btn btn--primary"
            >
              Become a Sponsor
            </a>
            <a
              href="mailto:ieeespskerala@gmail.com?subject=CurieX%20Sponsorship%20Brochure%20Request"
              className="btn btn--secondary"
            >
              Request Prospectus
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}
