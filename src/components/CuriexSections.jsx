import { useRef, useState } from 'react';
import { CURIEX, EVENT_START_ISO } from '../content/curiex.js';

const content = CURIEX;

function getIstDate(date) {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function getMilestoneState(dateIso, now) {
  if (!dateIso) return 'upcoming';
  const today = getIstDate(now);
  if (today > dateIso) return 'completed';
  if (today === dateIso) return 'current';
  return 'upcoming';
}

function LaurelNumber({ number, className = '' }) {
  return (
    <span className={`gr-laurel-number ${className}`} aria-hidden="true">
      <svg viewBox="0 0 72 72" focusable="false">
        <path d="M25 59C12 49 11 29 22 15M47 59C60 49 61 29 50 15" />
        <path d="M20 49l-8-2m11-5-9-5m13-3-8-7m11-3-5-9m27 34 8-2m-11-5 9-5m-13-3 8-7m-11-3 5-9" />
        <path d="M25 59c7 5 15 6 22 0" />
      </svg>
      <span>{number}</span>
    </span>
  );
}

function SectionHeader({ title, subtitle, id, number, laurel = false }) {
  return (
    <header className="section-header gr-section-header reveal-card">
      {number && (laurel
        ? <LaurelNumber number={number} className="gr-section-laurel" />
        : <span className="gr-section-index" aria-hidden="true">{number}</span>)}
      <h2 id={id} className="section-title">{title}</h2>
      <span className="gr-meander gr-section-meander" aria-hidden="true"></span>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </header>
  );
}

export function EventStrip({ now, phase }) {
  let countdown;
  if (phase === 'ended') {
    countdown = (
      <p className="lead-copy" aria-live="polite">
        {content.labels.thankYou}{' '}
        <a className="inline-link" href="#community">{content.labels.resultLinkLabel}</a>
      </p>
    );
  } else if (phase === 'live') {
    countdown = <p className="eyebrow eyebrow--gold" aria-live="polite">{content.labels.countdownLive}</p>;
  } else if (!EVENT_START_ISO) {
    countdown = <p className="body-copy">{content.event.startDateTentative}</p>;
  } else {
    const totalSeconds = Math.max(0, Math.floor((Date.parse(EVENT_START_ISO) - now.getTime()) / 1000));
    const values = [
      Math.floor(totalSeconds / 86400),
      Math.floor((totalSeconds % 86400) / 3600),
      Math.floor((totalSeconds % 3600) / 60),
      totalSeconds % 60,
    ];
    countdown = (
      <dl className="gr-countdown-units" aria-label={content.event.startDateTentative}>
        {values.map((value, index) => (
          <div className="gr-countdown-unit" key={content.labels.countdownLabels[index]}>
            <dt>{content.labels.countdownLabels[index]}</dt>
            <dd>{String(value).padStart(2, '0')}</dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <section id="event-strip" className="section gr-event-strip" aria-label={content.event.dateRange}>
      <div className="gr-meander gr-event-meander" aria-hidden="true"></div>
      <div className="gr-event-grid">
        <div className="gr-event-cell gr-event-date">{content.event.dateRange}</div>
        <div className="gr-event-cell gr-event-countdown" aria-live="polite">
          {countdown}
        </div>
        <div className="gr-event-cell gr-event-venue">{content.venue.label}</div>
      </div>
      <div className="gr-meander gr-event-meander" aria-hidden="true"></div>
    </section>
  );
}

function AboutSection() {
  const labels = content.labels.sectionTitles;
  return (
    <section id="about" className="section section--about" aria-labelledby="about-heading">
      <div className="container">
        <SectionHeader title={labels.about} subtitle={content.event.tagline} id="about-heading" number="02" />
        <div className="gr-about-grid">
          <dl className="gr-about-meta reveal-card">
            <div className="gr-label-value">
              <dt>{content.event.organizerLabel}</dt>
              <dd>{content.event.organiser}</dd>
            </div>
            <div className="gr-gold-rule" aria-hidden="true"></div>
            <div className="gr-label-value">
              <dt>{content.event.formatLabel}</dt>
              <dd>{content.event.format}</dd>
            </div>
          </dl>
          <div className="gr-about-description reveal-card">
            <p className="lead-copy">{content.content.eventDescription}</p>
            {(content.content.vision || content.content.mission) && (
              <dl className="gr-label-value-list">
                {content.content.vision && <div className="gr-label-value"><dt>{labels.vision}</dt><dd>{content.content.vision}</dd></div>}
                {content.content.mission && <div className="gr-label-value"><dt>{labels.mission}</dt><dd>{content.content.mission}</dd></div>}
              </dl>
            )}
          </div>
        </div>
        <aside className="gr-why-panel gr-double-frame reveal-card" aria-label={labels.whyWomenOnly}>
          <h3 className="section-title">{labels.whyWomenOnly}</h3>
          <p className="manifesto-quote">{content.content.whyWomenOnly}</p>
        </aside>
      </div>
    </section>
  );
}

function ExperienceSection({ buildathonBannerRef }) {
  return (
    <section id="experience" className="section section--pillars" aria-labelledby="experience-heading">
      <div className="container">
        <SectionHeader
          title={content.labels.sectionTitles.experience}
          subtitle={content.experience.overview}
          id="experience-heading"
          number="03"
          laurel
        />
        <div className="pillars-grid gr-experience-grid">
          {content.experience.items.map((item, index) => (
            <article key={item} className="pillar-card reveal-card gr-experience-card" style={{ '--card-idx': index }}>
              <LaurelNumber number={String(index + 1).padStart(2, '0')} className="gr-card-laurel" />
              <p className="pillar-card__body">{item}</p>
            </article>
          ))}
        </div>
        <div className="buildathon-banner-wrap">
          <article ref={buildathonBannerRef} className="buildathon-banner reveal-card">
            <div className="buildathon-intro">
              <p className="eyebrow eyebrow--gold">{content.experience.buildathonTitle}</p>
              <p className="body-copy">{content.experience.buildathonDescription}</p>
            </div>
            <span className="highlight-pill">{content.event.dateRange}</span>
          </article>
        </div>
      </div>
    </section>
  );
}

function TracksSection() {
  return (
    <section id="tracks" className="section section--tracks" aria-labelledby="tracks-heading">
      <div className="container">
        <SectionHeader title={content.labels.sectionTitles.tracks} id="tracks-heading" number="04" />
        <div className="tracks-grid gr-tracks-grid">
          {content.tracks.map((track, index) => {
            const tagline = track.title.slice(track.code.length).trim().replace(/^[^A-Za-z0-9]+/, '');
            return (
            <details key={track.id} className="track-card reveal-card gr-track-card" style={{ '--card-idx': index }} open>
              <summary className="track-card__head gr-track-summary">
                <h3>{track.code}</h3>
                <span className="gr-track-tagline">{tagline}</span>
                <svg className="gr-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
              </summary>
              <div className="track-card__body gr-track-body">
                <p>{track.description}</p>
                <div className="gr-gold-rule" aria-hidden="true"></div>
                <h4>{content.labels.trackExamples}</h4>
                <ul className="gr-chip-list">{track.examples.map((example) => <li key={example}>{example}</li>)}</ul>
                <h4>{content.labels.technologyScope}</h4>
                <p>{track.technologyScope}</p>
                <span className="gr-stylobate" aria-hidden="true"></span>
              </div>
            </details>
            );
          })}
        </div>
        <p className="section-subtitle">{content.tracksNote}</p>
      </div>
    </section>
  );
}

function ScheduleSection() {
  const [activeDay, setActiveDay] = useState(content.schedule.days[0].id);
  const tabRefs = useRef([]);

  const selectRelativeTab = (event, index) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % content.schedule.days.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + content.schedule.days.length) % content.schedule.days.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = content.schedule.days.length - 1;
    else return;
    event.preventDefault();
    const nextDay = content.schedule.days[nextIndex];
    setActiveDay(nextDay.id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <section id="schedule" className="section section--schedule" aria-labelledby="schedule-heading">
      <div className="container">
        <SectionHeader title={content.labels.sectionTitles.schedule} id="schedule-heading" number="05" />
        <div className="schedule-tabs-wrapper">
          <div className="tablist" role="tablist" aria-label={content.labels.scheduleTabList}>
            {content.schedule.days.map((day, index) => {
              const selected = activeDay === day.id;
              return (
                <button
                  key={day.id}
                  ref={(node) => { tabRefs.current[index] = node; }}
                  type="button"
                  role="tab"
                  id={`tab-${day.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${day.id}`}
                  tabIndex={selected ? 0 : -1}
                  className={`tab-btn ${selected ? 'is-active' : ''}`}
                  onClick={() => setActiveDay(day.id)}
                  onKeyDown={(event) => selectRelativeTab(event, index)}
                >
                  <span className="tab-day">{day.label}</span>
                  <span className="tab-sub">{day.date}</span>
                </button>
              );
            })}
          </div>
          <p className="gr-schedule-timezone">{content.schedule.timezone}</p>
          {content.schedule.days.map((day) => {
            const selected = activeDay === day.id;
            return (
              <div
                key={day.id}
                id={`panel-${day.id}`}
                role="tabpanel"
                aria-labelledby={`tab-${day.id}`}
                className={`tab-panel ${selected ? 'panel-enter' : ''}`}
                hidden={!selected}
              >
                <ol className="timeline-list gr-schedule-rows">
                  {day.sessions.map((session) => (
                    <li className="timeline-item" key={`${session.time}-${session.title}`}>
                      <span className="timeline-time">{session.time}</span>
                      <details className="timeline-content">
                        <summary><h3>{session.title}</h3></summary>
                        <p>{session.description}</p>
                      </details>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function TimelineSection({ now }) {
  return (
    <section id="timeline" className="section section--schedule" aria-labelledby="timeline-heading">
      <div className="container">
        <SectionHeader title={content.labels.sectionTitles.timeline} id="timeline-heading" number="06" />
        <ol className="timeline-list gr-timeline-list">
          {content.timeline.milestones.map((item) => {
            const state = getMilestoneState(item.dateIso, now);
            return (
              <li className="timeline-item" key={item.title} data-state={state}>
                <span className="timeline-time">{item.date}</span>
                <div className="timeline-content gr-milestone-content">
                  <h3>{item.title}</h3>
                  <p className="eyebrow">{content.labels.timelineStates[state]}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="section-subtitle">{content.registration.note}</p>
      </div>
    </section>
  );
}

function SponsorsSection() {
  const approvedSponsors = [
    ...content.sponsors.items,
    ...content.sponsors.tiers,
    ...content.sponsors.technicalPartners,
    ...content.sponsors.knowledgePartners,
    ...content.sponsors.mediaPartners,
  ].filter((item) => item.approved === true);
  const approvedSpotlights = content.sponsors.spotlights.filter((item) => item.approved === true);
  const sponsorGroups = Object.entries(approvedSponsors.reduce((groups, sponsor) => {
    const tier = sponsor.tier || '';
    groups[tier] ||= [];
    groups[tier].push(sponsor);
    return groups;
  }, {}));
  return (
    <section id="sponsors" className="section section--buildathon" aria-labelledby="sponsors-heading">
      <div className="container">
        <SectionHeader title={content.labels.sectionTitles.sponsors} id="sponsors-heading" number="07" />
        {approvedSponsors.length === 0 && <div className="manifesto-frame gr-double-frame gr-sponsor-empty"><p className="lead-copy">{content.sponsors.emptyState}</p></div>}
        {approvedSponsors.length > 0 && (
          <div className="gr-sponsor-groups">
            {sponsorGroups.map(([tier, sponsors]) => (
              <section className="gr-sponsor-tier" key={tier || 'sponsors'}>
                {tier && <h3 className="gr-sponsor-tier-label"><span className="gr-meander" aria-hidden="true"></span><span>{tier}</span><span className="gr-meander" aria-hidden="true"></span></h3>}
                <div className="gr-sponsor-grid">
                  {sponsors.map((sponsor, index) => (
                    <article className="track-card reveal-card gr-sponsor-card" key={sponsor.brandName} style={{ '--card-idx': index }}>
                      <h3>{sponsor.brandName}</h3>
                      {sponsor.logo && (sponsor.officialUrl ? (
                        <a className="gr-sponsor-logo" href={sponsor.officialUrl} target="_blank" rel="noopener noreferrer" aria-label={sponsor.brandName}>
                          <img src={sponsor.logo} alt="" loading="lazy" />
                        </a>
                      ) : <div className="gr-sponsor-logo"><img src={sponsor.logo} alt={sponsor.brandName} loading="lazy" /></div>)}
                      {sponsor.bannerArtwork && <img src={sponsor.bannerArtwork} alt={sponsor.brandName} loading="lazy" />}
                      {sponsor.shortDescription && <p className="track-card__body">{sponsor.shortDescription}</p>}
                      {sponsor.ctaDestination && <a className="inline-link" href={sponsor.ctaDestination} target="_blank" rel="noopener noreferrer">{sponsor.brandName}</a>}
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
        {approvedSpotlights.map((spotlight) => (
          <article className="manifesto-frame gr-sponsor-ad" key={spotlight.headline}>
            <p className="eyebrow">{content.labels.sponsorLabel}</p>
            {spotlight.image && <img src={spotlight.image} alt={spotlight.headline} loading="lazy" />}
            <h3>{spotlight.headline}</h3>
            <p>{spotlight.shortCopy}</p>
            {spotlight.url && <a className="inline-link" href={spotlight.url} target="_blank" rel="noopener noreferrer">{spotlight.headline}</a>}
          </article>
        ))}
        <div className="buildathon-banner-wrap">
            <div className="buildathon-banner gr-sponsor-cta">
            <div className="buildathon-intro">
              <h3>{content.sponsors.becomeSponsor}</h3>
              <p className="body-copy">{content.sponsors.proposedBenefitsLabel}</p>
              <ul>{content.sponsors.proposedBenefits.map((benefit) => <li key={benefit}>{benefit}</li>)}</ul>
            </div>
            <a className="btn btn--primary" href={`mailto:${content.contact.email}`}>{content.sponsors.becomeSponsor}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function PrizesSection() {
  const prizeGroups = [
    ['overallWinners', content.prizes.overallWinners],
    ['runnerUpPositions', content.prizes.runnerUpPositions],
    ['trackAwards', content.prizes.trackAwards],
    ['specialMentions', content.prizes.specialMentions],
  ].filter(([, values]) => Array.isArray(values) && values.length > 0);
  return (
    <section id="prizes" className="section section--pillars" aria-labelledby="prizes-heading">
      <div className="container">
        <SectionHeader title={content.prizes.title} id="prizes-heading" number="08" laurel />
        {!content.prizes.confirmed && <div className="manifesto-frame gr-prize-monument"><span className="gr-pediment" aria-hidden="true"></span><p className="lead-copy">{content.prizes.title} — {content.prizes.emptyState}</p><span className="gr-stylobate" aria-hidden="true"></span></div>}
        {content.prizes.confirmed && content.prizes.prizePool && (
          <p className="body-copy">{content.prizes.labels.prizePool}: {content.prizes.prizePool}</p>
        )}
        {content.prizes.confirmed && prizeGroups.map(([key, values]) => (
          <section className="manifesto-frame" key={key}>
            <h3>{content.prizes.labels?.[key]}</h3>
            <ul>{values.map((value) => <li key={value.title || value.name}>{value.title || value.name}</li>)}</ul>
          </section>
        ))}
        {content.prizes.confirmed && Array.isArray(content.prizes.judges) && content.prizes.judges.length > 0 && (
          <div className="tracks-grid">{content.prizes.judges.map((judge) => <article className="track-card" key={judge.name}><h3>{judge.name}</h3><p>{judge.profile}</p></article>)}</div>
        )}
        {content.prizes.confirmed && Array.isArray(content.prizes.winnerProjects) && content.prizes.winnerProjects.length > 0 && (
          <div className="tracks-grid">{content.prizes.winnerProjects.map((project) => <article className="track-card" key={project.title}><h3>{project.title}</h3><p>{project.summary}</p></article>)}</div>
        )}
        {content.prizes.confirmed && content.prizes.certificates && (
          <p className="body-copy">{content.prizes.labels.certificates}: {content.prizes.certificates}</p>
        )}
        {content.prizes.showProposedDimensions && content.prizes.proposedDimensions.length > 0 && (
          <div className="manifesto-frame">
            <h3>{content.prizes.labels.proposedDimensions}</h3>
            <ul>{content.prizes.proposedDimensions.map((dimension) => <li key={dimension}>{dimension}</li>)}</ul>
          </div>
        )}
      </div>
    </section>
  );
}

function RulesSection() {
  return (
    <section id="rules" className="section section--faq" aria-labelledby="rules-heading">
      <div className="container faq-container">
        <SectionHeader title={content.labels.sectionTitles.rules} id="rules-heading" number="09" />
        <div className="faq-list gr-ledger">
          {content.rules.map((rule, index) => (
            <details key={rule}>
              <summary><span className="gr-accordion-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><span>{rule}</span><svg className="gr-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg></summary>
              <div className="faq-answer"><p>{content.rulesPlaceholder}</p></div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function VenueSection() {
  const venue = content.venue;
  const fields = [
    ['name', venue.name], ['address', venue.address], ['busStop', venue.busStop],
    ['busStopDistance', venue.busStopDistance], ['railwayStation', venue.railwayStation],
    ['railwayDistance', venue.railwayDistance], ['airport', venue.airport], ['airportDistance', venue.airportDistance],
    ['entry', venue.entry], ['parking', venue.parking], ['accessibility', venue.accessibility],
    ['wifi', venue.wifi], ['charging', venue.charging], ['workspace', venue.workspace],
    ['food', venue.food], ['restAreas', venue.restAreas], ['washrooms', venue.washrooms],
    ['firstAid', venue.firstAid], ['emergencyContact', venue.emergencyContact], ['accommodation', venue.accommodation],
  ].filter(([, value]) => value);
  const facilityFields = Object.entries(content.labels.venueFields)
    .filter(([key]) => !['map', 'whatToBring'].includes(key));

  return (
    <section id="venue" className="section section--about" aria-labelledby="venue-heading">
      <div className="container">
        <SectionHeader title={content.labels.sectionTitles.venue} id="venue-heading" number="10" />
        <div className="gr-venue-grid">
          <div className="editorial-lead reveal-card gr-venue-status">
            <p className="lead-copy gr-double-frame">{venue.confirmed ? (venue.name || venue.label) : venue.label}</p>
            <h3>{content.labels.venueFields.whatToBring}</h3>
            <p className="body-copy">{venue.whatToBring}</p>
          </div>
          <aside className="editorial-manifesto reveal-card gr-venue-facilities">
            {venue.confirmed ? (
              <>
                {venue.mapUrl && <a className="inline-link" href={venue.mapUrl} target="_blank" rel="noopener noreferrer">{content.labels.venueFields.map}</a>}
                {venue.mapEmbed && <iframe title={content.labels.venueFields.map} src={venue.mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />}
                <dl className="gr-facility-list">
                  {fields.map(([key, value]) => <div className="gr-facility" key={key}><dt>{content.labels.venueFields[key]}</dt><dd>{value}</dd></div>)}
                </dl>
              </>
            ) : (
              <dl className="gr-facility-list">
                {facilityFields.map(([key, label]) => <div className="gr-facility" key={key}><dt>{label}</dt><dd>{content.labels.pendingValue}</dd></div>)}
              </dl>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}

function FAQSection() {
  return (
    <section id="faq" className="section section--faq" aria-labelledby="faq-heading">
      <div className="container faq-container">
        <SectionHeader title={content.labels.sectionTitles.faq} id="faq-heading" number="11" />
        <div className="faq-list gr-ledger">
          {content.faq.map((item, index) => (
            <details key={item.question} open={index === 0}>
              <summary><span className="gr-accordion-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><span>{item.question}</span><svg className="gr-chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg></summary>
              <div className="faq-answer"><p>{item.answer}</p></div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  const submitQuery = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const subject = encodeURIComponent(content.contactForm.formSubject);
    const body = encodeURIComponent(
      `${content.contactForm.nameLabel}: ${formData.get('name')}\n${content.contactForm.emailLabel}: ${formData.get('email')}\n\n${content.contactForm.messageLabel}:\n${formData.get('message')}`
    );
    // No backend is configured; open the visitor's email client without sending data to a third-party service.
    window.location.href = `mailto:${content.contact.email}?subject=${subject}&body=${body}`;
  };

  return (
    <section id="contact" className="section section--about" aria-labelledby="contact-heading">
      <div className="container">
        <SectionHeader title={content.labels.sectionTitles.contact} id="contact-heading" number="13" />
        <div className="editorial-split gr-contact-grid">
          <div className="editorial-lead reveal-card gr-contact-card">
            <h3>{content.contactForm.eventContact}</h3>
            <dl className="gr-contact-details">
              <div><dt>{content.contactForm.eventContact}</dt><dd>{content.contact.name}</dd></div>
              {content.contact.showPhone && <div><dt>{content.contactForm.phoneLabel}</dt><dd><a className="inline-link" href={`tel:${content.contact.phone.replace(/\D/g, '')}`}>{content.contact.phone}</a></dd></div>}
              <div><dt>{content.contactForm.emailLabelShort}</dt><dd><a className="inline-link" href={`mailto:${content.contact.email}`}>{content.contact.email}</a></dd></div>
            </dl>
            <p className="body-copy">{content.contactForm.discrepancyNote}</p>
            {(content.contact.eventLead || content.contact.organisingCommittee.length > 0) && (
              <div>
                {content.contact.eventLead && <p>{content.contactForm.eventLeadLabel}: {content.contact.eventLead}</p>}
                {content.contact.organisingCommittee.length > 0 && (
                  <p>{content.contactForm.organisingCommitteeLabel}: {content.contact.organisingCommittee.join(', ')}</p>
                )}
              </div>
            )}
            {Object.entries(content.community)
              .filter(([name, url]) => name !== 'hashtag' && typeof url === 'string' && url).length > 0 && (
              <ul className="footer-ext-links">
                {Object.entries(content.community).filter(([name, url]) => name !== 'hashtag' && typeof url === 'string' && url).map(([name, url]) => (
                  <li key={name}><a href={url} target="_blank" rel="noopener noreferrer">{content.communityLabels[name]}</a></li>
                ))}
              </ul>
            )}
            <span className="gr-stylobate" aria-hidden="true"></span>
          </div>
          <div className="manifesto-frame gr-contact-form">
            <h3>{content.contactForm.title}</h3>
            <form className="register-form" onSubmit={submitQuery}>
              <div className="form-row">
                <label htmlFor="query-name">{content.contactForm.nameLabel}</label>
                <input id="query-name" name="name" autoComplete="name" required />
              </div>
              <div className="form-row">
                <label htmlFor="query-email">{content.contactForm.emailLabel}</label>
                <input id="query-email" name="email" type="email" autoComplete="email" required />
              </div>
              <div className="form-row">
                <label htmlFor="query-message">{content.contactForm.messageLabel}</label>
                <textarea id="query-message" name="message" rows="4" required />
              </div>
              <button className="btn btn--primary" type="submit">{content.contactForm.submitLabel}</button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export function AnnouncementBanner() {
  const announcements = content.announcements.filter((item) => item.active === true);
  if (announcements.length === 0) return null;
  return (
    <div className="container" aria-live="polite">
      {announcements.map((item, index) => (
        <article className="buildathon-banner" key={item.message} style={{ '--card-idx': index }}>
          <p className="lead-copy">{item.message}</p>
          {item.url && item.linkLabel && <a className="btn btn--secondary" href={item.url}>{item.linkLabel}</a>}
        </article>
      ))}
    </div>
  );
}

function FirstExperienceCommunitySection({ showAfterEvent }) {
  const data = content.highlights;
  const hasHighlights = data.url || data.winners.length || data.gallery.length || data.testimonials.length;
  const communityLinks = Object.entries(content.community)
    .filter(([name, url]) => name !== 'hashtag' && typeof url === 'string' && url);
  const communityUrl = content.community.url || content.community.whatsapp || content.community.discord;
  return (
    <section id="community" className="section section--about gr-community" aria-labelledby="highlights-heading">
      <div className="container">
        <SectionHeader title={content.labels.sectionTitles.highlights} id="highlights-heading" number="12" />
        <p className="lead-copy">{content.footer.tagline}</p>
        {communityUrl && <a className="btn btn--secondary" href={communityUrl}>{content.labels.joinCommunity}</a>}
        {communityLinks.length > 0 && (
          <ul className="footer-ext-links">
            {communityLinks.map(([name, url]) => (
              <li key={name}><a href={url} target="_blank" rel="noopener noreferrer">{content.communityLabels[name]}</a></li>
            ))}
          </ul>
        )}
        {content.community.hashtag && (
          <p className="body-copy">{content.communityLabels.hashtag}: {content.community.hashtag}</p>
        )}
        {showAfterEvent && data.url && <a className="inline-link" href={data.url}>{content.labels.resultLinkLabel}</a>}
        {showAfterEvent && hasHighlights && (
          <div className="tracks-grid">
            {data.winners.map((winner) => <article className="track-card" key={winner.title}><h3>{winner.title}</h3><p>{winner.description}</p></article>)}
            {data.gallery.map((item) => <figure className="track-card" key={item.src}><img src={item.src} alt={item.alt} loading="lazy" /><figcaption>{item.caption}</figcaption></figure>)}
            {data.testimonials.map((item) => <blockquote className="manifesto-frame" key={item.quote}>{item.quote}<cite>{item.name}</cite></blockquote>)}
          </div>
        )}
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer gr">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="footer-logos">
              <a href={content.navigation.externalLinks[0].href} target="_blank" rel="noopener noreferrer" aria-label={content.footer.chapterAlt}>
                <img src={content.assets.spsLogoOnline} alt={content.footer.chapterAlt} width="88" height="60" loading="lazy" onError={(event) => { event.currentTarget.src = content.assets.spsLogoFallback; }} />
              </a>
              <a href={content.navigation.externalLinks[1].href} target="_blank" rel="noopener noreferrer" className="footer-wisp-logo" aria-label={content.footer.wispAlt}>
                <img src={content.assets.wispLogo} alt={content.footer.wispAlt} width="96" height="45" loading="lazy" />
              </a>
            </div>
            <p className="footer-tagline">{content.footer.tagline}</p>
            <p className="footer-org">{content.footer.identity}</p>
            <ul className="footer-ext-links">
              {content.navigation.externalLinks.map((link) => <li key={link.href}><a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a></li>)}
              <li><a href={`mailto:${content.contact.email}`}>{content.contact.email}</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span className="footer-site-link">{content.event.name}</span>
        </div>
      </div>
    </footer>
  );
}

export default function CuriexSections({ now, buildathonBannerRef, showAfterEvent }) {
  return (
    <>
      <AboutSection />
      <ExperienceSection buildathonBannerRef={buildathonBannerRef} />
      <TracksSection />
      <ScheduleSection />
      <TimelineSection now={now} />
      <SponsorsSection />
      <PrizesSection />
      <RulesSection />
      <VenueSection />
      <FAQSection />
      <FirstExperienceCommunitySection showAfterEvent={showAfterEvent} />
      <ContactSection />
    </>
  );
}
