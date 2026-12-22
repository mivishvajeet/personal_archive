import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronDown,
  Copy,
  Github,
  Linkedin,
  Mail,
} from 'lucide-react';
import {
  BookmarkKind,
  PORTFOLIO_CONFIG,
  ProjectItem,
} from './data/portfolioData';
import { BOLLYWOOD_CASE_STUDY } from './data/cinemaCaseStudies';
import { AkoderNavbar, AkoderNavItem } from './components/AkoderNavbar';
import { MarioDiggingLine } from './components/MarioDiggingLine';
import { WaveHeader } from './components/WaveHeader';
import { FrameGutters } from './components/FrameGutters';
import { CommandItem, CommandPalette } from './components/CommandPalette';
import { GitHubContributions } from './components/GitHubContributions';
import { StackIcon } from './components/StackIcon';
import { EditorialFooter } from './components/EditorialFooter';
import { ProjectModal } from './components/ProjectModal';
import { CinemaCaseStudyPage } from './components/CinemaCaseStudyPage';
import { ScrollJourneyBeat } from './components/ScrollJourneyBeat';
import { DotPillNotch } from './components/DotPillNotch';
import { CursorLabel } from './components/CursorLabel';
import { ArchiveRoomId, FoldersSection, ME_PHOTOS } from './components/FoldersSection';
import { initAnalytics, trackPageView } from './utils/analytics';

const THEME_STORAGE_KEY = 'vvd_theme';
const CASE_STUDY_HASH_PREFIX = '#/cinema/';
const FOLDER_HASH_PREFIX = '#/folder/';

const VALID_ROOMS: ReadonlySet<ArchiveRoomId> = new Set([
  'rack',
  'listening',
  'frame',
  'grandstand',
]);
const VALID_PHOTO_IDS: ReadonlySet<string> = new Set(ME_PHOTOS.map((p) => p.id));
const VALID_ALBUM_IDS: ReadonlySet<string> = new Set(
  PORTFOLIO_CONFIG.favoriteAlbums.map((a) => a.id)
);

interface AppRoute {
  room: ArchiveRoomId | null;
  photoId: string | null;
  albumId: string | null;
  caseStudySlug: string | null;
}

const EMPTY_ROUTE: AppRoute = {
  room: null,
  photoId: null,
  albumId: null,
  caseStudySlug: null,
};

function parseAppRoute(hashValue: string): AppRoute {
  const clean = hashValue.trim();
  if (!clean || clean === '#' || clean === '#/') return EMPTY_ROUTE;

  if (clean.startsWith(CASE_STUDY_HASH_PREFIX)) {
    const slug = clean.slice(CASE_STUDY_HASH_PREFIX.length).split(/[?#]/)[0].trim();
    if (slug === BOLLYWOOD_CASE_STUDY.slug) {
      return { room: null, photoId: null, albumId: null, caseStudySlug: slug };
    }
    return EMPTY_ROUTE;
  }

  if (clean.startsWith(FOLDER_HASH_PREFIX)) {
    const rest = clean.slice(FOLDER_HASH_PREFIX.length).split(/[?#]/)[0].trim();
    const segments = rest.split('/').filter(Boolean).map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    });
    const roomRaw = segments[0] as ArchiveRoomId | undefined;
    if (!roomRaw || !VALID_ROOMS.has(roomRaw)) return EMPTY_ROUTE;

    const itemRaw = segments[1] ?? null;
    if (roomRaw === 'rack' && itemRaw && VALID_PHOTO_IDS.has(itemRaw)) {
      return { room: 'rack', photoId: itemRaw, albumId: null, caseStudySlug: null };
    }
    if (roomRaw === 'listening' && itemRaw && VALID_ALBUM_IDS.has(itemRaw)) {
      return { room: 'listening', photoId: null, albumId: itemRaw, caseStudySlug: null };
    }
    return { room: roomRaw, photoId: null, albumId: null, caseStudySlug: null };
  }

  return EMPTY_ROUTE;
}

function getRouteUrl(route: AppRoute): string {
  const base = window.location.pathname + window.location.search;
  if (route.caseStudySlug) return `${base}${CASE_STUDY_HASH_PREFIX}${route.caseStudySlug}`;
  if (!route.room) return base;
  if (route.room === 'rack' && route.photoId) {
    return `${base}${FOLDER_HASH_PREFIX}rack/${encodeURIComponent(route.photoId)}`;
  }
  if (route.room === 'listening' && route.albumId) {
    return `${base}${FOLDER_HASH_PREFIX}listening/${encodeURIComponent(route.albumId)}`;
  }
  return `${base}${FOLDER_HASH_PREFIX}${route.room}`;
}

type WorkFilter = 'all' | 'data' | 'web';
type StackFilter = 'all' | 'hands-on' | 'exploring';

const NAV_ITEMS: AkoderNavItem[] = [
  { id: 'work', label: 'Work' },
  { id: 'stack', label: 'Stack' },
  { id: 'folders', label: 'Folders' },
  { id: 'bookmarks', label: 'Bookmarks' },
  { id: 'socials', label: 'Contact' },
];

function getSavedManualTheme(): 'light' | 'dark' | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors
  }
  return null;
}

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getInitialTheme(): 'light' | 'dark' {
  return getSavedManualTheme() ?? getSystemTheme();
}

function getIndiaTimeLabel(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }).format(new Date());
  } catch {
    return 'IST';
  }
}

function getDynamicTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Good morning.';
  if (hour >= 12 && hour < 17) return 'Good afternoon.';
  if (hour >= 17 && hour < 22) return 'Good evening.';
  return 'Up late, too?';
}

