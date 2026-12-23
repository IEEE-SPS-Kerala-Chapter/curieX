import { useEffect, useRef } from 'react';

let listenersBound = false;
let lastAnnounced = '';
const resetTimers = new WeakMap();

function showCopyFeedback(button, ok) {
  const tip = button.nextElementSibling;
  if (!tip) return;
  window.clearTimeout(resetTimers.get(button));
  button.removeAttribute('data-copied');
  button.removeAttribute('data-failed');

  let message = ok ? 'Copied' : 'Copy failed';
  if (message === lastAnnounced) message += '\u00A0';
  lastAnnounced = message;

  tip.textContent = '';
  void button.offsetWidth;
  button.setAttribute(ok ? 'data-copied' : 'data-failed', '');
  window.requestAnimationFrame(() => {
    tip.textContent = message;
  });

  resetTimers.set(
    button,
    window.setTimeout(() => {
      button.removeAttribute('data-copied');
      button.removeAttribute('data-failed');
      tip.textContent = '';
    }, 2000)
  );
}

async function copyTargetText(button, target) {
  if (!target) return;
  const text = target.matches('input, textarea')
    ? target.value
    : (target.innerText || target.textContent || '').trim();
  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
    showCopyFeedback(button, true);
  } catch {
    showCopyFeedback(button, false);
  }
}

function ensureCopyCommandListeners() {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;

  if ('CommandEvent' in window) {
    document.addEventListener(
      'command',
      (event) => {
        if (event.command === '--copy') {
          copyTargetText(event.source, event.target);
        }
      },
      true
    );
  } else {
    document.addEventListener('click', (event) => {
      if (event.defaultPrevented) return;
      const button = event.target instanceof Element ? event.target.closest('button[command="--copy"]') : null;
      if (!button) return;
      const targetId = button.getAttribute('commandfor');
      const target = targetId ? document.getElementById(targetId) : null;
      if (target) copyTargetText(button, target);
    });
  }
}

/**
 * Accessible copy button using Invoker Commands (`command="--copy"`) with
 * progressive fallback, icon swap, and external `role="status"` bubble.
 */
export default function CopyButton({ targetId, ariaLabel, variant = 'dark' }) {
  const btnRef = useRef(null);

  useEffect(() => {
    ensureCopyCommandListeners();
  }, []);

  return (
    <span className={`copy-wrap copy-wrap--${variant}`}>
      <button
        ref={btnRef}
        type="button"
        className="copy-btn"
        {...{ command: '--copy', commandfor: targetId }}
        aria-label={ariaLabel}
      >
        <svg className="copy-btn__ico copy-btn__ico--copy" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <rect x="5.5" y="5.5" width="8" height="8" rx="1.6" stroke="currentColor" strokeWidth="1.4" />
          <path d="M10.5 5.5V3.9C10.5 3.12 9.88 2.5 9.1 2.5H3.9C3.12 2.5 2.5 3.12 2.5 3.9V9.1C2.5 9.88 3.12 10.5 3.9 10.5H5.5" stroke="currentColor" strokeWidth="1.4" />
        </svg>
        <svg className="copy-btn__ico copy-btn__ico--check" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3.2 8.4L6.4 11.6L12.8 4.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <span className="copy-tip" role="status"></span>
    </span>
  );
}
