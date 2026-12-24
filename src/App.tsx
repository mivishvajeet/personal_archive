import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  ChevronDown,
} from 'lucide-react';
import {
  BookmarkKind,
  PORTFOLIO_CONFIG,
} from './data/portfolioData';
import {
  GithubRepoSnapshot,
  TOP_PROJECTS,
  TOP_PROJECT_SLUGS,
  TopProjectSlug,
} from './data/topProjects';
import { BOLLYWOOD_CASE_STUDY } from './data/cinemaCaseStudies';
import { AkoderNavbar, AkoderNavItem } from './components/AkoderNavbar';
import { WaveHeader } from './components/WaveHeader';
import { FrameGutters } from './components/FrameGutters';
import { CommandItem, CommandPalette } from './components/CommandPalette';
import { GitHubContributions } from './components/GitHubContributions';
import { StackIcon } from './components/StackIcon';
import { EditorialFooter } from './components/EditorialFooter';
import { AboutSection } from './components/AboutSection';
import { WritingSection } from './components/WritingSection';
import { ContactSection } from './components/ContactSection';
import { WorkSection } from './components/WorkSection';
import { ProjectBlogPage } from './components/ProjectBlogPage';
import { CinemaCaseStudyPage } from './components/CinemaCaseStudyPage';
import { DotPillNotch } from './components/DotPillNotch';
import { CursorLabel } from './components/CursorLabel';
import { PerchingBirds } from './components/PerchingBirds';
import { ArchiveRoomId, FoldersSection, ME_PHOTOS } from './components/FoldersSection';
import { initAnalytics, trackPageView } from './utils/analytics';
import { loadLiveGithubProjects } from './utils/githubProjectsClient';

const THEME_STORAGE_KEY = 'vvd_theme';
const CASE_STUDY_HASH_PREFIX = '#/cinema/';
const PROJECT_HASH_PREFIX = '#/project/';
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
  projectSlug: TopProjectSlug | null;
}

const EMPTY_ROUTE: AppRoute = {
  room: null,
  photoId: null,
  albumId: null,
  caseStudySlug: null,
  projectSlug: null,
};

