import { CONTACT, CURIEX, EVENT_START_ISO } from '../content/curiex.js';

export const SPS_LOGO_ONLINE = 'https://www.ieeespskc.in/img/logo/sps%20kc%20png.png';

/**
 * Highlighted event date & venue shown prominently in the Hero section.
 * Pulls tentative dates from `src/content/curiex.js` (origin/main organiser config).
 */
export const EVENT_DETAILS = {
  dateLabel: 'Event Dates',
  dateValue: CURIEX.event.dateRange,
  countdownTargetIso: EVENT_START_ISO || '2027-01-09T08:00:00+05:30',
  registrationNote: CURIEX.registration.opensLabel,
  venueLabel: 'Venue',
  venueValue: 'RIT Kottayam, Kerala (TBA)',
  venueSub: 'Rajiv Gandhi Institute of Technology',
};

export const EVENT_CONTACT = CONTACT;
export const EVENT_RULES = CURIEX.rules;
export const EVENT_RULES_NOTE = CURIEX.rulesPlaceholder;
export const EVENT_PRIZES = CURIEX.prizes;
export const EVENT_REGISTRATION = CURIEX.registration;

/**
 * Four core entities showcased in the About section with dedicated logos.
 * Drop official logo for IEEE SPS SBC RIT at `public/assets/logos/ieee-sps-sbc-rit.png`
 * to automatically replace the styled SVG monogram fallback.
 */
export const ABOUT_ENTITIES = [
  {
    id: 'curiex',
    badge: 'THE FLAGSHIP SYMPOSIUM',
    title: 'About CurieX',
    subtitle: 'Women in Signal Processing & Buildathon',
    logoType: 'curiex',
    href: '#hero',
    linkLabel: 'Explore the Program',
    description:
      'Named in tribute to Marie Skłodowska-Curie and guided by the classical wisdom of Minerva, CurieX is a two-day women-only flagship event uniting technical talks, panel discussions, an Agentic AI & Signal Processing workshop, and a practical Buildathon where women engineer real-world solutions for women.',
    highlights: ['Two-Day Women-Only Cohort', 'Keynotes, Panels & Agentic Lab', 'Practical Impact Buildathon'],
  },
  {
    id: 'wisp',
    badge: 'WOMEN IN SIGNAL PROCESSING',
    title: 'About IEEE SPS KC WISP',
    subtitle: 'IEEE SPS Kerala Chapter WISP Initiative',
    logoType: 'image',
    logoSrc: '/assets/logos/wisp-kerala.png',
    logoAlt: 'IEEE SPS Kerala Chapter WISP — Women in Signal Processing',
    logoWidth: 136,
    logoHeight: 64,
    href: 'https://signalprocessingsociety.org/community-involvement/women-signal-processing',
    linkLabel: 'WISP Global Portal',
    external: true,
    description:
      'Women in Signal Processing (WISP) under the IEEE Signal Processing Society Kerala Chapter champions women students, researchers, and engineers across Kerala—creating inclusive technical arenas, mentorship circles, and leadership pathways in signal processing and intelligent systems.',
    highlights: ['Women-Led Technical Mentorship', 'Cross-Campus Peer Sisterhood', 'Research & Career Pathways'],
  },
  {
    id: 'spskc',
    badge: 'PARENT SOCIETY CHAPTER',
    title: 'About IEEE SPS KC',
    subtitle: 'IEEE Signal Processing Society Kerala Chapter',
    logoType: 'image',
    logoSrc: SPS_LOGO_ONLINE,
    fallbackLogoSrc: '/assets/logos/ieee-sps-kerala.png',
    logoAlt: 'IEEE Signal Processing Society Kerala Chapter',
    logoWidth: 112,
    logoHeight: 76,
    href: 'https://www.ieeespskc.in/',
    linkLabel: 'Visit ieeespskc.in',
    external: true,
    description:
      'The IEEE Signal Processing Society Kerala Chapter is one of the most vibrant technical society chapters in IEEE Region 10, advancing research, industrial collaboration, distinguished lectures, and student-driven innovation across audio, biomedical, vision, radar, and AI-driven signal processing.',
    highlights: ['Distinguished Lectures & Labs', 'Industry–Academia Bridge', 'Statewide Student Network'],
  },
  {
    id: 'sbscrit',
    badge: 'HOST STUDENT BRANCH CHAPTER',
    title: 'About IEEE SPS SBC RIT',
    subtitle: 'Rajiv Gandhi Institute of Technology, Kottayam',
    logoType: 'rit-crest',
    logoSrc: '/assets/logos/ieee-sps-sbc-rit.png',
    logoAlt: 'IEEE SB RIT — IEEE SPS Student Branch Chapter RIT Kottayam',
    logoWidth: 165,
    logoHeight: 40,
    href: 'https://www.rit.ac.in/',
    linkLabel: 'RIT Kottayam',
    external: true,
    description:
      'The IEEE Signal Processing Society Student Branch Chapter at Rajiv Gandhi Institute of Technology (RIT), Kottayam fosters hands-on technical curiosity on campus—hosting workshops, peer study groups, and flagship collaborations like CurieX that bridge classroom theory with real engineering prototypes.',
    highlights: ['Host Campus Innovation Hub', 'Student-Led Technical Execution', 'Hands-On Prototyping Culture'],
  },
];

