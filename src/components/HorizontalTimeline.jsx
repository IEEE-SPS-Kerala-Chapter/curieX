import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Accessible horizontal scroll-snap timeline schedule for CurieX.
 * Follows modern carousel & scrollability-affordance best practices:
 * - Native inline scroll-snap track (`overscroll-behavior-x: contain`)
 * - Previous/Next buttons with focus redirection when reaching ends
 * - Slide markers using shape + border + color for WCAG 1.4.1
 * - Live rAF-throttled marker tracking + settled `scrollend` (or debounced scroll fallback) status announcements
 * - Scroll-driven edge fades with IntersectionObserver fallback
 */
export default function HorizontalTimeline({ days }) {
  const dayKeys = Object.keys(days);
  const [activeDay, setActiveDay] = useState(dayKeys[0]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [edgeHints, setEdgeHints] = useState({ start: false, end: false });
  const [isDragging, setIsDragging] = useState(false);
  const [userPausedAuto, setUserPausedAuto] = useState(false);

  const tabRefs = useRef([]);
  const trackRef = useRef(null);
  const prevBtnRef = useRef(null);
  const nextBtnRef = useRef(null);
  const pendingTargetRef = useRef(null);
  const lastSettledIndexRef = useRef(0);
  const scrollRafRef = useRef(null);
  const settleTimerRef = useRef(null);
  const userInitiatedRef = useRef(false);
  const dragStateRef = useRef({ active: false, startX: 0, startScrollLeft: 0, lastX: 0, velocity: 0, lastTime: 0 });
  const momentumRafRef = useRef(null);
  const autoScrollPausedRef = useRef(false);
  const userPausedAutoRef = useRef(false);
  const manualCooldownUntilRef = useRef(0);

  const currentDay = days[activeDay];
  const items = currentDay.items;
  const total = items.length;

  const getNearestSlideIndex = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0;
    const slides = Array.from(track.querySelectorAll('[data-timeline-slide]'));
    if (slides.length === 0) return 0;

    const trackRect = track.getBoundingClientRect();
    const trackCenter = trackRect.left + trackRect.width / 2;
    let bestIdx = 0;
    let bestDist = Infinity;

    slides.forEach((slide, idx) => {
      const rect = slide.getBoundingClientRect();
      const slideCenter = rect.left + rect.width / 2;
      const dist = Math.abs(slideCenter - trackCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });

    return bestIdx;
  }, []);

  const scrollToSlide = useCallback(
    (targetIdx, { smooth = true } = {}) => {
      const track = trackRef.current;
      if (!track) return;
      const clamped = Math.max(0, Math.min(total - 1, targetIdx));
      const slides = track.querySelectorAll('[data-timeline-slide]');
      const slide = slides[clamped];
      if (!slide) return;

      userInitiatedRef.current = true;
      manualCooldownUntilRef.current = performance.now() + 2600;
      pendingTargetRef.current = clamped;
      setActiveIndex(clamped);

      const trackRect = track.getBoundingClientRect();
      const slideRect = slide.getBoundingClientRect();
      const delta = slideRect.left + slideRect.width / 2 - (trackRect.left + trackRect.width / 2);
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      track.scrollBy({
        left: delta,
        behavior: smooth && !prefersReduced ? 'smooth' : 'auto',
      });
    },
    [total]
  );

  // Reset track to slide 0 when switching Day I / Day II
  useEffect(() => {
    const track = trackRef.current;
    pendingTargetRef.current = null;
    userInitiatedRef.current = false;
    lastSettledIndexRef.current = 0;
    setActiveIndex(0);
    setStatusMessage('');
    if (track) {
      track.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [activeDay]);

  // Redirect focus cleanly if Previous or Next becomes disabled while focused
  useEffect(() => {
    if (activeIndex === 0 && document.activeElement === prevBtnRef.current) {
      nextBtnRef.current?.focus();
    } else if (activeIndex === total - 1 && document.activeElement === nextBtnRef.current) {
      prevBtnRef.current?.focus();
    }
  }, [activeIndex, total]);

  // Scroll tracking, scrollend/debounced settle, and IntersectionObserver fade fallback
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const handleSettled = () => {
      const settledIdx = getNearestSlideIndex();
      pendingTargetRef.current = null;
      setActiveIndex(settledIdx);

      if (userInitiatedRef.current && settledIdx !== lastSettledIndexRef.current) {
        const item = items[settledIdx];
        setStatusMessage(`Slide ${settledIdx + 1} of ${total}: ${item.time} — ${item.title}`);
      }
      lastSettledIndexRef.current = settledIdx;
    };

    const supportsScrollEnd = 'onscrollend' in window;

    const handleScroll = () => {
      userInitiatedRef.current = true;

      if (pendingTargetRef.current === null) {
        if (scrollRafRef.current === null) {
          scrollRafRef.current = window.requestAnimationFrame(() => {
            scrollRafRef.current = null;
            const nearest = getNearestSlideIndex();
            setActiveIndex((prev) => (prev === nearest ? prev : nearest));
          });
        }
      }

      if (!supportsScrollEnd) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = window.setTimeout(handleSettled, 140);
      }
    };

    track.addEventListener('scroll', handleScroll, { passive: true });
    if (supportsScrollEnd) {
      track.addEventListener('scrollend', handleSettled);
    }

    // Smooth mouse-wheel horizontal glide when hovering the timeline (passes through to vertical page scroll at either end)
    const handleWheel = (event) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return; // native horizontal trackpad scroll
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 1) return;

      const delta = event.deltaY;
      const atStart = track.scrollLeft <= 1 && delta < 0;
      const atEnd = track.scrollLeft >= maxScroll - 1 && delta > 0;
      if (atStart || atEnd) return;

      event.preventDefault();
      userInitiatedRef.current = true;
      manualCooldownUntilRef.current = performance.now() + 2200;
      window.cancelAnimationFrame(momentumRafRef.current);
      track.scrollLeft += delta * 1.15;
    };
    track.addEventListener('wheel', handleWheel, { passive: false });

    // Fallback for browsers without CSS scroll-driven animation-timeline: scroll()
    let observer = null;
    const supportsScrollTimeline =
      typeof CSS !== 'undefined' && CSS.supports('animation-timeline', 'scroll()');
    if (!supportsScrollTimeline) {
      const slides = track.querySelectorAll('[data-timeline-slide]');
      const first = slides[0];
      const last = slides[slides.length - 1];
      if (first && last) {
        observer = new IntersectionObserver(
          (entries) => {
            setEdgeHints((prev) => {
              let nextStart = prev.start;
              let nextEnd = prev.end;
              for (const entry of entries) {
                if (entry.target === first) nextStart = entry.intersectionRatio < 0.98;
                if (entry.target === last) nextEnd = entry.intersectionRatio < 0.98;
              }
              if (nextStart === prev.start && nextEnd === prev.end) return prev;
              return { start: nextStart, end: nextEnd };
            });
          },
          { root: track, threshold: 0.98, rootMargin: '2px' }
        );
        observer.observe(first);
        observer.observe(last);
      }
    }

    // Continuous smooth horizontal auto-scroll (pauses on hover, focus, drag, or reduced motion)
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let autoRafId = 0;
    let lastAutoTime = performance.now();
    let endHoldUntil = 0;
    let returningToStart = false;
    let fractionalPos = track.scrollLeft;

    const autoTick = (now) => {
      autoRafId = window.requestAnimationFrame(autoTick);
      const dt = Math.min((now - lastAutoTime) / 1000, 0.05);
      lastAutoTime = now;

      if (
        prefersReduced ||
        document.hidden ||
        autoScrollPausedRef.current ||
        userPausedAutoRef.current ||
        dragStateRef.current.active ||
        now < manualCooldownUntilRef.current
      ) {
        fractionalPos = track.scrollLeft;
        return;
      }

      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 4) return;

      if (returningToStart) {
        if (track.scrollLeft <= 2) {
          returningToStart = false;
          fractionalPos = 0;
          endHoldUntil = now + 900;
        }
        return;
      }

      if (now < endHoldUntil) {
        fractionalPos = track.scrollLeft;
        return;
      }

      if (track.scrollLeft >= maxScroll - 2) {
        if (endHoldUntil === 0) {
          endHoldUntil = now + 1300;
          return;
        }
        endHoldUntil = 0;
        returningToStart = true;
        track.scrollTo({ left: 0, behavior: 'smooth' });
        return;
      }

      // Keep fractional accumulator in sync if track was moved externally
      if (Math.abs(fractionalPos - track.scrollLeft) > 3) {
        fractionalPos = track.scrollLeft;
      }
      fractionalPos = Math.min(maxScroll, fractionalPos + 42 * dt);
      track.scrollLeft = fractionalPos;
    };

    if (!prefersReduced) {
      autoRafId = window.requestAnimationFrame(autoTick);
    }

    return () => {
      window.cancelAnimationFrame(autoRafId);
      track.removeEventListener('scroll', handleScroll);
      track.removeEventListener('wheel', handleWheel);
      if (supportsScrollEnd) {
        track.removeEventListener('scrollend', handleSettled);
      }
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
      window.cancelAnimationFrame(momentumRafRef.current);
      window.clearTimeout(settleTimerRef.current);
      observer?.disconnect();
    };
  }, [activeDay, getNearestSlideIndex, items, total]);

  const handleTabKeyDown = (event, index) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const dir = event.key === 'ArrowRight' ? 1 : -1;
      const nextIdx = (index + dir + dayKeys.length) % dayKeys.length;
      setActiveDay(dayKeys[nextIdx]);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const handleStep = (delta) => {
    const base = pendingTargetRef.current ?? activeIndex;
    scrollToSlide(base + delta);
  };

  // Smooth mouse drag-to-scroll with inertia glide
  const handleTrackPointerDown = (event) => {
    manualCooldownUntilRef.current = performance.now() + 2600;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;
    window.cancelAnimationFrame(momentumRafRef.current);
    track.setPointerCapture(event.pointerId);
    dragStateRef.current = {
      active: true,
      startX: event.clientX,
      startScrollLeft: track.scrollLeft,
      lastX: event.clientX,
      velocity: 0,
      lastTime: performance.now(),
    };
    setIsDragging(true);
  };

  const handleTrackPointerMove = (event) => {
    const state = dragStateRef.current;
    const track = trackRef.current;
    if (!state.active || !track) return;
    const now = performance.now();
    const dt = Math.max(1, now - state.lastTime);
    const dx = event.clientX - state.lastX;
    state.velocity = (dx / dt) * 16;
    state.lastX = event.clientX;
    state.lastTime = now;
    track.scrollLeft = state.startScrollLeft - (event.clientX - state.startX);
  };

  const handleTrackPointerUp = () => {
    const state = dragStateRef.current;
    const track = trackRef.current;
    if (!state.active) return;
    state.active = false;
    setIsDragging(false);

    if (!track || Math.abs(state.velocity) < 0.6) return;
    let vel = -state.velocity;
    const glide = () => {
      vel *= 0.92;
      if (Math.abs(vel) < 0.35) return;
      track.scrollLeft += vel;
      momentumRafRef.current = window.requestAnimationFrame(glide);
    };
    momentumRafRef.current = window.requestAnimationFrame(glide);
  };

  return (
    <div className="schedule-tabs-wrapper reveal-card">
      <div className="tablist" role="tablist" aria-label="Program days">
        {dayKeys.map((dayKey, index) => {
          const day = days[dayKey];
          const selected = activeDay === dayKey;
          return (
            <button
              key={dayKey}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${dayKey}`}
              aria-selected={selected}
              aria-controls={`panel-${dayKey}`}
              tabIndex={selected ? 0 : -1}
              className={`tab-btn ${selected ? 'is-active' : ''}`}
              onClick={() => setActiveDay(dayKey)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
            >
              <span className="tab-day">{day.label}</span>
              <span className="tab-sub">{day.sub}</span>
            </button>
          );
        })}
      </div>

      <section
        id={`panel-${activeDay}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeDay}`}
        aria-roledescription="carousel"
        aria-label={`${currentDay.label} horizontal schedule timeline`}
        className="timeline-carousel panel-enter"
        key={activeDay}
        onMouseEnter={() => {
          autoScrollPausedRef.current = true;
        }}
        onMouseLeave={() => {
          autoScrollPausedRef.current = false;
        }}
        onFocus={() => {
          autoScrollPausedRef.current = true;
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            autoScrollPausedRef.current = false;
          }
        }}
      >
        <div className="timeline-carousel__bar">
          <div className="timeline-carousel__meta">
            <span className="timeline-date-pill">{currentDay.dateBadge}</span>
            <span className="timeline-progress-label">
              Milestone {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </div>

          <div className="timeline-carousel__controls">
            <button
              type="button"
              className="timeline-nav-btn"
              onClick={() => {
                const next = !userPausedAuto;
                userPausedAutoRef.current = next;
                setUserPausedAuto(next);
              }}
            >
              <span>{userPausedAuto ? 'Play' : 'Pause'}</span>
            </button>
            <button
              ref={prevBtnRef}
              type="button"
              className="timeline-nav-btn"
              aria-label="Previous schedule milestone"
              disabled={activeIndex <= 0}
              onClick={() => handleStep(-1)}
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M10.5 3.5L6 8L10.5 12.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Prev</span>
            </button>
            <button
              ref={nextBtnRef}
              type="button"
              className="timeline-nav-btn"
              aria-label="Next schedule milestone"
              disabled={activeIndex >= total - 1}
              onClick={() => handleStep(1)}
            >
              <span>Next</span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M5.5 3.5L10 8L5.5 12.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className={`timeline-track ${isDragging ? 'is-dragging' : ''} ${edgeHints.start ? 'more-start' : ''} ${edgeHints.end ? 'more-end' : ''}`}
          tabIndex={0}
          role="group"
          aria-label="Horizontal event timeline milestones"
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={handleTrackPointerUp}
          onPointerCancel={handleTrackPointerUp}
          onLostPointerCapture={handleTrackPointerUp}
        >
          {items.map((item, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <article
                key={`${activeDay}-${item.step}`}
                data-timeline-slide
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} of ${total}`}
                className={`timeline-card ${isCurrent ? 'is-current' : ''}`}
              >
                <div className="timeline-node-row" aria-hidden="true">
                  <span className="timeline-node-dot">
                    <span className="timeline-node-num">{item.step}</span>
                  </span>
                  <span className="timeline-node-rail"></span>
                </div>

                <div className="timeline-card__body">
                  <div className="timeline-card__top">
                    <span className="timeline-time">{item.time}</span>
                    <span className="timeline-format-badge">{item.format}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </article>
            );
          })}
        </div>

        <p className="visually-hidden" role="status" aria-live="polite">
          {statusMessage}
        </p>
      </section>
    </div>
  );
}
