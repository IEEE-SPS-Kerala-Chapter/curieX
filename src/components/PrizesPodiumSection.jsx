import { EVENT_PRIZES } from '../data/eventData.js';

const DELEGATE_PERKS = [
  {
    code: '01',
    title: 'Agentic AI & DSP Starter Kits',
    detail: 'Curated signal notebooks, sample datasets & live workshop templates for every delegate.',
  },
  {
    code: '02',
    title: 'IEEE SPS & WISP Certificates',
    detail: 'Official participation & Buildathon recognition certificates backed by IEEE SPS Kerala Chapter.',
  },
  {
    code: '03',
    title: 'Full Weekend Hospitality',
    detail: 'Lunch, refreshments, dinner, campfire night, and Day 2 breakfast across the 24-hour experience.',
  },
];

/**
 * Stepped Architectural Prize Podiums inspired by beachhack.in/#prizes,
 * rendered on CURIE X's Warm Marble Alabaster editorial surface with
 * Imperial Burgundy & Obsidian podium blocks and diagonal Minerva track ribbons.
 */
export default function PrizesPodiumSection() {
  const isConfirmed = Boolean(EVENT_PRIZES.confirmed && EVENT_PRIZES.prizePool);

  return (
    <section id="prizes" className="section section--sheet section--marble section--prizes" aria-labelledby="prizes-heading">
      <div className="container">
        <header className="section-header section-header--center reveal-header">
          <p className="eyebrow eyebrow--wine">THE LAURELS OF ATHENA · AWARDS</p>
          <h2 id="prizes-heading" className="section-title section-title--editorial section-title--marble">
            Prizes &amp; <em>Laurels.</em>
          </h2>
          <p className="section-subtitle section-subtitle--marble">
            Grand Buildathon honors, women’s impact track awards, and special jury commendations — plus starter toolkits shared with every delegate.
          </p>
        </header>

        <div className="podium-cards-grid reveal-card">
          {/* Card 1: Overall Buildathon Laurels (Imperial Burgundy) */}
          <article className="podium-card podium-card--crimson">
            <span className="podium-ribbon podium-ribbon--gold" aria-hidden="true">ALL SQUADS</span>

            <div className="podium-card__head">
              <h3>Overall Laurels</h3>
              <p>Awarded to the top three prototypes across all five Women’s Impact Tracks.</p>
            </div>

            <div className="podium-pool-readout" aria-label={isConfirmed ? EVENT_PRIZES.prizePool : 'Prize pool revealing soon'}>
              {isConfirmed ? EVENT_PRIZES.prizePool : 'LAURELS · TBA'}
            </div>

            <div className="podium-columns" role="list" aria-label="Overall podium tiers">
              <div className="podium-col podium-col--second" role="listitem">
                <span className="podium-col__tag">SILVER LAUREL</span>
                <div className="podium-col__block">
                  <span className="podium-col__rank">II</span>
                </div>
                <span className="podium-col__label">1ST RUNNER-UP</span>
              </div>

              <div className="podium-col podium-col--first" role="listitem">
                <span className="podium-col__tag">GRAND AEGIS</span>
                <div className="podium-col__block">
                  <span className="podium-col__rank">I</span>
                </div>
                <span className="podium-col__label">CHAMPION</span>
              </div>

              <div className="podium-col podium-col--third" role="listitem">
                <span className="podium-col__tag">BRONZE LAUREL</span>
                <div className="podium-col__block">
                  <span className="podium-col__rank">III</span>
                </div>
                <span className="podium-col__label">2ND RUNNER-UP</span>
              </div>
            </div>
          </article>

          {/* Card 2: Track & Special Jury Honors (Obsidian Velvet + Burnished Gold) */}
          <article className="podium-card podium-card--obsidian">
            <span className="podium-ribbon podium-ribbon--crimson" aria-hidden="true">FIVE TRACKS</span>

            <div className="podium-card__head">
              <h3>Track &amp; Jury Honors</h3>
              <p>Special recognition for Signal Processing depth, women’s impact, and best debut squad.</p>
            </div>

            <div className="podium-pool-readout podium-pool-readout--gold" aria-label="Track awards revealing soon">
              V TRACKS · JURY
            </div>

            <div className="podium-columns" role="list" aria-label="Special jury award tiers">
              <div className="podium-col podium-col--second" role="listitem">
                <span className="podium-col__tag">BEST DSP</span>
                <div className="podium-col__block">
                  <span className="podium-col__rank">Σ</span>
                </div>
                <span className="podium-col__label">SIGNAL RIGOR</span>
              </div>

              <div className="podium-col podium-col--first" role="listitem">
                <span className="podium-col__tag">TRACK BEST</span>
                <div className="podium-col__block">
                  <span className="podium-col__rank">★</span>
                </div>
                <span className="podium-col__label">IMPACT AWARD</span>
              </div>

              <div className="podium-col podium-col--third" role="listitem">
                <span className="podium-col__tag">DEBUT SQUAD</span>
                <div className="podium-col__block">
                  <span className="podium-col__rank">✦</span>
                </div>
                <span className="podium-col__label">JURY MENTION</span>
              </div>
            </div>
          </article>
        </div>

        {/* Delegate Perks & Shared Credits Strip (inspired by BeachHack's Sponsor Credits block) */}
        <aside className="perks-strip reveal-card" aria-label="Shared delegate perks">
          <div className="perks-strip__head">
            <h3>
              Delegate <em>provisions.</em>
            </h3>
            <p>On top of Buildathon awards — shared with every woman who steps into the Agora, not just the winners.</p>
          </div>

          <div className="perks-strip__grid">
            {DELEGATE_PERKS.map((perk) => (
              <div key={perk.code} className="perk-tile">
                <span className="perk-tile__num">{perk.code}</span>
                <h4>{perk.title}</h4>
                <p>{perk.detail}</p>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
