import { CONTACT, CURIEX, EVENT_START_ISO } from '../content/curiex.js';

export const SPS_LOGO_ONLINE = '/assets/logos/ieee-sps-kerala.webp';

/**
 * Highlighted event date & venue shown prominently in the Hero section.
 * Pulls tentative dates from `src/content/curiex.js` (origin/main organiser config).
 */
export const EVENT_DETAILS = {
  dateLabel: 'Event Dates',
  dateValue: CURIEX.event.dateRange,
  countdownTargetIso: EVENT_START_ISO || '2027-02-21T08:00:00+05:30',
  registrationNote: CURIEX.registration.opensLabel,
  venueLabel: 'Venue',
  venueValue: 'RIT Kottayam, Kerala',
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
    badge: 'WOMEN IN TECH CONCLAVE',
    title: 'About CURIE X',
    subtitle: 'Women in Technology & Innovation Conclave',
    logoType: 'curiex',
    href: '#hero',
    linkLabel: 'Explore the Program',
    description:
      'A two-day women-only conclave by WISP, IEEE SPS Kerala Chapter uniting Signal Processing talks, mentoring, an Agentic AI workshop, and a 24-hour Buildathon.',
    highlights: ['Two-Day Women-Only Conclave', 'Talks, Mentoring & Agentic AI', '24-Hour Buildathon'],
  },
  {
    id: 'spskc',
    badge: 'PARENT SOCIETY CHAPTER',
    title: 'IEEE SPS Kerala Chapter',
    subtitle: 'IEEE Signal Processing Society Kerala Chapter',
    logoType: 'image',
    logoSrc: SPS_LOGO_ONLINE,
    logoAlt: 'IEEE Signal Processing Society Kerala Chapter',
    logoWidth: 112,
    logoHeight: 76,
    href: 'https://www.ieeespskc.in/',
    linkLabel: 'Visit ieeespskc.in',
    external: true,
    description:
      'Brings together students and professionals interested in Signal Processing, supporting technical learning, professional development, and real-world applications.',
    highlights: ['Technical Learning', 'Professional Development', 'Signal Processing Community'],
  },
  {
    id: 'wisp',
    badge: 'WOMEN IN SIGNAL PROCESSING',
    title: 'WISP, Kerala',
    subtitle: 'Women in Signal Processing, Kerala',
    logoType: 'image',
    logoSrc: '/assets/logos/wisp-kerala.webp',
    logoAlt: 'IEEE SPS Kerala Chapter WISP — Women in Signal Processing',
    logoWidth: 136,
    logoHeight: 64,
    href: 'https://signalprocessingsociety.org/community-involvement/women-signal-processing',
    linkLabel: 'WISP Global Portal',
    external: true,
    description:
      'The women-focused initiative of IEEE SPS Kerala Chapter creating supportive opportunities to learn, connect, collaborate, and build technical capabilities.',
    highlights: ['Supportive Community', 'Technical Exploration', 'Mentorship & Innovation'],
  },
  {
    id: 'sbscrit',
    badge: 'HOST STUDENT BRANCH',
    title: 'IEEE Student Branch, RIT Kottayam',
    subtitle: 'Rajiv Gandhi Institute of Technology, Kottayam',
    logoType: 'rit-crest',
    logoSrc: '/assets/logos/ieee-sps-sbc-rit.webp',
    logoAlt: 'IEEE SB RIT — IEEE Student Branch RIT Kottayam',
    logoWidth: 165,
    logoHeight: 40,
    href: 'https://www.rit.ac.in/',
    linkLabel: 'RIT Kottayam',
    external: true,
    description:
      'The student community at Rajiv Gandhi Institute of Technology, Kottayam, contributing to student-led technical engagement and local coordination for CURIE X.',
    highlights: ['Host Campus', 'Student-Led Engagement', 'Local Coordination'],
  },
];

/**
 * Three women-centered Buildathon tracks (SHIELD, VITALIS, NOVA).
 */
export const WOMEN_TRACKS = [
  {
    id: 'shield',
    numeral: 'TRACK 1 · SHIELD',
    shortCode: 'SHIELD',
    mythic: 'WOMEN’S SAFETY & SECURE MOBILITY',
    title: 'SHIELD — Women’s Safety and Secure Mobility',
    summary:
      'Develop technologies that strengthen women’s safety and independence in public spaces, workplaces, campuses and transportation. The track focuses on secure mobility and effective emergency response.',
    tags: [
      'Smart SOS wearables',
      'Discreet distress alerts',
      'AI-based safer-route planning',
      'Public transport & campus safety',
      'Emergency response & privacy-focused location sharing',
    ],
    registerLabel: 'SHIELD — Women’s Safety & Secure Mobility',
  },
  {
    id: 'vitalis',
    numeral: 'TRACK 2 · VITALIS',
    shortCode: 'VITALIS',
    mythic: 'WOMEN’S HEALTH & WELLBEING',
    title: 'VITALIS — Women’s Health and Wellbeing',
    summary:
      'Create technology-driven solutions for women’s health needs, including menstrual, reproductive, maternal and preventive healthcare. The goal is to make healthcare more accessible and personalised.',
    tags: [
      'Smart menstrual tracking',
      'Wearable health monitoring',
      'Pregnancy & postpartum support',
      'Early health-risk detection',
      'AI-assisted & reproductive healthcare',
      'Menopause management tools',
    ],
    registerLabel: 'VITALIS — Women’s Health & Wellbeing',
  },
  {
    id: 'nova',
    numeral: 'TRACK 3 · NOVA',
    shortCode: 'NOVA',
    mythic: 'INCLUSION & OPPORTUNITY',
    title: 'NOVA — Inclusion and Opportunity',
    summary:
      'Build inclusive technologies that address barriers in education, employment, accessibility and financial independence—helping women access equal opportunities to learn, work and lead.',
    tags: [
      'Gender-bias detection in AI',
      'Technology-learning platforms',
      'Financial independence tools',
      'Assistive technologies',
      'Accessible workplace & entrepreneur tools',
    ],
    registerLabel: 'NOVA — Inclusion & Opportunity',
  },
];