/**
 * Five women-centered Buildathon tracks.
 * Problem statements are marked as editable placeholders ready for final curation.
 */
export const WOMEN_TRACKS = [
  {
    id: 'womens-health',
    numeral: 'TRACK I',
    mythic: 'SANCTUM OF HYGIEIA',
    title: 'Women’s Health, Maternal & Reproductive Care',
    summary:
      'Design non-invasive, affordable signal-processing and intelligent sensing tools addressing under-researched gaps in women’s clinical, maternal, hormonal, and preventive healthcare.',
    problemStatement:
      '[Placeholder Problem Statement] Develop a low-cost, privacy-preserving biosignal or symptom-intelligence prototype that detects early maternal, menstrual, or anemia-related health risks from wearable or smartphone sensors.',
    tags: ['Maternal Telemetry', 'PCOS & Anemia Screening', 'Wearable Biosignals'],
    registerLabel: 'Track I — Women’s Health & Maternal Care',
  },
  {
    id: 'personal-safety',
    numeral: 'TRACK II',
    mythic: 'AEGIS OF PROTECTION',
    title: 'Personal Safety, Transit & Emergency Response',
    summary:
      'Engineer resilient, low-latency safety systems that empower women during daily commutes, campus movement, and solo travel—even in noisy or low-connectivity environments.',
    problemStatement:
      '[Placeholder Problem Statement] Craft an edge-capable acoustic distress classifier, discreet wearable SOS trigger, or intelligent route-risk guardian that alerts trusted networks with minimal false positives.',
    tags: ['Acoustic Distress AI', 'Discreet SOS Hardware', 'Offline-First Safety'],
    registerLabel: 'Track II — Personal Safety & Emergency Response',
  },
  {
    id: 'workplace-equity',
    numeral: 'TRACK III',
    mythic: 'LOOM OF ATHENA',
    title: 'Workplace Equity, Accessibility & Assistive Tech',
    summary:
      'Build inclusive engineering tools that dismantle barriers for women in STEM, hybrid workplaces, and accessibility contexts through bias-aware audio, vision, and assistive interfaces.',
    problemStatement:
      '[Placeholder Problem Statement] Create an assistive speech/vision tool, ergonomic workplace companion, or bias-mitigated communication aid tailored to women engineers, mothers returning to tech, or differently abled professionals.',
    tags: ['Assistive Speech & Vision', 'Inclusive Ergonomics', 'Bias-Aware AI'],
    registerLabel: 'Track III — Workplace Equity & Assistive Tech',
  },
  {
    id: 'mental-wellbeing',
    numeral: 'TRACK IV',
    mythic: 'SERENITY OF MNEMOSYNE',
    title: 'Mental Wellbeing, Stress & Caregiver Support',
    summary:
      'Combine physiological signals, voice prosody, and empathetic agentic workflows to recognize burnout, postpartum fatigue, and invisible caregiving load before crisis points.',
    problemStatement:
      '[Placeholder Problem Statement] Design an on-device stress, sleep-quality, or vocal-fatigue analyzer paired with a compassionate agentic support companion that safeguards user privacy.',
    tags: ['HRV & Sleep Analytics', 'Vocal Stress Signals', 'Postpartum & Burnout Aid'],
    registerLabel: 'Track IV — Mental Wellbeing & Caregiver Support',
  },
  {
    id: 'rural-empowerment',
    numeral: 'TRACK V',
    mythic: 'TORCH OF DEMETER',
    title: 'Rural Empowerment, Financial & Digital Inclusion',
    summary:
      'Unlock economic independence and digital agency for women in semi-urban and rural communities using vernacular speech interfaces, smart agri-sensing, and accessible micro-enterprise tools.',
    problemStatement:
      '[Placeholder Problem Statement] Build a low-resource Malayalam/Indic voice-first financial assistant or ultra-low-power sensor-intelligence kit supporting women-led self-help groups and rural enterprises.',
    tags: ['Indic Voice AI', 'Micro-Enterprise IoT', 'Vernacular Accessibility'],
    registerLabel: 'Track V — Rural Empowerment & Digital Inclusion',
  },
];

