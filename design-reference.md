# CURIE X live reference design notes

Reference inspected in Edge at `https://curie-x.vercel.app/`, with the page rendered by JavaScript and scrolled to the relevant sections at 1440px and 375px viewport widths. Computed styles were sampled from the body, section headers, cards, buttons, tabs, schedule rows and their text. Color counts below are counts of matching computed foreground-color values across the rendered page snapshot, so repeated inherited text nodes count separately.

## Palette

| Role | Measured value | Use / observed count |
| --- | --- | --- |
| Obsidian background | `#0C0C0C` | Body and page base; most common opaque dark background |
| Deep burgundy | `#3D101E` | Background glow and button gradient; rgba variants also occur |
| Wine burgundy | `#65162B` | Secondary background bloom and elevated surface |
| Muted crimson | `#7F122D` | Primary button gradient, emphasis borders |
| Warm pearl | `#C3B3AD` | Main text: 2,535 computed color occurrences |
| Dusty rose ivory | `#B3928D` | Secondary text: 610 occurrences |
| Muted rose | `#603D41` | Muted borders and secondary surfaces: 120 occurrences |
| Antique gold | `#B88A3B` | Eyebrows, active accents and primary button border: 239 occurrences |
| Card surface | `rgba(19, 10, 14, .92)` | Pillar, track and schedule card surfaces; 24 observed uses in the sampled component scan |
| Raised surface | `rgba(38, 13, 22, .96)` | Card hover / raised state |
| Subtle border | `rgba(179, 146, 141, .22)` | Card and panel outlines; 84 occurrences of closely related muted-rose rgba values |
| Crimson border | `rgba(127, 18, 45, .55)` | Active/hover emphasis |

The body uses three low-opacity burgundy radial layers over `#0C0C0C`: `radial-gradient(80% 50% at 50% 0%, rgba(61,16,30,.28), transparent 70%)`, `radial-gradient(circle at 85% 35%, rgba(101,22,43,.14), transparent 55%)`, and `radial-gradient(circle at 15% 75%, rgba(61,16,30,.18), transparent 60%)`. There is no grain layer or special scrollbar styling in the reference. Focus uses a 2px `#B88A3B` outline with a 3px offset. The page has no custom selection fill.

Primary buttons use `linear-gradient(135deg, #7F122D 0%, #3D101E 100%)`, a 1px antique-gold border, pearl text, and the measured inset/garnet shadow. Hover reverses the gradient direction, brightens the border to pearl, and adds a restrained gold shadow. Secondary buttons use `rgba(61,16,30,.35)` with a `#603D41` border.

## Type scale

| Role | Family | Measured style |
| --- | --- | --- |
| Body | DM Sans, system UI fallback | 16px / 1.65, weight 400, `#C3B3AD` |
| Eyebrow | DM Sans | 0.7rem, weight 600, 1.2 line-height, `.24em` tracking, uppercase, `#B88A3B` |
| Section title (`h2`) | Cormorant Garamond | `clamp(2.2rem, 1.35rem + 3.1vw, 4.4rem)`, weight 400, `.92` line-height, `-.042em` tracking, `#C3B3AD` |
| Card title (`h3`) | Cormorant Garamond | 1.6rem, weight 500, 1.02 line-height, `-.03em` tracking |
| Timeline title | Cormorant Garamond | 1.45rem, weight 500, 1.08 line-height, `-.025em` tracking |
| Card/body copy | DM Sans | 0.94rem, weight 400, 1.65 line-height, `#B3928D` |
| Section intro | DM Sans | `clamp(.98rem, .92rem + .25vw, 1.08rem)`, weight 400, 1.65 line-height, `#B3928D` |
| Schedule time | DM Sans | 0.78rem, weight 600, tabular figures, pearl on a burgundy badge |
| Schedule description | DM Sans | 0.93rem, weight 400, 1.65 line-height, `#B3928D` |
| Button | DM Sans | 0.82rem, weight 600, `.1em` tracking, uppercase |