function inferSessionFormat(title) {
  const lower = title.toLowerCase();
  if (lower.includes('agentic') || lower.includes('workshop')) return 'Agentic Workshop';
  if (lower.includes('mentor')) return 'Mentoring Circle';
  if (lower.includes('panelist') || lower.includes('panel')) return 'Panel';
  if (lower.includes('buildathon')) return '24-Hr Buildathon';
  if (lower.includes('presentation')) return 'Jury Demos';
  if (lower.includes('award') || lower.includes('closing')) return 'Valedictory';
  if (lower.includes('inauguration') || lower.includes('registration')) return 'Ceremony';
  if (lower.includes('team formation')) return 'Matchmaking';
  if (lower.includes('lunch') || lower.includes('tea break') || lower.includes('breakfast') || lower.includes('dinner')) return 'Refreshments';
  if (lower.includes('game') || lower.includes('ice breaking') || lower.includes('icebreaking')) return 'Interactive';
  return 'Session';
}

function inferSessionImage(title) {
  const lower = title.toLowerCase();
  if (lower.includes('registration')) return '/assets/schedule/registration.jpg';
  if (lower.includes('inauguration')) return '/assets/schedule/inauguration.jpg';
  if (lower.includes('sps domain') || lower.includes('introductory session')) return '/assets/schedule/sps-session.jpg';
  if (lower.includes('ice breaking') || lower.includes('icebreaking')) return '/assets/schedule/ice-breaking.jpg';
  if (lower.includes('panelist') || lower.includes('panel')) return '/assets/schedule/panel-session.jpg';
  if (lower.includes('influencer')) return '/assets/schedule/influencer-session.jpg';
  if (lower.includes('tea break')) return '/assets/schedule/tea-break.jpg';
  if (lower.includes('agentic') || lower.includes('workshop')) return '/assets/schedule/agentic-ai-workshop.jpg';
  if (lower.includes('campfire') || lower.includes('dinner')) return '/assets/schedule/campfire.jpg';
  if (lower.includes('mentor')) return '/assets/schedule/mentoring-circle.jpg';
  if (lower.includes('team formation') || lower.includes('brainstorming')) return '/assets/schedule/team-brainstorming.jpg';
  if (lower.includes('buildathon phase 2')) return '/assets/schedule/sprint-phase2.jpg';
  if (lower.includes('buildathon')) return '/assets/schedule/sprint-phase1.jpg';
  if (lower.includes('game') || lower.includes('denoise')) return '/assets/schedule/signal-game.jpg';
  if (lower.includes('breakfast')) return '/assets/schedule/breakfast.jpg';
  if (lower.includes('presentation')) return '/assets/schedule/presentation-phase.jpg';
  if (lower.includes('award') || lower.includes('closing')) return '/assets/schedule/awards-closing.jpg';
  if (lower.includes('lunch')) return '/assets/schedule/lunch.jpg';
  return '/assets/schedule/sps-session.jpg';
}

/**
 * Chronological two-day schedule sourced from `src/content/curiex.js`
 * and formatted for the timeline UI (all timings in IST).
 */