function parseAppRoute(hashValue: string): AppRoute {
  const clean = hashValue.trim();
  if (!clean || clean === '#' || clean === '#/') return EMPTY_ROUTE;

  if (clean.startsWith(CASE_STUDY_HASH_PREFIX)) {
    const slug = clean.slice(CASE_STUDY_HASH_PREFIX.length).split(/[?#]/)[0].trim();
    if (slug === BOLLYWOOD_CASE_STUDY.slug) {
      return { room: null, photoId: null, albumId: null, caseStudySlug: slug, projectSlug: null };
    }
    return EMPTY_ROUTE;
  }

  if (clean.startsWith(PROJECT_HASH_PREFIX)) {
    const slug = clean.slice(PROJECT_HASH_PREFIX.length).split(/[?#]/)[0].trim();
    if (TOP_PROJECT_SLUGS.has(slug)) {
      return {
        room: null,
        photoId: null,
        albumId: null,
        caseStudySlug: null,
        projectSlug: slug as TopProjectSlug,
      };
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
    const rawToken = segments[0]?.toLowerCase();
    const roomRaw = (rawToken === 'mess' ? 'grandstand' : segments[0]) as ArchiveRoomId | undefined;
    if (!roomRaw || !VALID_ROOMS.has(roomRaw)) return EMPTY_ROUTE;

    const itemRaw = segments[1] ?? null;
    if (roomRaw === 'rack' && itemRaw && VALID_PHOTO_IDS.has(itemRaw)) {
      return { room: 'rack', photoId: itemRaw, albumId: null, caseStudySlug: null, projectSlug: null };
    }
    if (roomRaw === 'listening' && itemRaw && VALID_ALBUM_IDS.has(itemRaw)) {
      return { room: 'listening', photoId: null, albumId: itemRaw, caseStudySlug: null, projectSlug: null };
    }
    return { room: roomRaw, photoId: null, albumId: null, caseStudySlug: null, projectSlug: null };
  }

  return EMPTY_ROUTE;
}

function getRouteUrl(route: AppRoute): string {
  const base = window.location.pathname + window.location.search;
  if (route.caseStudySlug) return `${base}${CASE_STUDY_HASH_PREFIX}${route.caseStudySlug}`;
  if (route.projectSlug) return `${base}${PROJECT_HASH_PREFIX}${route.projectSlug}`;
  if (!route.room) return base;
  if (route.room === 'rack' && route.photoId) {
    return `${base}${FOLDER_HASH_PREFIX}rack/${encodeURIComponent(route.photoId)}`;
  }
  if (route.room === 'listening' && route.albumId) {
    return `${base}${FOLDER_HASH_PREFIX}listening/${encodeURIComponent(route.albumId)}`;
  }
  return `${base}${FOLDER_HASH_PREFIX}${route.room}`;
}

type StackFilter = 'all' | 'hands-on' | 'exploring';

const NAV_ITEMS: AkoderNavItem[] = [
  { id: 'work', label: 'Work' },
  { id: 'stack', label: 'Stack' },
  { id: 'folders', label: 'Folders' },
  { id: 'bookmarks', label: 'Bookmarks' },
  { id: 'writing', label: 'Writing' },
  { id: 'about', label: 'About' },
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

/* Yes, this gently judges late-night debugging sessions with polite typography. */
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
    stack,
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
  const activeProjectSlug = route.projectSlug;

  // Live GitHub metadata & README map for the 4 featured Work projects
  const [liveRepos, setLiveRepos] = useState<Record<string, GithubRepoSnapshot>>({});

  // Socials copy email feedback
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Site-wide perching birds & About signature 'V' rescue trigger
  const mainColumnRef = useRef<HTMLDivElement | null>(null);
  const aboutLetterRef = useRef<HTMLSpanElement | null>(null);
  const [birdRescueTrigger, setBirdRescueTrigger] = useState(0);
  const triggerBirdRescue = useCallback(() => {
    setBirdRescueTrigger((n) => n + 1);
  }, []);

  // Stack active expanded skill title (only one shown at a time; minimal default view)
  const [activeStackTool, setActiveStackTool] = useState<string | null>(null);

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

  const restorePortfolioScroll = useCallback((fallbackId?: string) => {
    const y = savedPortfolioScrollRef.current;
    savedPortfolioScrollRef.current = null;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (y !== null) {
          window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
        } else if (fallbackId) {
          document.getElementById(fallbackId)?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
      });
    });
  }, []);

  const applyRoute = useCallback(
    (next: AppRoute, options?: { replace?: boolean; withTransition?: boolean }) => {
      const prev = routeRef.current;
      const replace = options?.replace ?? false;
      const enteringFromRoot =
        !prev.room &&
        !prev.caseStudySlug &&
        !prev.projectSlug &&
        Boolean(next.room || next.caseStudySlug || next.projectSlug);
      const returningToRoot =
        Boolean(prev.room || prev.caseStudySlug || prev.projectSlug) &&
        !next.room &&
        !next.caseStudySlug &&
        !next.projectSlug;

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
        const fallbackId = prev.projectSlug ? 'work' : undefined;
        restorePortfolioScroll(fallbackId);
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
        { room, photoId: null, albumId: null, caseStudySlug: null, projectSlug: null },
        { replace: shouldReplace }
      );
    },
    [applyRoute]
  );

  const openPhoto = useCallback(
    (photoId: string, replace = false) => {
      if (!VALID_PHOTO_IDS.has(photoId)) return;
      applyRoute(
        { room: 'rack', photoId, albumId: null, caseStudySlug: null, projectSlug: null },
        { replace }
      );
    },
    [applyRoute]
  );

  const openAlbum = useCallback(
    (albumId: string, replace = false) => {
      if (!VALID_ALBUM_IDS.has(albumId)) return;
      applyRoute(
        { room: 'listening', photoId: null, albumId, caseStudySlug: null, projectSlug: null },
        { replace }
      );
    },
    [applyRoute]
  );

  const stepBack = useCallback(() => {
    const current = routeRef.current;

    if (current.photoId) {
      applyRoute(
        { room: 'rack', photoId: null, albumId: null, caseStudySlug: null, projectSlug: null },
        { replace: true }
      );
      return;
    }
    if (current.albumId) {
      applyRoute(
        { room: 'listening', photoId: null, albumId: null, caseStudySlug: null, projectSlug: null },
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
        { room: null, photoId: null, albumId: null, caseStudySlug: slug, projectSlug: null },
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
        { room: fromRoom, photoId: null, albumId: null, caseStudySlug: null, projectSlug: null },
        { replace: true, withTransition: true }
      );
    } else {
      applyRoute(EMPTY_ROUTE, { replace: true, withTransition: true });
    }
  }, [applyRoute]);

  const openProjectPage = useCallback(
    (slug: TopProjectSlug) => {
      setMobileMenuOpen(false);
      setCommandOpen(false);
      setGameOpen(false);
      applyRoute(
        { room: null, photoId: null, albumId: null, caseStudySlug: null, projectSlug: slug },
        { withTransition: true }
      );
    },
    [applyRoute]
  );

  const closeProjectPage = useCallback(() => {
    applyRoute(EMPTY_ROUTE, { replace: true, withTransition: true });
  }, [applyRoute]);

  // Fetch live metadata & README markdown for the 4 featured GitHub repos
  useEffect(() => {
    let active = true;
    loadLiveGithubProjects()
      .then((map) => {
        if (!active || !map) return;
        setLiveRepos(map);
      })
      .catch(() => {
        // Keep verified snapshot data if GitHub is offline/rate-limited
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onHashOrPop = () => {
      const prev = routeRef.current;
      const next = parseAppRoute(window.location.hash);
      const pageChanged =
        prev.caseStudySlug !== next.caseStudySlug || prev.projectSlug !== next.projectSlug;
      const returningToRoot =
        Boolean(prev.room || prev.caseStudySlug || prev.projectSlug) &&
        !next.room &&
        !next.caseStudySlug &&
        !next.projectSlug;

      if (pageChanged) {
        runViewTransition(() => setRoute(next));
      } else {
        setRoute(next);
      }

      if (returningToRoot) {
        const fallbackId = prev.projectSlug ? 'work' : undefined;
        restorePortfolioScroll(fallbackId);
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
    const activeProject = activeProjectSlug
      ? TOP_PROJECTS.find((p) => p.slug === activeProjectSlug)
      : undefined;
    const path = activeCaseStudySlug
      ? `/cinema/${activeCaseStudySlug}`
      : activeProject
        ? `/project/${activeProject.slug}`
        : activeRoom
          ? `/folder/${activeRoom}`
          : '/';
    const title = activeCaseStudySlug
      ? `${BOLLYWOOD_CASE_STUDY.title} — Vishvajeet`
      : activeProject
        ? `${activeProject.title} — Vishvajeet`
        : 'Vishvajeet';
    trackPageView(path, title);
  }, [activeCaseStudySlug, activeProjectSlug, activeRoom]);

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
    if (activeCaseStudySlug || activeProjectSlug) return;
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
  }, [activeCaseStudySlug, activeProjectSlug]);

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
    if (activeCaseStudySlug || activeProjectSlug) return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.reveal-section'));
    if (sections.length === 0) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined') {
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
  }, [activeCaseStudySlug, activeProjectSlug]);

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
      { id: 'work', label: 'Work & Projects', group: 'Sections', hint: '#work', onSelect: () => jumpToSection('work') },
      { id: 'contributions', label: 'GitHub Contributions', group: 'Sections', hint: '#contributions', onSelect: () => jumpToSection('contributions') },
      { id: 'stack', label: 'Technology Stack', group: 'Sections', hint: '#stack', onSelect: () => jumpToSection('stack') },
      { id: 'folders', label: 'Archive Folders', group: 'Sections', hint: '#folders', onSelect: () => jumpToSection('folders') },
      { id: 'bookmarks', label: 'Bookmarks', group: 'Sections', hint: '#bookmarks', onSelect: () => jumpToSection('bookmarks') },
      { id: 'writing', label: 'How I Think, (Writing)', group: 'Sections', hint: '#writing', onSelect: () => jumpToSection('writing') },
      { id: 'about', label: 'About Me', group: 'Sections', hint: '#about', onSelect: () => jumpToSection('about') },
      { id: 'socials', label: 'Contact & Socials', group: 'Sections', hint: '#socials', onSelect: () => jumpToSection('socials') },
      ...TOP_PROJECTS.map((project) => ({
        id: `project-${project.slug}`,
        label: project.title,
        group: 'Projects' as const,
        hint: liveRepos[project.slug]?.language || project.primaryLanguage,
        onSelect: () => openProjectPage(project.slug),
      })),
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
        hint: 'Vinyl Crate',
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
        label: 'Open Mess',
        group: 'Folders',
        hint: 'Football, Messi & Stoicism',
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
      liveRepos,
      openCaseStudy,
      openProjectPage,
      openRoom,
      personal.email,
      personal.github,
      personal.letterboxd,
      theme,
      toggleTheme,
    ]
  );

  const totalStackTools = useMemo(
    () => stack.reduce((sum, g) => sum + g.items.length, 0),
    [stack]
  );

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

  if (activeProjectSlug) {
    const currentIdx = TOP_PROJECTS.findIndex((p) => p.slug === activeProjectSlug);
    if (currentIdx !== -1) {
      const project = TOP_PROJECTS[currentIdx];
      const nextProject = TOP_PROJECTS[(currentIdx + 1) % TOP_PROJECTS.length];
      return (
        <ProjectBlogPage
          project={project}
          liveRepo={liveRepos[project.slug]}
          nextProject={nextProject}
          theme={theme}
          onToggleTheme={toggleTheme}
          onBack={closeProjectPage}
          onOpenProject={openProjectPage}
        />
      );
    }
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
      <div ref={mainColumnRef} className="relative z-10 mx-auto w-full max-w-[48rem] bg-[var(--bg-canvas)]">
        {/* Site-wide Interactive Perching Birds — roam across sections & rescue the About 'V' */}
        <PerchingBirds
          containerRef={mainColumnRef}
          letterRef={aboutLetterRef}
          rescueTrigger={birdRescueTrigger}
          soundEnabled={soundEnabled}
        />

        <main id="main-content">
          {/* ===============================================================
              1. HERO — Pixelated Dithered Wave Stage + Compact Akoder Intro
             =============================================================== */}
          <section id="top" aria-label="Introduction">
            <WaveHeader theme={theme} />

            <div className="px-5 sm:px-6 pt-2 pb-7 space-y-3">
              {/* Row 1: Name & Nanded, India strictly on the SAME line */}
              <div className="hero-reveal-1 flex items-center justify-between gap-2 sm:justify-start sm:gap-3">
                <h1 className="font-sans text-[26px] sm:text-[34px] font-normal leading-[1.15] text-[var(--text-primary)] tracking-[-0.03em] whitespace-nowrap">
                  {personal.name}
                </h1>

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
            </div>
          </section>

          {/* ===============================================================
              2. WORK — Featured Engineering Projects
             =============================================================== */}
          <WorkSection
            projects={TOP_PROJECTS}
            liveRepos={liveRepos}
            onOpenProject={openProjectPage}
          />

          {/* ===============================================================
              4. GITHUB CONTRIBUTIONS — Live Daily Contribution Heatmap
             =============================================================== */}
          <section
            id="contributions"
            data-bird-perch="true"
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
              4. STACK — Minimal Skill Titles, Click/Touch to Expand Details
             =============================================================== */}
          <section
            id="stack"
            data-bird-perch="true"
            className="reveal-section scroll-mt-14 border-t border-[var(--border-subtle)]"
            aria-labelledby="stack-heading"
          >
            <div className="ak-section-heading flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-baseline gap-3">
                <h2
                  id="stack-heading"
                  className="text-[20px] sm:text-[22px] font-normal leading-[1.2] tracking-[-0.022em]"
                >
                  Stack
                </h2>
                <span className="font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                  {totalStackTools} tools
                </span>
              </div>

              <div
                className="flex items-center gap-4 font-mono-code text-[11px]"
                role="group"
                aria-label="Filter stack by familiarity"
              >
                {(['all', 'hands-on', 'exploring'] as StackFilter[]).map((level) => {
                  const active = stackFilter === level;
                  const label =
                    level === 'all' ? 'All' : level === 'hands-on' ? 'Hands-on' : 'Exploring';
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => {
                        setStackFilter(level);
                        setActiveStackTool(null);
                      }}
                      aria-pressed={active}
                      className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                        active
                          ? 'text-[var(--text-primary)] underline underline-offset-4'
                          : 'text-[var(--text-faint)] hover:text-[var(--text-secondary)]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
              {filteredStack.map((group) => {
                const expandedInGroup = group.items.find((i) => i.name === activeStackTool) ?? null;
                return (
                  <div
                    key={group.index}
                    className="px-5 sm:px-6 py-4 sm:py-5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-8">
                      <div className="sm:w-48 shrink-0 flex items-baseline gap-3 pt-1">
                        <span className="font-mono-code text-[11px] tabular-nums text-[var(--text-faint)]">
                          {group.index}
                        </span>
                        <h3 className="text-[12.5px] font-medium text-[var(--text-secondary)]">
                          {group.title}
                        </h3>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
                          {group.items.map((tech) => {
                            const isExpanded = activeStackTool === tech.name;
                            return (
                              <button
                                key={tech.name}
                                type="button"
                                aria-expanded={isExpanded}
                                onClick={() =>
                                  setActiveStackTool((prev) => (prev === tech.name ? null : tech.name))
                                }
                                className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1.5 text-[13px] transition-colors duration-200 cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                                  isExpanded
                                    ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)] font-medium'
                                    : tech.level === 'hands-on'
                                      ? 'border-[var(--border-subtle)] bg-transparent text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)]'
                                      : 'border-[var(--border-subtle)] bg-transparent text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                                }`}
                              >
                                <StackIcon name={tech.name} />
                                <span className="whitespace-nowrap">{tech.name}</span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Single-skill detail disclosure (only visible on click/touch) */}
                        <div
                          className={`grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            expandedInGroup
                              ? 'grid-rows-[1fr] opacity-100 mt-3'
                              : 'grid-rows-[0fr] opacity-0'
                          }`}
                          aria-hidden={!expandedInGroup}
                        >
                          <div className="overflow-hidden">
                            {expandedInGroup && (
                              <div className="border-t border-[var(--border-subtle)] pt-3 pb-1 text-[13.5px] leading-[1.6] text-[var(--text-secondary)]">
                                <div className="flex items-baseline justify-between gap-3">
                                  <span className="font-medium text-[var(--text-primary)]">
                                    {expandedInGroup.name}
                                  </span>
                                  <span className="font-mono-code text-[10.5px] uppercase tracking-[0.05em] text-[var(--text-faint)]">
                                    {expandedInGroup.level === 'exploring' ? 'Exploring' : 'Hands-on'}
                                  </span>
                                </div>
                                <p className="mt-1 max-w-[60ch]">{expandedInGroup.detail}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ===============================================================
              5. FOLDERS — Four Distinct Editorial Archive Rooms
             =============================================================== */}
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
            soundEnabled={soundEnabled}
            onOpenCaseStudy={openCaseStudy}
          />

          {/* ===============================================================
              7. BOOKMARKS — Standalone Outside Folders (All 10 Kept Cleanly)
             =============================================================== */}
          <section
            id="bookmarks"
            data-bird-perch="true"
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
              7. WRITING — "How I Think," Personal Editorial & Reflections
             =============================================================== */}
          <WritingSection
            onOpenCaseStudy={() => openCaseStudy(BOLLYWOOD_CASE_STUDY.slug)}
          />

          {/* ===============================================================
              8. ABOUT — Separated Personal Section (Right Above Contact)
             =============================================================== */}
          <AboutSection
            greeting={dynamicGreeting}
            location={personal.location}
            leadParagraphs={about.leadParagraphs}
            paragraphs={about.paragraphs}
            closingLine={about.closingLine}
            letterRef={aboutLetterRef}
            onTriggerRescue={triggerBirdRescue}
            onOpenListening={() => openRoom('listening')}
          />

          {/* ===============================================================
              9. CONTACT — Adenekan-Inspired Interactive Contact & Socials
             =============================================================== */}
          <ContactSection
            email={personal.email}
            location={personal.location}
            letterboxdUrl={personal.letterboxd}
            socials={socials}
            copiedEmail={copiedEmail}
            onCopyEmail={handleCopyEmail}
          />
        </main>

        {/* Akoder Centered Blur-Reveal Quote + Chai Colophon + Rising Nocturne Horizon Footer */}
        <EditorialFooter personal={personal} theme={theme} />
      </div>

      {/* Command Palette */}
      <CommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        items={commandItems}
        theme={theme}
      />
    </div>
  );
}

export default App;
