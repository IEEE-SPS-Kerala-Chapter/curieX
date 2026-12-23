import { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import CuriexLogo from './CuriexLogo.jsx';
import EntityLogo from './EntityLogo.jsx';
import HeroCountdown from './HeroCountdown.jsx';
import { ABOUT_ENTITIES, EVENT_DETAILS } from '../data/eventData.js';
import { emitOrbitState, getScrollVelocity } from '../utils/scrollReactive.js';

const DESKTOP_CHAPTERS = [
  { id: 'hero', num: '01', label: 'Hero', targetProgress: 0 },
  { id: 'about', num: '02', label: 'Manifesto', targetProgress: 0.5 },
  { id: 'pillars', num: '03', label: 'Pillars', targetProgress: 1 },
];

const MOBILE_CHAPTERS = [
  { id: 'hero', num: '01', label: 'Hero', targetProgress: 0 },
  { id: 'about', num: '02', label: 'Manifesto', targetProgress: 1 / 3 },
  { id: 'pillars-a', num: '03', label: 'Pillars I', targetProgress: 2 / 3 },
  { id: 'pillars-b', num: '04', label: 'Pillars II', targetProgress: 1 },
];

/**
 * Unified Hero + About horizontal orbital stage around the fixed 3D Minerva statue.
 * Works identically on desktop (3 panels, 320svh) and mobile (4 compact panels, 380svh):
 * natural vertical scrolling drives horizontal glide around Minerva with smooth
 * touch-safe auto-snap onto every slide.
 */
export default function HeroAboutOrbitalStage({
  ref,
  showLogo,
  showRest,
  onOpenRegistration,
  onChapterChange,
  scrollPageTo,
}) {
  const stageRef = useRef(null);
  const stickyRef = useRef(null);
  const spotBeamRef = useRef(null);
  const bottomFadeRef = useRef(null);
  const mobileScrimRef = useRef(null);
  const dotsWrapRef = useRef(null);
  const railRef = useRef(null);

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true
  );

  const activeChapterRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)');
    const handleChange = () => setIsDesktop(mq.matches);
    handleChange();
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const updateChapter = useCallback(
    (idx, progress) => {
      if (activeChapterRef.current !== idx) {
        activeChapterRef.current = idx;
        onChapterChange?.(idx, progress);
      }
    },
    [onChapterChange]
  );

  // Unified vertical-scroll -> horizontal orbital translation + touch-safe auto-snap (Desktop & Mobile)
  useEffect(() => {
    const stage = stageRef.current;
    const rail = railRef.current;
    if (!stage || !rail) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!showRest || prefersReduced) {
      rail.style.transform = '';
      emitOrbitState({ progress: 0, visible: true, mode: isDesktop ? 'desktop' : 'mobile' });
      return undefined;
    }

    const activeChapters = isDesktop ? DESKTOP_CHAPTERS : MOBILE_CHAPTERS;
    const snapPoints = activeChapters.map((c) => c.targetProgress);
    const supportsScrollEnd = typeof window !== 'undefined' && 'onscrollend' in window;
    // Use native GPU-composited CSS view-timeline for zero-lag rail & overlay scrubbing where supported
    const supportsGpuOrbit =
      typeof CSS !== 'undefined' &&
      CSS.supports('(animation-timeline: view()) and (animation-range: contain 0% contain 100%)');

    let rafId = 0;
    let snapTimerId = 0;
    let lastProgress = 0;
    let lastDirection = 0;
    let ignoreSnapUntil = 0;
    let isTouching = false;
    let touchStartY = 0;
    let touchStartTime = 0;
    let wasFastFlick = false;
    let cachedScrollable = 1;
    let cachedMaxShift = 0;
    let lastMeasuredWidth = window.innerWidth;
    let lastScrollY = window.scrollY;
    let lastDotIdx = -1;

    if (supportsGpuOrbit) {
      rail.style.transform = '';
      if (spotBeamRef.current) spotBeamRef.current.style.opacity = '';
      if (bottomFadeRef.current) bottomFadeRef.current.style.opacity = '';
      if (mobileScrimRef.current) mobileScrimRef.current.style.opacity = '';
    }

    const syncDotsDom = (idx) => {
      if (isDesktop || idx === lastDotIdx || !dotsWrapRef.current) return;
      lastDotIdx = idx;
      const buttons = dotsWrapRef.current.querySelectorAll('.orbital-mob-dot');
      buttons.forEach((btn, i) => {
        const active = i === idx;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    };

    const getStablePinHeight = () => {
      if (isDesktop) {
        return stickyRef.current?.offsetHeight || window.innerHeight || 844;
      }
      const lvhEl = document.querySelector('.site-fixed-backdrop');
      return lvhEl?.offsetHeight || stickyRef.current?.offsetHeight || window.innerHeight || 844;
    };

    const measure = () => {
      lastMeasuredWidth = window.innerWidth;
      const pinHeight = getStablePinHeight();
      cachedScrollable = Math.max(1, stage.offsetHeight - pinHeight);
      cachedMaxShift = Math.max(0, rail.scrollWidth - window.innerWidth);
    };

    measure();

    const triggerSnap = () => {
      snapTimerId = 0;
      const now = performance.now();
      if (now < ignoreSnapUntil || isTouching || (!isDesktop && wasFastFlick)) return;

      if (isDesktop && Math.abs(getScrollVelocity()) > 1.35) {
        snapTimerId = window.setTimeout(triggerSnap, 110);
        return;
      }

      if (!isDesktop && Math.abs(window.scrollY - lastScrollY) > 0.5) {
        lastScrollY = window.scrollY;
        snapTimerId = window.setTimeout(triggerSnap, 180);
        return;
      }

      const rect = stage.getBoundingClientRect();
      const scrollable = cachedScrollable;
      const scrolled = -rect.top;

      if (scrolled <= 4 || scrolled >= scrollable - 4) return;

      const progress = Math.min(1, Math.max(0, scrolled / scrollable));
      const biased = Math.min(1, Math.max(0, progress + lastDirection * 0.075));
      let bestTarget = snapPoints[0];
      let bestDist = Infinity;
      for (const pt of snapPoints) {
        const d = Math.abs(biased - pt);
        if (d < bestDist) {
          bestDist = d;
          bestTarget = pt;
        }
      }

      if (Math.abs(progress - bestTarget) < 0.018) return;

      const stageTop = rect.top + window.scrollY;
      const targetY = stageTop + scrollable * bestTarget;
      ignoreSnapUntil = performance.now() + 700;
      if (scrollPageTo) {
        scrollPageTo(targetY, { duration: 0.56 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    };

    const syncOrbit = () => {
      rafId = 0;
      lastScrollY = window.scrollY;
      const rect = stage.getBoundingClientRect();
      const scrollable = cachedScrollable;
      const rawScrolled = -rect.top;
      const scrolled = Math.min(scrollable, Math.max(0, rawScrolled));
      const progress = scrolled / scrollable;
      const visible = rect.bottom > -40;

      const delta = progress - lastProgress;
      if (Math.abs(delta) > 0.0005) {
        lastDirection = delta > 0 ? 1 : -1;
        lastProgress = progress;
      }

      // Only apply JS transforms/opacities as fallback when native CSS view-timeline isn't available
      if (!supportsGpuOrbit) {
        rail.style.transform = `translate3d(${(-progress * cachedMaxShift).toFixed(2)}px, 0, 0)`;

        const fadeSpeed = isDesktop ? 2.4 : 3.35;
        const spotFade = visible ? Math.max(0, 1 - progress * fadeSpeed) : 0;
        const spotStr = spotFade.toFixed(3);
        if (spotBeamRef.current) spotBeamRef.current.style.opacity = spotStr;
        if (bottomFadeRef.current) bottomFadeRef.current.style.opacity = spotStr;
        if (mobileScrimRef.current && !isDesktop) {
          mobileScrimRef.current.style.opacity = (1 - spotFade).toFixed(3);
        }
      }

      emitOrbitState({ progress, visible, mode: isDesktop ? 'desktop' : 'mobile' });

      const slideIdx = Math.round(progress * (activeChapters.length - 1));
      syncDotsDom(slideIdx);
      updateChapter(slideIdx, progress);

      if (isDesktop || !supportsScrollEnd) {
        window.clearTimeout(snapTimerId);
        if (!isTouching && rawScrolled > 4 && rawScrolled < scrollable - 4 && performance.now() >= ignoreSnapUntil) {
          snapTimerId = window.setTimeout(triggerSnap, isDesktop ? 170 : 320);
        }
      }
    };

    const scheduleSync = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncOrbit);
      }
    };

    const handleResize = () => {
      if (!isDesktop && Math.abs(window.innerWidth - lastMeasuredWidth) < 2) {
        return;
      }
      measure();
      scheduleSync();
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    ro?.observe(stage);
    ro?.observe(rail);

    const handleTouchStart = (e) => {
      isTouching = true;
      wasFastFlick = false;
      touchStartY = e.touches?.[0]?.clientY ?? 0;
      touchStartTime = performance.now();
      window.clearTimeout(snapTimerId);
    };

    const handleTouchEnd = (e) => {
      isTouching = false;
      const endY = e.changedTouches?.[0]?.clientY ?? touchStartY;
      const elapsed = Math.max(1, performance.now() - touchStartTime);
      const velocity = Math.abs(endY - touchStartY) / elapsed; // px/ms
      // Do not yank or auto-snap if the user deliberately flicked hard through the orbital stage
      wasFastFlick = velocity > 0.55;
      if (!supportsScrollEnd && !wasFastFlick) {
        window.clearTimeout(snapTimerId);
        snapTimerId = window.setTimeout(triggerSnap, 320);
      }
    };

    const handleScrollEnd = () => {
      if (!isDesktop && !isTouching && !wasFastFlick && performance.now() >= ignoreSnapUntil) {
        window.clearTimeout(snapTimerId);
        snapTimerId = window.setTimeout(triggerSnap, 60);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.querySelector('dialog[open]')) return;
      const rect = stage.getBoundingClientRect();
      const scrollable = cachedScrollable;
      const rawScrolled = -rect.top;
      if (rawScrolled < -20 || rawScrolled > scrollable + 20) return;

      const curIdx = activeChapterRef.current;
      const nextIdx = curIdx + (event.key === 'ArrowRight' ? 1 : -1);
      if (nextIdx < 0 || nextIdx >= activeChapters.length) return;
      event.preventDefault();
      const stageTop = rect.top + window.scrollY;
      const targetY = stageTop + scrollable * activeChapters[nextIdx].targetProgress;
      ignoreSnapUntil = performance.now() + 700;
      if (scrollPageTo) {
        scrollPageTo(targetY, { duration: 0.65 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    };

    syncOrbit();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    if (supportsScrollEnd) {
      window.addEventListener('scrollend', handleScrollEnd, { passive: true });
    }
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(snapTimerId);
      ro?.disconnect();
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      if (supportsScrollEnd) {
        window.removeEventListener('scrollend', handleScrollEnd);
      }
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDesktop, showRest, updateChapter, scrollPageTo]);

  const jumpToChapter = useCallback(
    (index) => {
      const stage = stageRef.current;
      if (!stage) return;

      const chaptersList = isDesktop ? DESKTOP_CHAPTERS : MOBILE_CHAPTERS;
      const chapter = chaptersList[Math.max(0, Math.min(chaptersList.length - 1, index))];
      const stageTop = stage.getBoundingClientRect().top + window.scrollY;
      const lvhEl = !isDesktop ? document.querySelector('.site-fixed-backdrop') : null;
      const pinHeight = lvhEl?.offsetHeight || stickyRef.current?.offsetHeight || window.innerHeight || 844;
      const scrollable = Math.max(0, stage.offsetHeight - pinHeight);
      const targetY = stageTop + scrollable * chapter.targetProgress;
      if (scrollPageTo) {
        scrollPageTo(targetY, { duration: 0.72 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    },
    [isDesktop, scrollPageTo]
  );

  useImperativeHandle(
    ref,
    () => ({
      jumpToHero: () => jumpToChapter(0),
      jumpToAbout: () => jumpToChapter(1),
      jumpToPillars: () => jumpToChapter(2),
    }),
    [jumpToChapter]
  );

  return (
    <div
      ref={stageRef}
      id="hero"
      className={`orbital-stage ${showRest ? 'is-orbital-ready' : 'is-orbital-intro'}`}
    >
      {/* Semantic anchor target for #about */}
      <span id="about" className="orbital-about-anchor" aria-hidden="true"></span>

      <div ref={stickyRef} className="orbital-sticky">
        <div ref={spotBeamRef} className="orbital-spot-beam" aria-hidden="true"></div>
        <div ref={bottomFadeRef} className="orbital-bottom-fade" aria-hidden="true"></div>
        <div ref={mobileScrimRef} className="orbital-mobile-scrim" aria-hidden="true"></div>
        <div
          ref={railRef}
          className="orbital-rail"
        >
          {/* PANEL 01 — HERO (CENTERED MINERVA SPOTLIGHT POSTER) */}
          <section className="orbital-panel orbital-panel--hero" data-orbital-slide aria-labelledby="hero-title">
            <div className="hero-poster-grid">
              {/* TOP CENTER — MONUMENTAL EDITORIAL QUOTE */}
              <div
                className={`hero-poster-quote intro-rest-stage ${showRest ? 'is-revealed' : ''}`}
                style={{ '--rest-delay': '40ms' }}
              >
                <h1 id="hero-title" className="hero-display hero-display--monument">
                  <span className="hero-display__line hero-display__line--upper">Where wisdom</span>
                  <span className="hero-display__line hero-display__line--lower"><em>commands the signal.</em></span>
                </h1>
              </div>

              {/* LEFT COLUMN — DATE, VENUE & LIVE COUNTDOWN */}
              <aside
                className={`hero-poster-left intro-rest-stage ${showRest ? 'is-revealed' : ''}`}
                style={{ '--rest-delay': '140ms' }}
                aria-label="Event date, venue, and countdown"
              >
                <div className="hero-meta-block">
                  <div className="hero-meta-item">
                    <span className="hero-meta-label">
                      <svg className="hero-meta-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <rect x="3" y="4.5" width="18" height="16.5" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
                        <path d="M8 2.5V6.5M16 2.5V6.5M3 9.5H21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                      </svg>
                      <span>{EVENT_DETAILS.dateLabel}</span>
                    </span>
                    <strong className="hero-meta-title">{EVENT_DETAILS.dateValue}</strong>
                  </div>

                  <span className="hero-meta-rule" aria-hidden="true"></span>

                  <div className="hero-meta-item">
                    <span className="hero-meta-label">
                      <svg className="hero-meta-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                          d="M12 21C15.5 17.4 19 13.8 19 9.5C19 5.63 15.87 2.5 12 2.5C8.13 2.5 5 5.63 5 9.5C5 13.8 8.5 17.4 12 21Z"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinejoin="round"
                        />
                        <circle cx="12" cy="9.5" r="2.6" stroke="currentColor" strokeWidth="1.6" />
                      </svg>
                      <span>{EVENT_DETAILS.venueLabel}</span>
                    </span>
                    <strong className="hero-meta-title">{EVENT_DETAILS.venueValue}</strong>
                    <span className="hero-meta-sub">{EVENT_DETAILS.venueSub}</span>
                  </div>

                  <span className="hero-meta-rule hero-meta-rule--timer" aria-hidden="true"></span>

                  <div className="hero-left-countdown">
                    <HeroCountdown targetIso={EVENT_DETAILS.countdownTargetIso} />
                  </div>
                </div>
              </aside>

              {/* CENTER — CURIEX WORDMARK IN FRONT OF THE 3D MODEL */}
              <div className="hero-poster-center">
                <div className={`hero-wordmark-wrap hero-wordmark-wrap--front intro-logo-stage ${showLogo ? 'is-revealed' : ''}`}>
                  <CuriexLogo variant="hero" />
                </div>
              </div>

              {/* RIGHT COLUMN — REGISTER & KNOW MORE BUTTONS */}
              <div
                className={`hero-poster-right intro-rest-stage ${showRest ? 'is-revealed' : ''}`}
                style={{ '--rest-delay': '220ms' }}
              >
                <p className="hero-right-kicker">IEEE SPS KERALA · WISP</p>
                <p className="hero-right-summary">
                  Two-day women-only Signal Processing symposium &amp; 24-hour Buildathon.
                </p>
                <div className="hero-actions hero-actions--right">
                  <button
                    type="button"
                    className="btn btn--primary"
                    id="hero-register-btn"
                    onClick={onOpenRegistration}
                  >
                    <span>Register</span>
                    <span className="btn__disc" aria-hidden="true">
                      <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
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

                  <button
                    type="button"
                    className="btn btn--secondary hero-know-more-btn"
                    id="hero-know-more-btn"
                    onClick={() => jumpToChapter(1)}
                  >
                    <span>Know More</span>
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path
                        d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* PANEL 02 — ABOUT & MANIFESTO (ORBITING AROUND MINERVA) */}
          {showRest && (
            <section className="orbital-panel orbital-panel--manifesto" data-orbital-slide aria-labelledby="about-heading">
              <div className="orbital-panel__grid">
                <div className="orbital-model-window" aria-hidden="true"></div>

                <div className="orbital-panel__content orbital-manifesto-layout">
                  <div className="orbital-manifesto-lead">
                    <p className="eyebrow eyebrow--gold">I / THE PANTHEON OF WISDOM</p>
                    <h2 id="about-heading" className="orbital-title">
                      The Wisdom of Athena.
                      <br />
                      The precision of <em>signals.</em>
                    </h2>
                    <p className="orbital-lead-copy">
                      Inspired by <strong>Athena</strong>—mythology’s goddess of wisdom, strategic craft, and mathematics—and named in tribute to pioneer Marie Curie,{' '}
                      <strong>CURIE X</strong> summons women technologists across Kerala to command the signal processing frontier.
                    </p>
                  </div>

                  <aside className="orbital-manifesto-card" aria-label="The Aegis Inscription">
                    <p className="manifesto-quote">
                      “Nothing in life is to be feared, it is only to be understood. Now is the time to understand more, so that we may fear less.”
                    </p>
                    <p className="manifesto-attribution">— Marie Skłodowska-Curie · Inscription of Athena</p>

                    <dl className="orbital-metrics-grid">
                      <div className="metric-item">
                        <dt>Duration</dt>
                        <dd>II Days</dd>
                      </div>
                      <div className="metric-item">
                        <dt>Cohort</dt>
                        <dd>100% Women</dd>
                      </div>
                      <div className="metric-item">
                        <dt>Tracks</dt>
                        <dd>V Impact Tracks</dd>
                      </div>
                      <div className="metric-item">
                        <dt>The Trial</dt>
                        <dd>24-Hr Buildathon</dd>
                      </div>
                    </dl>
                  </aside>
                </div>
              </div>
            </section>
          )}

          {/* PANEL 03 — FOUR PILLARS (DESKTOP: 2x2 GRID; MOBILE: TWO PAIRED SLIDES) */}
          {showRest && isDesktop && (
            <section className="orbital-panel orbital-panel--pillars" data-orbital-slide aria-labelledby="pillars-heading">
              <div className="orbital-panel__grid">
                <div className="orbital-model-window" aria-hidden="true"></div>

                <div className="orbital-panel__content orbital-pillars-layout">
                  <header className="orbital-pillars-head">
                    <p className="eyebrow eyebrow--gold">THE PILLARS BEHIND CURIE X</p>
                    <h3 id="pillars-heading" className="orbital-sub-title">
                      Four entities uniting for <em>women in signals.</em>
                    </h3>
                  </header>

                  <div className="orbital-entities-grid">
                    {ABOUT_ENTITIES.map((entity) => (
                      <article key={entity.id} className="entity-card orbital-entity-card">
                        <div className="entity-card__logo-row">
                          <EntityLogo entity={entity} compact />
                          <span className="entity-card__badge">{entity.badge}</span>
                        </div>
                        <div className="entity-card__body">
                          <h4>{entity.title}</h4>
                          <p className="entity-card__desc">{entity.description}</p>
                        </div>
                        <footer className="entity-card__foot">
                          <a
                            href={entity.href}
                            target={entity.external ? '_blank' : undefined}
                            rel={entity.external ? 'noopener noreferrer' : undefined}
                            className="entity-card__link"
                          >
                            <span>{entity.linkLabel}</span>
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                              <path
                                d="M3.5 8.5L8.5 3.5M8.5 3.5H4.5M8.5 3.5V7.5"
                                stroke="currentColor"
                                strokeWidth="1.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </a>
                        </footer>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {showRest && !isDesktop && (
            <>
              <section className="orbital-panel orbital-panel--pillars-mob" data-orbital-slide aria-label="CURIE X and IEEE SPS Kerala Pillars">
                <div className="orbital-mob-pillars-wrap">
                  <p className="eyebrow eyebrow--gold">THE PILLARS BEHIND CURIE X · I</p>
                  <div className="orbital-mob-entity-stack">
                    {ABOUT_ENTITIES.slice(0, 2).map((entity) => (
                      <article key={entity.id} className="entity-card orbital-entity-card">
                        <div className="entity-card__logo-row">
                          <EntityLogo entity={entity} compact />
                          <span className="entity-card__badge">{entity.badge}</span>
                        </div>
                        <div className="entity-card__body">
                          <h4>{entity.title}</h4>
                          <p className="entity-card__desc">{entity.description}</p>
                        </div>
                        <footer className="entity-card__foot">
                          <a
                            href={entity.href}
                            target={entity.external ? '_blank' : undefined}
                            rel={entity.external ? 'noopener noreferrer' : undefined}
                            className="entity-card__link"
                          >
                            <span>{entity.linkLabel}</span>
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                              <path d="M3.5 8.5L8.5 3.5M8.5 3.5H4.5M8.5 3.5V7.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </a>
                        </footer>
                      </article>
                    ))}
                  </div>
                </div>
              </section>

              <section className="orbital-panel orbital-panel--pillars-mob" data-orbital-slide aria-label="WISP and RIT Pillars">
                <div className="orbital-mob-pillars-wrap">
                  <p className="eyebrow eyebrow--gold">THE PILLARS BEHIND CURIE X · II</p>
                  <div className="orbital-mob-entity-stack">
                    {ABOUT_ENTITIES.slice(2, 4).map((entity) => (
                      <article key={entity.id} className="entity-card orbital-entity-card">
                        <div className="entity-card__logo-row">
                          <EntityLogo entity={entity} compact />
                          <span className="entity-card__badge">{entity.badge}</span>
                        </div>
                        <div className="entity-card__body">
                          <h4>{entity.title}</h4>
                          <p className="entity-card__desc">{entity.description}</p>
                        </div>
                        <footer className="entity-card__foot">
                          <a
                            href={entity.href}
                            target={entity.external ? '_blank' : undefined}
                            rel={entity.external ? 'noopener noreferrer' : undefined}
                            className="entity-card__link"
                          >
                            <span>{entity.linkLabel}</span>
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                              <path d="M3.5 8.5L8.5 3.5M8.5 3.5H4.5M8.5 3.5V7.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </a>
                        </footer>
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            </>
          )}
        </div>

        {showRest && !isDesktop && (
          <div ref={dotsWrapRef} className="orbital-mob-dots" role="tablist" aria-label="Orbital slides">
            {MOBILE_CHAPTERS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                className={`orbital-mob-dot ${idx === 0 ? 'is-active' : ''}`}
                aria-label={`Go to ${ch.label}`}
                aria-selected={idx === 0}
                onClick={() => jumpToChapter(idx)}
              />
            ))}
          </div>
        )}

        <div
          className={`greek-meander-frieze intro-rest-stage ${showRest ? 'is-revealed' : ''}`}
          aria-hidden="true"
        ></div>
      </div>
    </div>
  );
}