function inferSessionFormat(title) {
  const lower = title.toLowerCase();
  if (lower.includes('agentic') || lower.includes('workshop')) return 'Agentic Workshop';
  if (lower.includes('mentor')) return 'Mentoring Circle';
  if (lower.includes('buildathon')) return '24-Hr Buildathon';
  if (lower.includes('presentation')) return 'Jury Demos';
  if (lower.includes('award') || lower.includes('closing')) return 'Valedictory';
  if (lower.includes('inauguration') || lower.includes('registration')) return 'Ceremony';
  if (lower.includes('lunch') || lower.includes('tea') || lower.includes('breakfast') || lower.includes('dinner')) return 'Refreshments';
  if (lower.includes('game') || lower.includes('icebreaking')) return 'Interactive';
  if (lower.includes('team formation')) return 'Matchmaking';
  return 'Session';
}

/**
 * Chronological two-day schedule sourced from `src/content/curiex.js` (origin/main)
 * and formatted for the auto-scrolling horizontal timeline UI.
 */
export const SCHEDULE_DAYS = {
  day1: {
    id: 'day1',
    label: 'DAY I · THE LYCEUM',
    sub: CURIEX.schedule.days[0].date,
    dateBadge: 'Sat · 9 Jan 2027 (IST)',
    items: CURIEX.schedule.days[0].sessions.map((s, idx) => ({
      step: String(idx + 1).padStart(2, '0'),
      time: s.time,
      format: inferSessionFormat(s.title),
      title: s.title,
      desc: s.description,
    })),
  },
  day2: {
    id: 'day2',
    label: 'DAY II · THE ARENA',
    sub: CURIEX.schedule.days[1].date,
    dateBadge: 'Sun · 10 Jan 2027 (IST)',
    items: CURIEX.schedule.days[1].sessions.map((s, idx) => ({
      step: String(idx + 1).padStart(2, '0'),
      time: s.time,
      format: inferSessionFormat(s.title),
      title: s.title,
      desc: s.description,
    })),
  },
};

export const SPEAKER_CATEGORIES = [
  { id: 'all', label: 'All Voices' },
  { id: 'talk', label: 'Talk Sessions' },
  { id: 'panel', label: 'Panel Discussions' },
  { id: 'workshop', label: 'Agentic Workshop' },
  { id: 'mentor', label: 'Buildathon Mentors' },
];

/**
 * Drop real portraits into `public/assets/speakers/<id>.jpg` and set `photo` to that path.
 */
