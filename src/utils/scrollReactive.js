/**
 * Lightweight shared scroll-velocity bus + delegated fine-pointer spotlight tracker.
 * Consumes scroll velocity directly from Lenis (or passive wheel/scroll fallback)
 * so multiple reactive components (SignalMarquee, ClosingSignalStage) stay synchronized
 * with zero duplicate scroll listeners or layout thrashing.
 */
const velocityListeners = new Set();
const orbitListeners = new Set();
let currentVelocity = 0;
let currentOrbitState = { progress: 0, visible: true, mode: 'desktop' };

export function emitScrollVelocity(velocity) {
  currentVelocity = Number.isFinite(velocity) ? velocity : 0;
  for (const fn of velocityListeners) {
    fn(currentVelocity);
  }
}

export function subscribeScrollVelocity(fn) {
  velocityListeners.add(fn);
  return () => velocityListeners.delete(fn);
}

export function getScrollVelocity() {
  return currentVelocity;
}

export function emitOrbitState(next) {
  currentOrbitState = { ...currentOrbitState, ...next };
  for (const fn of orbitListeners) {
    fn(currentOrbitState);
  }
}

export function subscribeOrbitState(fn) {
  orbitListeners.add(fn);
  fn(currentOrbitState);
  return () => orbitListeners.delete(fn);
}

export function getOrbitState() {
  return currentOrbitState;
}

const SPOTLIGHT_SELECTOR = '.pack-card, .track-card--women, .aegis-panel, .entity-card, .rc-card';

/**
 * Attaches a single delegated pointermove listener on fine-pointer devices
 * (skipped on coarse touch screens and reduced-motion) to drive subtle antique-gold
 * cursor-tracking highlights on cards via CSS custom properties `--mx` / `--my`.
 */
export function initCardSpotlights() {
  if (typeof window === 'undefined') return () => {};
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;
  if (prefersReduced || !isFinePointer) return () => {};

  let rafId = 0;
  let lastEvent = null;
  let activeCard = null;

  const update = () => {
    rafId = 0;
    if (!lastEvent) return;
    const target = lastEvent.target;
    const card = target instanceof Element ? target.closest(SPOTLIGHT_SELECTOR) : null;

    if (activeCard && activeCard !== card) {
      activeCard.style.removeProperty('--spot-active');
    }
    activeCard = card;

    if (card) {
      const rect = card.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const x = ((lastEvent.clientX - rect.left) / rect.width) * 100;
        const y = ((lastEvent.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', `${x.toFixed(1)}%`);
        card.style.setProperty('--my', `${y.toFixed(1)}%`);
        card.style.setProperty('--spot-active', '1');
      }
    }
  };

  const handleMove = (event) => {
    lastEvent = event;
    if (!rafId) {
      rafId = window.requestAnimationFrame(update);
    }
  };

  const handleLeave = () => {
    if (activeCard) {
      activeCard.style.removeProperty('--spot-active');
      activeCard = null;
    }
  };

  document.addEventListener('pointermove', handleMove, { passive: true });
  document.addEventListener('pointerleave', handleLeave, { passive: true });

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    document.removeEventListener('pointermove', handleMove);
    document.removeEventListener('pointerleave', handleLeave);
  };
}
