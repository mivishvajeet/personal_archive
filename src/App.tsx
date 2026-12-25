import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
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
import { SiteNavbar, SiteNavItem } from './components/SiteNavbar';
import { FrameGutters } from './components/FrameGutters';
import type { CommandItem } from './components/CommandPalette';
import { GitHubContributions } from './components/GitHubContributions';
import { StackIcon } from './components/StackIcon';
import { EditorialFooter } from './components/EditorialFooter';
import { AboutSection } from './components/AboutSection';
import { WritingSection } from './components/WritingSection';
import { ContactSection } from './components/ContactSection';
import { WorkSection } from './components/WorkSection';

const CommandPalette = lazy(() =>
  import('./components/CommandPalette').then((m) => ({ default: m.CommandPalette }))
);
const WritingPage = lazy(() =>
  import('./components/WritingPage').then((m) => ({ default: m.WritingPage }))
);
const ProjectBlogPage = lazy(() =>
  import('./components/ProjectBlogPage').then((m) => ({ default: m.ProjectBlogPage }))
);
const CinemaCaseStudyPage = lazy(() =>
  import('./components/CinemaCaseStudyPage').then((m) => ({ default: m.CinemaCaseStudyPage }))
);
import { DotPillNotch } from './components/DotPillNotch';
import { CursorLabel } from './components/CursorLabel';
import { PerchingBirds } from './components/PerchingBirds';
import { ArchiveRoomId, FoldersSection, ME_PHOTOS } from './components/FoldersSection';
import { ReadingRoomShelf } from './components/ReadingRoomShelf';
import { initAnalytics, trackPageView } from './utils/analytics';
import { loadLiveGithubProjects } from './utils/githubProjectsClient';

const THEME_STORAGE_KEY = 'vvd_theme';
const CASE_STUDY_HASH_PREFIX = '#/cinema/';
const PROJECT_HASH_PREFIX = '#/project/';
const FOLDER_HASH_PREFIX = '#/folder/';
const WRITING_HASH_PREFIX = '#/writing';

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
  writingPage: boolean;
  essayId: string | null;
}

const EMPTY_ROUTE: AppRoute = {
  room: null,
  photoId: null,
  albumId: null,
  caseStudySlug: null,
  projectSlug: null,
  writingPage: false,
  essayId: null,
};

