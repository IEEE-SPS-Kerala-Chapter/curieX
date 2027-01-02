import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import CuriexLogo from './components/CuriexLogo.jsx';
import HeroAboutOrbitalStage from './components/HeroAboutOrbitalStage.jsx';
import ModelBackdrop from './components/ModelBackdrop.jsx';
import SignalMarquee from './components/SignalMarquee.jsx';
import RegisterModal from './components/RegisterModal.jsx';
import MobileNavDrawer from './components/MobileNavDrawer.jsx';
import { emitScrollVelocity, initCardSpotlights, subscribeOrbitState } from './utils/scrollReactive.js';
import {
  EVENT_RULES,
  EVENT_RULES_NOTE,
  SCHEDULE_DAYS,
  SPS_LOGO_ONLINE,
} from './data/eventData.js';

// Code-split below-the-fold sections & warm-preload them during the CURIEX logo preloader
// so initial paint stays light and subsequent scrolling is completely jitter-free.
const loadExperiencePack = () => import('./components/ExperiencePackSection.jsx');
const loadPrizesPodium = () => import('./components/PrizesPodiumSection.jsx');
const loadTracksFolderDeck = () => import('./components/TracksFolderDeck.jsx');
const loadHorizontalTimeline = () => import('./components/HorizontalTimeline.jsx');
const loadSpeakersSection = () => import('./components/SpeakersSection.jsx');
const loadVenueSection = () => import('./components/VenueSection.jsx');
const loadSponsorsSection = () => import('./components/SponsorsSection.jsx');
const loadRulesAndContact = () => import('./components/RulesAndContactSection.jsx');
const loadLabyrinthSection = () => import('./components/labyrinth/LabyrinthSection.jsx');
const loadClosingSignalStage = () => import('./components/ClosingSignalStage.jsx');

const ExperiencePackSection = lazy(loadExperiencePack);
const PrizesPodiumSection = lazy(loadPrizesPodium);
const TracksFolderDeck = lazy(loadTracksFolderDeck);
const HorizontalTimeline = lazy(loadHorizontalTimeline);
const SpeakersSection = lazy(loadSpeakersSection);
const VenueSection = lazy(loadVenueSection);
const SponsorsSection = lazy(loadSponsorsSection);
const RulesAndContactSection = lazy(loadRulesAndContact);
const LabyrinthSection = lazy(loadLabyrinthSection);
const ClosingSignalStage = lazy(loadClosingSignalStage);

let preloadAllPromise = null;
function preloadPageAssets() {
  if (!preloadAllPromise) {
    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.catch(() => {})
        : Promise.resolve();
    preloadAllPromise = Promise.allSettled([
      fontsReady,
      loadExperiencePack(),
      loadPrizesPodium(),
      loadTracksFolderDeck(),
      loadHorizontalTimeline(),
      loadSpeakersSection(),
      loadVenueSection(),
      loadSponsorsSection(),
      loadRulesAndContact(),
      loadLabyrinthSection(),
      loadClosingSignalStage(),
    ]);
  }
  return preloadAllPromise;
}

const RUBRIC_ITEMS = [
  {
    label: 'Signal Processing Depth',
    pct: '30%',
    num: 30,
    code: 'DSP-01',
    detail: 'Evaluates spectral analysis, noise suppression, feature extraction rigor, and algorithmic fidelity.',
  },
  {
    label: 'Innovation & Originality',
    pct: '30%',
    num: 30,
    code: 'INV-02',
    detail: 'Rewards creative problem framing, novel sensor/signal combinations, and non-trivial engineering.',
  },
  {
    label: 'Practical Viability',
    pct: '25%',
    num: 25,
    code: 'IMP-03',
    detail: 'Measures real-world deployability, latency constraints, and human impact for target communities.',
  },
  {
    label: 'Live Demo & Pitch',
    pct: '15%',
    num: 15,
    code: 'PIT-04',
    detail: 'Judges clarity of live signal visualization, working prototype demonstration, and Q&A defense.',
  },
];

const CHECKER_PATHS = {
  solo: {
    badge: 'JOINING SOLO',
    headline: 'Bring your curiosity, build your squad.',
    summary:
      'Day 1 includes a dedicated Team Formation and Brainstorming Phase so you can collaborate with fellow women innovators before the Buildathon kicks off.',
    points: [
      'Guided Team Formation on Day 1 (10:30 PM – 12:00 AM)',
      'Team size & pre-formed team rules to be confirmed',
      'Full access to workshops & WeSat mentoring circles',
    ],
  },
  team: {
    badge: 'COLLABORATIVE BUILDATHON',
    headline: 'Turn ideas into working prototypes.',
    summary:
      'Build hardware, software, or hybrid projects across AI, Machine Learning, Signal Processing, IoT, Embedded Systems, Robotics, and Computer Vision.',
    points: [
      'Choose from SHIELD, VITALIS, or NOVA tracks',
      '24-hour collaborative challenge with mentor guidance',
      'Demonstrate and present your prototype to the panel',
    ],
  },
  beginner: {
    badge: 'NO PRIOR EXPERTISE REQUIRED',
    headline: 'Welcoming students at every stage.',
    summary:
      'Whether you are exploring technical fields for the first time or already developing projects, Day 1 sessions and the 3-hour Agentic AI workshop prepare you to build.',
    points: [
      'Introductory Session to the SPS Domain on Day 1',
      '3-hour hands-on Workshop on Agentic AI (Codex Collab)',
      'Mentoring circles & peer guidance from concept to demo',
    ],
  },
};

