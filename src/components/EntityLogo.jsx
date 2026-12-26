import { useState } from 'react';
import CuriexLogo from './CuriexLogo.jsx';

/**
 * Renders the appropriate logo for each CurieX / IEEE SPS entity.
 * For IEEE SPS SBC RIT, attempts to load `/assets/logos/ieee-sps-sbc-rit.png`
 * and seamlessly falls back to a bespoke Minerva-styled SVG crest until the image is provided.
 */
export default function EntityLogo({ entity, compact = false }) {
  const [imgStage, setImgStage] = useState('primary');

  if (entity.logoType === 'curiex') {
    return (
      <div className={`entity-logo-frame entity-logo-frame--curiex ${compact ? 'is-compact' : ''}`}>
        <CuriexLogo variant="nav" />
      </div>
    );
  }

  if (entity.logoType === 'rit-crest') {
    if (imgStage === 'primary' && entity.logoSrc) {
      return (
        <div className={`entity-logo-frame entity-logo-frame--rit ${compact ? 'is-compact' : ''}`}>
          <img
            src={entity.logoSrc}
            alt={entity.logoAlt || entity.name || entity.title}
            width={entity.logoWidth || 168}
            height={entity.logoHeight || 44}
            className="entity-logo-img"
            loading="lazy"
            decoding="async"
            onError={() => setImgStage('fallback')}
          />
        </div>
      );
    }

    return (
      <div
        className={`entity-logo-frame entity-logo-frame--crest ${compact ? 'is-compact' : ''}`}
        role="img"
        aria-label={entity.logoAlt || 'IEEE SPS Student Branch Chapter RIT'}
      >
        <svg viewBox="0 0 220 68" className="rit-crest-svg" aria-hidden="true">
          <rect
            x="2"
            y="2"
            width="216"
            height="64"
            rx="6"
            fill="rgba(61, 16, 30, 0.36)"
            stroke="rgba(184, 138, 59, 0.55)"
            strokeWidth="1.2"
          />
          <g transform="translate(14, 12)">
            <polygon
              points="22,2 40,12 40,32 22,42 4,32 4,12"
              fill="rgba(12, 12, 12, 0.85)"
              stroke="#B88A3B"
              strokeWidth="1.4"
            />
            <path
              d="M11 24 C15 14, 19 32, 22 22 C25 12, 29 30, 33 20"
              fill="none"
              stroke="#C3B3AD"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="22" cy="8" r="2" fill="#B88A3B" />
          </g>
          <text
            x="66"
            y="28"
            fill="#B88A3B"
            fontFamily="DM Sans, sans-serif"
            fontSize="9.5"
            fontWeight="700"
            letterSpacing="2.1"
          >
            IEEE SPS SBC
          </text>
          <text
            x="66"
            y="47"
            fill="#C3B3AD"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontSize="21"
            fontWeight="600"
            letterSpacing="0.5"
          >
            RIT Kottayam
          </text>
        </svg>
      </div>
    );
  }

  if (entity.logoType === 'placeholder') {
    return (
      <div className={`entity-logo-frame entity-logo-frame--placeholder ${compact ? 'is-compact' : ''}`}>
        <span className="sponsor-monogram">{entity.monogram || 'PARTNER'}</span>
      </div>
    );
  }

  const currentSrc =
    imgStage === 'fallback' && entity.fallbackLogoSrc ? entity.fallbackLogoSrc : entity.logoSrc;

  return (
    <div className={`entity-logo-frame ${compact ? 'is-compact' : ''}`}>
      <img
        src={currentSrc}
        alt={entity.logoAlt || entity.name || entity.title}
        width={entity.logoWidth}
        height={entity.logoHeight}
        className="entity-logo-img"
        loading="lazy"
        decoding="async"
        onError={() => {
          if (imgStage === 'primary' && entity.fallbackLogoSrc) {
            setImgStage('fallback');
          }
        }}
      />
    </div>
  );
}
