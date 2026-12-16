/**
 * Official CURIΣX wordmark featuring the brushed metallic lettering and antique gold Queen chess piece.
 * Used uniformly across the Hero, Navbar, About CurieX card, Mobile Drawer, and Footer.
 */
export default function CuriexLogo({ variant = 'hero', ariaLabel = 'CURIEX' }) {
  const isHero = variant === 'hero';

  return (
    <img
      src="/assets/logos/curiex-logo.png"
      alt={ariaLabel}
      width={1024}
      height={427}
      fetchPriority={isHero ? 'high' : undefined}
      decoding={isHero ? 'sync' : 'async'}
      className={`curiex-logo ${isHero ? 'curiex-logo--hero' : 'curiex-logo--sm'}`}
    />
  );
}