const FAQS = [
  {
    q: 'What is CURIE X?',
    a: 'CURIE X is a two-day Women in Technology & Innovation Conclave organised by Women in Signal Processing (WISP), IEEE Signal Processing Society Kerala Chapter. It features Signal Processing sessions, inspiring talks, mentoring, an Agentic AI workshop, and a 24-hour Buildathon.',
    defaultOpen: true,
  },
  {
    q: 'When and where will CURIE X take place?',
    a: 'CURIE X 2027 is scheduled for 21–22 February 2027 at Rajiv Gandhi Institute of Technology (RIT), Kottayam, Kerala.',
  },
  {
    q: 'Who can register?',
    a: 'CURIE X is a women-only initiative for women students. Any additional eligibility conditions will be confirmed by the organisers.',
  },
  {
    q: 'Do I need prior technical or Buildathon experience?',
    a: 'No prior expertise is required. CURIE X welcomes women students at every stage of their technology journey, including those exploring technical fields for the first time.',
  },
  {
    q: 'What will happen during the event?',
    a: 'Participants attend Signal Processing sessions, hear from women in technology, interact with mentors, join a panel discussion with women entrepreneurs, take part in a three-hour Agentic AI workshop, and collaborate in the Buildathon.',
  },
  {
    q: 'What is the Buildathon duration?',
    a: 'The CURIE X Buildathon is a 24-hour collaborative challenge. Exact build and submission cutoff times (IST) will be announced by the organisers.',
  },
  {
    q: 'What are the Buildathon tracks?',
    a: 'The three tracks are SHIELD (Women’s Safety and Secure Mobility), VITALIS (Women’s Health and Wellbeing), and NOVA (Inclusion and Opportunity).',
  },
  {
    q: 'Will teams be formed before or during the event?',
    a: 'Team formation is scheduled on Day 1 ahead of the Buildathon. Exact team size and rules for pre-formed teams will be confirmed by the organisers.',
  },
  {
    q: 'What should I bring or prepare?',
    a: 'Bring a laptop, charger, and valid student ID. Any additional hardware, software, or preparation checklist will be communicated by the organisers ahead of the event.',
  },
  {
    q: 'How do I register, and what is the deadline?',
    a: 'Registration is expected to open in late January 2027 through the official CURIE X website. The official registration link and closing date will be published once confirmed.',
  },
  {
    q: 'How many participants can attend?',
    a: '50 seats are available for CURIE X 2027. Final seat capacity and any selection criteria will be confirmed by the organisers.',
  },
  {
    q: 'Where can I ask questions?',
    a: 'Email curiexwisp@gmail.com or reach out directly to Bharath Krishna, Delna Mariya Saji, or Sivapriya P H using the phone numbers in the Contact section.',
  },
];

const NAV_ITEMS = [
  { id: 'hero', label: 'Hero' },
  { id: 'about', label: 'About' },
  { id: 'buildathon', label: 'Buildathon' },
  { id: 'tracks', label: 'Tracks' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'faq', label: 'FAQ' },
];