export const SCHEDULE_DAYS = {
  day1: {
    id: 'day1',
    label: 'DAY 1 · 21 FEBRUARY 2027',
    sub: CURIEX.schedule.days[0].date,
    dateBadge: 'Sun · 21 Feb 2027 (IST)',
    items: CURIEX.schedule.days[0].sessions.map((s, idx) => ({
      step: String(idx + 1).padStart(2, '0'),
      time: s.time,
      format: inferSessionFormat(s.title),
      image: inferSessionImage(s.title),
      title: s.title,
      desc: s.description,
    })),
  },
  day2: {
    id: 'day2',
    label: 'DAY 2 · 22 FEBRUARY 2027',
    sub: CURIEX.schedule.days[1].date,
    dateBadge: 'Mon · 22 Feb 2027 (IST)',
    items: CURIEX.schedule.days[1].sessions.map((s, idx) => ({
      step: String(idx + 1).padStart(2, '0'),
      time: s.time,
      format: inferSessionFormat(s.title),
      image: inferSessionImage(s.title),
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
  { id: 'mentor', label: 'Mentoring Circles' },
];

/**
 * Drop real portraits into `public/assets/speakers/<id>.jpg` and set `photo` to that path.
 */
export const SPEAKERS_LIST = [
  {
    id: 'spk-talk-seema',
    name: 'Seema',
    initials: 'SE',
    category: 'talk',
    categoryLabel: 'SPS Domain · Talk',
    role: 'Signal Processing Domain Speaker',
    org: 'Day 1 · 11:00 AM – 12:00 PM',
    sessionTitle: 'Introductory Session to the SPS Domain',
    bio: 'Introduces the fundamentals of Signal Processing and explores how signal-based technologies are applied to solve real-world challenges.',
    photo: null,
    isPlaceholder: false,
  },
  {
    id: 'spk-talk-arunima',
    name: 'Arunima',
    initials: 'AR',
    category: 'talk',
    categoryLabel: 'Influencer Session · Talk',
    role: 'Featured Guest Speaker',
    org: 'Day 1 · 3:30 – 4:30 PM',
    sessionTitle: 'Influencer Session: Inspiring Women in Technology',
    bio: 'Featured Day 1 guest session celebrating women’s journeys, creative problem solving, and leadership in technology.',
    photo: null,
    isPlaceholder: false,
  },
  {
    id: 'spk-talk-adil',
    name: 'Adil',
    initials: 'AD',
    category: 'talk',
    categoryLabel: 'Interactive · Ice Breaking',
    role: 'Session Facilitator',
    org: 'Day 1 · 1:00 – 2:30 PM',
    sessionTitle: 'Ice Breaking & Community Energizer',
    bio: 'Leads the Day 1 interactive ice breaking session bringing together participants across colleges before technical circles and the Buildathon.',
    photo: null,
    isPlaceholder: false,
  },
  {
    id: 'spk-workshop-codex',
    name: 'Codex Collab',
    initials: 'CX',
    category: 'workshop',
    categoryLabel: 'Agentic AI Workshop · 3 Hrs',
    role: 'Hands-On Workshop Partner',
    org: 'Day 1 · 4:45 – 7:45 PM',
    sessionTitle: 'Workshop on Agentic AI',
    bio: 'Three-hour hands-on workshop introducing Agentic AI and intelligent systems through practical, guided learning.',
    photo: null,
    isPlaceholder: false,
  },
  {
    id: 'spk-mentor-wesat',
    name: 'Sheril Chechi (WeSat)',
    initials: 'SC',
    category: 'mentor',
    categoryLabel: 'Mentoring Circle · Day 1',
    role: 'WeSat Mentor',
    org: 'Day 1 · 9:30 – 10:30 PM',
    sessionTitle: 'Mentoring Circle (WeSat)',
    bio: 'Connects participants with experienced professionals to discuss career pathways, technical ownership, and Buildathon strategy.',
    photo: null,
    isPlaceholder: false,
  },
  {
    id: 'spk-panel-1',
    name: 'Women Entrepreneurs Panel',
    initials: 'WP',
    category: 'panel',
    categoryLabel: 'Panelist Session · Day 1',
    role: 'Women Innovators & Entrepreneurs',
    org: 'Day 1 · 2:30 – 3:30 PM',
    sessionTitle: 'Panelist Session: Building Ventures & Leading Innovation',
    bio: 'Conversations with women innovators and entrepreneurs on building ventures, overcoming barriers, and leading technology teams.',
    photo: null,
    isPlaceholder: true,
  },
  {
    id: 'spk-mentor-2',
    name: 'Buildathon Mentors & Panel',
    initials: 'BM',
    category: 'mentor',
    categoryLabel: 'Buildathon Guidance',
    role: 'IEEE SPS Domain & Industry Mentors',
    org: 'Day 2 · Overnight Buildathon',
    sessionTitle: 'Mentoring Across SHIELD, VITALIS & NOVA',
    bio: 'Guidance on problem framing, hardware/software prototyping, and live demonstrations across all three Buildathon tracks.',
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
        href: 'https://www.ieeespskc.in/',
      },
      {
        id: 'collab-wisp',
        name: 'IEEE SPS KC WISP',
        role: 'Women in Signal Processing',
        logoType: 'image',
        logoSrc: '/assets/logos/wisp-kerala.webp',
        href: 'https://signalprocessingsociety.org/community-involvement/women-signal-processing',
      },
      {
        id: 'collab-rit',
        name: 'IEEE SPS SBC RIT',
        role: 'Host Student Branch Chapter',
        logoType: 'rit-crest',
        logoSrc: '/assets/logos/ieee-sps-sbc-rit.webp',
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
        monogram: 'AURUM 1',
        href: 'mailto:ieeespskerala@gmail.com?subject=CurieX%20Gold%20Sponsorship%20Inquiry',
      },
      {
        id: 'sponsor-gold-2',
        name: 'Buildathon Hardware Partner',
        role: 'Sponsorship Open · Gold Tier',
        logoType: 'placeholder',
        monogram: 'AURUM 2',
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
    ],
  },
];