export const SPEAKERS_LIST = [
  {
    id: 'spk-talk-arunima',
    name: 'Arunima Mam',
    initials: 'AR',
    category: 'talk',
    categoryLabel: 'Influencer Session · Talk',
    role: 'Featured Guest Speaker',
    org: 'CURIE X Day 1 · 3:00 – 4:00 PM',
    sessionTitle: 'Influencer Session: Inspiring Women in Engineering & Tech',
    bio: 'Featured Day 1 guest session celebrating women’s leadership, creative problem solving, and career journeys in technology.',
    photo: null,
    isPlaceholder: false,
  },
  {
    id: 'spk-talk-adil',
    name: 'Adil Chottan',
    initials: 'AC',
    category: 'talk',
    categoryLabel: 'Interactive · Icebreaking',
    role: 'Session Facilitator',
    org: 'CURIE X Day 1 · 1:00 – 2:00 PM',
    sessionTitle: 'Interactive Icebreaking & Community Energizer',
    bio: 'Leads the Day 1 interactive icebreaking session bringing together participants across colleges before technical circles and the Buildathon.',
    photo: null,
    isPlaceholder: false,
  },
  {
    id: 'spk-panel-1',
    name: 'Panelist Reveal I',
    initials: 'P1',
    category: 'panel',
    categoryLabel: 'Panel Discussion · LOUD',
    role: 'Signal Processing Academic Lead',
    org: 'IEEE SPS Kerala Chapter',
    sessionTitle: 'LOUD Session & Panel: Women Shaping Deep-Tech Frontiers',
    bio: 'Distinguished academic and industry panel voices on signal processing research, ethics, and deep-tech leadership.',
    photo: null,
    isPlaceholder: true,
  },
  {
    id: 'spk-panel-2',
    name: 'Panelist Reveal II',
    initials: 'P2',
    category: 'panel',
    categoryLabel: 'Panel Discussion',
    role: 'Engineering Director & WISP Advocate',
    org: 'Semiconductor & Embedded Industry',
    sessionTitle: 'Panel: From Student Branch Chapters to Tech Leadership',
    bio: 'Industry leadership perspectives on women in hardware, R&D teams, and patent mentorship.',
    photo: null,
    isPlaceholder: true,
  },
  {
    id: 'spk-workshop-1',
    name: 'Workshop Lead I',
    initials: 'W1',
    category: 'workshop',
    categoryLabel: 'Agentic Workshop Lead',
    role: 'Applied AI & Agent Systems Engineer',
    org: 'Day 1 · 5:15 – 8:15 PM Agentic AI Lab',
    sessionTitle: 'Workshop based on Agentic AI & Signal Pipelines',
    bio: 'Hands-on session exploring autonomous AI agents paired with real-time audio, biomedical, and sensor signal workflows.',
    photo: null,
    isPlaceholder: true,
  },
  {
    id: 'spk-workshop-2',
    name: 'Workshop Lead II',
    initials: 'W2',
    category: 'workshop',
    categoryLabel: 'Agentic Workshop Co-Lead',
    role: 'ML Systems Researcher',
    org: 'Edge AI & Signal Lab',
    sessionTitle: 'Workshop: Deploying Lightweight Agentic Copilots on Edge Devices',
    bio: 'Practical walkthrough of quantized inference, streaming agents, and Buildathon starter kits.',
    photo: null,
    isPlaceholder: true,
  },
  {
    id: 'spk-mentor-wesat',
    name: 'WeSat Mentoring Circle',
    initials: 'WS',
    category: 'mentor',
    categoryLabel: 'Mentoring Circle · Day 1',
    role: 'WeSat Mentors',
    org: 'Day 1 · 4:00 – 5:00 PM Mentoring Circle',
    sessionTitle: 'WeSat Mentoring Circle & Buildathon Guidance',
    bio: 'Dedicated peer and domain mentoring circle guiding participants on engineering ownership, problem framing, and prototype strategy.',
    photo: null,
    isPlaceholder: false,
  },
  {
    id: 'spk-mentor-2',
    name: 'Buildathon Mentor Circle',
    initials: 'BM',
    category: 'mentor',
    categoryLabel: 'Buildathon Mentors',
    role: 'IEEE SPS Domain & Industry Mentors',
    org: 'Day 2 · Overnight Buildathon',
    sessionTitle: 'Mentoring Across All Five Women’s Impact Tracks',
    bio: 'One-on-one technical guidance on signal processing depth, hardware-software integration, and jury demos.',
    photo: null,
    isPlaceholder: true,
  },
];

