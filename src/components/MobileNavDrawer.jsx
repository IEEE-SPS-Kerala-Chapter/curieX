import { useEffect, useImperativeHandle, useRef } from 'react';
import CuriexLogo from './CuriexLogo.jsx';
import { closeTopLayer } from '../utils/topLayerAnimation.js';
import { CURIEX } from '../content/curiex.js';

const content = CURIEX;

export default function MobileNavDrawer({
  ref,
  onOpenChange,
  links = content.navigation.tabs,
  externalLinks = content.navigation.externalLinks,
  registrationUrl = content.registration.url,
  registrationIsOpen = false,
}) {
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
    if (!dialog) return undefined;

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
      if (event.target === dialog) closeTopLayer(dialog);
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

  const handleLinkClick = () => closeTopLayer(drawerRef.current);
  const registrationLabel = registrationIsOpen
    ? content.labels.register
    : registrationUrl
      ? content.labels.registrationOpens
      : content.labels.registrationFallback;
  const communityUrl = content.community.url || content.community.whatsapp || content.community.discord || content.community.instagram || content.community.linkedin || content.community.website;

  return (
    <dialog ref={drawerRef} id="mobile-nav-drawer" className="mobile-drawer" aria-label={content.accessibility.mobileNav}>
      <div className="mobile-drawer__panel">
        <div className="mobile-drawer__header">
          <a href="#hero" className="brand-link" aria-label={content.footer.homeLabel} onClick={handleLinkClick}>
            <CuriexLogo variant="nav" ariaLabel={content.event.name} />
          </a>
          <button
            type="button"
            className="dialog-close"
            aria-label={content.accessibility.closeMenu}
            autoFocus
            onClick={() => closeTopLayer(drawerRef.current)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3 3L13 13M13 3L3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <nav className="mobile-drawer__nav" aria-label={content.accessibility.sectionLabel}>
          <ul className="mobile-drawer__list">
            {links.map((item, index) => (
              <li key={item.id} style={{ '--item-idx': index }}>
                <a href={`#${item.id}`} onClick={handleLinkClick}>
                  <span className="mobile-drawer__idx">{content.navigation.indexSymbols[index]}</span>
                  <span>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="mobile-drawer__external">
            <p className="mobile-drawer__sublabel">{content.navigation.externalLinksLabel}</p>
            <ul className="mobile-drawer__ext-list">
              {externalLinks.map((item) => (
                <li key={item.href}>
                  <a href={item.href} target="_blank" rel="noopener noreferrer" onClick={handleLinkClick}>
                    <span>{item.label}</span>
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path d="M3.5 8.5L8.5 3.5M8.5 3.5H4.5M8.5 3.5V7.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="mobile-drawer__footer">
          {registrationIsOpen && registrationUrl ? (
            <a className="btn btn--primary mobile-drawer__cta" href={registrationUrl}>{registrationLabel}</a>
          ) : (
            <button type="button" className="btn btn--primary mobile-drawer__cta" disabled>{registrationLabel}</button>
          )}
          {communityUrl && <a className="btn btn--secondary" href={communityUrl}>{content.labels.joinCommunity}</a>}
          <div className="mobile-drawer__logos">
            <a href={externalLinks[0].href} target="_blank" rel="noopener noreferrer" aria-label={content.footer.chapterAlt}>
              <img
                src={content.assets.spsLogoOnline}
                alt={content.footer.chapterAlt}
                width="100"
                height="68"
                loading="lazy"
                onError={(event) => { event.currentTarget.src = content.assets.spsLogoFallback; }}
              />
            </a>
            <a href={externalLinks[1].href} target="_blank" rel="noopener noreferrer" aria-label={content.footer.wispAlt}>
              <img src={content.assets.wispLogo} alt={content.footer.wispAlt} width="96" height="45" loading="lazy" />
            </a>
          </div>
        </div>
      </div>
    </dialog>
  );
}
