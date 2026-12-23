import { useEffect, useRef } from 'react';
import { BrandText } from './CuriexLogo.jsx';
import { subscribeScrollVelocity } from '../utils/scrollReactive.js';

const ITEMS = [
  'CURIΣX 2027',
  'WOMEN IN SIGNAL PROCESSING',
  '24-HR WOMEN-ONLY BUILDATHON',
  'IEEE SPS KERALA CHAPTER',
  'RIT KOTTAYAM',
  'AGENTIC AI & DSP LAB',
  'FIVE IMPACT TRACKS',
  'UNDER THE AEGIS OF ATHENA',
];

/**
 * Scroll-velocity-reactive kinetic signal ribbon.
 * Drifts smoothly at rest, surges organically in sync with page scroll speed/direction,
 * pauses cleanly when off-screen, and stays static under prefers-reduced-motion.
 */
export default function SignalMarquee() {
  const wrapRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let rafId = 0;
    let isInView = false;
    let offset = 0;
    let targetBoost = 0;
    let smoothBoost = 0;
    let direction = -1;
    let lastTime = performance.now();

    const unsubVel = subscribeScrollVelocity((vel) => {
      if (Math.abs(vel) > 0.25) {
        direction = vel > 0 ? -1 : 1;
        targetBoost = Math.min(240, Math.abs(vel) * 14);
      }
    });

    const tick = (now) => {
      if (!isInView) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      targetBoost *= Math.pow(0.08, dt);
      smoothBoost += (targetBoost - smoothBoost) * Math.min(1, dt * 8);

      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0) {
        const baseSpeed = 42;
        offset += direction * (baseSpeed + smoothBoost) * dt;
        if (offset <= -halfWidth) offset += halfWidth;
        if (offset >= 0) offset -= halfWidth;
        const skew = Math.max(-4, Math.min(4, direction * smoothBoost * -0.018));
        track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = Boolean(entries[0]?.isIntersecting);
        if (isInView && !rafId) {
          lastTime = performance.now();
          rafId = window.requestAnimationFrame(tick);
        } else if (!isInView && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: '140px 0px' }
    );

    observer.observe(wrap);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      unsubVel();
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={wrapRef} className="signal-marquee" aria-hidden="true">
      <div ref={trackRef} className="signal-marquee__track">
        {[0, 1].map((copy) => (
          <div key={copy} className="signal-marquee__group">
            {ITEMS.map((text) => (
              <span key={`${copy}-${text}`} className="signal-marquee__item">
                <span className="signal-marquee__gem"></span>
                <span><BrandText text={text} /></span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
