import { useId } from 'react';
import CopyButton from './CopyButton.jsx';
import CuriexLogo from './CuriexLogo.jsx';
import {
  EVENT_CONTACT,
  EVENT_REGISTRATION,
  EVENT_RULES,
  EVENT_RULES_NOTE,
} from '../data/eventData.js';

/**
 * Governance Guidelines (all 11 clauses visible) & Organiser Contact Desk
 * with accessible 1-click Copy buttons for direct emails & phone.
 */
export default function RulesAndContactSection() {
  const wispEmailId = useId();
  const spsEmailId = useId();
  const phoneId = useId();

  const cleanTel = EVENT_CONTACT.phone ? EVENT_CONTACT.phone.replace(/\s+/g, '') : '';

  return (
    <section id="contact" className="section section--sheet section--rules-contact" aria-labelledby="rules-contact-heading">
      <div className="container">
        <header className="section-header section-header--center reveal-header">
          <p className="eyebrow eyebrow--gold">VIII / GOVERNANCE &amp; ORGANISER DESK</p>
          <h2 id="rules-contact-heading" className="section-title section-title--editorial">
            Rules &amp; <em>organisers.</em>
          </h2>
          <p className="section-subtitle">
            Buildathon guidelines and direct organiser contacts for delegate, team, and partnership inquiries.
          </p>
        </header>

        <div className="rules-contact-grid">
          {/* Governance & All 11 Rules Card */}
          <div className="rc-card reveal-left">
            <div className="rc-card__block">
              <div className="rc-rules-head">
                <div>
                  <p className="rc-card__kicker">BUILDATHON GOVERNANCE</p>
                  <h3>Guidelines &amp; Charter</h3>
                </div>
                <span className="rc-rules-count">{String(EVENT_RULES.length).padStart(2, '0')} CLAUSES</span>
              </div>
              <p className="rc-card__note">{EVENT_RULES_NOTE}</p>

              <ul className="rc-rules-list">
                {EVENT_RULES.map((rule, idx) => (
                  <li key={rule}>
                    <span className="rc-rule-num">{String(idx + 1).padStart(2, '0')}</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Organiser Contact & Registration Desk Card */}
          <div className="rc-card rc-card--contact reveal-right">
            <p className="rc-card__kicker">EVENT CONTACT &amp; QUERIES</p>
            <h3>Reach the <CuriexLogo variant="inline" ariaLabel="CURIE X" /> Organising Desk</h3>
            <p className="body-copy">
              Questions on eligibility, solo matchmaking, sponsorship, or campus logistics? Connect directly with WISP Kerala &amp; IEEE SPS SBC RIT.
            </p>

            <dl className="rc-contact-dl">
              <div>
                <dt>Event Contact</dt>
                <dd>{EVENT_CONTACT.name}</dd>
              </div>
              {EVENT_CONTACT.showPhone && EVENT_CONTACT.phone && (
                <div>
                  <dt>Phone</dt>
                  <dd className="rc-copy-dd">
                    <a id={phoneId} href={`tel:${cleanTel}`} className="inline-link">
                      {EVENT_CONTACT.phone}
                    </a>
                    <CopyButton targetId={phoneId} ariaLabel="Copy organiser phone number" />
                  </dd>
                </div>
              )}
              <div>
                <dt><CuriexLogo variant="inline" ariaLabel="CURIE X" /> WISP Desk</dt>
                <dd className="rc-copy-dd">
                  <a id={wispEmailId} href={`mailto:${EVENT_CONTACT.email}`} className="inline-link">
                    {EVENT_CONTACT.email}
                  </a>
                  <CopyButton targetId={wispEmailId} ariaLabel="Copy CURIE X WISP email address" />
                </dd>
              </div>
              <div>
                <dt>IEEE SPS Kerala Chapter</dt>
                <dd className="rc-copy-dd">
                  <a id={spsEmailId} href="mailto:ieeespskerala@gmail.com" className="inline-link">
                    ieeespskerala@gmail.com
                  </a>
                  <CopyButton targetId={spsEmailId} ariaLabel="Copy IEEE SPS Kerala Chapter email address" />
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
                <span>Email Organisers</span>
                <span className="btn__disc" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                    <path d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