function parseAppRoute(hashValue: string): AppRoute {
  const clean = hashValue.trim();
  if (!clean || clean === '#' || clean === '#/') return EMPTY_ROUTE;

  if (clean === WRITING_HASH_PREFIX || clean.startsWith(`${WRITING_HASH_PREFIX}/`)) {
    const rest = clean.slice(WRITING_HASH_PREFIX.length).replace(/^\/+/, '').split(/[?#]/)[0].trim();
    return {
      ...EMPTY_ROUTE,
      writingPage: true,
      essayId: rest || null,
    };
  }

  if (clean.startsWith(CASE_STUDY_HASH_PREFIX)) {
    const slug = clean.slice(CASE_STUDY_HASH_PREFIX.length).split(/[?#]/)[0].trim();
    if (slug === BOLLYWOOD_CASE_STUDY.slug) {
      return { ...EMPTY_ROUTE, caseStudySlug: slug };
    }
    return EMPTY_ROUTE;
  }

  if (clean.startsWith(PROJECT_HASH_PREFIX)) {
    const slug = clean.slice(PROJECT_HASH_PREFIX.length).split(/[?#]/)[0].trim();
    if (TOP_PROJECT_SLUGS.has(slug)) {
      return {
        ...EMPTY_ROUTE,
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
      return { ...EMPTY_ROUTE, room: 'rack', photoId: itemRaw };
    }
    if (roomRaw === 'listening' && itemRaw && VALID_ALBUM_IDS.has(itemRaw)) {
      return { ...EMPTY_ROUTE, room: 'listening', albumId: itemRaw };
    }
    return { ...EMPTY_ROUTE, room: roomRaw };
  }

  return EMPTY_ROUTE;
}

function getRouteUrl(route: AppRoute): string {
  const base = window.location.pathname + window.location.search;
  if (route.writingPage) {
    return route.essayId
      ? `${base}${WRITING_HASH_PREFIX}/${encodeURIComponent(route.essayId)}`
      : `${base}${WRITING_HASH_PREFIX}`;
  }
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

const NAV_ITEMS: SiteNavItem[] = [
  { id: 'work', label: 'Work' },
  { id: 'stack', label: 'Stack' },
  { id: 'folders', label: 'Folders' },
  { id: 'writing', label: 'Writing' },
  { id: 'about', label: 'About' },
  { id: 'socials', label: 'Contact' },
  { id: 'bookmarks', label: 'Bookmarks' },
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
  const themeRef = useRef<'light' | 'dark'>(theme);
  const themeTimerRef = useRef<number | null>(null);
  const hasManualThemeRef = useRef<boolean>(getSavedManualTheme() !== null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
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
  const activeWritingPage = route.writingPage;
  const activeEssayId = route.essayId;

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
        !prev.writingPage &&
        Boolean(next.room || next.caseStudySlug || next.projectSlug || next.writingPage);
      const returningToRoot =
        Boolean(prev.room || prev.caseStudySlug || prev.projectSlug || prev.writingPage) &&
        !next.room &&
        !next.caseStudySlug &&
        !next.projectSlug &&
        !next.writingPage;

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
        { ...EMPTY_ROUTE, room },
        { replace: shouldReplace }
      );
    },
    [applyRoute]
  );

  const openPhoto = useCallback(
    (photoId: string, replace = false) => {
      if (!VALID_PHOTO_IDS.has(photoId)) return;
      applyRoute(
        { ...EMPTY_ROUTE, room: 'rack', photoId },
        { replace }
      );
    },
    [applyRoute]
  );

  const openAlbum = useCallback(
    (albumId: string, replace = false) => {
      if (!VALID_ALBUM_IDS.has(albumId)) return;
      applyRoute(
        { ...EMPTY_ROUTE, room: 'listening', albumId },
        { replace }
      );
    },
    [applyRoute]
  );

  const stepBack = useCallback(() => {
    const current = routeRef.current;

    if (current.photoId) {
      applyRoute(
        { ...EMPTY_ROUTE, room: 'rack' },
        { replace: true }
      );
      return;
    }
    if (current.albumId) {
      applyRoute(
        { ...EMPTY_ROUTE, room: 'listening' },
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
        { ...EMPTY_ROUTE, caseStudySlug: slug },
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
        { ...EMPTY_ROUTE, room: fromRoom },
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
        { ...EMPTY_ROUTE, projectSlug: slug },
        { withTransition: true }
      );
    },
    [applyRoute]
  );

  const closeProjectPage = useCallback(() => {
    applyRoute(EMPTY_ROUTE, { replace: true, withTransition: true });
  }, [applyRoute]);

  const openWritingPage = useCallback(
    (essayId?: string) => {
      setMobileMenuOpen(false);
      setCommandOpen(false);
      setGameOpen(false);
      applyRoute(
        { ...EMPTY_ROUTE, writingPage: true, essayId: essayId ?? null },
        { withTransition: true }
      );
    },
    [applyRoute]
  );

  const closeWritingPage = useCallback(() => {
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
        prev.caseStudySlug !== next.caseStudySlug ||
        prev.projectSlug !== next.projectSlug ||
        prev.writingPage !== next.writingPage;
      const returningToRoot =
        Boolean(prev.room || prev.caseStudySlug || prev.projectSlug || prev.writingPage) &&
        !next.room &&
        !next.caseStudySlug &&
        !next.projectSlug &&
        !next.writingPage;

      if (pageChanged) {
        runViewTransition(() => setRoute(next));
      } else {
        setRoute(next);
      }

      if (returningToRoot) {
        const fallbackId = prev.projectSlug ? 'work' : prev.writingPage ? 'writing' : undefined;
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
    const path = activeWritingPage
      ? activeEssayId
        ? `/writing/${activeEssayId}`
        : '/writing'
      : activeCaseStudySlug
        ? `/cinema/${activeCaseStudySlug}`
        : activeProject
          ? `/project/${activeProject.slug}`
          : activeRoom
            ? `/folder/${activeRoom}`
            : '/';
    const title = activeWritingPage
      ? 'How I Think, — Vishvajeet'
      : activeCaseStudySlug
        ? `${BOLLYWOOD_CASE_STUDY.title} — Vishvajeet`
        : activeProject
          ? `${activeProject.title} — Vishvajeet`
          : 'Vishvajeet';
    trackPageView(path, title);
  }, [activeCaseStudySlug, activeEssayId, activeProjectSlug, activeRoom, activeWritingPage]);

  // Sync theme class & colorScheme; persist only when manually overridden by visitor
  useEffect(() => {
    themeRef.current = theme;
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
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

  // Silky zero-lag theme reveal: GPU-only single-layer fade on mobile/touch, circular View Transition wave on desktop
  const toggleTheme = useCallback((origin?: { x: number; y: number }) => {
    hasManualThemeRef.current = true;
    const prevTheme = themeRef.current;
    const next: 'light' | 'dark' = prevTheme === 'dark' ? 'light' : 'dark';
    themeRef.current = next;

    const applyThemeNow = () => {
      document.documentElement.classList.toggle('dark', next === 'dark');
      document.documentElement.style.colorScheme = next;
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      setTheme(next);
    };

    const runGpuVeilFade = () => {
      // Single compositor-only solid overlay matching the OLD canvas color fades out cleanly
      // Zero per-element style transitions, zero double full-page screenshots, locked 60/120fps on mobile
      document.querySelectorAll('[data-theme-veil]').forEach((el) => el.remove());
      const veil = document.createElement('div');
      veil.setAttribute('aria-hidden', 'true');
      veil.setAttribute('data-theme-veil', 'true');
      veil.style.cssText = [
        'position:fixed',
        'inset:0',
        'z-index:9998',
        'pointer-events:none',
        `background:${prevTheme === 'dark' ? '#0e0e0d' : '#ffffff'}`,
        'opacity:1',
        'will-change:opacity',
        'transition:opacity 280ms cubic-bezier(0.22,1,0.36,1)',
      ].join(';');
      document.body.appendChild(veil);

      applyThemeNow();

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          veil.style.opacity = '0';
        });
      });

      if (themeTimerRef.current !== null) {
        window.clearTimeout(themeTimerRef.current);
      }
      themeTimerRef.current = window.setTimeout(() => {
        veil.remove();
        themeTimerRef.current = null;
      }, 310);
    };

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      applyThemeNow();
      return;
    }

    const isMobileOrTouch =
      typeof window !== 'undefined' &&
      (window.innerWidth < 768 ||
        (window.matchMedia && window.matchMedia('(pointer: coarse)').matches));

    if (isMobileOrTouch) {
      runGpuVeilFade();
      return;
    }

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };

    if (typeof doc.startViewTransition === 'function') {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const x = typeof origin?.x === 'number' ? origin.x : vw - 40;
      const y = typeof origin?.y === 'number' ? origin.y : 32;
      const endRadius = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y));

      try {
        const transition = doc.startViewTransition(() => {
          flushSync(() => {
            applyThemeNow();
          });
        });

        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 600,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {
            // Transition skipped or aborted; theme class/state is already applied
          });

        transition.finished.catch(() => {});
        return;
      } catch {
        runGpuVeilFade();
        return;
      }
    }

    runGpuVeilFade();
  }, []);

  // Clean up any pending theme transition timer on unmount
  useEffect(() => {
    return () => {
      if (themeTimerRef.current !== null) {
        window.clearTimeout(themeTimerRef.current);
        themeTimerRef.current = null;
      }
    };
  }, []);

  // Refresh time-of-day greeting every minute so it stays accurate
  useEffect(() => {
    const id = window.setInterval(() => setDynamicGreeting(getDynamicTimeGreeting()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Zero-jank rAF scroll spy for active navbar tab
  useEffect(() => {
    if (activeCaseStudySlug || activeProjectSlug || activeWritingPage) return;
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
  }, [activeCaseStudySlug, activeProjectSlug, activeWritingPage]);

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
    if (activeCaseStudySlug || activeProjectSlug || activeWritingPage) return;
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
    const safetyTimer = window.setTimeout(() => {
      sections.forEach((s) => s.classList.add('is-visible'));
    }, 900);
    return () => {
      window.clearTimeout(safetyTimer);
      observer.disconnect();
    };
  }, [activeCaseStudySlug, activeProjectSlug, activeWritingPage]);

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
      { id: 'reading-shelf', label: 'Reading Shelf', group: 'Sections', hint: '#reading-shelf', onSelect: () => jumpToSection('reading-shelf') },
      { id: 'writing', label: 'How I Think, (Writing)', group: 'Sections', hint: '#writing', onSelect: () => jumpToSection('writing') },
      { id: 'about', label: 'About Me', group: 'Sections', hint: '#about', onSelect: () => jumpToSection('about') },
      { id: 'socials', label: 'Contact & Socials', group: 'Sections', hint: '#socials', onSelect: () => jumpToSection('socials') },
      { id: 'bookmarks', label: 'Bookmarks', group: 'Sections', hint: '#bookmarks', onSelect: () => jumpToSection('bookmarks') },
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

  if (activeWritingPage) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[var(--bg-canvas)]" />}>
        <WritingPage
          initialEssayId={activeEssayId}
          theme={theme}
          onToggleTheme={toggleTheme}
          onBack={closeWritingPage}
          onSelectEssay={openWritingPage}
          onOpenCaseStudy={() => openCaseStudy(BOLLYWOOD_CASE_STUDY.slug)}
        />
      </Suspense>
    );
  }

  if (activeCaseStudySlug === BOLLYWOOD_CASE_STUDY.slug) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[var(--bg-canvas)]" />}>
        <CinemaCaseStudyPage
          study={BOLLYWOOD_CASE_STUDY}
          theme={theme}
          onToggleTheme={toggleTheme}
          onBack={closeCaseStudy}
          personal={personal}
        />
      </Suspense>
    );
  }

  if (activeProjectSlug) {
    const currentIdx = TOP_PROJECTS.findIndex((p) => p.slug === activeProjectSlug);
    if (currentIdx !== -1) {
      const project = TOP_PROJECTS[currentIdx];
      const nextProject = TOP_PROJECTS[(currentIdx + 1) % TOP_PROJECTS.length];
      return (
        <Suspense fallback={<div className="min-h-screen bg-[var(--bg-canvas)]" />}>
          <ProjectBlogPage
            project={project}
            liveRepo={liveRepos[project.slug]}
            nextProject={nextProject}
            theme={theme}
            onToggleTheme={toggleTheme}
            onBack={closeProjectPage}
            onOpenProject={openProjectPage}
          />
        </Suspense>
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

      {/* XL Outer Dotted Gutters with Pointer Spotlight */}
      <FrameGutters />

      {/* Floating [data-cursor] Hover Label */}
      <CursorLabel />

      {/* Matte-Black Top-Center Dynamic-Island Dot Display Pill */}
      <DotPillNotch
        isOpen={gameOpen}
        soundEnabled={soundEnabled}
        onToggleOpen={() => setGameOpen((prev) => !prev)}
        onClose={() => setGameOpen(false)}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
      />

      {/* Minimal Left Sidebar Rail (xl+) + Top-Right Utility Icons + Calm Mobile Header */}
      <SiteNavbar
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

      {/* Full-Viewport Right-Side Unified Spotlight Stage — direct z-[1] siblings so mix-blend-screen/multiply merges seamlessly into --bg-canvas */}
      {/* 1. Whisper-soft ambient scatter centered behind the fixture (zero hotspot overlap) */}
      <div
        aria-hidden="true"
        className="hero-halo-pulse pointer-events-none absolute -top-14 sm:-top-24 right-0 z-[1] h-[340px] sm:h-[520px] lg:h-[600px] xl:h-[660px] w-[96%] sm:w-[70%] md:w-[62%] xl:w-[54%] max-w-[900px]"
        style={{
          background:
            theme === 'dark'
              ? 'radial-gradient(ellipse 62% 56% at 68% 30%, rgba(255, 240, 204, 0.09) 0%, rgba(226, 198, 152, 0.035) 48%, transparent 76%)'
              : 'radial-gradient(ellipse 64% 58% at 67% 28%, rgba(236, 186, 98, 0.22) 0%, rgba(244, 212, 146, 0.09) 46%, transparent 74%)',
          WebkitMaskImage: 'linear-gradient(to left, #000 0%, #000 58%, transparent 100%)',
          maskImage: 'linear-gradient(to left, #000 0%, #000 58%, transparent 100%)',
        }}
      />

      {/* 2. Suspended spotlight rig photo — dark mode keeps bright bulbs & soft rays; light mode renders clean architectural fixture with pure #fff ceiling crush */}
      <div
        aria-hidden="true"
        className={`hero-rig-sway pointer-events-none absolute -top-[18px] sm:-top-[44px] xl:-top-[58px] right-0 z-[1] h-[310px] sm:h-[470px] lg:h-[550px] xl:h-[630px] w-[96%] sm:w-[70%] md:w-[62%] xl:w-[54%] max-w-[880px] origin-[68%_20%] will-change-transform ${
          theme === 'dark' ? 'mix-blend-screen' : 'mix-blend-multiply'
        }`}
        style={{
          WebkitMaskImage:
            theme === 'dark'
              ? 'radial-gradient(ellipse 56% 52% at 66% 28%, #000 0%, rgba(0,0,0,0.9) 32%, rgba(0,0,0,0.28) 56%, transparent 78%)'
              : 'radial-gradient(ellipse 44% 33% at 66% 22%, #000 0%, rgba(0,0,0,0.88) 42%, rgba(0,0,0,0.24) 64%, transparent 78%)',
          maskImage:
            theme === 'dark'
              ? 'radial-gradient(ellipse 56% 52% at 66% 28%, #000 0%, rgba(0,0,0,0.9) 32%, rgba(0,0,0,0.28) 56%, transparent 78%)'
              : 'radial-gradient(ellipse 44% 33% at 66% 22%, #000 0%, rgba(0,0,0,0.88) 42%, rgba(0,0,0,0.24) 64%, transparent 78%)',
        }}
      >
        <img
          src="/assets/spotlight_8a915118.PNG"
          alt=""
          width={894}
          height={713}
          decoding="async"
          fetchPriority="high"
          style={{
            WebkitMaskImage:
              theme === 'dark'
                ? 'linear-gradient(to bottom, #000 0%, #000 36%, rgba(0,0,0,0.48) 50%, transparent 62%)'
                : 'linear-gradient(to bottom, #000 0%, #000 29%, rgba(0,0,0,0.36) 38%, transparent 45%)',
            maskImage:
              theme === 'dark'
                ? 'linear-gradient(to bottom, #000 0%, #000 36%, rgba(0,0,0,0.48) 50%, transparent 62%)'
                : 'linear-gradient(to bottom, #000 0%, #000 29%, rgba(0,0,0,0.36) 38%, transparent 45%)',
          }}
          className={`h-full w-full select-none object-cover object-[66%_16%] transition-[filter,opacity] duration-500 ${
            theme === 'dark'
              ? 'opacity-[0.88] [filter:grayscale(0.55)_sepia(0.18)_contrast(2.15)_brightness(0.76)]'
              : 'opacity-[0.14] [filter:grayscale(1)_invert(1)_contrast(2.15)_brightness(1.44)]'
          }`}
        />
      </div>

      {/* 2b. Light-theme warm luminous core inside the lamp ring so inner bulbs read as glowing daylight instead of dark inverted dots */}
      {theme === 'light' && (
        <div
          aria-hidden="true"
          className="hero-beam-sync pointer-events-none absolute -top-[18px] sm:-top-[44px] xl:-top-[58px] right-0 z-[1] h-[310px] sm:h-[470px] lg:h-[550px] xl:h-[630px] w-[96%] sm:w-[70%] md:w-[62%] xl:w-[54%] max-w-[880px] origin-[68%_20%] will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse 17% 11% at 66% 21%, rgba(255, 253, 245, 0.94) 0%, rgba(255, 240, 198, 0.56) 52%, transparent 100%)',
          }}
        />
      )}

      {/* 3. Single synchronized downward light wash — exact same dimensions & pivot as the rig so light moves as one piece without overlapping the bulbs */}
      <div
        aria-hidden="true"
        className="hero-beam-sync pointer-events-none absolute -top-[18px] sm:-top-[44px] xl:-top-[58px] right-0 z-[1] h-[310px] sm:h-[470px] lg:h-[550px] xl:h-[630px] w-[96%] sm:w-[70%] md:w-[62%] xl:w-[54%] max-w-[880px] origin-[68%_20%] will-change-transform"
        style={{
          background:
            theme === 'dark'
              ? 'linear-gradient(196deg, transparent 28%, rgba(255,244,214,0.10) 48%, rgba(240,218,176,0.035) 70%, transparent 92%)'
              : 'linear-gradient(196deg, transparent 22%, rgba(230,178,86,0.16) 44%, rgba(242,206,138,0.055) 70%, transparent 92%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 30% 62% at 60% 58%, #000 0%, rgba(0,0,0,0.46) 46%, transparent 76%)',
          maskImage:
            'radial-gradient(ellipse 30% 62% at 60% 58%, #000 0%, rgba(0,0,0,0.46) 46%, transparent 76%)',
          filter: theme === 'dark' ? 'blur(24px)' : 'blur(28px)',
        }}
      />

      {/* 4. Subtle dust motes drifting strictly inside the single light corridor */}
      <span
        aria-hidden="true"
        className={`hero-mote hero-mote-1 pointer-events-none absolute top-[128px] sm:top-[170px] right-[16%] sm:right-[14%] z-[1] size-[2px] rounded-full ${
          theme === 'dark' ? 'bg-[#fff6de]/68' : 'bg-[#b88635]/40'
        }`}
      />
      <span
        aria-hidden="true"
        className={`hero-mote hero-mote-2 pointer-events-none absolute top-[186px] sm:top-[260px] right-[24%] sm:right-[20%] z-[1] size-[1.5px] sm:size-[2px] rounded-full ${
          theme === 'dark' ? 'bg-[#fff6de]/54' : 'bg-[#b88635]/30'
        }`}
      />
      <span
        aria-hidden="true"
        className={`hero-mote hero-mote-3 pointer-events-none hidden sm:block absolute top-[330px] right-[25%] z-[1] size-[2px] rounded-full ${
          theme === 'dark' ? 'bg-[#fff6de]/52' : 'bg-[#b88635]/30'
        }`}
      />

      {/* Main 48rem (768px) Open Editorial Column */}
      <div ref={mainColumnRef} className="relative z-10 mx-auto w-full max-w-[48rem] bg-transparent">
        {/* Site-wide Interactive Perching Birds — roam across sections & rescue the About 'V' */}
        <PerchingBirds
          containerRef={mainColumnRef}
          letterRef={aboutLetterRef}
          rescueTrigger={birdRescueTrigger}
          soundEnabled={soundEnabled}
        />

        <main id="main-content">
          {/* ===============================================================
              1. HERO — Vishvajeet Dhawale (lit by the full-viewport right stage)
             =============================================================== */}
          <section
            id="top"
            data-bird-perch="true"
            aria-label="Introduction"
            className="relative flex min-h-[244px] sm:min-h-[296px] flex-col justify-end px-4 sm:px-6 pt-28 pb-7 sm:pb-10"
          >
            <div className="relative z-10 space-y-2 sm:space-y-2.5">
              <div className="hero-reveal-1">
                <h1 className="hero-name-glint font-sans not-italic text-[26px] min-[390px]:text-[30px] sm:text-[36px] lg:text-[40px] font-semibold leading-[1.12] tracking-[-0.03em] whitespace-nowrap">
                  {personal.name}
                </h1>
              </div>

              <p className="hero-reveal-2 font-sans not-italic text-[15.5px] sm:text-[19.5px] lg:text-[21px] font-normal leading-[1.38] sm:leading-[1.35] tracking-[-0.02em] sm:tracking-[-0.025em] text-[var(--text-primary)]/90 text-balance max-w-[36ch] sm:max-w-[38ch]">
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
            <div className="vd-section-heading flex items-center justify-between gap-3">
              <h2 id="contributions-heading" className="text-[20px] sm:text-[22px] font-normal leading-[1.2] tracking-[-0.022em]">
                Contributions
              </h2>
              <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
                Daily GitHub activity
              </span>
            </div>

            <div className="px-4 sm:px-6 py-4 sm:py-5">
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
            className="reveal-section scroll-mt-14"
            aria-labelledby="stack-heading"
          >
            <div className="vd-section-heading flex flex-wrap items-center justify-between gap-3">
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
                    className="px-4 sm:px-6 py-4 sm:py-5"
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
                                className={`inline-flex min-h-[34px] sm:min-h-0 items-center gap-1.5 rounded-[6px] border px-2.5 py-1.5 text-[13px] transition-colors duration-200 cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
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
              5.5 READING SHELF — Interactive 3D Bookshelf on the Home Page
             =============================================================== */}
          <section
            id="reading-shelf"
            data-bird-perch="true"
            className="reveal-section scroll-mt-14"
            aria-labelledby="reading-shelf-heading"
          >
            <div className="vd-section-heading flex items-center justify-between gap-3">
              <h2
                id="reading-shelf-heading"
                className="text-[20px] sm:text-[22px] font-normal leading-[1.2] tracking-[-0.022em]"
              >
                Reading Shelf
              </h2>
              <span className="font-mono-code text-[11px] text-[var(--text-muted)] tabular-nums">
                {readingRoom.books.length} books
              </span>
            </div>

            <div className="overflow-hidden px-4 sm:px-6 pt-5 pb-6">
              <ReadingRoomShelf books={readingRoom.books} />
            </div>
          </section>

          {/* ===============================================================
              6. WRITING — "How I Think," Personal Editorial & Reflections
             =============================================================== */}
          <WritingSection onOpenWritingPage={openWritingPage} />

          {/* ===============================================================
              7. ABOUT — Separated Personal Section (Right Above Contact)
             =============================================================== */}
          <AboutSection
            greeting={dynamicGreeting}
            leadParagraphs={about.leadParagraphs}
            paragraphs={about.paragraphs}
            closingLine={about.closingLine}
            letterRef={aboutLetterRef}
            onTriggerRescue={triggerBirdRescue}
            onOpenListening={() => openRoom('listening')}
          />

          {/* ===============================================================
              8. CONTACT — Interactive Contact & Socials
             =============================================================== */}
          <ContactSection
            email={personal.email}
            location={personal.location}
            letterboxdUrl={personal.letterboxd}
            socials={socials}
            copiedEmail={copiedEmail}
            onCopyEmail={handleCopyEmail}
          />

          {/* ===============================================================
              9. BOOKMARKS — Standalone Links Worth Keeping (Below Contact)
             =============================================================== */}
          <section
            id="bookmarks"
            data-bird-perch="true"
            className="reveal-section scroll-mt-14"
            aria-labelledby="bookmarks-heading"
          >
            <div className="vd-section-heading flex items-center justify-between gap-3">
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
                <div key={bm.id} className="vd-bm-card">
                  <a
                    href={bm.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="vd-bm-link"
                  >
                    <div className="vd-bm-row">
                      <div className="vd-bm-iconBox">{renderBookmarkIcon(bm.kind)}</div>
                      <div className="vd-bm-meta">
                        <h3 className="vd-bm-title">{bm.title}</h3>
                        <p className="vd-bm-domain">{bm.source}</p>
                      </div>
                      <ArrowUpRight className="vd-bm-arrow" aria-hidden="true" />
                    </div>
                  </a>
                  <div className="vd-bm-ring" aria-hidden="true" />
                  <div className="vd-blueprint-bg vd-bm-hatch" aria-hidden="true" />
                  <div className="vd-bm-shine" aria-hidden="true" />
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
        </main>

        {/* Centered Blur-Reveal Quote + Chai Colophon + Rising Nocturne Horizon Footer */}
        <EditorialFooter personal={personal} theme={theme} />
      </div>

      {/* Command Palette — fetched and mounted only when opened */}
      {commandOpen && (
        <Suspense fallback={null}>
          <CommandPalette
            isOpen={commandOpen}
            onClose={() => setCommandOpen(false)}
            items={commandItems}
            theme={theme}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