export default function App() {
  const registerModalRef = useRef(null);
  const mobileDrawerRef = useRef(null);
  const headerRef = useRef(null);
  const footerRef = useRef(null);
  const spotlightBackdropRef = useRef(null);
  const orbitalStageRef = useRef(null);
  const lenisRef = useRef(null);
  const mobileScrollRafRef = useRef(0);
  const introTimersRef = useRef([]);
  const modelSettledRef = useRef(false);
  const assetsSettledRef = useRef(false);
  const revealStartedRef = useRef(false);
  const navVisibleRef = useRef(false);
  const activeSectionRef = useRef('');
  const mountTimeRef = useRef(typeof performance !== 'undefined' ? performance.now() : 0);

  const [preloaderPhase, setPreloaderPhase] = useState('active'); // 'active' -> 'fading' -> 'gone'
  const [introStage, setIntroStage] = useState('loading'); // 'loading' -> 'model' -> 'ready'
  const [checkerMode, setCheckerMode] = useState('solo');
  const [activeRubricIdx, setActiveRubricIdx] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerActiveSection, setDrawerActiveSection] = useState('');

  const showModel = introStage !== 'loading';
  const showLogo = introStage === 'model' || introStage === 'ready';
  const showRest = introStage === 'ready';

  const applyActiveNavDom = useCallback((nextId) => {
    if (activeSectionRef.current === nextId) return;
    activeSectionRef.current = nextId;
    const header = headerRef.current;
    if (!header) return;
    const links = header.querySelectorAll('.primary-nav a[data-nav-id]');
    links.forEach((link) => {
      const isMatch = link.getAttribute('data-nav-id') === nextId;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }, []);

  const applyHeaderVisibilityDom = useCallback((visible) => {
    if (navVisibleRef.current === visible) return;
    navVisibleRef.current = visible;
    const header = headerRef.current;
    if (!header) return;
    header.classList.toggle('is-revealed', visible);
    header.classList.toggle('is-scrolled', visible);
    header.classList.toggle('is-hero-hidden', !visible);
    header.inert = !visible;
  }, []);

  const clearIntroTimers = useCallback(() => {
    introTimersRef.current.forEach((id) => window.clearTimeout(id));
    introTimersRef.current = [];
  }, []);

  // Coordinate CURIEX logo preloader fade-out once the 3D model, fonts, and lazy sections are warmed
  const triggerRevealIfReady = useCallback(
    (force = false) => {
      if (revealStartedRef.current) return;
      if (!force && (!modelSettledRef.current || !assetsSettledRef.current)) return;

      revealStartedRef.current = true;
      clearIntroTimers();

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const elapsed =
        typeof performance !== 'undefined' ? performance.now() - mountTimeRef.current : 500;
      const minSplashMs = prefersReduced ? 120 : 480;
      const waitMs = Math.max(0, minSplashMs - elapsed);

      const startFade = () => {
        // Begin fading out the CURIEX logo splash while revealing the 3D Minerva backdrop underneath
        setIntroStage('model');
        setPreloaderPhase('fading');

        // Reveal hero elements & preloaded page sections right as the splash finishes dissolving
        const restTimer = window.setTimeout(
          () => {
            setIntroStage('ready');
          },
          prefersReduced ? 40 : 200
        );

        const unmountTimer = window.setTimeout(
          () => {
            setPreloaderPhase('gone');
          },
          prefersReduced ? 180 : 720
        );

        introTimersRef.current.push(restTimer, unmountTimer);
      };

      if (waitMs > 0) {
        const delayTimer = window.setTimeout(startFade, waitMs);
        introTimersRef.current.push(delayTimer);
      } else {
        startFade();
      }
    },
    [clearIntroTimers]
  );

  // Warm-load fonts + all lazy sections during the initial CURIEX logo preloader
  useEffect(() => {
    let active = true;
    preloadPageAssets().finally(() => {
      if (!active) return;
      assetsSettledRef.current = true;
      triggerRevealIfReady(false);
    });

    // Safety ceiling so slow networks or WebGL issues never trap the user behind the splash
    const safetyTimer = window.setTimeout(() => {
      triggerRevealIfReady(true);
    }, 4500);

    return () => {
      active = false;
      window.clearTimeout(safetyTimer);
      clearIntroTimers();
    };
  }, [clearIntroTimers, triggerRevealIfReady]);

  const handleModelReady = useCallback(() => {
    modelSettledRef.current = true;
    triggerRevealIfReady(false);
  }, [triggerRevealIfReady]);

  const handleModelError = useCallback(() => {
    modelSettledRef.current = true;
    triggerRevealIfReady(false);
  }, [triggerRevealIfReady]);

  // Silky smooth wheel scrolling with capped max scroll speed on desktop PC;
  // skips Lenis on mobile/touch devices so Chrome uses 100% native 60/120Hz
  // compositor-thread touch scrolling with zero main-thread touchmove hijacking.
  useEffect(() => {
    if (!showRest) return undefined;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900);
    if (prefersReduced || isTouchDevice) return undefined;

    const MAX_WHEEL_STEP = 110;
    const MAX_PC_LEAD = 520;

    const lenis = new Lenis({
      lerp: 0.078,
      smoothWheel: true,
      wheelMultiplier: 0.82,
      syncTouch: false,
      allowNestedScroll: true,
      autoRaf: true,
      anchors: false,
      prevent: (node) =>
        Boolean(node?.closest?.('dialog, .leaflet-container, [data-lenis-prevent]')),
      virtualScroll: (data) => {
        const inst = lenisRef.current;
        if (!inst) return true;

        const type = data.event?.type || '';
        if (!type.includes('wheel')) return true;

        if (Math.abs(data.deltaY) > MAX_WHEEL_STEP) {
          data.deltaY = Math.sign(data.deltaY) * MAX_WHEEL_STEP;
        }

        const currentLead = inst.targetScroll - inst.animatedScroll;
        const nextLead = currentLead + data.deltaY;
        if (Math.abs(nextLead) > MAX_PC_LEAD) {
          const clampedLead = Math.sign(nextLead) * MAX_PC_LEAD;
          data.deltaY = clampedLead - currentLead;
        }

        return true;
      },
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ({ velocity }) => {
      emitScrollVelocity(velocity);
    });

    const cleanupSpotlights = initCardSpotlights();

    return () => {
      cleanupSpotlights();
      lenisRef.current = null;
      lenis.destroy();
    };
  }, [showRest]);

  const scrollPageTo = useCallback((targetY, opts = {}) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: opts.duration ?? 1.05 });
      return;
    }

    if (mobileScrollRafRef.current) {
      window.cancelAnimationFrame(mobileScrollRafRef.current);
      mobileScrollRafRef.current = 0;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clampedTarget = Math.max(
      0,
      Math.min(targetY, Math.max(0, document.documentElement.scrollHeight - window.innerHeight))
    );
    const startY = window.scrollY;
    const distance = clampedTarget - startY;

    if (prefersReduced || Math.abs(distance) < 2) {
      window.scrollTo(0, clampedTarget);
      return;
    }

    const durationMs = Math.min(700, Math.max(240, (opts.duration ?? 0.45) * 1000));
    const startTime = performance.now();

    const cancelOnUserInput = () => {
      if (mobileScrollRafRef.current) {
        window.cancelAnimationFrame(mobileScrollRafRef.current);
        mobileScrollRafRef.current = 0;
      }
      window.removeEventListener('touchstart', cancelOnUserInput);
      window.removeEventListener('wheel', cancelOnUserInput);
    };

    window.addEventListener('touchstart', cancelOnUserInput, { passive: true, once: true });
    window.addEventListener('wheel', cancelOnUserInput, { passive: true, once: true });

    const step = (now) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      window.scrollTo(0, startY + distance * eased);
      if (t < 1) {
        mobileScrollRafRef.current = window.requestAnimationFrame(step);
      } else {
        mobileScrollRafRef.current = 0;
        window.removeEventListener('touchstart', cancelOnUserInput);
        window.removeEventListener('wheel', cancelOnUserInput);
      }
    };

    mobileScrollRafRef.current = window.requestAnimationFrame(step);
  }, []);

  // Intercept all in-page #anchor clicks globally so Hero/About orbit cleanly and every
  // section lands flush at its true layout top (unaffected by CSS scroll-driven transforms)
  useEffect(() => {
    if (!showRest) return undefined;

    const getDocumentTop = (el) => {
      let top = 0;
      let cur = el;
      while (cur) {
        top += cur.offsetTop;
        cur = cur.offsetParent;
      }
      return top;
    };

    const handleAnchorClick = (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }
      const anchor = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      if (href === '#about') {
        event.preventDefault();
        orbitalStageRef.current?.jumpToAbout();
        return;
      }
      if (href === '#hero') {
        event.preventDefault();
        orbitalStageRef.current?.jumpToHero();
        return;
      }

      const id = href.slice(1);
      const target = document.getElementById(id);
      if (!target) return;

      event.preventDefault();
      const docTop = getDocumentTop(target);

      let targetY = docTop;
      if (id !== 'schedule') {
        const padTop = parseFloat(window.getComputedStyle(target).paddingTop) || 0;
        const navClearance = window.innerWidth < 900 ? 74 : 88;
        if (padTop < navClearance) {
          targetY = Math.max(0, docTop - (navClearance - padTop));
        }
      }

      scrollPageTo(targetY, { duration: 1.0 });
    };

    document.addEventListener('click', handleAnchorClick, { capture: true });
    return () => document.removeEventListener('click', handleAnchorClick, { capture: true });
  }, [showRest, scrollPageTo]);

  const handleOrbitalChapterChange = useCallback(
    (chapterIdx) => {
      if (chapterIdx >= 1) {
        applyActiveNavDom('about');
      } else if (activeSectionRef.current === 'about') {
        applyActiveNavDom('');
      }
    },
    [applyActiveNavDom]
  );

  // Hide navbar on Hero & Footer via direct DOM class toggles (zero root React re-renders during scroll)
  // + fallback scroll progress variable + hero spotlight fade + active-section scroll-spy
  useEffect(() => {
    if (!showRest) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const supportsScrollTimeline =
      typeof CSS !== 'undefined' &&
      CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)');

    let latestOrbit = { progress: 0, visible: true, mode: window.innerWidth >= 900 ? 'desktop' : 'mobile' };

    const evaluateNavVisibility = () => {
      let nextVisible = false;
      if (prefersReduced) {
        nextVisible = window.scrollY >= (window.innerHeight || 800) * 0.65;
      } else {
        const threshold = latestOrbit.mode === 'desktop' ? 0.24 : 0.16;
        nextVisible = !latestOrbit.visible || latestOrbit.progress >= threshold;
      }

      // Hide floating navbar cleanly when the full-viewport 100dvh footer enters view
      if (nextVisible && footerRef.current) {
        const footerTop = footerRef.current.getBoundingClientRect().top;
        if (footerTop <= (window.innerHeight || 800) * 0.42) {
          nextVisible = false;
        }
      }

      applyHeaderVisibilityDom(nextVisible);

      if (spotlightBackdropRef.current) {
        const fadeSpeed = latestOrbit.mode === 'desktop' ? 2.15 : 3.35;
        const spotFade = prefersReduced
          ? Math.max(0, 1 - window.scrollY / Math.max(1, (window.innerHeight || 800) * 0.85))
          : latestOrbit.visible
            ? Math.max(0, 1 - latestOrbit.progress * fadeSpeed)
            : 0;
        spotlightBackdropRef.current.style.opacity = spotFade.toFixed(3);
      }
    };

    const unsubOrbit = subscribeOrbitState((state) => {
      latestOrbit = state;
      evaluateNavVisibility();
    });

    let scrollRafId = 0;
    const syncScrollState = () => {
      scrollRafId = 0;
      const y = window.scrollY;
      evaluateNavVisibility();
      if (y < 140) {
        applyActiveNavDom('');
      }
      if (!supportsScrollTimeline && headerRef.current) {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, y / maxScroll));
        headerRef.current.style.setProperty('--nav-progress', String(progress));
      }
    };

    const scheduleScrollSync = () => {
      if (!scrollRafId) {
        scrollRafId = window.requestAnimationFrame(syncScrollState);
      }
    };

    syncScrollState();
    window.addEventListener('scroll', scheduleScrollSync, { passive: true });

    let sectionObserver = null;
    let sectionMutationObserver = null;
    if (typeof IntersectionObserver !== 'undefined') {
      const observedIds = ['about', 'experience', 'buildathon', 'prizes', 'tracks', 'schedule', 'speakers', 'venue', 'sponsors', 'faq', 'contact', 'labyrinth'];
      const observedEls = new WeakSet();
      const mapToNavId = {
        experience: 'buildathon',
        prizes: 'buildathon',
        speakers: 'schedule',
        venue: 'schedule',
        sponsors: 'schedule',
        contact: 'faq',
        labyrinth: 'faq',
      };

      sectionObserver = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          if (visible.length > 0 && window.scrollY >= 140) {
            const rawId = visible[0].target.id;
            const navId = mapToNavId[rawId] || rawId;
            applyActiveNavDom(navId);
          }
        },
        { rootMargin: '-28% 0px -54% 0px', threshold: [0, 0.15, 0.35] }
      );

      const bindSections = () => {
        observedIds.forEach((id) => {
          const el = document.getElementById(id);
          if (el && !observedEls.has(el)) {
            observedEls.add(el);
            sectionObserver.observe(el);
          }
        });
      };

      bindSections();
      const mainEl = document.getElementById('main-content');
      if (mainEl && typeof MutationObserver !== 'undefined') {
        sectionMutationObserver = new MutationObserver(bindSections);
        sectionMutationObserver.observe(mainEl, { childList: true, subtree: true });
      }
    }

    return () => {
      if (scrollRafId) window.cancelAnimationFrame(scrollRafId);
      unsubOrbit();
      window.removeEventListener('scroll', scheduleScrollSync);
      sectionObserver?.disconnect();
      sectionMutationObserver?.disconnect();
    };
  }, [showRest, applyActiveNavDom, applyHeaderVisibilityDom]);

  // Fallback for browsers without native <details name> exclusive accordion support
  useEffect(() => {
    if (Object.hasOwn(HTMLDetailsElement.prototype, 'name')) return undefined;
    const handleToggle = (event) => {
      const details = event.target;
      if (!(details instanceof HTMLDetailsElement) || !details.open || !details.hasAttribute('name')) {
        return;
      }
      const name = CSS.escape(details.getAttribute('name'));
      for (const other of document.querySelectorAll(`details[name="${name}"]`)) {
        if (other !== details) other.open = false;
      }
    };
    document.addEventListener('toggle', handleToggle, { capture: true });
    return () => document.removeEventListener('toggle', handleToggle, { capture: true });
  }, []);

  // Choreographed viewport-entry animations via IntersectionObserver (also observes lazily mounted chunks)
  useEffect(() => {
    if (!showRest) return undefined;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const REVEAL_SELECTOR = '.reveal-card, .reveal-header, .reveal-left, .reveal-right';

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      document.querySelectorAll(REVEAL_SELECTOR).forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const tracked = new WeakSet();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '80px 0px 40px 0px' }
    );

    const observeAll = () => {
      document.querySelectorAll(REVEAL_SELECTOR).forEach((el) => {
        if (!tracked.has(el)) {
          tracked.add(el);
          observer.observe(el);
        }
      });
    };

    observeAll();
    const mainEl = document.getElementById('main-content');
    let mo = null;
    if (mainEl && typeof MutationObserver !== 'undefined') {
      mo = new MutationObserver(observeAll);
      mo.observe(mainEl, { childList: true, subtree: true });
    }

    return () => {
      observer.disconnect();
      mo?.disconnect();
    };
  }, [showRest]);

  const openRegistration = useCallback((trackId) => {
    registerModalRef.current?.open(typeof trackId === 'string' ? { trackId } : {});
  }, []);

  const openMobileDrawer = () => {
    setDrawerActiveSection(activeSectionRef.current);
    mobileDrawerRef.current?.open();
  };

  return (
    <div className={`app-shell ${showRest ? 'is-page-ready' : 'is-page-intro'} ${preloaderPhase === 'active' ? 'is-preloading' : ''}`}>
      {preloaderPhase !== 'gone' && (
        <div
          className={`site-preloader ${preloaderPhase === 'fading' ? 'is-fading' : ''}`}
          role="status"
          aria-live="polite"
          aria-label="Loading CURIE X"
        >
          <div className="site-preloader__inner">
            <CuriexLogo variant="hero" ariaLabel="CURIEX" />
            <span className="site-preloader__bar" aria-hidden="true"></span>
          </div>
        </div>
      )}

      <div className="site-fixed-backdrop" aria-hidden="true">
        <picture>
          <source srcSet="/assets/minerva-hero-bg.webp" type="image/webp" />
          <img
            src="/assets/minerva-hero-bg.jpg"
            alt=""
            className="hero-statue-img"
            width="1024"
            height="728"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <div className="hero-vignette"></div>
        <div ref={spotlightBackdropRef} className="hero-spotlight-backdrop"></div>
        <svg className="perspective-grid" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
          <line x1="80" y1="0" x2="170" y2="900" stroke="#7F122D" strokeWidth="1.2" opacity="0.55" />
          <line x1="1360" y1="0" x2="1270" y2="900" stroke="#7F122D" strokeWidth="1.2" opacity="0.55" />
          <line x1="0" y1="240" x2="1440" y2="335" stroke="#7F122D" strokeWidth="1.2" opacity="0.5" />
          <line x1="0" y1="735" x2="1440" y2="635" stroke="#7F122D" strokeWidth="1.2" opacity="0.5" />
          <line x1="210" y1="0" x2="210" y2="900" stroke="#65162B" strokeWidth="0.75" opacity="0.3" />
          <line x1="1230" y1="0" x2="1230" y2="900" stroke="#65162B" strokeWidth="0.75" opacity="0.3" />
        </svg>
      </div>

      {/* FIXED 3D GLB MODEL LAYER BETWEEN BACKGROUND (z=0) AND CONTENT (z=2) */}
      <ModelBackdrop
        isVisible={showModel}
        onModelReady={handleModelReady}
        onModelError={handleModelError}
      />

      {/* FLOATING ARCHITECTURAL GLASS CAPSULE NAVBAR (HIDDEN ON HERO & FOOTER) */}
      <header
        ref={headerRef}
        className="site-header is-hero-hidden"
        inert={true}
      >
        <div className="nav-capsule">
          <div className="nav-inner">
            <div className="nav-brand-cluster">
              <a href="#hero" className="brand-link" aria-label="CURIEX Home">
                <CuriexLogo variant="nav" />
              </a>
              <span className="nav-hairline" aria-hidden="true"></span>
              <a
                href="https://signalprocessingsociety.org/community-involvement/women-signal-processing"
                target="_blank"
                rel="noopener noreferrer"
                className="nav-wisp-logo"
                title="Visit WISP — Women in Signal Processing"
                aria-label="IEEE SPS Kerala Chapter WISP — Women in Signal Processing"
              >
                <img
                  src="/assets/logos/wisp-kerala.webp"
                  alt="IEEE SPS Kerala Chapter WISP — Women in Signal Processing"
                  width="92"
                  height="43"
                  decoding="async"
                />
              </a>
            </div>

            <nav className="primary-nav" aria-label="Primary">
              <ul className="nav-list">
                {NAV_ITEMS.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      data-nav-id={item.id}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="nav-actions">
              <a
                href="https://www.ieeespskc.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="nav-sps-logo"
                title="Visit IEEE SPS Kerala Chapter"
                aria-label="IEEE Signal Processing Society Kerala Chapter Website"
              >
                <img
                  src={SPS_LOGO_ONLINE}
                  alt="IEEE Signal Processing Society Kerala Chapter"
                  width="68"
                  height="46"
                  decoding="async"
                />
              </a>

              <span className="nav-hairline nav-hairline--actions" aria-hidden="true"></span>

              <button
                type="button"
                className="nav-register-btn"
                id="open-register-btn"
                onClick={openRegistration}
              >
                <span>Register</span>
                <span className="nav-register-btn__disc" aria-hidden="true">
                  <svg className="nav-register-btn__arrow" width="13" height="13" viewBox="0 0 16 16" fill="none">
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

              <button
                type="button"
                className="nav-mobile-register"
                onClick={openRegistration}
              >
                Register
              </button>

              <button
                type="button"
                className="mobile-menu-btn"
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
                aria-controls="mobile-nav-drawer"
                onClick={openMobileDrawer}
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M4 8H20M4 16H15"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>

          <div className="nav-progress-track" aria-hidden="true">
            <span className="nav-progress-bar"></span>
          </div>
        </div>
      </header>

      <main id="main-content">
        {/* UNIFIED HORIZONTAL ORBITAL STAGE: HERO + ABOUT MANIFESTO + FOUR PILLARS AROUND 3D MINERVA */}
        <HeroAboutOrbitalStage
          ref={orbitalStageRef}
          showLogo={showLogo}
          showRest={showRest}
          onOpenRegistration={openRegistration}
          onChapterChange={handleOrbitalChapterChange}
          scrollPageTo={scrollPageTo}
        />

        {showRest && (
          <div className="page-rest-sections">
        {/* KINETIC SCROLL-REACTIVE SIGNAL RIBBON */}
        <SignalMarquee />

        {/* THE CURIE X EXPERIENCE BENTO PACK */}
        <Suspense fallback={null}>
          <ExperiencePackSection onRegister={openRegistration} />
        </Suspense>

        {/* BUILDATHON SHOWCASE */}
        <section id="buildathon" className="section section--sheet section--buildathon" aria-labelledby="buildathon-heading">
          <div className="container">
            <header className="section-header section-header--center reveal-header">
              <h2 id="buildathon-heading" className="section-title section-title--editorial">
                The <CuriexLogo variant="inline" ariaLabel="CURIE X" /> <em>Buildathon.</em>
              </h2>
              <p className="section-subtitle">
                A 24-hour collaborative innovation challenge bringing women students together to build hardware, software, or hybrid prototypes across AI, Machine Learning, Signal Processing, IoT, Embedded Systems, Robotics, and Computer Vision.
              </p>

              <dl className="buildathon-stats-strip" aria-label="Buildathon format overview">
                <div>
                  <dt>Format</dt>
                  <dd>24 Hours</dd>
                </div>
                <div>
                  <dt>Tracks</dt>
                  <dd>3 Impact Tracks</dd>
                </div>
                <div>
                  <dt>Capacity</dt>
                  <dd>50 Seats</dd>
                </div>
              </dl>
            </header>

            <div className="aegis-split-grid">
              {/* Left Panel: The Scales of Minerva (Proportional Bar + Clean Hairline Ledger) */}
              <div className="aegis-panel aegis-panel--scales reveal-left">
                <div className="aegis-panel__head">
                  <div>
                    <span className="aegis-panel__kicker">JUDGING RUBRIC</span>
                    <h3>The Scales of <em>Athena</em></h3>
                  </div>
                  <span className="aegis-total-pill">100 PTS</span>
                </div>

                {/* Proportional 100-pt visual spectrum bar */}
                <div className="scales-bar" role="presentation">
                  {RUBRIC_ITEMS.map((item, idx) => (
                    <button
                      key={`bar-${item.code}`}
                      type="button"
                      className={`scales-bar__seg scales-bar__seg--${idx} ${activeRubricIdx === idx ? 'is-active' : ''}`}
                      style={{ '--seg-weight': item.num }}
                      onClick={() => setActiveRubricIdx(idx)}
                      onMouseEnter={() => setActiveRubricIdx(idx)}
                      aria-label={`${item.label}: ${item.pct}`}
                      title={`${item.label} (${item.pct})`}
                    />
                  ))}
                </div>

                <ul className="scales-ledger">
                  {RUBRIC_ITEMS.map((item, idx) => {
                    const isActive = activeRubricIdx === idx;
                    return (
                      <li key={item.code}>
                        <button
                          type="button"
                          className={`scales-row ${isActive ? 'is-active' : ''}`}
                          onMouseEnter={() => setActiveRubricIdx(idx)}
                          onFocus={() => setActiveRubricIdx(idx)}
                          onClick={() => setActiveRubricIdx(idx)}
                          aria-pressed={isActive}
                        >
                          <span className="scales-row__top">
                            <span className="scales-row__code">{item.code}</span>
                            <span className="scales-row__title">{item.label}</span>
                            <strong className="scales-row__pct">{item.pct}</strong>
                          </span>
                          <span className="scales-row__detail">{item.detail}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Right Panel: Oracle of Readiness (Rich Crimson Companion Card) */}
              <div className="aegis-panel aegis-panel--oracle reveal-right">
                <div className="aegis-panel__head">
                  <div>
                    <span className="aegis-panel__kicker">PARTICIPATION GUIDE</span>
                    <h3>Oracle of <em>Readiness</em></h3>
                  </div>
                </div>

                <div className="oracle-segmented" role="group" aria-label="Select your participation path">
                  {[
                    { id: 'solo', label: 'Joining Solo' },
                    { id: 'team', label: 'Bringing a Team' },
                    { id: 'beginner', label: 'New to DSP' },
                  ].map((option) => {
                    const isSelected = checkerMode === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        className={`oracle-seg-btn ${isSelected ? 'is-active' : ''}`}
                        aria-pressed={isSelected}
                        onClick={() => setCheckerMode(option.id)}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>

                <div key={checkerMode} className="oracle-body panel-enter" aria-live="polite">
                  <span className="oracle-path-badge">{CHECKER_PATHS[checkerMode].badge}</span>
                  <h4 className="oracle-path-headline">{CHECKER_PATHS[checkerMode].headline}</h4>
                  <p className="oracle-path-summary">{CHECKER_PATHS[checkerMode].summary}</p>

                  <ul className="oracle-checklist">
                    {CHECKER_PATHS[checkerMode].points.map((point) => (
                      <li key={point}>
                        <span className="oracle-check-dot" aria-hidden="true"></span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="oracle-footer">
                  <button type="button" className="btn btn--pearl" onClick={openRegistration}>
                    <span>Claim Your Buildathon Spot</span>
                    <span className="btn__disc" aria-hidden="true">
                      <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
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
                </div>
              </div>
            </div>

            {/* Buildathon Eligibility, Participation Flow, Submission Requirements & Official Rules */}
            <aside id="rules" className="aegis-charter-bar reveal-card" aria-label="Buildathon eligibility, workflow, submissions, and official rules">
              <div className="aegis-charter-bar__cols">
                <div className="aegis-charter-item">
                  <span className="aegis-panel__kicker">WHO CAN PARTICIPATE &amp; TEAM FORMATION</span>
                  <p>
                    A women-only initiative welcoming women students at every stage—no prior expertise required. Team formation takes place on Day 1 ahead of the challenge (team size and pre-formed team rules to be confirmed).
                  </p>
                </div>

                <div className="aegis-charter-item">
                  <span className="aegis-panel__kicker">WHAT PARTICIPANTS WILL DO &amp; SUBMISSIONS</span>
                  <p>
                    1) Identify a challenge in SHIELD, VITALIS, or NOVA · 2) Shape a practical solution concept · 3) Build and refine a prototype over 24 hours · 4) Demonstrate and present to the evaluation panel. Final deliverables, submission method, and IST deadline will be confirmed by the organisers.
                  </p>
                </div>
              </div>

              <div className="aegis-charter-rules">
                <div className="rc-rules-head">
                  <div>
                    <span className="aegis-panel__kicker">BUILDATHON GOVERNANCE</span>
                    <h3 className="aegis-charter-rules__title">Official Rules &amp; <em>Charter</em></h3>
                  </div>
                  <span className="rc-rules-count">{String(EVENT_RULES.length).padStart(2, '0')} CLAUSES</span>
                </div>
                <p className="rc-card__note">{EVENT_RULES_NOTE}</p>

                <ul className="rc-rules-list rc-rules-list--two-col">
                  {EVENT_RULES.map((rule, idx) => (
                    <li key={rule}>
                      <span className="rc-rule-num">{String(idx + 1).padStart(2, '0')}</span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </section>

        {/* PRIZES & LAURELS — WARM MARBLE ALABASTER EDITORIAL SHEET */}
        <Suspense fallback={null}>
          <PrizesPodiumSection />
        </Suspense>

        {/* THREE WOMEN-CENTERED BUILDATHON TRACKS — STACKING DOSSIER FOLDERS */}
        <Suspense fallback={null}>
          <TracksFolderDeck onRegisterTrack={openRegistration} />
        </Suspense>

        {/* HORIZONTAL SCROLL-DRIVEN TWO-DAY SCHEDULE STAGE */}
        <Suspense fallback={null}>
          <HorizontalTimeline
            days={SCHEDULE_DAYS}
            onRegister={openRegistration}
            scrollPageTo={scrollPageTo}
          />
        </Suspense>

        {/* SPEAKERS, PANELISTS, AGENTIC WORKSHOP & MENTORS */}
        <Suspense fallback={null}>
          <SpeakersSection />
        </Suspense>

        {/* FIND THE AGORA — STYLIZED RIT KOTTAYAM VENUE & TRAVEL (WARM MARBLE BAND) */}
        <Suspense fallback={null}>
          <VenueSection />
        </Suspense>

        {/* SPONSORSHIPS & COLLABORATIONS (WARM MARBLE BAND) */}
        <Suspense fallback={null}>
          <SponsorsSection />
        </Suspense>

        {/* FAQ ACCORDION */}
        <section id="faq" className="section section--sheet section--faq" aria-labelledby="faq-heading">
          <div className="container faq-container">
            <header className="section-header section-header--center reveal-header">
              <h2 id="faq-heading" className="section-title section-title--editorial">
                Good <em>questions.</em>
              </h2>
              <p className="section-subtitle">
                Everything prospective delegates and teams ask before stepping into the Agora.
              </p>
            </header>

            <div className="faq-list">
              {FAQS.map((item, idx) => (
                <details
                  key={item.q}
                  name="curiex-faq"
                  open={item.defaultOpen}
                  className="reveal-card"
                  style={{ '--card-idx': idx }}
                >
                  <summary>
                    <span className="faq-question-text">{item.q}</span>
                    <span className="faq-plus-disc" aria-hidden="true">
                      <svg className="faq-chevron" width="16" height="16" viewBox="0 0 18 18" fill="none">
                        <path className="faq-bar-h" d="M3.5 9H14.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                        <path className="faq-bar-v" d="M9 3.5V14.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                      </svg>
                    </span>
                  </summary>
                  <div className="faq-answer">
                    <p>{item.a}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* PRIZES, RULES & ORGANISER CONTACT */}
        <Suspense fallback={null}>
          <RulesAndContactSection />
        </Suspense>

        {/* THE MINOTAUR'S LABYRINTH (STRICTLY LAZY-LOADED ON START CLICK) */}
        <Suspense fallback={null}>
          <LabyrinthSection />
        </Suspense>

        {/* MONUMENTAL CLOSING STAGE WITH LIVE HARMONIC SIGNAL HORIZON */}
        <Suspense fallback={null}>
          <ClosingSignalStage onRegister={openRegistration} />
        </Suspense>
          </div>
        )}
      </main>

      {showRest && (
      <footer ref={footerRef} className="site-footer page-rest-sections">
        <div className="footer-sheet">
          <div className="container">
            <div className="footer-editorial-grid reveal-card">
              <div className="footer-brand-col">
                <a href="#hero" className="footer-curiex-logo" aria-label="CURIEX Home">
                  <CuriexLogo variant="nav" />
                </a>
                <p className="footer-editorial-lead">
                  <em>Born from curiosity. Built for what’s next.</em> Organised by{' '}
                  <a
                    href="https://signalprocessingsociety.org/community-involvement/women-signal-processing"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-link"
                  >
                    Women in Signal Processing (WISP)
                  </a>
                  ,{' '}
                  <a href="https://www.ieeespskc.in/" target="_blank" rel="noopener noreferrer" className="inline-link">
                    IEEE Signal Processing Society Kerala Chapter
                  </a>
                  , with the{' '}
                  <a href="https://www.rit.ac.in/" target="_blank" rel="noopener noreferrer" className="inline-link">
                    IEEE Student Branch, RIT Kottayam
                  </a>
                  .
                </p>

                <div className="footer-cta-row">
                  <button
                    type="button"
                    className="btn btn--pearl"
                    id="footer-register-btn"
                    onClick={openRegistration}
                  >
                    <span>Claim Your Seat</span>
                    <span className="btn__disc" aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                        <path d="M3.5 8H12.5M9 4.5L12.5 8L9 11.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </button>
                  <a
                    href="https://www.instagram.com/ieeespskerala"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--ghost-light"
                  >
                    Follow @ieeespskerala
                  </a>
                </div>
              </div>

              <div className="footer-nav-columns">
                <nav aria-label="The Event" className="footer-nav-col">
                  <p className="footer-col-label">The Event</p>
                  <ul>
                    <li><a href="#about">About</a></li>
                    <li><a href="#experience">The Experience</a></li>
                    <li><a href="#buildathon">Buildathon</a></li>
                    <li><a href="#tracks">Tracks</a></li>
                    <li><a href="#schedule">Schedule</a></li>
                    <li><a href="#venue">Venue &amp; Travel</a></li>
                  </ul>
                </nav>

                <nav aria-label="Get Involved" className="footer-nav-col">
                  <p className="footer-col-label">Get Involved</p>
                  <ul>
                    <li><a href="#faq">FAQs</a></li>
                    <li><a href="#contact">Contact</a></li>
                    <li><a href="#rules">Official Rules</a></li>
                    <li><a href="#sponsors">Sponsorships</a></li>
                    <li>
                      <a
                        href="https://www.ieee.org/membership-catalog/productdetail/showProductDetailPage.html?product=MEMSP001&refProd=MEMSP001"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Join IEEE SPS
                      </a>
                    </li>
                    <li>
                      <a href="https://dub.sh/Denoised" target="_blank" rel="noopener noreferrer">
                        Denoised Newsletter
                      </a>
                    </li>
                  </ul>
                </nav>

                <nav aria-label="Write to us" className="footer-nav-col">
                  <p className="footer-col-label">Write to us</p>
                  <ul>
                    <li><a href="mailto:curiexwisp@gmail.com">curiexwisp@gmail.com</a></li>
                    <li><a href="mailto:ieeespskerala@gmail.com">ieeespskerala@gmail.com</a></li>
                    <li className="footer-col-note">One desk for delegates, teams, mentors &amp; patrons.</li>
                  </ul>
                </nav>

                <nav aria-label="Ecosystem" className="footer-nav-col">
                  <p className="footer-col-label">Portals</p>
                  <ul>
                    <li><a href="https://www.ieeespskc.in/" target="_blank" rel="noopener noreferrer">ieeespskc.in</a></li>
                    <li><a href="https://signalprocessingsociety.org/" target="_blank" rel="noopener noreferrer">IEEE SPS Global</a></li>
                    <li><a href="https://ieeekerala.org/" target="_blank" rel="noopener noreferrer">IEEE Kerala Section</a></li>
                    <li><a href="https://www.rit.ac.in/" target="_blank" rel="noopener noreferrer">RIT Kottayam</a></li>
                  </ul>
                </nav>
              </div>
            </div>

            <div className="footer-crests-strip">
              <div className="footer-logos">
                <a href="https://www.ieeespskc.in/" target="_blank" rel="noopener noreferrer" aria-label="IEEE SPS Kerala Chapter">
                  <img
                    src={SPS_LOGO_ONLINE}
                    alt="IEEE Signal Processing Society Kerala Chapter"
                    width="88"
                    height="60"
                    loading="lazy"
                    decoding="async"
                  />
                </a>
                <a
                  href="https://signalprocessingsociety.org/community-involvement/women-signal-processing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-wisp-logo"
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
                  className="footer-rit-logo"
                  aria-label="IEEE SB RIT — Rajiv Gandhi Institute of Technology, Kottayam"
                >
                  <img
                    src="/assets/logos/ieee-sps-sbc-rit.webp"
                    alt="IEEE SB RIT"
                    width="110"
                    height="27"
                    loading="lazy"
                    decoding="async"
                  />
                </a>
              </div>

              <div className="footer-socials">
                <span className="socials-label">Follow IEEE SPS Kerala</span>
                <ul className="social-list">
                  <li>
                    <a href="https://whatsapp.com/channel/0029VaUBEMQKQuJFMXYUhJ0U" target="_blank" rel="noopener noreferrer" aria-label="IEEE SPS Kerala WhatsApp Channel">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.8 14.1c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-2-.1-.5-.2-1.1-.4-1.9-.7-3.3-1.4-5.4-4.8-5.6-5-.2-.3-1.3-1.8-1.3-3.4s.8-2.4 1.1-2.7c.3-.3.7-.4.9-.4h.7c.2 0 .5-.1.8.6.3.7 1 2.4 1.1 2.6.1.2.1.4 0 .6-.1.2-.2.4-.4.6-.2.2-.4.4-.5.6-.2.2-.4.4-.2.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.8.3.1.5.1.7-.1.2-.2.9-1 1.1-1.4.2-.3.5-.3.8-.2.3.1 2 .9 2.3 1.1.3.2.6.3.7.4.1.2.1.8-.1 1.5Z" />
                      </svg>
                    </a>
                  </li>
                  <li>
                    <a href="https://www.instagram.com/ieeespskerala" target="_blank" rel="noopener noreferrer" aria-label="IEEE SPS Kerala Instagram">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                        <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm10.5 1.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
                      </svg>
                    </a>
                  </li>
                  <li>
                    <a href="https://www.linkedin.com/company/ieee-sps-kerala-chapter" target="_blank" rel="noopener noreferrer" aria-label="IEEE SPS Kerala LinkedIn">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.7h.1a4.2 4.2 0 0 1 3.8-2.1c4 0 4.8 2.6 4.8 6.1V21h-4v-5.5c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V21h-4V9Z" />
                      </svg>
                    </a>
                  </li>
                  <li>
                    <a href="https://www.facebook.com/ieeespskerala" target="_blank" rel="noopener noreferrer" aria-label="IEEE SPS Kerala Facebook">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                        <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.6v3h2.7v8h3.2Z" />
                      </svg>
                    </a>
                  </li>
                  <li>
                    <a href="https://x.com/ieeespskerala" target="_blank" rel="noopener noreferrer" aria-label="IEEE SPS Kerala on X">
                      <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="footer-bottom">
              <span className="footer-tagline">© 2027 CURIE X. ALL RIGHTS RESERVED · WISP KERALA · RIT KOTTAYAM</span>
              <div className="footer-bottom__right">
                <a
                  className="footer-site-link"
                  href="https://www.ieeespskc.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  www.ieeespskc.in
                </a>
                <button
                  type="button"
                  className="footer-top-disc"
                  aria-label="Back to top"
                  title="Back to top"
                  onClick={() => scrollPageTo(0, { duration: 1.1 })}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M8 12.5V3.5M4.5 7L8 3.5L11.5 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <div className="footer-watermark footer-watermark--logo" aria-hidden="true">
            <CuriexLogo variant="watermark" ariaLabel="" />
          </div>

          {/* Architectural Fine-Line Colonnade & Fourier Signal Skyline */}
          <svg
            viewBox="0 10 1440 110"
            className="footer-skyline-svg"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <g fill="none" stroke="rgba(242, 231, 225, 0.36)" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
              {/* Classical Doric Temple Pediment & Colonnade on left */}
              <path d="M40 116 H392 M54 108 H378" stroke="rgba(223, 182, 100, 0.48)" />
              <path d="M58 50 L216 14 L374 50 Z" stroke="rgba(223, 182, 100, 0.56)" />
              <path d="M84 46 L216 21 L348 46" stroke="rgba(242, 231, 225, 0.25)" />
              <line x1="54" y1="56" x2="378" y2="56" stroke="rgba(223, 182, 100, 0.52)" />
              {[76, 118, 160, 202, 244, 286, 328, 356].map((x) => (
                <g key={x}>
                  <line x1={x} y1="56" x2={x} y2="108" />
                  <line x1={x + 6} y1="56" x2={x + 6} y2="108" opacity="0.55" />
                  <line x1={x - 3} y1="56" x2={x + 9} y2="56" />
                </g>
              ))}
              {/* Horizon ground & Fourier Signal Skyline stretching to the right */}
              <path d="M0 116 H1440" stroke="rgba(223, 182, 100, 0.34)" />
              <path
                d="M392 94 C 446 94, 468 54, 514 54 S 574 104, 622 74 S 692 26, 748 68 S 824 106, 884 58 S 962 32, 1024 78 S 1106 96, 1172 64 S 1264 38, 1334 82 S 1400 94, 1440 76"
                stroke="rgba(223, 182, 100, 0.58)"
                strokeWidth="1.4"
              />
              <path
                d="M412 104 C 482 72, 548 112, 624 88 S 764 46, 848 92 S 986 110, 1084 74 S 1236 58, 1344 96 S 1410 104, 1440 94"
                stroke="rgba(242, 231, 225, 0.28)"
              />
              {/* Subtle vertical frequency spectrum ticks on far right */}
              {[1060, 1084, 1108, 1132, 1156, 1180, 1204, 1228, 1252, 1276, 1300, 1324, 1348, 1372].map((x, idx) => {
                const h = [16, 28, 42, 24, 52, 64, 44, 34, 48, 30, 22, 36, 20, 14][idx];
                return <line key={x} x1={x} y1="116" x2={x} y2={116 - h} stroke="rgba(242, 231, 225, 0.24)" />;
              })}
            </g>
          </svg>
        </div>
      </footer>
      )}

      <MobileNavDrawer
        ref={mobileDrawerRef}
        activeSection={drawerActiveSection}
        onOpenRegister={openRegistration}
        onOpenChange={setDrawerOpen}
      />
      <RegisterModal ref={registerModalRef} />
    </div>
  );
}
