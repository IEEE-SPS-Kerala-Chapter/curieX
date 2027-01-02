import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

/**
 * Crisp isometric/architectural line-art icons per session format,
 * architectural blueprint timeline cards in CURIE X's pearl & gold DNA.
 */
function SessionBlueprintIcon({ format }) {
  const key = (format || '').toLowerCase();

  if (key.includes('agentic') || key.includes('workshop')) {
    return (
      <svg viewBox="0 0 180 100" className="tl-card-art" aria-hidden="true">
        <g fill="none" stroke="rgba(242,231,225,0.68)" strokeWidth="1.2" strokeLinejoin="round">
          <path d="M56 64 L90 80 L124 64 L90 48 Z" fill="rgba(242,231,225,0.04)" />
          <path d="M56 64 V76 L90 92 L124 76 V64 M90 80 V92" />
        </g>
        <g fill="none" stroke="#F4D893" strokeWidth="1.35" strokeLinejoin="round">
          <path d="M68 32 L90 43 L112 32 L90 21 Z" fill="rgba(223,182,100,0.22)" />
          <path d="M68 32 V45 L90 56 L112 45 V32 M90 43 V56" fill="rgba(127,18,45,0.45)" />
          <circle cx="90" cy="32" r="3" fill="#FFF0C4" />
        </g>
      </svg>
    );
  }

  if (key.includes('buildathon')) {
    return (
      <svg viewBox="0 0 180 100" className="tl-card-art" aria-hidden="true">
        <path d="M24 52 Q 52 28, 74 52 T 118 52 T 156 52" fill="none" stroke="rgba(244,216,147,0.45)" strokeWidth="1.3" />
        <path
          d="M74 22 H106 V52 C106 66 97 76 90 81 C83 76 74 66 74 52 Z"
          fill="rgba(223,182,100,0.18)"
          stroke="#F4D893"
          strokeWidth="1.5"
        />
        <path d="M90 30 V70 M80 48 H100" stroke="#FFF0C4" strokeWidth="1.25" strokeLinecap="round" />
      </svg>
    );
  }

  if (key.includes('mentor') || key.includes('matchmaking')) {
    return (
      <svg viewBox="0 0 180 100" className="tl-card-art" aria-hidden="true">
        <g fill="none" stroke="rgba(242,231,225,0.68)" strokeWidth="1.2">
          <ellipse cx="90" cy="56" rx="38" ry="15" fill="rgba(16,6,10,0.4)" />
          <path d="M52 56 V62 A38 15 0 0 0 128 62 V56" />
          <ellipse cx="38" cy="64" rx="8" ry="3.5" />
          <ellipse cx="142" cy="64" rx="8" ry="3.5" />
          <ellipse cx="56" cy="82" rx="8" ry="3.5" />
          <ellipse cx="124" cy="82" rx="8" ry="3.5" />
        </g>
        <path d="M76 28 L90 35 L104 28 L90 21 Z" fill="rgba(223,182,100,0.3)" stroke="#F4D893" strokeWidth="1.3" />
        <path d="M76 28 V38 L90 45 L104 38 V28" fill="none" stroke="#F4D893" strokeWidth="1.2" />
      </svg>
    );
  }

  if (key.includes('refreshment')) {
    return (
      <svg viewBox="0 0 180 100" className="tl-card-art" aria-hidden="true">
        <g fill="none" stroke="rgba(242,231,225,0.7)" strokeWidth="1.2">
          <path d="M62 36 V70 A18 7 0 0 0 98 70 V36" fill="rgba(20,8,12,0.4)" />
          <ellipse cx="80" cy="36" rx="18" ry="7" fill="rgba(223,182,100,0.28)" stroke="#F4D893" strokeWidth="1.4" />
          <path d="M62 48 A18 7 0 0 0 98 48 M62 60 A18 7 0 0 0 98 60" opacity="0.6" />
          <path d="M108 54 L111 74 A8 3 0 0 0 127 74 L130 54" />
          <ellipse cx="119" cy="54" rx="11" ry="3.5" fill="rgba(127,18,45,0.55)" stroke="#F4D893" />
          <path d="M116 45 C116 40, 120 39, 120 34 M123 46 C123 41, 126 40, 126 36" stroke="#F4D893" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  if (key.includes('interactive')) {
    return (
      <svg viewBox="0 0 180 100" className="tl-card-art" aria-hidden="true">
        <g fill="none" stroke="rgba(242,231,225,0.62)" strokeWidth="1.15">
          <circle cx="90" cy="52" r="32" strokeDasharray="4 5" />
          <circle cx="90" cy="52" r="20" stroke="#F4D893" strokeWidth="1.35" />
        </g>
        <path d="M40 52 H66 M114 52 H140" stroke="rgba(244,216,147,0.5)" strokeWidth="1.2" />
        <path d="M84 52 L90 42 L96 52 L90 62 Z" fill="#F4D893" />
      </svg>
    );
  }

  if (key.includes('jury') || key.includes('valedictory')) {
    return (
      <svg viewBox="0 0 180 100" className="tl-card-art" aria-hidden="true">
        <g fill="none" stroke="#F4D893" strokeWidth="1.4" strokeLinecap="round">
          <path d="M62 74 C48 60, 50 32, 72 20" />
          <path d="M118 74 C132 60, 130 32, 108 20" />
          <path d="M74 78 H106 M82 78 V62 H98 V78" stroke="rgba(242,231,225,0.72)" strokeWidth="1.25" />
          <polygon points="90,26 94,38 106,38 96,45 100,56 90,49 80,56 84,45 74,38 86,38" fill="rgba(223,182,100,0.28)" />
        </g>
      </svg>
    );
  }

  if (key.includes('ceremony')) {
    return (
      <svg viewBox="0 0 180 100" className="tl-card-art" aria-hidden="true">
        <g fill="none" stroke="rgba(242,231,225,0.72)" strokeWidth="1.2" strokeLinejoin="round">
          <path d="M52 38 L90 20 L128 38 Z" fill="rgba(223,182,100,0.2)" stroke="#F4D893" strokeWidth="1.35" />
          <line x1="48" y1="42" x2="132" y2="42" stroke="#F4D893" />
          <line x1="62" y1="42" x2="62" y2="74" />
          <line x1="80" y1="42" x2="80" y2="74" />
          <line x1="100" y1="42" x2="100" y2="74" />
          <line x1="118" y1="42" x2="118" y2="74" />
          <line x1="46" y1="74" x2="134" y2="74" stroke="#F4D893" />
          <line x1="42" y1="80" x2="138" y2="80" opacity="0.55" />
        </g>
      </svg>
    );
  }

  // Default: Signal Processing & Talk Session waveform blueprint
  return (
    <svg viewBox="0 0 180 100" className="tl-card-art" aria-hidden="true">
      <line x1="20" y1="54" x2="160" y2="54" stroke="rgba(242,231,225,0.24)" strokeDasharray="3 4" />
      <path
        d="M22 54 C 46 18, 66 86, 90 54 S 134 18, 158 54"
        fill="none"
        stroke="#F4D893"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M22 54 C 48 76, 70 30, 96 54 S 138 78, 158 54"
        fill="none"
        stroke="rgba(242,231,225,0.45)"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <circle cx="90" cy="54" r="4" fill="#FFF0C4" />
    </svg>
  );
}

/**
 * Full-bleed vertical-scroll-to-horizontal pinned schedule carousel.
 * Scrolling vertically glides smoothly across EVERY session of both Day I and Day II
 * along a continuous chronological milestone rail with live Day jump pills and
 * redesigned blueprint-art cards.
 */
export default function HorizontalTimeline({ days, onRegister, scrollPageTo }) {
  const stageRef = useRef(null);
  const viewportRef = useRef(null);
  const railRef = useRef(null);
  const wireRef = useRef(null);
  const wireFillRef = useRef(null);

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true
  );
  const [activeIdx, setActiveIdx] = useState(0);
  const [mobileDayOrder, setMobileDayOrder] = useState(0);
  const [stageHeight, setStageHeight] = useState(4200);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)');
    const handleChange = () => setIsDesktop(mq.matches);
    handleChange();
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // Flatten Day I + Day II into one continuous chronological journey
  const allItems = useMemo(() => {
    const out = [];
    let globalIdx = 0;
    Object.entries(days).forEach(([dayKey, day], dayOrder) => {
      day.items.forEach((item, idxInDay) => {
        out.push({
          ...item,
          globalIdx,
          globalStep: String(globalIdx + 1).padStart(2, '0'),
          dayKey,
          dayOrder,
          dayLabel: day.label,
          dayDate: day.dateBadge,
          isDayStart: idxInDay === 0,
        });
        globalIdx += 1;
      });
    });
    return out;
  }, [days]);

  const total = allItems.length;
  const day2StartIdx = useMemo(() => {
    const found = allItems.findIndex((it) => it.dayOrder === 1);
    return found >= 0 ? found : 0;
  }, [allItems]);

  const activeItem = allItems[activeIdx] || allItems[0];
  const activeDayOrder = isDesktop ? (activeItem?.dayOrder ?? 0) : mobileDayOrder;

  // Desktop (>= 900px): map horizontal rail overflow to pinned vertical scroll height.
  // Mobile (< 900px) & reduced-motion: natural vertical timeline scroll with lightweight day tracking.
  useEffect(() => {
    const stage = stageRef.current;
    const viewport = viewportRef.current;
    const rail = railRef.current;
    if (!stage || !viewport || !rail) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const getOffsetTopInRail = (el) => {
      let y = 0;
      let cur = el;
      while (cur && cur !== rail) {
        y += cur.offsetTop;
        cur = cur.offsetParent;
      }
      return y;
    };

    if (!isDesktop || prefersReduced) {
      rail.style.transform = '';
      if (wireRef.current) {
        wireRef.current.style.left = '';
        wireRef.current.style.width = '';
      }
      setStageHeight(0);

      const wire = wireRef.current;
      const wireFill = wireFillRef.current;
      const nodes = Array.from(rail.querySelectorAll('[data-tl-idx]'));
      const dots = Array.from(rail.querySelectorAll('.tl-axis-dot'));

      let dotCentersY = [];
      let wireTopPx = 0;
      let wireSpanY = 1;
      let lastCurrentIdx = -1;
      let lastDayIdx = -1;
      let mobileRafId = 0;
      let isScheduleInView = true;

      const applyNodeHighlightDom = (curIdx) => {
        if (curIdx === lastCurrentIdx) return;
        lastCurrentIdx = curIdx;
        for (let i = 0; i < nodes.length; i++) {
          nodes[i].classList.toggle('is-current', i === curIdx);
          nodes[i].classList.toggle('is-passed', i < curIdx);
        }
        const nextDayOrder = curIdx >= day2StartIdx ? 1 : 0;
        if (nextDayOrder !== lastDayIdx) {
          lastDayIdx = nextDayOrder;
          setMobileDayOrder(nextDayOrder);
        }
      };

      const measureMobileWire = () => {
        if (dots.length < 2) return;
        // .tl-axis-dot uses top: 50% + translateY(-50%), so offsetTop already equals its visual vertical center
        dotCentersY = dots.map((dot) => getOffsetTopInRail(dot));
        wireTopPx = dotCentersY[0];
        wireSpanY = Math.max(1, dotCentersY[dotCentersY.length - 1] - wireTopPx);
        if (wire) {
          wire.style.top = `${wireTopPx.toFixed(1)}px`;
          wire.style.bottom = 'auto';
          wire.style.height = `${wireSpanY.toFixed(1)}px`;
        }
      };

      const syncMobileTimeline = () => {
        mobileRafId = 0;
        if (!isScheduleInView || dotCentersY.length < 2) return;
        const railTop = rail.getBoundingClientRect().top;
        const focusY = (window.innerHeight || 844) * 0.48;
        const localY = focusY - railTop;

        const progress = prefersReduced
          ? 1
          : Math.min(1, Math.max(0, (localY - wireTopPx) / wireSpanY));

        if (wireFill) {
          wireFill.style.transform = `scaleY(${progress.toFixed(4)})`;
        }

        // Light up every dot, pill & card identically to desktop with zero React re-renders
        let curIdx = 0;
        for (let i = 0; i < dotCentersY.length; i++) {
          if (localY >= dotCentersY[i] - 18) {
            curIdx = i;
          } else {
            break;
          }
        }
        applyNodeHighlightDom(curIdx);
      };

      const scheduleMobileSync = () => {
        if (isScheduleInView && !mobileRafId) {
          mobileRafId = window.requestAnimationFrame(syncMobileTimeline);
        }
      };

      measureMobileWire();
      syncMobileTimeline();

      let stageIo = null;
      if (typeof IntersectionObserver !== 'undefined') {
        stageIo = new IntersectionObserver(
          (entries) => {
            isScheduleInView = Boolean(entries[0]?.isIntersecting);
            if (isScheduleInView) {
              measureMobileWire();
              scheduleMobileSync();
            }
          },
          { rootMargin: '250px 0px' }
        );
        stageIo.observe(stage);
      }

      const ro = typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measureMobileWire();
            scheduleMobileSync();
          })
        : null;
      ro?.observe(rail);

      window.addEventListener('scroll', scheduleMobileSync, { passive: true });
      window.addEventListener('resize', measureMobileWire, { passive: true });

      return () => {
        if (mobileRafId) window.cancelAnimationFrame(mobileRafId);
        stageIo?.disconnect();
        ro?.disconnect();
        window.removeEventListener('scroll', scheduleMobileSync);
        window.removeEventListener('resize', measureMobileWire);
      };
    }

    if (wireRef.current) {
      wireRef.current.style.top = '';
      wireRef.current.style.bottom = '';
      wireRef.current.style.height = '';
    }

    let maxShift = 0;
    let dotOffsets = [];
    let wireStartPx = 0;
    let wireSpanPx = 1;
    let rafId = 0;

    // Pure layout-space offsetLeft relative to rail (100% immune to ancestor CSS transforms/scales)
    const getOffsetLeftInRail = (el) => {
      let x = 0;
      let cur = el;
      while (cur && cur !== rail) {
        x += cur.offsetLeft;
        cur = cur.offsetParent;
      }
      return x;
    };

    const measure = () => {
      const vw = viewport.clientWidth || window.innerWidth;
      const vh = window.innerHeight || 844;
      const railW = Math.max(1, rail.scrollWidth);
      maxShift = Math.max(0, railW - vw);

      const dots = rail.querySelectorAll('.tl-axis-dot');
      if (dots.length >= 2) {
        dotOffsets = Array.from(dots, (dot) => getOffsetLeftInRail(dot) + dot.offsetWidth * 0.5);
        wireStartPx = dotOffsets[0];
        wireSpanPx = Math.max(1, dotOffsets[dotOffsets.length - 1] - wireStartPx);
        if (wireRef.current) {
          wireRef.current.style.left = `${wireStartPx.toFixed(1)}px`;
          wireRef.current.style.width = `${wireSpanPx.toFixed(1)}px`;
        }
      }

      // Scale vertical scroll distance (~0.64x of horizontal pixel span) so gliding all 18 sessions feels crisp & effortless
      const verticalTravel = Math.round(maxShift * 0.64) + 220;
      setStageHeight(Math.max(vh + 460, vh + verticalTravel));
    };

    const syncHorizontal = () => {
      rafId = 0;
      const rect = stage.getBoundingClientRect();
      const vh = window.innerHeight || 844;
      const scrollable = Math.max(1, stage.offsetHeight - vh);
      const dwell = Math.min(110, scrollable * 0.08);
      const activeSpan = Math.max(1, scrollable - dwell * 2);
      const scrolled = Math.min(activeSpan, Math.max(0, -rect.top - dwell));
      const progress = scrolled / activeSpan;

      rail.style.transform = `translate3d(${(-progress * maxShift).toFixed(2)}px, 0, 0)`;

      if (wireFillRef.current) {
        let wireProgress = progress;
        if (dotOffsets.length >= 2) {
          const exactIdx = progress * (dotOffsets.length - 1);
          const lo = Math.floor(exactIdx);
          const hi = Math.min(dotOffsets.length - 1, lo + 1);
          const frac = exactIdx - lo;
          const curPx = dotOffsets[lo] + (dotOffsets[hi] - dotOffsets[lo]) * frac;
          wireProgress = Math.min(1, Math.max(0, (curPx - wireStartPx) / wireSpanPx));
        }
        wireFillRef.current.style.transform = `scaleX(${wireProgress.toFixed(4)})`;
      }

      const idx = Math.min(total - 1, Math.max(0, Math.round(progress * (total - 1))));
      setActiveIdx((prev) => (prev === idx ? prev : idx));
    };

    const scheduleSync = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncHorizontal);
    };

    measure();
    syncHorizontal();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => {
      measure();
      scheduleSync();
    }) : null;
    ro?.observe(rail);
    ro?.observe(viewport);

    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', measure, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', measure);
    };
  }, [isDesktop, total, day2StartIdx]);

  const jumpToIndex = useCallback(
    (targetIdx) => {
      const stage = stageRef.current;
      if (!stage) return;
      const clamped = Math.max(0, Math.min(total - 1, targetIdx));

      if (!isDesktop) {
        const node = railRef.current?.querySelector(`[data-tl-idx="${clamped}"]`);
        if (node) {
          const targetY = Math.max(0, node.getBoundingClientRect().top + window.scrollY - 90);
          if (scrollPageTo) {
            scrollPageTo(targetY, { duration: 0.65 });
          } else {
            window.scrollTo({ top: targetY, behavior: 'smooth' });
          }
        }
        return;
      }

      const stageTop = stage.getBoundingClientRect().top + window.scrollY;
      const vh = window.innerHeight || 844;
      const scrollable = Math.max(1, stage.offsetHeight - vh);
      const dwell = Math.min(110, scrollable * 0.08);
      const activeSpan = Math.max(1, scrollable - dwell * 2);
      const frac = total > 1 ? clamped / (total - 1) : 0;
      const targetY = stageTop + dwell + activeSpan * frac;

      if (scrollPageTo) {
        scrollPageTo(targetY, { duration: 0.75 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    },
    [isDesktop, scrollPageTo, total]
  );

  return (
    <section
      ref={stageRef}
      id="schedule"
      className="section section--sheet section--schedule section--schedule-stage schedule-pin-stage"
      style={stageHeight > 0 ? { height: `${stageHeight}px` } : undefined}
      aria-labelledby="schedule-heading"
    >
      <div className="schedule-pin-sticky">
        <div className="container schedule-pin-header">
          <div className="schedule-pin-header__left">
            <h2 id="schedule-heading" className="section-title section-title--editorial schedule-pin-title">
              Two days in the <em>Agora.</em>
            </h2>
          </div>

          <div className="schedule-pin-header__right">
            <div className="schedule-day-pills" role="group" aria-label="Jump to schedule day">
              <button
                type="button"
                className={`schedule-day-pill ${activeDayOrder === 0 ? 'is-active' : ''}`}
                aria-pressed={activeDayOrder === 0}
                onClick={() => jumpToIndex(0)}
              >
                <span>Day 1</span>
                <small>Sun · 21 Feb</small>
              </button>
              <button
                type="button"
                className={`schedule-day-pill ${activeDayOrder === 1 ? 'is-active' : ''}`}
                aria-pressed={activeDayOrder === 1}
                onClick={() => jumpToIndex(day2StartIdx)}
              >
                <span>Day 2</span>
                <small>Mon · 22 Feb</small>
              </button>
            </div>

            <div className="schedule-step-controls">
              <span className="schedule-counter">
                {String(activeIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="schedule-arrow-btn"
                aria-label="Previous session"
                disabled={activeIdx <= 0}
                onClick={() => jumpToIndex(activeIdx - 1)}
              >
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M10.5 3.5L6 8L10.5 12.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                type="button"
                className="schedule-arrow-btn"
                aria-label="Next session"
                disabled={activeIdx >= total - 1}
                onClick={() => jumpToIndex(activeIdx + 1)}
              >
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M5.5 3.5L10 8L5.5 12.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            {onRegister && (
              <button type="button" className="btn btn--pearl schedule-pin-cta" onClick={() => onRegister()}>
                <span>Register</span>
                <span className="btn__disc" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
            )}
          </div>
        </div>

        {/* Horizontal Gliding Milestone Carousel */}
        <div ref={viewportRef} className="tl-viewport">
          <div ref={railRef} className="tl-rail" role="list" aria-label="Full two-day CURIE X schedule">
            {/* Continuous chronological wire + scroll-filled golden beam running across all 18 nodes */}
            <div ref={wireRef} className="tl-wire" aria-hidden="true">
              <span ref={wireFillRef} className="tl-wire__fill"></span>
            </div>

            {allItems.map((item) => {
              const isCurrent = isDesktop && item.globalIdx === activeIdx;
              const isPassed = isDesktop && item.globalIdx < activeIdx;
              return (
                <div
                  key={`${item.dayKey}-${item.step}`}
                  data-tl-idx={item.globalIdx}
                  role="listitem"
                  className={`tl-node-col ${item.isDayStart && item.dayOrder === 1 ? 'tl-node-col--day-split' : ''} ${isCurrent ? 'is-current' : ''} ${isPassed ? 'is-passed' : ''}`}
                >
                  {/* Top chronological axis marker + format pill */}
                  <div className="tl-axis-row">
                    <span className="tl-axis-pill">{item.format}</span>
                    <span className="tl-axis-dot" aria-hidden="true"></span>
                  </div>

                  {/* Editorial Time & Day Subheader above card (uniform 1-line baseline) */}
                  <div className="tl-time-row">
                    <strong className="tl-time-big">{item.time}</strong>
                    <span className="tl-time-day">{item.dayOrder === 0 ? 'Sun · 21 Feb' : 'Mon · 22 Feb'}</span>
                  </div>

                  {/* Editorial Milestone Card with Session Photography */}
                  <article className="tl-card" onClick={() => jumpToIndex(item.globalIdx)}>
                    <div className="tl-card__visual">
                      <span className="tl-card__num">{item.globalStep}</span>
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          width={720}
                          height={405}
                          loading="lazy"
                          decoding="async"
                          className="tl-card__img"
                        />
                      ) : (
                        <SessionBlueprintIcon format={item.format} />
                      )}
                    </div>

                    <div className="tl-card__copy">
                      <span className="tl-card__chapter">
                        {item.dayOrder === 0 ? 'DAY 1 · 21 FEB 2027 (IST)' : 'DAY 2 · 22 FEB 2027 (IST)'}
                      </span>
                      <h3 className="tl-card__title">{item.title}</h3>
                      <p className="tl-card__desc">{item.desc}</p>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
