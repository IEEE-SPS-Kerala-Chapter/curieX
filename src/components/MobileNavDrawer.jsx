import { useEffect, useImperativeHandle, useRef } from 'react';
import CuriexLogo, { BrandText } from './CuriexLogo.jsx';
import { closeTopLayer } from '../utils/topLayerAnimation.js';
import { EVENT_DETAILS } from '../data/eventData.js';

const SECTION_LINKS = [
  { id: 'about', href: '#about', label: 'About CURIE X' },
  { id: 'experience', href: '#experience', label: 'The Experience' },
  { id: 'prizes', href: '#prizes', label: 'Prizes & Laurels' },
  { id: 'tracks', href: '#tracks', label: 'Five Tracks' },
  { id: 'schedule', href: '#schedule', label: 'Timeline' },
  { id: 'speakers', href: '#speakers', label: 'Speakers & Mentors' },
  { id: 'venue', href: '#venue', label: 'Venue & Travel' },
  { id: 'sponsors', href: '#sponsors', label: 'Sponsors' },
  { id: 'faq', href: '#faq', label: 'Good Questions' },
  { id: 'contact', href: '#contact', label: 'Rules & Contact' },
  { id: 'labyrinth', href: '#labyrinth', label: 'Minotaur’s Labyrinth' },
];

const SPS_LOGO_LOCAL = '/assets/logos/ieee-sps-kerala.webp';

/**
 * Editorial slide-in navigation drawer matching CURIE X's floating glass capsule
 * aesthetic, with aligned monospace indices, active-section highlight, compact
 * portal chips, and a pearl pill-disc registration CTA.
 */
export default function MobileNavDrawer({ ref, activeSection = '', onOpenRegister, onOpenChange }) {
  const drawerRef = useRef(null);

  useImperativeHandle(ref, () => ({
    open: () => {
      const dialog = drawerRef.current;
      if (!dialog || dialog.open) return;
      dialog.removeAttribute('data-closing');
      dialog.showModal();
      onOpenChange?.(true);
    },
    close: () => closeTopLayer(drawerRef.current),
  }));

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      dialog.removeAttribute('data-closing');
      onOpenChange?.(false);
    };

    const handleCancel = (event) => {
      if (event.cancelable) {
        event.preventDefault();
        closeTopLayer(dialog);
      }
    };

    const handleClick = (event) => {
      if (event.target === dialog) {
        closeTopLayer(dialog);
      }
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('click', handleClick);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('click', handleClick);
    };
  }, [onOpenChange]);

  const handleLinkClick = () => {
    closeTopLayer(drawerRef.current);
  };

  const handleRegisterClick = async () => {
    await closeTopLayer(drawerRef.current);
    onOpenRegister?.();
  };

  return (
    <dialog
      ref={drawerRef}
      id="mobile-nav-drawer"
      className="mobile-drawer"
      data-lenis-prevent
      aria-label="Navigation menu"
    >
      <div className="mobile-drawer__panel">
        <div className="mobile-drawer__header">
          <a href="#hero" className="brand-link" aria-label="CURIEX Home" onClick={handleLinkClick}>
            <CuriexLogo variant="nav" />
          </a>
          <button
            type="button"
            className="mobile-drawer__close"
            aria-label="Close navigation menu"
            autoFocus
            onClick={() => closeTopLayer(drawerRef.current)}
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3 3L13 13M13 3L3 13"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <p className="mobile-drawer__meta-strip">
          <span>9–10 Jan 2027</span>
          <span aria-hidden="true">·</span>
          <span>RIT Kottayam</span>
          <span aria-hidden="true">·</span>
          <span>Women-Only</span>
        </p>

        <nav className="mobile-drawer__nav" aria-label="Mobile navigation">
          <ul className="mobile-drawer__list">
            {SECTION_LINKS.map((item, idx) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.href} style={{ '--item-idx': idx }}>
                  <a
                    href={item.href}
                    className={isActive ? 'is-active' : undefined}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={handleLinkClick}
                  >
                    <span className="mobile-drawer__idx">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="mobile-drawer__label"><BrandText text={item.label} /></span>
                    <svg className="mobile-drawer__arrow" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path
                        d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mobile-drawer__footer">
          <button
            type="button"
            className="btn btn--pearl mobile-drawer__cta"
            onClick={handleRegisterClick}
          >
            <span>Register for <CuriexLogo variant="inline" ariaLabel="CURIE X" /></span>
            <span className="btn__disc" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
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

          <div className="mobile-drawer__logos" aria-label="Official portals">
            <a
              href="https://www.ieeespskc.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="mobile-drawer__logo-link"
              title="Visit IEEE SPS Kerala Chapter"
              aria-label="IEEE SPS Kerala Chapter"
            >
              <img
                src={SPS_LOGO_LOCAL}
                alt="IEEE Signal Processing Society Kerala Chapter"
                width="100"
                height="68"
                loading="lazy"
                decoding="async"
              />
            </a>
            <a
              href="https://signalprocessingsociety.org/community-involvement/women-signal-processing"
              target="_blank"
              rel="noopener noreferrer"
              className="mobile-drawer__logo-link"
              title="Visit WISP — Women in Signal Processing"
              aria-label="IEEE SPS Kerala Chapter WISP — Women in Signal Processing"
            >
              <img
                src="/assets/logos/wisp-kerala.webp"
                alt="IEEE SPS Kerala Chapter WISP — Women in Signal Processing"
                width="96"
                height="45"
                loading="lazy"
                decoding="async"
              />
            </a>
            <a
              href="https://www.rit.ac.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="mobile-drawer__logo-link"
              title="Visit RIT Kottayam — IEEE SB RIT"
              aria-label="IEEE SB RIT"
            >
              <img
                src="/assets/logos/ieee-sps-sbc-rit.webp"
                alt="IEEE SB RIT"
                width="96"
                height="23"
                loading="lazy"
                decoding="async"
              />
            </a>
          </div>
        </div>
      </div>
    </dialog>
  );
}