export function App() {
  const {
    personal,
    socials,
    projects,
    stack,
    currentlyBuilding,
    about,
    interests,
    readingRoom,
    favoriteAlbums,
    bookmarks,
  } = PORTFOLIO_CONFIG;

  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const hasManualThemeRef = useRef<boolean>(getSavedManualTheme() !== null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showLocalTime, setShowLocalTime] = useState(false);
  const [indiaTime, setIndiaTime] = useState(getIndiaTimeLabel);
  const [dynamicGreeting, setDynamicGreeting] = useState(getDynamicTimeGreeting);
  const [activeSection, setActiveSection] = useState<string>('');
  const activeSectionRef = useRef<string>('');
  const [showAllBookmarks, setShowAllBookmarks] = useState(false);

  // Unified hash-routed archive & cinema state
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window === 'undefined' ? EMPTY_ROUTE : parseAppRoute(window.location.hash)
  );
  const routeRef = useRef<AppRoute>(route);
  useEffect(() => {
    routeRef.current = route;
  }, [route]);

  const savedPortfolioScrollRef = useRef<number | null>(null);
  const caseStudyFromRoomRef = useRef<ArchiveRoomId | null>(null);

  const activeRoom = route.room;
  const activePhotoId = route.photoId;
  const activeAlbumId = route.albumId;
  const activeCaseStudySlug = route.caseStudySlug;

  // Work filters, per-project fold states & collapsible year folders
  const [workFilter, setWorkFilter] = useState<WorkFilter>('all');
  const [openBuilds, setOpenBuilds] = useState<Record<string, boolean>>({});
  const [airlyticsExpanded, setAirlyticsExpanded] = useState(false);
  const [openYears, setOpenYears] = useState<Record<string, boolean>>({
    '2026': true,
  });
  const [showEarlier, setShowEarlier] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  // Socials copy email feedback
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Stack level filter
  const [stackFilter, setStackFilter] = useState<StackFilter>('all');

  const runViewTransition = useCallback((update: () => void) => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    if (!reduced && typeof doc.startViewTransition === 'function') {
      doc.startViewTransition(update);
    } else {
      update();
    }
  }, []);

  const restorePortfolioScroll = useCallback(() => {
    const y = savedPortfolioScrollRef.current;
    if (y === null) return;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
      });
    });
  }, []);

  const applyRoute = useCallback(
    (next: AppRoute, options?: { replace?: boolean; withTransition?: boolean }) => {
      const prev = routeRef.current;
      const replace = options?.replace ?? false;
      const enteringFromRoot =
        !prev.room && !prev.caseStudySlug && Boolean(next.room || next.caseStudySlug);
      const returningToRoot =
        Boolean(prev.room || prev.caseStudySlug) && !next.room && !next.caseStudySlug;

      if (enteringFromRoot) {
        savedPortfolioScrollRef.current = window.scrollY;
      }

      const prevState =
        window.history.state && typeof window.history.state === 'object'
          ? (window.history.state as Record<string, unknown>)
          : {};
      const prevDepth = typeof prevState.vvdDepth === 'number' ? prevState.vvdDepth : 0;

      const nextUrl = getRouteUrl(next);
      if (replace) {
        window.history.replaceState(
          {
            ...prevState,
            vvdHasParent: prevState.vvdHasParent ?? false,
            vvdDepth: prevDepth,
          },
          '',
          nextUrl
        );
      } else {
        window.history.pushState(
          {
            ...prevState,
            vvdHasParent: true,
            vvdDepth: prevDepth + 1,
          },
          '',
          nextUrl
        );
      }

      if (options?.withTransition) {
        runViewTransition(() => setRoute(next));
      } else {
        setRoute(next);
      }

      if (returningToRoot) {
        restorePortfolioScroll();
      }
    },
    [restorePortfolioScroll, runViewTransition]
  );

  const openRoom = useCallback(
    (room: ArchiveRoomId, replace?: boolean) => {
      setMobileMenuOpen(false);
      setCommandOpen(false);
      setGameOpen(false);
      const prev = routeRef.current;
      const shouldReplace = replace ?? (prev.room !== null && !prev.caseStudySlug);
      applyRoute(
        { room, photoId: null, albumId: null, caseStudySlug: null },
        { replace: shouldReplace }
      );
    },
    [applyRoute]
  );

  const openPhoto = useCallback(
    (photoId: string, replace = false) => {
      if (!VALID_PHOTO_IDS.has(photoId)) return;
      applyRoute(
        { room: 'rack', photoId, albumId: null, caseStudySlug: null },
        { replace }
      );
    },
    [applyRoute]
  );

  const openAlbum = useCallback(
    (albumId: string, replace = false) => {
      if (!VALID_ALBUM_IDS.has(albumId)) return;
      applyRoute(
        { room: 'listening', photoId: null, albumId, caseStudySlug: null },
        { replace }
      );
    },
    [applyRoute]
  );

  const stepBack = useCallback(() => {
    const current = routeRef.current;

    if (current.photoId) {
      applyRoute(
        { room: 'rack', photoId: null, albumId: null, caseStudySlug: null },
        { replace: true }
      );
      return;
    }
    if (current.albumId) {
      applyRoute(
        { room: 'listening', photoId: null, albumId: null, caseStudySlug: null },
        { replace: true }
      );
      return;
    }
    if (current.room) {
      applyRoute(EMPTY_ROUTE, { replace: true });
    }
  }, [applyRoute]);

  const closeAllFolders = useCallback(() => {
    applyRoute(EMPTY_ROUTE, { replace: true });
  }, [applyRoute]);

  const openCaseStudy = useCallback(
    (slug: string, fromRoom?: ArchiveRoomId) => {
      caseStudyFromRoomRef.current = fromRoom ?? routeRef.current.room ?? null;
      setMobileMenuOpen(false);
      setCommandOpen(false);
      setGameOpen(false);
      applyRoute(
        { room: null, photoId: null, albumId: null, caseStudySlug: slug },
        { withTransition: true }
      );
    },
    [applyRoute]
  );

  const closeCaseStudy = useCallback(() => {
    const fromRoom = caseStudyFromRoomRef.current;
    caseStudyFromRoomRef.current = null;
    if (fromRoom) {
      applyRoute(
        { room: fromRoom, photoId: null, albumId: null, caseStudySlug: null },
        { replace: true, withTransition: true }
      );
    } else {
      applyRoute(EMPTY_ROUTE, { replace: true, withTransition: true });
    }
  }, [applyRoute]);

  useEffect(() => {
    const onHashOrPop = () => {
      const prev = routeRef.current;
      const next = parseAppRoute(window.location.hash);
      const caseChanged = prev.caseStudySlug !== next.caseStudySlug;
      const returningToRoot =
        Boolean(prev.room || prev.caseStudySlug) && !next.room && !next.caseStudySlug;

      if (caseChanged) {
        runViewTransition(() => setRoute(next));
      } else {
        setRoute(next);
      }

      if (returningToRoot) {
        restorePortfolioScroll();
      }
    };
    window.addEventListener('hashchange', onHashOrPop);
    window.addEventListener('popstate', onHashOrPop);
    return () => {
      window.removeEventListener('hashchange', onHashOrPop);
      window.removeEventListener('popstate', onHashOrPop);
    };
  }, [restorePortfolioScroll, runViewTransition]);

  // Initialize non-blocking visitor analytics and record SPA route hits
  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    const path = activeCaseStudySlug
      ? `/cinema/${activeCaseStudySlug}`
      : activeRoom
        ? `/folder/${activeRoom}`
        : '/';
    const title = activeCaseStudySlug
      ? `${BOLLYWOOD_CASE_STUDY.title} — Vishvajeet`
      : 'Vishvajeet';
    trackPageView(path, title);
  }, [activeCaseStudySlug, activeRoom]);

  // Sync theme class; persist only when manually overridden by visitor
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    if (hasManualThemeRef.current) {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch {
        // Ignore storage errors
      }
    }
  }, [theme]);

  // Follow system Light/Dark preference changes live when no manual override is saved
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (event: MediaQueryListEvent) => {
      if (hasManualThemeRef.current) return;
      setTheme(event.matches ? 'dark' : 'light');
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', handleChange);
      return () => mq.removeEventListener('change', handleChange);
    }
    mq.addListener(handleChange);
    return () => mq.removeListener(handleChange);
  }, []);

  // Smooth theme cross-fade toggle (persists manual choice)
  const toggleTheme = useCallback(() => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    hasManualThemeRef.current = true;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };

    if (!reduced && typeof doc.startViewTransition === 'function') {
      doc.startViewTransition(() => setTheme(nextTheme));
      return;
    }

    if (!reduced) {
      document.documentElement.classList.add('theme-transitioning');
      window.setTimeout(() => {
        document.documentElement.classList.remove('theme-transitioning');
      }, 280);
    }
    setTheme(nextTheme);
  }, [theme]);

  // Refresh time-of-day greeting every minute so it stays accurate
  useEffect(() => {
    const id = window.setInterval(() => setDynamicGreeting(getDynamicTimeGreeting()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Live ticking IST clock when hovering/focusing Nanded, India
  useEffect(() => {
    if (!showLocalTime) return;
    setIndiaTime(getIndiaTimeLabel());
    const id = window.setInterval(() => setIndiaTime(getIndiaTimeLabel()), 1000);
    return () => window.clearInterval(id);
  }, [showLocalTime]);

  // Zero-jank rAF scroll spy for active navbar tab
  useEffect(() => {
    let rafId = 0;

    const updateOnFrame = () => {
      rafId = 0;
      const triggerY = window.scrollY + 150;
      let current = '';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= triggerY) {
          current = item.id;
        }
      }
      if (current !== activeSectionRef.current) {
        activeSectionRef.current = current;
        setActiveSection(current);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateOnFrame);
      }
    };

    updateOnFrame();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Global Cmd/Ctrl + K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Scroll-reveal observer for sections (eager rootMargin so scrolling never waits)
  useEffect(() => {
    if (activeCaseStudySlug) return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.reveal-section'));
    if (sections.length === 0) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined' || savedPortfolioScrollRef.current !== null) {
      sections.forEach((s) => s.classList.add('is-visible'));
      return;
    }

    const viewportLimit = window.innerHeight + 220;
    const pending: HTMLElement[] = [];
    sections.forEach((s) => {
      if (s.getBoundingClientRect().top <= viewportLimit) {
        s.classList.add('is-visible');
      } else {
        pending.push(s);
      }
    });

    if (pending.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '240px 0px 240px 0px' }
    );

    pending.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [activeCaseStudySlug]);

  const handleCopyEmail = useCallback(() => {
    navigator.clipboard.writeText(personal.email);
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  }, [personal.email]);

  const jumpToSection = useCallback((id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Filter & group primary projects by year (Airlytics #1 in 2026)
  const { primaryYears, earlierProjects } = useMemo(() => {
    const matchesFilter = (p: ProjectItem) => {
      if (workFilter === 'all') return true;
      if (workFilter === 'data') {
        return (
          p.category === 'Data Engineering' ||
          p.category === 'Data Reliability' ||
          p.category === 'Analytics & AI'
        );
      }
      return p.category === 'Product & Web';
    };

    const primary = projects.filter((p) => p.primary && matchesFilter(p));
    const earlier = projects.filter((p) => !p.primary && matchesFilter(p));

    const yearMap = new Map<string, ProjectItem[]>();
    primary.forEach((p) => {
      const list = yearMap.get(p.year) ?? [];
      list.push(p);
      yearMap.set(p.year, list);
    });

    const sortedYears = Array.from(yearMap.entries()).sort((a, b) => Number(b[0]) - Number(a[0]));
    return { primaryYears: sortedYears, earlierProjects: earlier };
  }, [projects, workFilter]);

  const filteredStack = useMemo(() => {
    return stack
      .map((group) => ({
        ...group,
        items:
          stackFilter === 'all'
            ? group.items
            : group.items.filter((i) => i.level === stackFilter),
      }))
      .filter((group) => group.items.length > 0);
  }, [stack, stackFilter]);

  const commandItems = useMemo<CommandItem[]>(
    () => [
      { id: 'about', label: 'Hello, internet.', group: 'Sections', hint: '#about', onSelect: () => jumpToSection('about') },
      { id: 'work', label: 'Work & Projects', group: 'Sections', hint: '#work', onSelect: () => jumpToSection('work') },
      { id: 'contributions', label: 'GitHub Contributions', group: 'Sections', hint: '#contributions', onSelect: () => jumpToSection('contributions') },
      { id: 'stack', label: 'Technology Stack', group: 'Sections', hint: '#stack', onSelect: () => jumpToSection('stack') },
      { id: 'folders', label: 'Archive Folders', group: 'Sections', hint: '#folders', onSelect: () => jumpToSection('folders') },
      { id: 'bookmarks', label: 'Bookmarks', group: 'Sections', hint: '#bookmarks', onSelect: () => jumpToSection('bookmarks') },
      { id: 'socials', label: 'Socials', group: 'Sections', hint: '#socials', onSelect: () => jumpToSection('socials') },
      {
        id: 'room-rack',
        label: 'Open Off the Rack',
        group: 'Folders',
        hint: 'Personal',
        onSelect: () => openRoom('rack'),
      },
      {
        id: 'room-listening',
        label: 'Open The Listening Room',
        group: 'Folders',
        hint: 'Albums & Writing',
        onSelect: () => openRoom('listening'),
      },
      {
        id: 'room-frame',
        label: 'Open Cinema',
        group: 'Folders',
        hint: 'Letterboxd & Articles',
        onSelect: () => openRoom('frame'),
      },
      {
        id: 'room-grandstand',
        label: 'Open The Grandstand',
        group: 'Folders',
        hint: 'Football & Ideas',
        onSelect: () => openRoom('grandstand'),
      },
      {
        id: 'play-game',
        label: gameOpen ? 'Close dot display games' : 'Open dot display games',
        group: 'Actions',
        hint: 'Notch',
        onSelect: () => setGameOpen((prev) => !prev),
      },
      {
        id: 'theme',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        group: 'Actions',
        hint: 'Theme',
        onSelect: toggleTheme,
      },
      {
        id: 'copy-email',
        label: 'Copy email address',
        group: 'Actions',
        hint: personal.email,
        onSelect: handleCopyEmail,
      },
      {
        id: 'github',
        label: 'Open GitHub (@mivishvajeet)',
        group: 'Links',
        hint: 'github.com',
        onSelect: () => window.location.assign(personal.github),
      },
      {
        id: 'cinema-case-study',
        label: 'Case Study: Why Bollywood Keeps Making Bad Big-Budget Movies',
        group: 'Cinema',
        hint: '2024–2026',
        onSelect: () => openCaseStudy(BOLLYWOOD_CASE_STUDY.slug),
      },
      {
        id: 'letterboxd',
        label: 'Open Letterboxd (@mivishvajeet)',
        group: 'Links',
        hint: 'letterboxd.com',
        onSelect: () => window.location.assign(personal.letterboxd),
      },
    ],
    [
      gameOpen,
      handleCopyEmail,
      jumpToSection,
      openRoom,
      openCaseStudy,
      personal.email,
      personal.github,
      personal.letterboxd,
      theme,
      toggleTheme,
    ]
  );

  const renderSocialIcon = (id: string) => {
    const cls = 'w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors';
    if (id === 'github') return <Github className={cls} aria-hidden="true" />;
    if (id === 'linkedin') return <Linkedin className={cls} aria-hidden="true" />;
    return <Mail className={cls} aria-hidden="true" />;
  };

  const renderBookmarkIcon = (kind: BookmarkKind) => {
    if (kind === 'youtube') {
      return (
        <svg width="18" height="18" viewBox="0 0 576 512" fill="currentColor" aria-hidden="true">
          <path d="M549.655 124.083c-6.281-23.65-24.787-42.276-48.284-48.597C458.781 64 288 64 288 64S117.22 64 74.629 75.486c-23.497 6.322-42.003 24.947-48.284 48.597-11.412 42.867-11.412 132.305-11.412 132.305s0 89.438 11.412 132.305c6.281 23.65 24.787 41.5 48.284 47.821C117.22 448 288 448 288 448s170.78 0 213.371-11.486c23.497-6.321 42.003-24.171 48.284-47.821 11.412-42.867 11.412-132.305 11.412-132.305s0-89.438-11.412-132.305zm-317.51 213.508V175.185l142.739 81.205-142.739 81.201z" />
        </svg>
      );
    }
    if (kind === 'x') {
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m3 21l7.5-7.5m3-3L21 3M8 3H3l13 18h5Z" />
        </svg>
      );
    }
    return <Bookmark className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />;
  };

  if (activeCaseStudySlug === BOLLYWOOD_CASE_STUDY.slug) {
    return (
      <CinemaCaseStudyPage
        study={BOLLYWOOD_CASE_STUDY}
        theme={theme}
        onToggleTheme={toggleTheme}
        onBack={closeCaseStudy}
        personal={personal}
      />
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent)] selection:text-[var(--accent-ink)]">
      {/* Skip to content link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3 focus:py-2 focus:rounded-[6px] focus:bg-[var(--accent)] focus:text-[var(--accent-ink)] focus:text-xs focus:font-mono-code"
      >
        Skip to content
      </a>

      {/* Akoder XL Outer Dotted Gutters with Pointer Spotlight */}
      <FrameGutters />

      {/* Floating [data-cursor] Hover Label (adenekan.me sidebar & pill interaction) */}
      <CursorLabel />

      {/* Matte-Black Top-Center Dynamic-Island Dot Display Pill (adenekan.me) */}
      <DotPillNotch
        isOpen={gameOpen}
        soundEnabled={soundEnabled}
        onToggleOpen={() => setGameOpen((prev) => !prev)}
        onClose={() => setGameOpen(false)}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
      />

      {/* Minimal Left Sidebar Rail (xl+) + Top-Right 29px Chips + Calm Mobile Header */}
      <AkoderNavbar
        brandName={personal.shortName}
        items={NAV_ITEMS}
        activeSection={activeSection}
        theme={theme}
        soundEnabled={soundEnabled}
        mobileMenuOpen={mobileMenuOpen}
        email={personal.email}
        githubUrl={personal.github}
        linkedinUrl={personal.linkedin}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        onCloseMobileMenu={() => setMobileMenuOpen(false)}
        onOpenCommand={() => setCommandOpen(true)}
        onToggleTheme={toggleTheme}
        onJumpToSection={jumpToSection}
      />

      {/* Main 48rem (768px) Open Editorial Column */}
      <div className="relative z-10 mx-auto w-full max-w-[48rem] bg-[var(--bg-canvas)]">
        <main id="main-content">
          {/* ===============================================================
              1. HERO — Pixelated Dithered Wave Stage + Compact Akoder Intro
             =============================================================== */}
          <section id="top" aria-label="Introduction">
            <WaveHeader theme={theme} />

            <div className="px-5 sm:px-6 pt-2 pb-7 space-y-3">
              {/* Row 1: Name & Nanded, India strictly on the SAME line */}
              <div className="hero-reveal-1 flex items-center justify-between gap-2 sm:justify-start sm:gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <h1 className="font-sans text-[26px] sm:text-[34px] font-normal leading-[1.15] text-[var(--text-primary)] tracking-[-0.03em] whitespace-nowrap">
                    {personal.name}
                  </h1>
                  <span
                    className="hero-wave-pop hidden sm:inline-flex items-center justify-center text-[var(--accent)] shrink-0"
                    aria-hidden="true"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 3V21M3 12H21M5.6 5.6L18.4 18.4M18.4 5.6L5.6 18.4"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </div>

                <span className="hidden sm:inline text-[var(--text-faint)] select-none" aria-hidden="true">
                  ·
                </span>

                {/* Interactive Nanded, India badge on same line — hovering shows ONLY live IST time */}
                <span
                  className="relative inline-flex items-center shrink-0"
                  onMouseEnter={() => setShowLocalTime(true)}
                  onMouseLeave={() => setShowLocalTime(false)}
                >
                  <button
                    type="button"
                    onFocus={() => setShowLocalTime(true)}
                    onBlur={() => setShowLocalTime(false)}
                    onClick={() => setShowLocalTime((prev) => !prev)}
                    aria-label={`${personal.location}. Current local time: ${indiaTime} IST`}
                    className="group inline-flex items-center gap-1.5 rounded-[4px] px-1.5 py-0.5 font-mono-code text-[11px] sm:text-xs text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="text-[var(--accent-mint)] transition-transform duration-500 group-hover:rotate-180 shrink-0"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
                      <ellipse cx="12" cy="12" rx="4.2" ry="9" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M3.5 12H20.5" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                    <span>{personal.location}</span>
                  </button>

                  {/* Smooth hover tooltip displaying ONLY live time (no location name) */}
                  <span
                    role="tooltip"
                    className={`pointer-events-none absolute right-0 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 bottom-full mb-1.5 z-20 inline-flex items-center whitespace-nowrap rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono-code text-[11px] text-[var(--text-primary)] shadow-md transition-all duration-200 ${
                      showLocalTime
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-1'
                    }`}
                  >
                    {indiaTime} IST
                  </span>
                </span>
              </div>

              {/* Row 2: Clean Expressive Geist Headline */}
              <p className="hero-reveal-2 font-sans text-[17px] sm:text-[21px] font-normal leading-[1.35] tracking-[-0.025em] text-[var(--text-primary)] text-balance">
                I build things, explore ideas, and occasionally make sense of data.
              </p>

              {/* Row 3: Concise 2-line Personal Intro */}
              <p className="hero-reveal-3 max-w-[60ch] text-[15px] leading-[1.6] text-[var(--text-muted)]">
                Working across{' '}
                <span className="text-[var(--text-primary)] underline decoration-dashed decoration-[var(--accent)] underline-offset-4">
                  data engineering
                </span>
                , analytics, and software development—building practical pipelines, small web products, and keeping a quiet log of things worth remembering.
              </p>
            </div>
          </section>

          {/* ===============================================================
              2. HELLO THERE ! — Tightened First-Screen Pacing + Read More
             =============================================================== */}
          <section id="about" className="reveal-section scroll-mt-14" aria-labelledby="about-heading">
            <div className="ak-section-heading ak-section-heading-serif">
              <h2 id="about-heading" className="font-sans text-[20px] sm:text-[22px] leading-[1.2] font-normal tracking-[-0.022em]">
                {about.heading}
              </h2>
            </div>

            <div className="px-5 sm:px-6 py-5 space-y-2.5 text-[15px] leading-[1.65] text-[var(--text-secondary)]">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <p className="font-mono-code text-xs font-medium text-[var(--accent)]">
                  {dynamicGreeting}
                </p>
                <p className="font-display text-base font-medium text-[var(--text-primary)]">
                  {about.introLine}
                </p>
              </div>

              <p className="text-[14px] text-[var(--text-muted)]">
                Notes, personal essays, and longer reflections live inside{' '}
                <button
                  type="button"
                  onClick={() => openRoom('listening')}
                  className="inline-flex items-center gap-1 text-[var(--text-primary)] underline decoration-dashed decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--accent)] hover:decoration-[var(--accent)] transition-colors cursor-pointer"
                >
                  <span>The Listening Room</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </p>
            </div>
          </section>

          {/* ===============================================================
              3. WORK — Starts Right After "Hello there !" (Verified 2026 Years)
             =============================================================== */}
          <ScrollJourneyBeat stage="rock" />
          <section id="work" className="reveal-section scroll-mt-14" aria-labelledby="work-heading">
            <div className="ak-section-heading flex flex-wrap items-center justify-between gap-2">
              <h2 id="work-heading" className="text-[20px] sm:text-[22px] font-normal leading-[1.2] tracking-[-0.022em]">
                Work
              </h2>
              <div className="flex items-center gap-1" role="group" aria-label="Filter projects">
                {(['all', 'data', 'web'] as WorkFilter[]).map((key) => {
                  const active = workFilter === key;
                  const label = key === 'all' ? 'All' : key === 'data' ? 'Data' : 'Web';
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setWorkFilter(key)}
                      aria-pressed={active}
                      className={`px-2 py-1 rounded-[4px] font-mono-code text-[11px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--bg-secondary)] text-[var(--accent)] font-medium'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="px-5 sm:px-6 py-5 space-y-5">
              {/* Currently Building — Architectural Container with Traveling Pixel Mario Digging Line */}
              <div className="relative overflow-hidden rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                {/* Header bar + animated Mario digging along the horizontal line */}
                <div className="px-4 pt-3 pb-0.5">
                  <div className="flex items-center justify-between gap-2 font-mono-code text-[11px]">
                    <span className="inline-flex items-center gap-2 font-medium text-[var(--text-primary)]">
                      <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#16a34a] dark:bg-[#3fc168] opacity-80" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-[#16a34a] dark:bg-[#3fc168] shadow-[0_0_8px_rgba(63,193,104,0.65)]" />
                      </span>
                      <span>{currentlyBuilding.label}</span>
                    </span>
                    <span className="text-[10.5px] text-[var(--text-faint)]">
                      {currentlyBuilding.items.length} active
                    </span>
                  </div>
                  <MarioDiggingLine />
                </div>

                {/* Active Builds List (BharatMarg + Akath Publications) — Foldable per project */}
                <div className="divide-y divide-dashed divide-[var(--border-subtle)]">
                  {currentlyBuilding.items.map((build) => {
                    const isBuildOpen = !!openBuilds[build.id];
                    return (
                      <div
                        key={build.id}
                        className="group relative overflow-hidden transition-colors duration-150 hover:bg-[var(--bg-section-bar)]"
                      >
                        <div
                          className="ak-blueprint-bg pointer-events-none absolute inset-0 opacity-30 transition-opacity duration-150 group-hover:opacity-80"
                          aria-hidden="true"
                        />
                        <div className="ak-bm-shine group-hover:opacity-100" aria-hidden="true" />

                        <div className="relative z-10 flex items-center justify-between gap-3 px-4 py-3">
                          <button
                            type="button"
                            aria-expanded={isBuildOpen}
                            onClick={() =>
                              setOpenBuilds((prev) => ({
                                ...prev,
                                [build.id]: !isBuildOpen,
                              }))
                            }
                            className="flex flex-1 min-w-0 items-center justify-between gap-3 text-left cursor-pointer"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <h3 className="font-sans text-[15px] font-medium leading-snug tracking-[-0.015em] text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                                {build.title}
                              </h3>
                              <div className="font-mono-code text-[11px] text-[var(--text-muted)] truncate">
                                {build.role}
                              </div>
                            </div>

                            <ChevronDown
                              className={`w-3.5 h-3.5 shrink-0 text-[var(--text-muted)] transition-transform duration-200 group-hover:text-[var(--accent)] ${
                                isBuildOpen ? 'rotate-0' : '-rotate-90'
                              }`}
                              aria-hidden="true"
                            />
                          </button>

                          <a
                            href={build.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Open ${build.title} on GitHub`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 text-[var(--text-faint)] transition-colors duration-150 hover:border-[var(--border-strong)] hover:text-[var(--accent)]"
                          >
                            <Github className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        </div>

                        <div
                          className={`ak-accordion relative z-10 ${isBuildOpen ? '' : 'pointer-events-none'}`}
                          data-open={isBuildOpen ? 'true' : 'false'}
                          aria-hidden={!isBuildOpen}
                        >
                          <div className="ak-accordion-inner">
                            <div className="px-4 pb-3.5 pt-0.5">
                              <p className="border-t border-[var(--border-subtle)] pt-2.5 text-xs leading-relaxed text-[var(--text-secondary)] max-w-[58ch]">
                                {build.description}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {primaryYears.map(([year, yearProjects]) => {
                const isOpen = openYears[year] ?? true;
                return (
                  <div key={year} className="space-y-2">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenYears((prev) => ({ ...prev, [year]: !isOpen }))
                      }
                      className="group flex w-full items-center gap-2.5 py-1.5 text-left cursor-pointer"
                    >
                      {/* Clean Architectural Layered Folder Icon with Open/Closed State */}
                      <span
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-section-bar)] group-hover:border-[var(--border-strong)] transition-colors"
                        aria-hidden="true"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                          {/* Folder back tab */}
                          <path
                            d="M3 7.25C3 6.01 4.01 5 5.25 5H9.1C9.68 5 10.23 5.25 10.6 5.69L11.75 7.05H18.75C19.99 7.05 21 8.06 21 9.3V17.25C21 18.49 19.99 19.5 18.75 19.5H5.25C4.01 19.5 3 18.49 3 17.25V7.25Z"
                            fill="var(--accent)"
                            fillOpacity="0.22"
                            stroke="var(--accent)"
                            strokeWidth="1.45"
                            strokeLinejoin="round"
                          />
                          {/* Subtle document edge peeking out when open */}
                          {isOpen && (
                            <path
                              d="M6.5 9.2H17.5"
                              stroke="var(--text-primary)"
                              strokeOpacity="0.65"
                              strokeWidth="1.2"
                              strokeLinecap="round"
                            />
                          )}
                          {/* Front flap — lifts cleanly when expanded */}
                          <path
                            d={
                              isOpen
                                ? 'M3 11.4L4.2 10.6H19.8L21 11.4L19.8 18.3C19.68 19 19.08 19.5 18.38 19.5H5.62C4.92 19.5 4.32 19 4.2 18.3L3 11.4Z'
                                : 'M3 10.2H21V17.25C21 18.49 19.99 19.5 18.75 19.5H5.25C4.01 19.5 3 18.49 3 17.25V10.2Z'
                            }
                            fill="var(--accent)"
                            fillOpacity={isOpen ? '0.42' : '0.32'}
                            stroke="var(--accent)"
                            strokeWidth="1.4"
                            strokeLinejoin="round"
                            className="transition-all duration-200"
                          />
                        </svg>
                      </span>

                      <span className="font-sans text-[16px] font-medium leading-none tracking-[-0.02em] text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors tabular-nums">
                        {year}
                      </span>

                      <span
                        className="flex-1 border-t border-[var(--border-subtle)]"
                        aria-hidden="true"
                      />

                      <span className="font-mono-code text-[11px] text-[var(--text-muted)] tabular-nums">
                        {yearProjects.length} {yearProjects.length === 1 ? 'project' : 'projects'}
                      </span>

                      <ChevronDown
                        className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform duration-200 group-hover:text-[var(--accent)] ${
                          isOpen ? 'rotate-0' : '-rotate-90'
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <div
                      className={`ak-accordion ${isOpen ? '' : 'pointer-events-none'}`}
                      data-open={isOpen ? 'true' : 'false'}
                      aria-hidden={!isOpen}
                    >
                      <div className="ak-accordion-inner">
                        <ul className="space-y-1 pl-1 pt-0.5">
                        {yearProjects.map((project, idx) => (
                          <li
                            key={project.id}
                            className="reveal-stagger"
                            style={{ '--stagger-delay': `${idx * 40}ms` } as React.CSSProperties}
                          >
                            {project.flagship ? (
                              <div className="group rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] transition-colors mb-2 overflow-hidden">
                                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                                  <button
                                    type="button"
                                    aria-expanded={airlyticsExpanded}
                                    onClick={() => setAirlyticsExpanded((prev) => !prev)}
                                    className="flex flex-1 min-w-0 items-center justify-between gap-3 text-left cursor-pointer"
                                  >
                                    <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                      <span className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors shrink-0">
                                        {project.title}
                                      </span>
                                      <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
                                      <span className="font-mono-code text-xs text-[var(--text-muted)]">
                                        {project.subtitle}
                                      </span>
                                    </div>
                                    <ChevronDown
                                      className={`w-3.5 h-3.5 shrink-0 text-[var(--text-muted)] transition-transform duration-200 group-hover:text-[var(--accent)] ${
                                        airlyticsExpanded ? 'rotate-0' : '-rotate-90'
                                      }`}
                                      aria-hidden="true"
                                    />
                                  </button>

                                  {project.githubUrl && (
                                    <a
                                      href={project.githubUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      aria-label={`Open ${project.title} on GitHub`}
                                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 text-[var(--text-faint)] hover:border-[var(--border-strong)] hover:text-[var(--accent)] transition-colors"
                                    >
                                      <Github className="w-3.5 h-3.5" aria-hidden="true" />
                                    </a>
                                  )}
                                </div>

                                <div
                                  className={`ak-accordion ${airlyticsExpanded ? '' : 'pointer-events-none'}`}
                                  data-open={airlyticsExpanded ? 'true' : 'false'}
                                  aria-hidden={!airlyticsExpanded}
                                >
                                  <div className="ak-accordion-inner">
                                    <div className="px-3.5 pb-3.5 pt-0.5 space-y-2.5">
                                      <p className="border-t border-[var(--border-subtle)] pt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                                        {project.description}
                                      </p>

                                      {/* Compact Monochrome Data-Flow Pipeline Schematic */}
                                      {project.pipelineSteps && project.pipelineSteps.length > 0 && (
                                        <div
                                          className="flex flex-wrap items-center gap-1.5 font-mono-code text-[10px]"
                                          aria-label="Airlytics data pipeline flow"
                                        >
                                          {project.pipelineSteps.map((step, sIdx) => (
                                            <React.Fragment key={step.label}>
                                              <span className="rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-2 py-0.5 text-[var(--text-primary)]">
                                                {step.label}
                                              </span>
                                              {sIdx < project.pipelineSteps!.length - 1 && (
                                                <span className="text-[var(--accent)]" aria-hidden="true">→</span>
                                              )}
                                            </React.Fragment>
                                          ))}
                                        </div>
                                      )}

                                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono-code text-[10px] text-[var(--text-muted)]">
                                          {project.technologies.map((tech, tIdx) => (
                                            <React.Fragment key={tech}>
                                              <span>{tech}</span>
                                              {tIdx < project.technologies.length - 1 && (
                                                <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
                                              )}
                                            </React.Fragment>
                                          ))}
                                        </div>

                                        <button
                                          type="button"
                                          tabIndex={airlyticsExpanded ? 0 : -1}
                                          onClick={() => setSelectedProject(project)}
                                          className="inline-flex items-center gap-1 font-mono-code text-[11px] text-[var(--accent)] hover:underline underline-offset-4 cursor-pointer"
                                        >
                                          <span>Details</span>
                                          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="group flex items-center justify-between gap-2 rounded-[4px] hover:bg-[var(--bg-muted)] transition-colors">
                                <button
                                  type="button"
                                  onClick={() => setSelectedProject(project)}
                                  className="flex min-h-11 flex-1 min-w-0 items-center justify-between gap-3 px-2.5 py-2 text-left cursor-pointer"
                                >
                                  <div className="flex min-w-0 flex-col sm:flex-row sm:items-baseline sm:gap-2.5">
                                    <span className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors shrink-0">
                                      {project.title}
                                    </span>
                                    <span className="font-mono-code text-xs text-[var(--text-muted)] truncate">
                                      {project.subtitle}
                                    </span>
                                  </div>
                                  <ArrowUpRight
                                    className="w-3.5 h-3.5 shrink-0 text-[var(--text-faint)] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                                    aria-hidden="true"
                                  />
                                </button>

                                {project.githubUrl && (
                                  <a
                                    href={project.githubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`Open ${project.title} on GitHub`}
                                    className="mr-1.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] text-[var(--text-faint)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
                                  >
                                    <Github className="w-3.5 h-3.5" aria-hidden="true" />
                                  </a>
                                )}
                              </div>
                            )}
                          </li>
                        ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Expandable Additional Experiments */}
              {earlierProjects.length > 0 && (
                <div className="pt-3 border-t border-[var(--border-subtle)]">
                  <button
                    type="button"
                    aria-expanded={showEarlier}
                    onClick={() => setShowEarlier((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 py-1 font-mono-code text-xs text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                  >
                    <span>
                      {showEarlier
                        ? 'Hide more experiments'
                        : `+ ${earlierProjects.length} more experiments`}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        showEarlier ? 'rotate-180' : 'rotate-0'
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <div
                    className={`ak-accordion ${showEarlier ? '' : 'pointer-events-none'}`}
                    data-open={showEarlier ? 'true' : 'false'}
                    aria-hidden={!showEarlier}
                  >
                    <div className="ak-accordion-inner">
                      <ul className="mt-2 space-y-0.5 pl-1">
                        {earlierProjects.map((project) => (
                          <li key={project.id}>
                            <div className="group flex items-center justify-between gap-2 rounded-[4px] hover:bg-[var(--bg-muted)] transition-colors">
                              <button
                                type="button"
                                tabIndex={showEarlier ? 0 : -1}
                                onClick={() => setSelectedProject(project)}
                                className="flex min-h-11 flex-1 min-w-0 items-center justify-between gap-3 px-2.5 py-2 text-left cursor-pointer"
                              >
                                <div className="flex min-w-0 flex-col sm:flex-row sm:items-baseline sm:gap-2.5">
                                  <span className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors shrink-0">
                                    {project.title}
                                  </span>
                                  <span className="font-mono-code text-xs text-[var(--text-muted)] truncate">
                                    {project.subtitle}
                                  </span>
                                </div>
                                <ArrowUpRight
                                  className="w-3.5 h-3.5 shrink-0 text-[var(--text-faint)] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                                  aria-hidden="true"
                                />
                              </button>
                              {project.githubUrl && (
                                <a
                                  href={project.githubUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  tabIndex={showEarlier ? 0 : -1}
                                  aria-label={`Open ${project.title} on GitHub`}
                                  className="mr-1.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] text-[var(--text-faint)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
                                >
                                  <Github className="w-3.5 h-3.5" aria-hidden="true" />
                                </a>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* ===============================================================
              4. GITHUB CONTRIBUTIONS — Live Daily Contribution Heatmap
             =============================================================== */}
          <section
            id="contributions"
            className="reveal-section scroll-mt-14"
            aria-labelledby="contributions-heading"
          >
            <div className="ak-section-heading flex items-center justify-between gap-3">
              <h2 id="contributions-heading" className="text-[20px] sm:text-[22px] font-normal leading-[1.2] tracking-[-0.022em]">
                Contributions
              </h2>
              <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
                Daily GitHub activity
              </span>
            </div>

            <div className="px-5 sm:px-6 py-5">
              <GitHubContributions
                username={personal.githubUsername}
                profileUrl={personal.github}
                theme={theme}
              />
            </div>
          </section>

          {/* ===============================================================
              5. STACK — Numbered Rows with Logos + 04 Workflow & AI
             =============================================================== */}
          <ScrollJourneyBeat stage="roll" />
          <section id="stack" className="reveal-section scroll-mt-14" aria-labelledby="stack-heading">
            <div className="ak-section-heading flex flex-wrap items-center justify-between gap-2">
              <h2 id="stack-heading" className="text-[20px] sm:text-[22px] font-normal leading-[1.2] tracking-[-0.022em]">
                Stack
              </h2>
              <div className="flex items-center gap-1" role="group" aria-label="Filter stack by familiarity">
                {(['all', 'hands-on', 'exploring'] as StackFilter[]).map((level) => {
                  const active = stackFilter === level;
                  const label =
                    level === 'all' ? 'All' : level === 'hands-on' ? 'Hands-on' : 'Exploring';
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setStackFilter(level)}
                      aria-pressed={active}
                      className={`px-2 py-1 rounded-[4px] font-mono-code text-[11px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--bg-secondary)] text-[var(--accent)] font-medium'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
              {filteredStack.map((group) => (
                <div
                  key={group.index}
                  className="px-5 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-6"
                >
                  <div className="sm:w-52 shrink-0 flex items-baseline gap-2.5 pt-1">
                    <span className="font-mono-code text-[11px] font-medium text-[var(--accent)]">
                      {group.index}
                    </span>
                    <h3 className="font-mono-code text-xs text-[var(--text-muted)]">
                      {group.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((tech) => (
                      <span
                        key={tech.name}
                        title={
                          tech.level === 'exploring'
                            ? `${tech.name} — currently exploring`
                            : `${tech.name} — hands-on`
                        }
                        className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 font-mono-code text-xs transition-colors ${
                          tech.level === 'hands-on'
                            ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                            : 'border-dashed border-[var(--border-subtle)] bg-[var(--bg-section-bar)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <StackIcon name={tech.name} />
                        <span>{tech.name}</span>
                        {tech.level === 'exploring' && (
                          <span className="text-[10px] text-[var(--accent)]" aria-hidden="true">
                            ~
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ===============================================================
              6. FOLDERS — Four Distinct Editorial Archive Rooms
             =============================================================== */}
          <ScrollJourneyBeat stage="bloom" />
          <FoldersSection
            activeRoom={activeRoom}
            activePhotoId={activePhotoId}
            activeAlbumId={activeAlbumId}
            onOpenRoom={openRoom}
            onOpenPhoto={openPhoto}
            onOpenAlbum={openAlbum}
            onStepBack={stepBack}
            onCloseAll={closeAllFolders}
            about={about}
            interests={interests}
            books={readingRoom.books}
            albums={favoriteAlbums}
            letterboxdUrl={personal.letterboxd}
            cinemaStudy={BOLLYWOOD_CASE_STUDY}
            theme={theme}
            onOpenCaseStudy={openCaseStudy}
          />

          {/* ===============================================================
              7. BOOKMARKS — Standalone Outside Folders (All 10 Kept Cleanly)
             =============================================================== */}
          <section
            id="bookmarks"
            className="reveal-section scroll-mt-14"
            aria-labelledby="bookmarks-heading"
          >
            <div className="ak-section-heading flex items-center justify-between gap-3">
              <h2
                id="bookmarks-heading"
                className="text-[20px] sm:text-[22px] font-normal leading-[1.2] tracking-[-0.022em]"
              >
                Bookmarks
              </h2>
              <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
                Links worth keeping
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2">
              {(showAllBookmarks ? bookmarks : bookmarks.slice(0, 4)).map((bm) => (
                <div key={bm.id} className="ak-bm-card">
                  <a
                    href={bm.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ak-bm-link"
                  >
                    <div className="ak-bm-row">
                      <div className="ak-bm-iconBox">{renderBookmarkIcon(bm.kind)}</div>
                      <div className="ak-bm-meta">
                        <h3 className="ak-bm-title">{bm.title}</h3>
                        <p className="ak-bm-domain">{bm.source}</p>
                      </div>
                      <ArrowUpRight className="ak-bm-arrow" aria-hidden="true" />
                    </div>
                  </a>
                  <div className="ak-bm-ring" aria-hidden="true" />
                  <div className="ak-blueprint-bg ak-bm-hatch" aria-hidden="true" />
                  <div className="ak-bm-shine" aria-hidden="true" />
                </div>
              ))}
            </div>

            {bookmarks.length > 4 && (
              <div className="flex items-center justify-center border-t border-[var(--border-subtle)] py-3.5">
                <button
                  type="button"
                  aria-expanded={showAllBookmarks}
                  onClick={() => setShowAllBookmarks((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-2 text-xs text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <span>
                    {showAllBookmarks
                      ? 'Show fewer bookmarks'
                      : `View all ${bookmarks.length} bookmarks`}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      showAllBookmarks ? 'rotate-180' : 'rotate-0'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}
          </section>

          {/* ===============================================================
              8. SOCIALS — Ultra-Minimal Compact Inline Strip
             =============================================================== */}
          <section id="socials" className="reveal-section scroll-mt-14" aria-labelledby="socials-heading">
            <div className="ak-section-heading flex items-center justify-between gap-3">
              <h2 id="socials-heading" className="text-[20px] sm:text-[22px] font-normal leading-[1.2] tracking-[-0.022em]">
                Socials
              </h2>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 rounded-[4px] px-2 py-1 font-mono-code text-[11px] text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3 h-3 text-[var(--accent)]" aria-hidden="true" />
                    <span className="text-[var(--accent)]">Email copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    <span>Copy email</span>
                  </>
                )}
              </button>
            </div>

            <div className="px-5 sm:px-6 py-4 flex flex-wrap items-center gap-x-5 gap-y-2.5">
              {socials.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  target={social.external ? '_blank' : undefined}
                  rel={social.external ? 'noopener noreferrer' : undefined}
                  className="group inline-flex items-center gap-1.5 py-1 text-sm text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors"
                >
                  {renderSocialIcon(social.id)}
                  <span className="font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                    {social.label}
                  </span>
                  <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
                    {social.handle}
                  </span>
                  <ArrowUpRight
                    className="w-3 h-3 text-[var(--text-faint)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </section>
        </main>

        <ScrollJourneyBeat stage="grow" />

        {/* Akoder Centered Blur-Reveal Quote + Chai Colophon + Rising Nocturne Horizon Footer */}
        <EditorialFooter personal={personal} theme={theme} />
      </div>

      {/* Modals & Command Palette */}
      <CommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        items={commandItems}
        theme={theme}
      />

      <ProjectModal
        project={selectedProject}
        projects={projects}
        onSelectProject={setSelectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}

export default App;
