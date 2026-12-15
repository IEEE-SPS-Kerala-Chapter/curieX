import {
  EVENT_CONTACT,
  EVENT_PRIZES,
  EVENT_REGISTRATION,
  EVENT_RULES,
  EVENT_RULES_NOTE,
} from '../data/eventData.js';

/**
 * Combined Prizes, Rules & Event Contact section merging organiser data from `src/content/curiex.js`
 * into the Minerva editorial visual system.
 */
export default function RulesAndContactSection() {
  const cleanTel = EVENT_CONTACT.phone ? EVENT_CONTACT.phone.replace(/\s+/g, '') : '';

  return (
    <section id="contact" className="section section--rules-contact" aria-labelledby="rules-contact-heading">
      <div className="container">
        <header className="section-header reveal-header">
          <p className="eyebrow">VIII / LAURELS, GOVERNANCE &amp; CONTACT</p>
          <h2 id="rules-contact-heading" className="section-title">
            Prizes, Rules &amp; Organiser Desk
          </h2>
          <p className="section-subtitle">
            Key event guidelines, award announcements, and direct organiser contacts for registration and event-related queries.
          </p>
        </header>

        <div className="rules-contact-grid">
          {/* Prizes & Rules Card */}
          <div className="rc-card reveal-left">
            <div className="rc-card__block">
              <p className="rc-card__kicker">PRIZES &amp; RECOGNITION</p>
              <h3>{EVENT_PRIZES.title}</h3>
              {EVENT_PRIZES.confirmed && EVENT_PRIZES.prizePool ? (
                <p className="body-copy">{EVENT_PRIZES.prizePool}</p>
              ) : (
                <div className="rc-prizes-preview coming-soon-wrap" aria-label="Prize details coming soon">
                  <div className="coming-soon-blur" aria-hidden="true">
                    <p className="body-copy">
                      Grand Laurel Champions · Track Excellence Honors · Best Signal Processing Prototype · Special Jury Awards &amp; Certificates
                    </p>
                  </div>
                  <div className="coming-soon-veil">
                    <span className="coming-soon-badge">Coming Soon</span>
                  </div>
                </div>
              )}
            </div>

            <div className="rc-card__divider" aria-hidden="true"></div>

            <div className="rc-card__block">
              <p className="rc-card__kicker">BUILDATHON RULES &amp; GUIDELINES</p>
              <p className="rc-card__note">{EVENT_RULES_NOTE}</p>
              <ul className="rc-rules-list">
                {EVENT_RULES.slice(0, 6).map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Organiser Contact & Registration Desk Card */}
          <div className="rc-card rc-card--contact reveal-right">
            <p className="rc-card__kicker">EVENT CONTACT &amp; QUERIES</p>
            <h3>Reach the CURIE X Organising Desk</h3>
            <p className="body-copy">
              Have questions about eligibility, team formation, sponsorship, or schedule details? Connect directly with our WISP Kerala &amp; IEEE SPS SBC RIT team.
            </p>

            <dl className="rc-contact-dl">
              <div>
                <dt>Event Contact</dt>
                <dd>{EVENT_CONTACT.name}</dd>
              </div>
              {EVENT_CONTACT.showPhone && EVENT_CONTACT.phone && (
                <div>
                  <dt>Phone</dt>
                  <dd>
                    <a href={`tel:${cleanTel}`} className="inline-link">
                      {EVENT_CONTACT.phone}
                    </a>
                  </dd>
                </div>
              )}
              <div>
                <dt>CURIE X WISP Desk</dt>
                <dd>
                  <a href={`mailto:${EVENT_CONTACT.email}`} className="inline-link">
                    {EVENT_CONTACT.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt>IEEE SPS Kerala Chapter</dt>
                <dd>
                  <a href="mailto:ieeespskerala@gmail.com" className="inline-link">
                    ieeespskerala@gmail.com
                  </a>
                </dd>
              </div>
              <div>
                <dt>Registration Opens</dt>
                <dd>{EVENT_REGISTRATION.opensLabel}</dd>
              </div>
            </dl>

            <div className="rc-card__actions">
              <a
                href={`mailto:${EVENT_CONTACT.email}?subject=CURIE%20X%20Event%20Query`}
                className="btn btn--primary"
              >
                Email Organisers
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