The reference stylesheet loads Cormorant Garamond (400/500/600/700 and italic 400/500/600), DM Sans (400/500/600 and italic 400), and JetBrains Mono (500/600). Active page elements compute to Cormorant Garamond and DM Sans; schedule labels also compute to DM Sans. The project already loads the same three families. The unused Cinzel and Marcellus font request from the earlier design pass is removed for the below-hero design.

## Heading pattern

- Section headers are left-aligned with their content, in a maximum 66ch text measure.
- The eyebrow is 0.65rem below the title's top edge and precedes the title; title to intro spacing is 0.85rem.
- `h2` is sentence case, balanced, and has no divider, ornament, underline, text shadow, italic accent word, or gradient fill.
- Header stack bottom spacing is `clamp(2rem, 4vw, 3rem)`.
- Cards use Cormorant Garamond `h3` and DM Sans body copy. No Greek ornament system appears in the measured reference sections.

## Schedule spec

The reference schedule is a two-tab `tablist` above two tab panels. Each day tab is an equal-width, left-aligned plaque (`flex: 1 1 250px`, 1.05rem by 1.3rem padding, 8px radius). The active tab has a translucent wine fill, crimson border, and 3px gold leading rule. Day labels are 0.75rem bold DM Sans with `.16em` tracking; date subtitles use Cormorant Garamond.

Each panel contains an ordered list with five schedule cards, separated by a 0.95rem gap. Desktop rows use `120px minmax(0, 1fr)`, a 1.25rem gap, 1.25rem by 1.4rem padding, a subtle border, 3px crimson leading rule, and 4px corners. The time sits in a small bordered wine badge; the Cormorant title and muted DM Sans description sit to its right. Hover shifts the card 4px horizontally and deepens the wine border. At 375px, tabs stack full-width and each row becomes one column, with time above title and description.

Reference rows are static: their descriptions are visible, with no row-level expand/collapse control, so there is no reference open/closed row state to capture. The project retains its existing keyboard-operable `<details>` rows; closed and open project states will be checked separately. Reference screenshot captures are below.

| View | Header / card | Button context | Schedule |
| --- | --- | --- | --- |
| 1440px | [Pillars section](./design-reference-components-1440.png) | [Buildathon / CTA](./design-reference-button-1440.png) | [Day 1](./design-reference-schedule-day1-1440.png), [Day 2](./design-reference-schedule-day2-1440.png) |
| 375px | [Pillars section](./design-reference-components-375.png) | [Buildathon / CTA](./design-reference-button-375.png) | [Day 1](./design-reference-schedule-day1-375.png), [Day 2](./design-reference-schedule-day2-375.png) |

### Schedule data comparison

The live reference contains five static rows on each day. Its Day I rows begin at 09:00 AM and end at 05:00 PM; Day II begins at 08:30 AM and ends at 05:30 PM. The project content has twelve Day 1 rows from 8:00 AM through the 11:00 PM–12:00 AM team-formation block, and five Day 2 rows from the 12:00–8:00 AM build block through the 1:15–3:00 PM closing block. The event names, time slots, descriptions, and order are different. The project content file remains authoritative; no reference schedule data is copied into it.

## Contrast checks

Ratios are computed from the measured foreground hex values against the measured opaque background/surface colors. They exceed WCAG AA for normal text (4.5:1) and large text (3:1).

| Text role | Foreground / background | Contrast |
| --- | --- | ---: |
| Large section title | `#C3B3AD` / `#0C0C0C` | 9.66:1 |
| Eyebrow | `#B88A3B` / `#0C0C0C` | 6.28:1 |
| Body | `#C3B3AD` / `rgba(19,10,14,.92)` representative `#130A0E` | 9.63:1 |
| Muted body | `#B3928D` / `#130A0E` | 6.88:1 |
| Gold link | `#B88A3B` / `#130A0E` | 6.25:1 |

## Implementation notes

- Theme variables are placed on `.gr` with the `--gr-` prefix; all visual overrides are scoped below `.gr`.
- The live reference overrides the previous Cinzel/Marcellus and Greek ornament treatment below the hero. The existing hero and navbar remain outside the `.gr` scope.
- The project's schedule copy and `verified: false` fields remain in `src/content/curiex.js`; the reference has a different schedule and always-visible descriptions.
