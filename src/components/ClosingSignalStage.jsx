import { useEffect, useRef } from 'react';
import { EVENT_DETAILS } from '../data/eventData.js';
import { subscribeScrollVelocity } from '../utils/scrollReactive.js';

/**
 * Monumental Closing CTA Stage featuring a 3D perspective dot-wave horizon,
 * translated into CURIE X's imperial burgundy-to-warm-gold dusk with a true perspective
 * field of shimmering Fourier signal nodes (pauses automatically when off-screen).
 */
export default function ClosingSignalStage({ onRegister }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!canvas || !section) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile =
      typeof window !== 'undefined' &&
      (window.innerWidth < 900 || window.matchMedia('(pointer: coarse)').matches);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let phase = 0;
    let pointerInfluence = 0;
    let targetInfluence = 0;
    let scrollEnergy = 0;
    let targetEnergy = 0;
    let isInView = false;
    let isSkippedByContentVis = false;

    const unsubVelocity = subscribeScrollVelocity((vel) => {
      const mag = Math.min(2.2, Math.abs(vel) * 0.085);
      if (mag > targetEnergy) targetEnergy = mag;
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(canvas);

    const handlePointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const norm = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      targetInfluence = Math.max(-1, Math.min(1, norm));
    };

    const handlePointerLeave = () => {
      targetInfluence = 0;
    };

    canvas.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    const drawFrame = (t) => {
      ctx.clearRect(0, 0, width, height);

      // Atmospheric horizon glow band where the 3D dot-ocean meets the sky
      const horizonY = height * 0.16;
      const horizonGrad = ctx.createLinearGradient(0, 0, 0, height);
      horizonGrad.addColorStop(0, 'rgba(244, 216, 147, 0.22)');
      horizonGrad.addColorStop(0.14, 'rgba(127, 18, 45, 0.42)');
      horizonGrad.addColorStop(0.55, 'rgba(24, 6, 12, 0.84)');
      horizonGrad.addColorStop(1, 'rgba(10, 6, 8, 0.98)');
      ctx.fillStyle = horizonGrad;
      ctx.fillRect(0, horizonY, width, height - horizonY);

      // Crisp warm-gold horizon hairline
      ctx.strokeStyle = 'rgba(244, 216, 147, 0.42)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      // True 3D perspective dot-matrix Fourier wave field
      const rows = isMobile ? 18 : width < 640 ? 22 : 34;
      const cols = isMobile ? 36 : width < 640 ? 48 : 92;
      const fov = width * 0.64;
      const camHeight = 122;
      const ampBoost = 1 + scrollEnergy * 0.45;
      const cx = width * 0.5 + pointerInfluence * width * 0.045;

      for (let r = rows - 1; r >= 0; r--) {
        const depthNorm = (r + 1) / rows; // 0 = near camera, 1 = distant horizon
        const z = 96 + Math.pow(depthNorm, 1.48) * 920;
        const scale = fov / z;
        const rowAlpha = Math.max(0.24, Math.min(0.98, 1.12 - depthNorm * 0.68));
        const dotRadius = Math.max(0.95, Math.min(2.7, 2.65 * (1 - depthNorm * 0.55)));

        for (let c = 0; c < cols; c++) {
          const u = (c / (cols - 1)) - 0.5; // -0.5..0.5
          const worldX = u * (width * 2.4);

          // Dual-harmonic travelling Fourier swell
          const wave =
            Math.sin(u * 13.5 + t * 1.15 + depthNorm * 7.5 + pointerInfluence * 1.1) * 19 +
            Math.cos(u * 7.2 - t * 0.78 + depthNorm * 11.0) * 12;
          const worldY = camHeight + wave * ampBoost;

          const screenX = cx + worldX * scale;
          if (screenX < -6 || screenX > width + 6) continue;
          const screenY = horizonY + worldY * scale;
          if (screenY < horizonY - 2 || screenY > height + 4) continue;

          // Crest highlights shimmer in bright antique gold; troughs glow in crisp warm pearl
          const isCrest = wave > 9;
          ctx.fillStyle = isCrest
            ? `rgba(244, 216, 147, ${(rowAlpha * 0.98).toFixed(3)})`
            : `rgba(244, 234, 228, ${(rowAlpha * 0.78).toFixed(3)})`;

          const rad = isCrest ? dotRadius * 1.2 : dotRadius;
          if (isMobile) {
            const d = rad * 2;
            ctx.fillRect(screenX - rad, screenY - rad, d, d);
          } else {
            ctx.beginPath();
            ctx.arc(screenX, screenY, rad, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    drawFrame(phase);

    if (prefersReduced) {
      return () => {
        unsubVelocity();
        resizeObserver?.disconnect();
        canvas.removeEventListener('pointermove', handlePointerMove);
        canvas.removeEventListener('pointerleave', handlePointerLeave);
      };
    }

    let lastTime = performance.now();
    const minFrameMs = isMobile ? 50 : 0;
    const tick = (now) => {
      if (!isInView || isSkippedByContentVis) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden) {
        lastTime = now;
        return;
      }
      if (minFrameMs && now - lastTime < minFrameMs) {
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      targetEnergy *= Math.pow(0.06, dt);
      scrollEnergy += (targetEnergy - scrollEnergy) * Math.min(1, dt * 9);
      phase += dt * (0.95 + scrollEnergy * 1.25);
      pointerInfluence += (targetInfluence - pointerInfluence) * 0.05;
      drawFrame(phase);
    };

    const syncAnimationState = () => {
      const shouldRun = isInView && !isSkippedByContentVis;
      if (shouldRun && !rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      } else if (!shouldRun && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleContentVis = (event) => {
      isSkippedByContentVis = Boolean(event.skipped);
      syncAnimationState();
    };
    section.addEventListener('contentvisibilityautostatechange', handleContentVis);

    let observer = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          isInView = Boolean(entries[0]?.isIntersecting);
          syncAnimationState();
        },
        { rootMargin: '220px 0px' }
      );
      observer.observe(section);
    } else {
      isInView = true;
      syncAnimationState();
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      unsubVelocity();
      section.removeEventListener('contentvisibilityautostatechange', handleContentVis);
      observer?.disconnect();
      resizeObserver?.disconnect();
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <section ref={sectionRef} className="closing-stage" aria-labelledby="closing-stage-heading">
      <div className="closing-stage__glow" aria-hidden="true"></div>

      <div className="container closing-stage__inner">
        <h2 id="closing-stage-heading" className="closing-stage__title">
          Ready to explore,
          <br />
          connect &amp; <em>create?</em>
        </h2>

        <p className="closing-stage__meta">
          {EVENT_DETAILS.dateValue} · {EVENT_DETAILS.venueValue} · 50 Seats · Expected Late January 2027
        </p>

        <div className="closing-stage__actions">
          <button type="button" className="btn btn--pearl" onClick={onRegister}>
            <span>Register for CURIE X</span>
            <span className="btn__disc" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </button>
          <a href="#labyrinth" className="btn btn--ghost-light">
            <span>Enter the Labyrinth</span>
          </a>
        </div>
      </div>

      <div className="closing-stage__canvas-wrap">
        <canvas
          ref={canvasRef}
          className="closing-stage__canvas"
          aria-hidden="true"
        />
      </div>
    </section>
  );
}