export const SPONSOR_TIERS = [
  {
    id: 'collaborators',
    tierLabel: 'ORGANIZING & ACADEMIC COLLABORATORS',
    description: 'The IEEE Signal Processing Society chapters and student leadership uniting to bring CurieX to life.',
    items: [
      {
        id: 'collab-spskc',
        name: 'IEEE SPS Kerala Chapter',
        role: 'Organizing Chapter',
        logoType: 'image',
        logoSrc: SPS_LOGO_ONLINE,
        fallbackLogoSrc: '/assets/logos/ieee-sps-kerala.png',
        href: 'https://www.ieeespskc.in/',
      },
      {
        id: 'collab-wisp',
        name: 'IEEE SPS KC WISP',
        role: 'Women in Signal Processing',
        logoType: 'image',
        logoSrc: '/assets/logos/wisp-kerala.png',
        href: 'https://signalprocessingsociety.org/community-involvement/women-signal-processing',
      },
      {
        id: 'collab-rit',
        name: 'IEEE SPS SBC RIT',
        role: 'Host Student Branch Chapter',
        logoType: 'rit-crest',
        logoSrc: '/assets/logos/ieee-sps-sbc-rit.png',
        href: 'https://www.rit.ac.in/',
      },
    ],
  },
  {
    id: 'title-gold',
    tierLabel: 'TITLE & GOLD SPONSORS',
    description: 'Visionary industry patrons powering Buildathon awards, hardware toolkits, and participant fellowships.',
    items: [
      {
        id: 'sponsor-title',
        name: 'Title Patron Slot',
        role: 'Sponsorship Open · Title Tier',
        logoType: 'placeholder',
        monogram: 'AUREA',
        href: 'mailto:ieeespskerala@gmail.com?subject=CurieX%20Title%20Sponsorship%20Inquiry',
      },
      {
        id: 'sponsor-gold-1',
        name: 'Gold Signal Partner',
        role: 'Sponsorship Open · Gold Tier',
        logoType: 'placeholder',
        monogram: 'AURUM I',
        href: 'mailto:ieeespskerala@gmail.com?subject=CurieX%20Gold%20Sponsorship%20Inquiry',
      },
      {
        id: 'sponsor-gold-2',
        name: 'Buildathon Hardware Partner',
        role: 'Sponsorship Open · Gold Tier',
        logoType: 'placeholder',
        monogram: 'AURUM II',
        href: 'mailto:ieeespskerala@gmail.com?subject=CurieX%20Hardware%20Partnership%20Inquiry',
      },
    ],
  },
  {
    id: 'community',
    tierLabel: 'TECHNICAL & COMMUNITY PARTNERS',
    description: 'Ecosystem allies, developer collectives, and research labs collaborating on workshops and outreach.',
    items: [
      {
        id: 'partner-ai',
        name: 'Agentic AI Lab Partner',
        role: 'Workshop Ecosystem Slot',
        logoType: 'placeholder',
        monogram: 'TECHNE',
        href: 'mailto:ieeespskerala@gmail.com?subject=CurieX%20Workshop%20Collaboration',
      },
      {
        id: 'partner-cloud',
        name: 'Cloud & Compute Partner',
        role: 'Buildathon Credits Slot',
        logoType: 'placeholder',
        monogram: 'AETHER',
        href: 'mailto:ieeespskerala@gmail.com?subject=CurieX%20Compute%20Partnership',
      },
      {
        id: 'partner-community',
        name: 'Women-in-Tech Community Ally',
        role: 'Outreach Collaboration Slot',
        logoType: 'placeholder',
        monogram: 'AGORA',
        href: 'mailto:ieeespskerala@gmail.com?subject=CurieX%20Community%20Collaboration',
      },
      {
        id: 'partner-media',
        name: 'Campus & Media Partner',
        role: 'Community Collaboration Slot',
        logoType: 'placeholder',
        monogram: 'CHRONICLE',
        href: 'mailto:ieeespskerala@gmail.com?subject=CurieX%20Media%20Collaboration',
      },
    ],
  },
];
