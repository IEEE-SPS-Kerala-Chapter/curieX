import { useId } from 'react';
import CopyButton from './CopyButton.jsx';
import CuriexLogo from './CuriexLogo.jsx';
import {
  EVENT_CONTACT,
  EVENT_REGISTRATION,
} from '../data/eventData.js';

/**
 * Organiser Contact Desk with accessible 1-click Copy buttons for direct emails & phone.
 * (Official Buildathon Rules & Charter now live directly inside #buildathon.)
 */
export default function RulesAndContactSection() {
  const wispEmailId = useId();
  const basePhoneId = useId();
  const teamContacts = EVENT_CONTACT.organisingCommittee || [];

  return (
    <section id="contact" className="section section--sheet section--rules-contact" aria-labelledby="rules-contact-heading">
      <div className="container">
        <header className="section-header section-header--center reveal-header">
          <h2 id="rules-contact-heading" className="section-title section-title--editorial">
            Contact &amp; <em>organisers.</em>
          </h2>
          <p className="section-subtitle">
            For information and enquiries, reach out directly to the CURIE X organising team.
          </p>
        </header>

        <div className="rules-contact-grid rules-contact-grid--single">
          {/* Organiser Contact & Registration Desk Card */}
          <div className="rc-card rc-card--contact reveal-card">
            <p className="rc-card__kicker">CONTACT THE ORGANISING TEAM</p>
            <h3>Reach the <CuriexLogo variant="inline" ariaLabel="CURIE X" /> Organising Team</h3>
            <p className="body-copy">
              Questions on registration, eligibility, tracks, or venue logistics at RIT Kottayam? Connect directly with our coordinators.
            </p>

            <dl className="rc-contact-dl">
              {teamContacts.map((member, idx) => {
                const phoneElId = `${basePhoneId}-${idx}`;
                const cleanTel = member.phone.replace(/\s+/g, '');
                return (
                  <div key={member.phone}>
                    <dt>{member.name} · {member.role}</dt>
                    <dd className="rc-copy-dd">
                      <a id={phoneElId} href={`tel:+91${cleanTel}`} className="inline-link">
                        {member.phone}
                      </a>
                      <CopyButton targetId={phoneElId} ariaLabel={`Copy ${member.name}'s phone number`} />
                    </dd>
                  </div>
                );
              })}
              <div>
                <dt>Official Email</dt>
                <dd className="rc-copy-dd">
                  <a id={wispEmailId} href={`mailto:${EVENT_CONTACT.email}`} className="inline-link">
                    {EVENT_CONTACT.email}
                  </a>
                  <CopyButton targetId={wispEmailId} ariaLabel="Copy CURIE X WISP email address" />
                </dd>
              </div>
              <div>
                <dt>Venue</dt>
                <dd>Rajiv Gandhi Institute of Technology (RIT), Kottayam, Kerala</dd>
              </div>
              <div>
                <dt>Registration &amp; Seats</dt>
                <dd>{EVENT_REGISTRATION.opensLabel} · 50 Seats Available</dd>
              </div>
            </dl>

            <div className="rc-card__actions">
              <a
                href={`mailto:${EVENT_CONTACT.email}?subject=CURIE%20X%202027%20Event%20Enquiry`}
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
