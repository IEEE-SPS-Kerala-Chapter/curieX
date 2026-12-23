const BRAND_TOKEN_RE = /(CURIΣX|CURIE\s?X|Curie\s?X)/g;

/**
 * Official CURIΣX wordmark featuring the brushed metallic lettering and antique gold Queen chess piece.
 * Used uniformly across the Hero, Navbar, inline text, Mobile Drawer, and Footer watermark.
 */
export default function CuriexLogo({ variant = 'hero', ariaLabel = 'CURIEX' }) {
  if (variant === 'watermark') {
    return (
      <svg
        viewBox="0 0 1024 427"
        className="curiex-logo curiex-logo--watermark"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <filter
            id="curiex-watermark-outline"
            filterUnits="userSpaceOnUse"
            x="-12"
            y="-12"
            width="1048"
            height="451"
          >
            <feMorphology in="SourceAlpha" operator="dilate" radius="2.4" result="expanded" />
            <feComposite in="expanded" in2="SourceAlpha" operator="out" result="outline" />
            <feFlood floodColor="#DFB664" floodOpacity="0.42" result="tint" />
            <feComposite in="tint" in2="outline" operator="in" />
          </filter>
        </defs>
        <image
          href="/assets/logos/curiex-logo.webp"
          x="0"
          y="0"
          width="1024"
          height="427"
          filter="url(#curiex-watermark-outline)"
        />
      </svg>
    );
  }

  const isHero = variant === 'hero';
  const variantClass =
    variant === 'hero'
      ? 'curiex-logo--hero'
      : variant === 'inline'
        ? 'curiex-logo--inline'
        : 'curiex-logo--sm';

  return (
    <img
      src="/assets/logos/curiex-logo.webp"
      alt={ariaLabel}
      width={1024}
      height={427}
      loading={isHero ? 'eager' : 'lazy'}
      fetchPriority={isHero ? 'high' : undefined}
      decoding="async"
      className={`curiex-logo ${variantClass}`}
    />
  );
}

/**
 * Renders any copy string with every "CURIE X" / "CurieX" / "CURIΣX" mention
 * automatically replaced by the inline official logo wordmark.
 */
export function BrandText({ text }) {
  if (typeof text !== 'string') return text ?? null;
  const parts = text.split(BRAND_TOKEN_RE);
  if (parts.length === 1) return text;
  return parts.map((part, idx) =>
    idx % 2 === 1 ? <CuriexLogo key={idx} variant="inline" ariaLabel="CURIE X" /> : part
  );
}
