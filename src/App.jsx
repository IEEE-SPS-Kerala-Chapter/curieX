import { useEffect, useRef, useState } from 'react';
import CuriexLogo from './components/CuriexLogo.jsx';
import MobileNavDrawer from './components/MobileNavDrawer.jsx';
import CuriexSections, { AnnouncementBanner, EventStrip, SiteFooter } from './components/CuriexSections.jsx';
import { CURIEX, EVENT_END_ISO, EVENT_START_ISO } from './content/curiex.js';

const content = CURIEX;

function istDate(date) {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function getEventPhase(now) {
  const afterConfiguredEnd = EVENT_END_ISO && now.getTime() >= Date.parse(EVENT_END_ISO);
  const afterEndDate = istDate(now) > content.event.endDateIso;
  if (afterConfiguredEnd || afterEndDate) return 'ended';
  if (EVENT_START_ISO && now.getTime() >= Date.parse(EVENT_START_ISO)) return 'live';
  return 'upcoming';
}

function getMetaNode(attribute, key) {
  let node = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!node) {
    node = document.createElement('meta');
    node.setAttribute(attribute, key);
    document.head.append(node);
  }
  return node;
}

export default function App() {
  const mobileDrawerRef = useRef(null);
  const buildathonBannerRef = useRef(null);
  const heroRef = useRef(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (EVENT_START_ISO) {
      const timer = window.setInterval(() => setNow(new Date()), 1000);
      return () => window.clearInterval(timer);
    }

    const registrationOpensAt = Date.parse(`${content.registration.opens}T00:00:00+05:30`);
    if (content.registration.url && Date.now() < registrationOpensAt) {
      const timer = window.setInterval(() => setNow(new Date()), 60000);
      return () => window.clearInterval(timer);
    }

    const afterEndDate = Date.parse(`${content.event.endDateIso}T00:00:00+05:30`) + 86400000;
    const untilDateChange = afterEndDate - Date.now();
    if (untilDateChange > 0) {
      const timer = window.setTimeout(() => setNow(new Date()), Math.min(untilDateChange, 86400000));
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [now]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return undefined;
    const visual = hero.querySelector('.hero-visual');
    const cursor = hero.querySelector('.hero-cursor');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (window.matchMedia('(max-width: 639px)').matches) return undefined;
    const pointer = { x: 0, y: 0, currentX: 0, currentY: 0 };
    let frameId = 0;

    const animatePointer = () => {
      const ease = reduceMotion ? 1 : 0.14;
      pointer.currentX += (pointer.x - pointer.currentX) * ease;
      pointer.currentY += (pointer.y - pointer.currentY) * ease;
      const bounds = hero.getBoundingClientRect();
      const visualBounds = visual?.getBoundingClientRect();
      const normalizedX = !reduceMotion && bounds.width ? (pointer.currentX / bounds.width) * 2 - 1 : 0;
      const normalizedY = !reduceMotion && bounds.height ? (pointer.currentY / bounds.height) * 2 - 1 : 0;

      hero.style.setProperty('--hero-cursor-x', `${pointer.currentX}px`);
      hero.style.setProperty('--hero-cursor-y', `${pointer.currentY}px`);
      hero.style.setProperty('--hero-statue-x', `${normalizedX * 10}px`);
      hero.style.setProperty('--hero-statue-y', `${normalizedY * 10}px`);
      hero.style.setProperty('--hero-tilt-x', `${normalizedY * -6}deg`);
      hero.style.setProperty('--hero-tilt-y', `${normalizedX * 6}deg`);
      hero.style.setProperty('--hero-ring-x', `${normalizedX * -15}px`);
      hero.style.setProperty('--hero-ring-y', `${normalizedY * -11}px`);

      if (visualBounds) {
        const spotlight = visual.querySelector('.hero-spotlight');
        const spotlightSize = spotlight?.offsetWidth ?? visualBounds.width * 0.44;
        const spotX = bounds.left + pointer.currentX - visualBounds.left - spotlightSize / 2;
        const spotY = bounds.top + pointer.currentY - visualBounds.top - spotlightSize / 2;
        visual.style.setProperty('--hero-spot-x', `${spotX}px`);
        visual.style.setProperty('--hero-spot-y', `${spotY}px`);
      }
      cursor?.style.setProperty('--hero-cursor-dot-x', `${pointer.x - pointer.currentX}px`);
      cursor?.style.setProperty('--hero-cursor-dot-y', `${pointer.y - pointer.currentY}px`);

      if (Math.abs(pointer.x - pointer.currentX) > 0.1 || Math.abs(pointer.y - pointer.currentY) > 0.1) {
        frameId = window.requestAnimationFrame(animatePointer);
      } else {
        frameId = 0;
      }
    };

    const handlePointerMove = (event) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      const bounds = hero.getBoundingClientRect();
      pointer.x = event.clientX - bounds.left;
      pointer.y = event.clientY - bounds.top;
      if (!frameId) frameId = window.requestAnimationFrame(animatePointer);

      const visualBounds = visual?.getBoundingClientRect();
      const overStatue = visualBounds &&
        event.clientX >= visualBounds.left && event.clientX <= visualBounds.right &&
        event.clientY >= visualBounds.top && event.clientY <= visualBounds.bottom;
      const interactive = event.target.closest('a, button, .hero-statue-img, .hero-halo');
      cursor?.classList.toggle('is-visible', Boolean(overStatue));
      cursor?.classList.toggle('is-hovering', Boolean(interactive));
    };
    const handlePointerLeave = () => {
      pointer.x = hero.clientWidth / 2;
      pointer.y = hero.clientHeight / 2;
      cursor?.classList.remove('is-visible', 'is-hovering');
      if (!frameId) frameId = window.requestAnimationFrame(animatePointer);
    };
    const handlePointerOver = (event) => {
      cursor?.classList.toggle('is-hovering', Boolean(event.target.closest('a, button, .hero-statue-img, .hero-halo')));
    };

    hero.addEventListener('pointermove', handlePointerMove, { passive: true });
    hero.addEventListener('pointerleave', handlePointerLeave);
    hero.addEventListener('pointerover', handlePointerOver);
    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      hero.removeEventListener('pointermove', handlePointerMove);
      hero.removeEventListener('pointerleave', handlePointerLeave);
      hero.removeEventListener('pointerover', handlePointerOver);
    };
  }, []);

  useEffect(() => {
    const container = buildathonBannerRef.current;
    if (!container) return undefined;
    let rect = container.getBoundingClientRect();
    const resizeObserver = new ResizeObserver(() => { rect = container.getBoundingClientRect(); });
    resizeObserver.observe(container);
    const handlePointerMove = (event) => {
      if (rect.width <= 0 || rect.height <= 0) return;
      container.style.setProperty('--mouse-x', `${((event.clientX - rect.left) / rect.width) * 100}%`);
      container.style.setProperty('--mouse-y', `${((event.clientY - rect.top) / rect.height) * 100}%`);
    };
    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      resizeObserver.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  useEffect(() => {
    const supportsScrollDriven = typeof CSS !== 'undefined' && CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cards = document.querySelectorAll('.reveal-card');
    if (supportsScrollDriven || prefersReduced) {
      cards.forEach((element) => element.classList.add('is-visible'));
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
    cards.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.title = content.seo.title;
    const metadata = [
      ['name', 'description', content.seo.description],
      ['property', 'og:title', content.seo.title],
      ['property', 'og:description', content.seo.description],
      ['property', 'og:image', new URL(content.seo.openGraphImage, window.location.origin).href],
      ['property', 'og:image:alt', content.event.name],
    ];
    metadata.forEach(([attribute, key, value]) => getMetaNode(attribute, key).setAttribute('content', value));

    const script = document.createElement('script');
    script.id = 'curiex-faq-jsonld';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: content.faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
    document.head.querySelector('#curiex-faq-jsonld')?.remove();
    document.head.append(script);
    return () => script.remove();
  }, []);

  const openMobileDrawer = () => mobileDrawerRef.current?.open();
  const registrationOpensAt = Date.parse(`${content.registration.opens}T00:00:00+05:30`);
  const registrationIsOpen = Boolean(content.registration.url && now.getTime() >= registrationOpensAt);
  const registrationLabel = registrationIsOpen
    ? content.labels.register
    : content.registration.url
      ? content.labels.registrationOpens
      : content.labels.registrationFallback;
  const eventPhase = getEventPhase(now);
  const primaryTabs = content.navigation.tabs.filter((item) => content.navigation.primaryIds.includes(item.id));
  const communityUrl = content.community.url || content.community.whatsapp || content.community.discord || content.community.instagram || content.community.linkedin || content.community.website;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">{content.footer.skipLink}</a>

      <header className="site-header">
        <div className="container nav-inner">
          <div className="nav-brand-cluster">
            <a href="#hero" className="brand-link" aria-label={content.footer.homeLabel}>
              <CuriexLogo variant="nav" ariaLabel={content.event.name} />
            </a>
            <span className="nav-hairline" aria-hidden="true"></span>
            <a
              href={content.navigation.externalLinks[1].href}
              target="_blank"
              rel="noopener noreferrer"
              className="nav-wisp-logo"
              aria-label={content.footer.wispAlt}
            >
              <img src={content.assets.wispLogo} alt={content.footer.wispAlt} width="92" height="43" />
            </a>
          </div>

          <nav className="primary-nav" aria-label={content.accessibility.primaryNav}>
            <ul className="nav-list">
              {primaryTabs.map((item) => <li key={item.id}><a href={`#${item.id}`}>{item.label}</a></li>)}
            </ul>
          </nav>

          <div className="nav-actions">
            <a href={content.navigation.externalLinks[0].href} target="_blank" rel="noopener noreferrer" className="nav-sps-logo" aria-label={content.footer.chapterAlt}>
              <img
                src={content.assets.spsLogoOnline}
                alt={content.footer.chapterAlt}
                width="68"
                height="46"
                loading="lazy"
                onError={(event) => { event.currentTarget.src = content.assets.spsLogoFallback; }}
              />
            </a>
            <span className="nav-hairline nav-hairline--actions" aria-hidden="true"></span>
            {registrationIsOpen ? (
              <a className="nav-register-btn" id="open-register-btn" href={content.registration.url}>
                <span className="nav-register-btn__gem" aria-hidden="true"></span>
                <span>{registrationLabel}</span>
                <svg className="nav-register-btn__arrow" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M3 8H13M9.5 4.5L13 8L9.5 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            ) : (
              <button type="button" className="nav-register-btn" id="open-register-btn" disabled>
                <span className="nav-register-btn__gem" aria-hidden="true"></span>
                <span>{registrationLabel}</span>
                <svg className="nav-register-btn__arrow" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M3 8H13M9.5 4.5L13 8L9.5 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            )}
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label={content.accessibility.openMenu}
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              onClick={openMobileDrawer}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 7H20M4 12H20M4 17H14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      </header>

        <section id="hero" ref={heroRef} className="hero" aria-labelledby="hero-title">
          <div className="container hero-content">
            <div className="hero-visual">
              <div className="hero-halo" aria-hidden="true"></div>
              <img
                src={content.assets.heroStatue}
                alt={content.assets.heroStatueAlt}
                className="hero-statue-img"
                width="1100"
                height="1400"
                fetchPriority="high"
              />
              <div className="hero-spotlight" aria-hidden="true"></div>
            </div>
            <div className="hero-copy">
              <p className="eyebrow hero-stagger">{content.event.kicker}</p>
              <div className="hero-wordmark-wrap hero-stagger" style={{ '--stagger': 1 }}>
                <div className="hero-event-name" aria-label={content.event.name}>
              <CuriexLogo variant="hero" ariaLabel={content.event.name} />
                </div>
              </div>
              <div className="headline-orbit-stage">
                <svg className="orbital-rings" viewBox="0 0 820 340" preserveAspectRatio="none" aria-hidden="true">
                  <ellipse cx="410" cy="170" rx="410" ry="170" transform="rotate(-6 410 170)" fill="none" stroke="white" strokeWidth="1" opacity="0.18" />
                </svg>
                <svg className="minerva-crest-emblem" viewBox="0 0 64 64" width="56" height="56" aria-hidden="true">
                  <g fill="none" stroke="#B88A3B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 44C10 35 11 21 19 13" opacity="0.85" />
                    <path d="M48 44C54 35 53 21 45 13" opacity="0.85" />
                    <path d="M22 14L27 20H37L42 14" stroke="#C3B3AD" />
                    <path d="M23 20C21 28 23 39 32 45C41 39 43 28 41 20" fill="rgba(61, 16, 30, 0.55)" />
                    <circle cx="27.5" cy="24" r="3" stroke="#C3B3AD" />
                    <circle cx="36.5" cy="24" r="3" stroke="#C3B3AD" />
                    <path d="M32 26V29.5" />
                    <path d="M26 32C28 35 36 35 38 32" opacity="0.8" />
                    <path d="M24 49H40" stroke="#C3B3AD" />
                  </g>
                </svg>
                <h1 id="hero-title" className="hero-display">
                  <span className="hero-display__line"><span className="hero-display__reveal">{content.event.headline[0]}</span></span>
                  <span className="hero-display__line"><span className="hero-display__reveal"><em>{content.event.headline[1]}</em></span></span>
                </h1>
              </div>
              <div className="hero-divider hero-stagger" style={{ '--stagger': 2 }} aria-hidden="true"></div>
              <p className="hero-tagline hero-stagger" style={{ '--stagger': 3 }}>{content.event.tagline}</p>
              <p className="hero-lead hero-stagger" style={{ '--stagger': 4 }}>{content.event.supportingLine}</p>
              <div className="hero-actions hero-stagger" style={{ '--stagger': 5 }}>
                {registrationIsOpen ? (
                  <a className="btn btn--primary" id="hero-register-btn" href={content.registration.url}>{content.labels.register}</a>
                ) : (
                  <button className="btn btn--primary" id="hero-register-btn" type="button" disabled>{registrationLabel}</button>
                )}
                {communityUrl && <a className="btn btn--secondary" href={communityUrl}>{content.labels.joinCommunity}</a>}
                {content.brochureUrl && <a className="btn btn--secondary" href={content.brochureUrl} download>{content.labels.downloadBrochure}</a>}
              </div>
            </div>
          </div>
          <div className="hero-cursor" aria-hidden="true">
            <span className="hero-cursor__ring"></span>
            <span className="hero-cursor__dot"></span>
            <span className="hero-cursor__label">{content.labels.cursorExplore}</span>
          </div>
          <div className="greek-meander-frieze" aria-hidden="true"></div>
        </section>

      <main id="main-content" className="gr">
          <EventStrip
            now={now}
            phase={eventPhase}
          />
          <AnnouncementBanner />
          <CuriexSections now={now} buildathonBannerRef={buildathonBannerRef} showAfterEvent={eventPhase === 'ended'} />
      </main>
      <SiteFooter />

      <MobileNavDrawer
        ref={mobileDrawerRef}
        onOpenChange={setDrawerOpen}
        links={content.navigation.tabs}
        externalLinks={content.navigation.externalLinks}
        registrationUrl={content.registration.url}
        registrationIsOpen={registrationIsOpen}
      />
    </div>
  );
}
