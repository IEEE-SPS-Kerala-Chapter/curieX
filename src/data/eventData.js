export const SPS_LOGO_ONLINE = 'https://www.ieeespskc.in/img/logo/sps%20kc%20png.png';

/**
 * Highlighted event date & venue shown prominently in the Hero section.
 * Update `dateValue` and `venueValue` here once final dates are announced.
 */
export const EVENT_DETAILS = {
  dateLabel: 'Event Dates',
  dateValue: 'Dates TBA · 2-Day Flagship',
  venueLabel: 'Venue',
  venueValue: 'RIT Kottayam, Kerala',
  venueSub: 'Rajiv Gandhi Institute of Technology',
};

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
    logoAlt: 'IEEE SPS Student Branch Chapter RIT Kottayam',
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

/**
 * Chronological two-day schedule formatted for the horizontal timeline UI.
 */
export const SCHEDULE_DAYS = {
  day1: {
    id: 'day1',
    label: 'DAY I · THE LYCEUM',
    sub: 'Keynotes, Panel Discussions & Agentic Workshop',
    dateBadge: 'Day 01 · Learn & Align',
    items: [
      {
        step: '01',
        time: '09:00 AM',
        format: 'Opening Keynote',
        title: 'Invocation & WISP Inaugural Address',
        desc: 'Welcome address by IEEE SPS Kerala Chapter, WISP leadership, and IEEE SPS SBC RIT—unveiling the vision of CurieX and women-led signal engineering.',
      },
      {
        step: '02',
        time: '10:15 AM',
        format: 'Talk Session',
        title: 'Signal Intelligence & Real-World Women’s Innovation',
        desc: 'Flagship technical talk exploring how modern DSP, multimodal sensing, and edge intelligence solve high-impact societal challenges.',
      },
      {
        step: '03',
        time: '11:45 AM',
        format: 'Panel Discussion',
        title: 'Voices of the Agora: Women Leading Deep-Tech',
        desc: 'Candid panel dialogue with industry architects, academic researchers, and WISP pioneers on breaking ceilings, research fellowships, and engineering leadership.',
      },
      {
        step: '04',
        time: '01:45 PM',
        format: 'Agentic Workshop',
        title: 'Hands-On Agentic AI & Signal Pipelines Lab',
        desc: 'Guided workshop crafting autonomous AI agents integrated with real-time audio, biomedical, and sensor signal processing workflows.',
      },
      {
        step: '05',
        time: '04:15 PM',
        format: 'Buildathon Prep',
        title: '5-Track Problem Reveal & Alliance Matchmaking',
        desc: 'Official briefing on the five women-centered Buildathon tracks, team formation for solo participants, and initial mentor pairing.',
      },
    ],
  },
  day2: {
    id: 'day2',
    label: 'DAY II · THE ARENA',
    sub: 'Women-Centered Buildathon & Jury Finals',
    dateBadge: 'Day 02 · Forge & Present',
    items: [
      {
        step: '01',
        time: '08:30 AM',
        format: 'Buildathon Kickoff',
        title: 'Sprint Launch & Solution Architecture',
        desc: 'Teams of 3–4 women lock in their women-focused problem statement, validate datasets or sensor rigs, and sketch system architectures.',
      },
      {
        step: '02',
        time: '11:00 AM',
        format: 'Mentoring Round I',
        title: 'Oracle Checkpoint: Signal & Agent Design Review',
        desc: 'Dedicated one-on-one mentoring with IEEE SPS researchers and industry mentors to sharpen DSP pipelines, UX empathy, and feasibility.',
      },
      {
        step: '03',
        time: '01:30 PM',
        format: 'Mentoring Round II',
        title: 'Prototype Stress-Test & Pitch Coaching',
        desc: 'Hands-on debugging sprint and live dry runs verifying edge latency, signal plots, and clear impact storytelling.',
      },
      {
        step: '04',
        time: '03:15 PM',
        format: 'Jury Finals',
        title: 'Live Prototype Demos & Jury Tribunal',
        desc: 'Teams demonstrate working software/hardware prototypes across the five tracks before the IEEE SPS academic and industry jury.',
      },
      {
        step: '05',
        time: '05:15 PM',
        format: 'Valedictory',
        title: 'Laurel of Minerva Awards & Closing Ceremony',
        desc: 'Recognition of winning teams, special track honors, mentor felicitations, and closing reflections from WISP Kerala & SBC RIT.',
      },
    ],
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
    id: 'spk-keynote-1',
    name: 'Dr. Meera Krishnan',
    initials: 'MK',
    category: 'talk',
    categoryLabel: 'Talk Session · Keynote',
    role: 'Principal Research Scientist (Placeholder)',
    org: 'IEEE SPS Distinguished Voice · Healthcare DSP',
    sessionTitle: 'Decoding Biosignals for Equitable Women’s Healthcare',
    bio: 'Leads translational research in wearable physiological sensing and adaptive noise cancellation for low-resource maternal care.',
    photo: null,
  },
  {
    id: 'spk-talk-2',
    name: 'Anjali Menon',
    initials: 'AM',
    category: 'talk',
    categoryLabel: 'Talk Session · Industry',
    role: 'Staff Audio & Edge ML Architect (Placeholder)',
    org: 'Acoustic Intelligence Systems',
    sessionTitle: 'Low-Latency Speech & Acoustic Safety at the Edge',
    bio: 'Architects ultra-low-power neural audio filters and real-time keyword spotting models deployed on consumer wearables.',
    photo: null,
  },
  {
    id: 'spk-panel-1',
    name: 'Prof. Lakshmi Narayanan',
    initials: 'LN',
    category: 'panel',
    categoryLabel: 'Panel Discussion',
    role: 'Professor of Signal Processing (Placeholder)',
    org: 'IEEE SPS Kerala Chapter · Academic Lead',
    sessionTitle: 'Panel: Women Shaping Deep-Tech & Research Frontiers',
    bio: 'Mentors doctoral scholars in array signal processing, radar imaging, and interdisciplinary engineering ethics.',
    photo: null,
  },
  {
    id: 'spk-panel-2',
    name: 'Divya Rajendran',
    initials: 'DR',
    category: 'panel',
    categoryLabel: 'Panel Discussion',
    role: 'Engineering Director & WISP Advocate (Placeholder)',
    org: 'Global Semiconductor & Embedded Labs',
    sessionTitle: 'Panel: From Student Branch Chapters to Tech Leadership',
    bio: 'Champions women-in-hardware initiatives, inclusive R&D teams, and patent mentorship across South India.',
    photo: null,
  },
  {
    id: 'spk-workshop-1',
    name: 'Neha Varghese',
    initials: 'NV',
    category: 'workshop',
    categoryLabel: 'Agentic Workshop Lead',
    role: 'Lead Applied AI & Agent Systems Engineer (Placeholder)',
    org: 'Autonomous Intelligence Collective',
    sessionTitle: 'Workshop: Building Tool-Using Agentic Workflows for Signal Analysis',
    bio: 'Specializes in multimodal agent orchestration combining Python DSP pipelines, structured reasoning, and real-time sensor telemetry.',
    photo: null,
  },
  {
    id: 'spk-workshop-2',
    name: 'Sreelakshmi Nair',
    initials: 'SN',
    category: 'workshop',
    categoryLabel: 'Agentic Workshop Co-Lead',
    role: 'ML Systems Researcher (Placeholder)',
    org: 'Edge AI & Signal Lab',
    sessionTitle: 'Workshop: Deploying Lightweight Agentic Copilots on Edge Devices',
    bio: 'Focuses on quantized inference, streaming speech agents, and rapid prototyping kits for hackathons and field deployments.',
    photo: null,
  },
  {
    id: 'spk-mentor-1',
    name: 'Dr. Kavitha Mohan',
    initials: 'KM',
    category: 'mentor',
    categoryLabel: 'Buildathon Mentor · Biomed & Wellbeing',
    role: 'Biomedical DSP Specialist (Placeholder)',
    org: 'IEEE SPS WISP Mentor Circle',
    sessionTitle: 'Mentoring: Tracks I & IV (Health & Mental Wellbeing)',
    bio: 'Guides teams on ECG/PPG preprocessing, spectral feature validation, and ethical clinical prototyping.',
    photo: null,
  },
  {
    id: 'spk-mentor-2',
    name: 'Roshni George',
    initials: 'RG',
    category: 'mentor',
    categoryLabel: 'Buildathon Mentor · Safety & Inclusion',
    role: 'Senior Embedded & IoT Strategist (Placeholder)',
    org: 'Kerala Deep-Tech Hardware Network',
    sessionTitle: 'Mentoring: Tracks II, III & V (Safety, Equity & Rural Tech)',
    bio: 'Advises Buildathon squads on rapid hardware-software integration, Indic speech interfaces, and compelling jury demos.',
    photo: null,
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
