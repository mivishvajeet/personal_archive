import React, { lazy, startTransition, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_CONFIG } from './data/portfolioData';
import { TECH_ARCHIVE_ENTRIES } from './data/milestonesData';
import {
  GithubRepoSnapshot,
  TOP_PROJECTS,
  TOP_PROJECT_SLUGS,
  TopProjectSlug,
} from './data/topProjects';
import { BOLLYWOOD_CASE_STUDY } from './data/cinemaCaseStudies';
import type { CommandItem } from './components/CommandPalette';
import { ArchivalNav, ArchivalNavRoute } from './components/ArchivalNav';
import { ArchivalHero } from './components/ArchivalHero';
import { CredoSection } from './components/CredoSection';
import { CareerLedgerSection } from './components/CareerLedgerSection';
import { AtlasDossierSection } from './components/AtlasDossierSection';
import { ArchivalContactFooter } from './components/ArchivalContactFooter';
import { CursorLabel } from './components/CursorLabel';
import { ReadingRoomShelf } from './components/ReadingRoomShelf';
import { AboutPage } from './components/AboutPage';
import { TechArchivePage } from './components/TechArchivePage';
import { VisualsArchivePage, type VisualsTab } from './components/VisualsArchivePage';
import { ArchiveRoomId, ME_PHOTOS } from './data/mePhotos';
import { initAnalytics, trackPageView } from './utils/analytics';
import { loadLiveGithubProjects } from './utils/githubProjectsClient';
import { warmSiteImagesOnIdle } from './utils/imagePreload';

const loadWritingPage = () => import('./components/WritingPage');
const loadProjectBlogPage = () => import('./components/ProjectBlogPage');
const loadCinemaCaseStudyPage = () => import('./components/CinemaCaseStudyPage');
const loadCommandPalette = () => import('./components/CommandPalette');

const WritingPage = lazy(() =>
  loadWritingPage().then((m) => ({ default: m.WritingPage }))
);
const ProjectBlogPage = lazy(() =>
  loadProjectBlogPage().then((m) => ({ default: m.ProjectBlogPage }))
);
const CinemaCaseStudyPage = lazy(() =>
  loadCinemaCaseStudyPage().then((m) => ({ default: m.CinemaCaseStudyPage }))
);
const FoldersSection = lazy(() =>
  import('./components/FoldersSection').then((m) => ({ default: m.FoldersSection }))
);
const CommandPalette = lazy(() =>
  loadCommandPalette().then((m) => ({ default: m.CommandPalette }))
);

const RouteFallback: React.FC = () => (
  <div
    className="flex min-h-screen w-full items-center justify-center bg-[var(--bg-canvas)] text-[var(--text-muted)]"
    role="status"
    aria-live="polite"
  >
    <div className="flex items-center gap-3 font-sans text-[11px] font-medium uppercase tracking-[0.18em]">
      <span className="h-px w-8 bg-[var(--accent)]/70 animate-pulse" aria-hidden="true" />
      <span>Loading</span>
    </div>
  </div>
);

const THEME_STORAGE_KEY = 'vvd_theme';
const ABOUT_HASH = '#/about';
const WORK_TECH_HASH = '#/work/tech';
const WORK_VISUALS_HASH = '#/work/visuals';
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
const VALID_VISUALS_TABS: ReadonlySet<VisualsTab> = new Set([
  'cinema',
  'music',
  'books',
  'gallery',
  'bookmarks',
]);
const VALID_PHOTO_IDS: ReadonlySet<string> = new Set(ME_PHOTOS.map((p) => p.id));
const VALID_ALBUM_IDS: ReadonlySet<string> = new Set(
  PORTFOLIO_CONFIG.favoriteAlbums.map((a) => a.id)
);

interface AppRoute {
  aboutPage: boolean;
  workTech: boolean;
  workVisuals: boolean;
  visualsTab: VisualsTab;
  room: ArchiveRoomId | null;
  photoId: string | null;
  albumId: string | null;
  caseStudySlug: string | null;
  projectSlug: TopProjectSlug | null;
  writingPage: boolean;
  essayId: string | null;
}

const EMPTY_ROUTE: AppRoute = {
  aboutPage: false,
  workTech: false,
  workVisuals: false,
  visualsTab: 'cinema',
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

  if (clean === ABOUT_HASH || clean.startsWith(`${ABOUT_HASH}/`)) {
    return { ...EMPTY_ROUTE, aboutPage: true };
  }

  if (clean === WORK_TECH_HASH || clean.startsWith(`${WORK_TECH_HASH}/`)) {
    return { ...EMPTY_ROUTE, workTech: true };
  }

  if (clean === WORK_VISUALS_HASH || clean.startsWith(`${WORK_VISUALS_HASH}/`)) {
    const rest = clean
      .slice(WORK_VISUALS_HASH.length)
      .replace(/^\/+/, '')
      .split(/[?#]/)[0]
      .trim()
      .toLowerCase();
    const tab: VisualsTab = VALID_VISUALS_TABS.has(rest as VisualsTab)
      ? (rest as VisualsTab)
      : 'cinema';
    return { ...EMPTY_ROUTE, workVisuals: true, visualsTab: tab };
  }

  if (clean === WRITING_HASH_PREFIX || clean.startsWith(`${WRITING_HASH_PREFIX}/`)) {
    const rest = clean
      .slice(WRITING_HASH_PREFIX.length)
      .replace(/^\/+/, '')
      .split(/[?#]/)[0]
      .trim();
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
    const segments = rest
      .split('/')
      .filter(Boolean)
      .map((s) => {
        try {
          return decodeURIComponent(s);
        } catch {
          return s;
        }
      });
    const rawToken = segments[0]?.toLowerCase();
    const roomRaw = (rawToken === 'mess' ? 'grandstand' : segments[0]) as
      | ArchiveRoomId
      | undefined;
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
  if (route.aboutPage) return `${base}${ABOUT_HASH}`;
  if (route.workTech) return `${base}${WORK_TECH_HASH}`;
  if (route.workVisuals) {
    return route.visualsTab && route.visualsTab !== 'cinema'
      ? `${base}${WORK_VISUALS_HASH}/${route.visualsTab}`
      : `${base}${WORK_VISUALS_HASH}`;
  }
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

function getInitialTheme(): 'light' | 'dark' {
  // Default to obsidian dark theme matching index.html
  return getSavedManualTheme() ?? 'dark';
}

const HOME_SCROLL_SECTIONS = ['credo', 'experience', 'work', 'contact'] as const;

let activeScrollCancel: (() => void) | null = null;

function smoothScrollToY(targetY: number, duration = 640): void {
  if (typeof window === 'undefined') return;
  if (activeScrollCancel) {
    activeScrollCancel();
    activeScrollCancel = null;
  }

  const reduced =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const clampedTarget = Math.max(0, Math.min(targetY, maxScroll));
  const startY = window.scrollY;
  const delta = clampedTarget - startY;

  if (reduced || Math.abs(delta) < 4) {
    window.scrollTo({ top: clampedTarget, behavior: 'auto' });
    return;
  }

  const startTime = performance.now();
  let rafId = 0;
  let cancelled = false;

  const stop = () => {
    cancelled = true;
    if (rafId) window.cancelAnimationFrame(rafId);
    window.removeEventListener('wheel', stop);
    window.removeEventListener('touchstart', stop);
    window.removeEventListener('keydown', stopOnKey);
    if (activeScrollCancel === stop) activeScrollCancel = null;
  };
  const stopOnKey = (e: KeyboardEvent) => {
    if (
      e.key === 'ArrowDown' ||
      e.key === 'ArrowUp' ||
      e.key === 'PageDown' ||
      e.key === 'PageUp' ||
      e.key === ' '
    ) {
      stop();
    }
  };

  window.addEventListener('wheel', stop, { passive: true });
  window.addEventListener('touchstart', stop, { passive: true });
  window.addEventListener('keydown', stopOnKey);
  activeScrollCancel = stop;

  const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5);

  const step = (now: number) => {
    if (cancelled) return;
    const progress = Math.min(1, (now - startTime) / duration);
    window.scrollTo(0, startY + delta * easeOutQuint(progress));
    if (progress < 1) {
      rafId = window.requestAnimationFrame(step);
    } else {
      stop();
    }
  };

  rafId = window.requestAnimationFrame(step);
}

function scrollToSectionWithCue(sectionId: string): void {
  const el = document.getElementById(sectionId);
  if (!el) return;
  const topOffset = 64; // Matches fixed ArchivalNav height
  const targetY = el.getBoundingClientRect().top + window.scrollY - topOffset;
  smoothScrollToY(targetY, 680);

  el.classList.remove('section-arrival');
  void el.offsetWidth;
  el.classList.add('section-arrival');
  window.setTimeout(() => {
    el.classList.remove('section-arrival');
  }, 560);
}

export function App() {
  const {
    personal,
    about,
    interests,
    readingRoom,
    favoriteAlbums,
    bookmarks,
  } = PORTFOLIO_CONFIG;

  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const themeRef = useRef<'light' | 'dark'>(theme);
  useEffect(() => warmSiteImagesOnIdle(theme), [theme]);
  const themeTimerRef = useRef<number | null>(null);
  const hasManualThemeRef = useRef<boolean>(getSavedManualTheme() !== null);
  const [commandOpen, setCommandOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [navPulseId, setNavPulseId] = useState<number>(0);
  const activeSectionRef = useRef<string>('');
  const pendingScrollIdRef = useRef<string | null>(null);
  const pendingScrollTopRef = useRef<boolean>(false);

  // Warm secondary lazy route chunks in the background once the browser is idle
  useEffect(() => {
    const warmChunks = () => {
      void loadWritingPage();
      void loadProjectBlogPage();
      void loadCinemaCaseStudyPage();
      void loadCommandPalette();
    };
    type IdleWindow = Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const win = window as IdleWindow;
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(warmChunks, { timeout: 1800 });
      return () => {
        if (typeof win.cancelIdleCallback === 'function') win.cancelIdleCallback(id);
      };
    }
    const timer = window.setTimeout(warmChunks, 800);
    return () => window.clearTimeout(timer);
  }, []);

  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window === 'undefined' ? EMPTY_ROUTE : parseAppRoute(window.location.hash)
  );
  const routeRef = useRef<AppRoute>(route);
  useEffect(() => {
    routeRef.current = route;
  }, [route]);

  const savedPortfolioScrollRef = useRef<number | null>(null);
  const caseStudyFromRoomRef = useRef<ArchiveRoomId | null>(null);
  const returnToTechRef = useRef<boolean>(false);

  const activeRoom = route.room;
  const activePhotoId = route.photoId;
  const activeAlbumId = route.albumId;
  const activeCaseStudySlug = route.caseStudySlug;
  const activeProjectSlug = route.projectSlug;
  const activeWritingPage = route.writingPage;
  const activeEssayId = route.essayId;

  const activeProject = useMemo(
    () => (activeProjectSlug ? TOP_PROJECTS.find((p) => p.slug === activeProjectSlug) : undefined),
    [activeProjectSlug]
  );
  const activeNextProject = useMemo(() => {
    if (!activeProject) return undefined;
    const idx = TOP_PROJECTS.findIndex((p) => p.slug === activeProject.slug);
    return TOP_PROJECTS[(idx + 1) % TOP_PROJECTS.length];
  }, [activeProject]);

  const isDedicatedPage = Boolean(
    activeWritingPage ||
      activeCaseStudySlug === BOLLYWOOD_CASE_STUDY.slug ||
      activeProject
  );
  const isArchivePage = Boolean(route.aboutPage || route.workTech || route.workVisuals);
  const isHomeVisible = !isDedicatedPage && !isArchivePage;

  // Live GitHub metadata & README map for flagship repos
  const [liveRepos, setLiveRepos] = useState<Record<string, GithubRepoSnapshot>>({});
  const [copiedEmail, setCopiedEmail] = useState(false);

  const applyRoute = useCallback((next: AppRoute, options?: { replace?: boolean }) => {
    const prev = routeRef.current;
    const replace = options?.replace ?? false;
    const leavingHome =
      !prev.aboutPage &&
      !prev.workTech &&
      !prev.workVisuals &&
      !prev.room &&
      !prev.caseStudySlug &&
      !prev.projectSlug &&
      !prev.writingPage &&
      Boolean(
        next.aboutPage ||
          next.workTech ||
          next.workVisuals ||
          next.room ||
          next.caseStudySlug ||
          next.projectSlug ||
          next.writingPage
      );

    if (leavingHome) {
      savedPortfolioScrollRef.current = window.scrollY;
    }

    const nextUrl = getRouteUrl(next);
    if (replace) {
      window.history.replaceState(window.history.state, '', nextUrl);
    } else {
      window.history.pushState(window.history.state, '', nextUrl);
    }

    if (
      next.aboutPage ||
      next.workTech ||
      next.workVisuals ||
      next.projectSlug ||
      next.writingPage ||
      next.caseStudySlug
    ) {
      pendingScrollTopRef.current = true;
    }

    startTransition(() => {
      setRoute(next);
      setNavPulseId((n) => n + 1);
    });
  }, []);

  const goHome = useCallback(
    (scrollTargetId?: string) => {
      setCommandOpen(false);
      if (scrollTargetId) {
        pendingScrollIdRef.current = scrollTargetId;
      }
      applyRoute(EMPTY_ROUTE);
      if (!scrollTargetId) {
        window.requestAnimationFrame(() => {
          smoothScrollToY(0, 620);
        });
      }
    },
    [applyRoute]
  );

  // Execute pending scroll once the target route commits
  useLayoutEffect(() => {
    if (pendingScrollTopRef.current) {
      pendingScrollTopRef.current = false;
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
    if (!isHomeVisible) return;
    const targetId = pendingScrollIdRef.current;
    if (targetId) {
      pendingScrollIdRef.current = null;
      window.requestAnimationFrame(() => {
        scrollToSectionWithCue(targetId);
      });
    }
  }, [isHomeVisible, route]);

  const jumpToSection = useCallback(
    (id: string) => {
      setCommandOpen(false);
      setNavPulseId((n) => n + 1);
      if (!isHomeVisible) {
        goHome(id);
        return;
      }
      scrollToSectionWithCue(id);
    },
    [goHome, isHomeVisible]
  );

  const openAboutPage = useCallback(() => {
    setCommandOpen(false);
    applyRoute({ ...EMPTY_ROUTE, aboutPage: true });
  }, [applyRoute]);

  const openTechArchive = useCallback(() => {
    setCommandOpen(false);
    applyRoute({ ...EMPTY_ROUTE, workTech: true });
  }, [applyRoute]);

  const openVisualsArchive = useCallback(
    (tab: VisualsTab = 'cinema') => {
      setCommandOpen(false);
      applyRoute({ ...EMPTY_ROUTE, workVisuals: true, visualsTab: tab });
    },
    [applyRoute]
  );

  const changeVisualsTab = useCallback((tab: VisualsTab) => {
    const next: AppRoute = { ...EMPTY_ROUTE, workVisuals: true, visualsTab: tab };
    const nextUrl = getRouteUrl(next);
    window.history.replaceState(window.history.state, '', nextUrl);
    setRoute(next);
  }, []);

  const openRoom = useCallback(
    (room: ArchiveRoomId, replace?: boolean) => {
      setCommandOpen(false);
      const prev = routeRef.current;
      const shouldReplace = replace ?? (prev.room !== null && !prev.caseStudySlug);
      applyRoute({ ...EMPTY_ROUTE, room }, { replace: shouldReplace });
    },
    [applyRoute]
  );

  const openPhoto = useCallback(
    (photoId: string, replace = false) => {
      if (!VALID_PHOTO_IDS.has(photoId)) return;
      applyRoute({ ...EMPTY_ROUTE, room: 'rack', photoId }, { replace });
    },
    [applyRoute]
  );

  const openAlbum = useCallback(
    (albumId: string, replace = false) => {
      if (!VALID_ALBUM_IDS.has(albumId)) return;
      applyRoute({ ...EMPTY_ROUTE, room: 'listening', albumId }, { replace });
    },
    [applyRoute]
  );

  const stepBack = useCallback(() => {
    const current = routeRef.current;
    if (current.photoId) {
      applyRoute({ ...EMPTY_ROUTE, room: 'rack' }, { replace: true });
      return;
    }
    if (current.albumId) {
      applyRoute({ ...EMPTY_ROUTE, room: 'listening' }, { replace: true });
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
      setCommandOpen(false);
      applyRoute({ ...EMPTY_ROUTE, caseStudySlug: slug });
    },
    [applyRoute]
  );

  const closeCaseStudy = useCallback(() => {
    const fromRoom = caseStudyFromRoomRef.current;
    caseStudyFromRoomRef.current = null;
    if (fromRoom) {
      applyRoute({ ...EMPTY_ROUTE, room: fromRoom }, { replace: true });
    } else {
      applyRoute({ ...EMPTY_ROUTE, workVisuals: true, visualsTab: 'cinema' }, { replace: true });
    }
  }, [applyRoute]);

  const openProjectPage = useCallback(
    (slug: TopProjectSlug) => {
      returnToTechRef.current = routeRef.current.workTech;
      setCommandOpen(false);
      applyRoute({ ...EMPTY_ROUTE, projectSlug: slug });
    },
    [applyRoute]
  );

  const closeProjectPage = useCallback(() => {
    if (returnToTechRef.current) {
      returnToTechRef.current = false;
      applyRoute({ ...EMPTY_ROUTE, workTech: true }, { replace: true });
    } else {
      applyRoute(EMPTY_ROUTE, { replace: true });
    }
  }, [applyRoute]);

  const openWritingPage = useCallback(
    (essayId?: string) => {
      setCommandOpen(false);
      applyRoute({ ...EMPTY_ROUTE, writingPage: true, essayId: essayId ?? null });
    },
    [applyRoute]
  );

  const closeWritingPage = useCallback(() => {
    applyRoute({ ...EMPTY_ROUTE, workVisuals: true, visualsTab: 'books' }, { replace: true });
  }, [applyRoute]);

  // Fetch live metadata & README markdown for featured GitHub repos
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
      setRoute(parseAppRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashOrPop);
    window.addEventListener('popstate', onHashOrPop);
    return () => {
      window.removeEventListener('hashchange', onHashOrPop);
      window.removeEventListener('popstate', onHashOrPop);
    };
  }, []);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    const path = route.aboutPage
      ? '/about'
      : route.workTech
        ? '/work/tech'
        : route.workVisuals
          ? `/work/visuals/${route.visualsTab}`
          : activeWritingPage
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
    const title = route.aboutPage
      ? 'About — Vishvajeet Dhawale'
      : route.workTech
        ? 'Tech Archive — Vishvajeet Dhawale'
        : route.workVisuals
          ? 'Off the Rack — Vishvajeet Dhawale'
          : activeWritingPage
            ? 'How I Think, — Vishvajeet Dhawale'
            : activeCaseStudySlug
              ? `${BOLLYWOOD_CASE_STUDY.title} — Vishvajeet Dhawale`
              : activeProject
                ? `${activeProject.title} — Vishvajeet Dhawale`
                : 'Vishvajeet Dhawale — Portfolio';
    document.title = title;
    trackPageView(path, title);
  }, [
    activeCaseStudySlug,
    activeEssayId,
    activeProject,
    activeRoom,
    activeWritingPage,
    route.aboutPage,
    route.visualsTab,
    route.workTech,
    route.workVisuals,
  ]);

  // Sync theme class & colorScheme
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
      document.querySelectorAll('[data-theme-veil]').forEach((el) => el.remove());
      const veil = document.createElement('div');
      veil.setAttribute('aria-hidden', 'true');
      veil.setAttribute('data-theme-veil', 'true');
      veil.style.cssText = [
        'position:fixed',
        'inset:0',
        'z-index:9998',
        'pointer-events:none',
        `background:${prevTheme === 'dark' ? '#0e0e0d' : '#e1dcc3'}`,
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
                duration: 560,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {});

        transition.finished.catch(() => {});
        return;
      } catch {
        runGpuVeilFade();
        return;
      }
    }

    runGpuVeilFade();
  }, []);

  useEffect(() => {
    return () => {
      if (themeTimerRef.current !== null) {
        window.clearTimeout(themeTimerRef.current);
        themeTimerRef.current = null;
      }
    };
  }, []);

  // Scroll spy on home sections
  useEffect(() => {
    if (!isHomeVisible) return;
    let rafId = 0;

    const updateOnFrame = () => {
      rafId = 0;
      const triggerY = window.scrollY + 200;
      let current = '';
      if (window.scrollY > 220) {
        for (const id of HOME_SCROLL_SECTIONS) {
          const el = document.getElementById(id);
          if (el && el.offsetTop <= triggerY) {
            current = id;
          }
        }
      }
      if (current !== activeSectionRef.current) {
        activeSectionRef.current = current;
        setActiveSection(current);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateOnFrame);
    };

    updateOnFrame();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [isHomeVisible]);

  // Global Cmd/Ctrl + K shortcut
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

  const handleCopyEmail = useCallback(() => {
    navigator.clipboard?.writeText(personal.email).catch(() => {});
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  }, [personal.email]);

  const navActiveRoute: ArchivalNavRoute = route.aboutPage
    ? 'about'
    : route.workTech
      ? 'tech'
      : route.workVisuals
        ? 'visuals'
        : 'home';

  const commandItems = useMemo<CommandItem[]>(
    () => [
      { id: 'home', label: 'Home', group: 'Sections', hint: '#/', onSelect: () => goHome() },
      { id: 'about', label: 'About', group: 'Sections', hint: '#/about', onSelect: openAboutPage },
      { id: 'experience', label: 'Project Ledger', group: 'Sections', hint: '#experience', onSelect: () => jumpToSection('experience') },
      { id: 'tech-archive', label: 'Tech Archive (All Projects)', group: 'Sections', hint: '#/work/tech', onSelect: openTechArchive },
      { id: 'visuals-archive', label: 'Off the Rack', group: 'Sections', hint: '#/work/visuals', onSelect: () => openVisualsArchive('cinema') },
      { id: 'contact', label: 'Contact', group: 'Sections', hint: '#contact', onSelect: () => jumpToSection('contact') },
      ...TOP_PROJECTS.map((project) => ({
        id: `project-${project.slug}`,
        label: project.title,
        group: 'Projects' as const,
        hint: liveRepos[project.slug]?.language || project.primaryLanguage,
        onSelect: () => openProjectPage(project.slug),
      })),
      { id: 'room-cinema', label: 'Cinema & Letterboxd', group: 'Folders', hint: 'Off the Rack', onSelect: () => openVisualsArchive('cinema') },
      { id: 'room-music', label: 'Vinyl Crate & Playlists', group: 'Folders', hint: 'Off the Rack', onSelect: () => openVisualsArchive('music') },
      { id: 'room-books', label: 'Reading Shelf & Writing', group: 'Folders', hint: 'Off the Rack', onSelect: () => openVisualsArchive('books') },
      { id: 'room-bookmarks', label: 'Bookmarks & Saved Links', group: 'Folders', hint: 'Off the Rack', onSelect: () => openVisualsArchive('bookmarks') },
      { id: 'writing-page', label: 'Open How I Think, (Writing)', group: 'Folders', hint: '#/writing', onSelect: () => openWritingPage() },
      { id: 'cinema-case-study', label: 'Case Study: Bollywood Big-Budget Movies', group: 'Cinema', hint: '2024–2026', onSelect: () => openCaseStudy(BOLLYWOOD_CASE_STUDY.slug) },
      {
        id: 'theme',
        label: theme === 'dark' ? 'Switch to Archival Light Mode' : 'Switch to Obsidian Dark Mode',
        group: 'Actions',
        hint: 'Theme',
        onSelect: () => toggleTheme(),
      },
      { id: 'copy-email', label: 'Copy email address', group: 'Actions', hint: personal.email, onSelect: handleCopyEmail },
      { id: 'github', label: 'Open GitHub (@mivishvajeet)', group: 'Links', hint: 'github.com', onSelect: () => window.location.assign(personal.github) },
      { id: 'letterboxd', label: 'Open Letterboxd (@mivishvajeet)', group: 'Links', hint: 'letterboxd.com', onSelect: () => window.location.assign(personal.letterboxd) },
    ],
    [
      goHome,
      handleCopyEmail,
      jumpToSection,
      liveRepos,
      openAboutPage,
      openCaseStudy,
      openProjectPage,
      openTechArchive,
      openVisualsArchive,
      openWritingPage,
      personal.email,
      personal.github,
      personal.letterboxd,
      theme,
      toggleTheme,
    ]
  );

  return (
    <>
      <CursorLabel />
      {navPulseId > 0 && <div key={navPulseId} className="route-hairline" aria-hidden="true" />}

      {activeWritingPage ? (
        <Suspense fallback={<RouteFallback />}>
          <div key={`writing-${activeEssayId ?? 'index'}`} className="route-stage">
            <WritingPage
              initialEssayId={activeEssayId}
              theme={theme}
              onToggleTheme={toggleTheme}
              onBack={closeWritingPage}
              onSelectEssay={openWritingPage}
              onOpenCaseStudy={() => openCaseStudy(BOLLYWOOD_CASE_STUDY.slug)}
            />
          </div>
        </Suspense>
      ) : activeCaseStudySlug === BOLLYWOOD_CASE_STUDY.slug ? (
        <Suspense fallback={<RouteFallback />}>
          <div key={`case-${activeCaseStudySlug}`} className="route-stage">
            <CinemaCaseStudyPage
              study={BOLLYWOOD_CASE_STUDY}
              theme={theme}
              onToggleTheme={toggleTheme}
              onBack={closeCaseStudy}
              personal={personal}
            />
          </div>
        </Suspense>
      ) : activeProject && activeNextProject ? (
        <Suspense fallback={<RouteFallback />}>
          <div key={`project-${activeProject.slug}`} className="route-stage">
            <ProjectBlogPage
              project={activeProject}
              liveRepo={liveRepos[activeProject.slug]}
              nextProject={activeNextProject}
              theme={theme}
              onToggleTheme={toggleTheme}
              onBack={closeProjectPage}
              onOpenProject={openProjectPage}
            />
          </div>
        </Suspense>
      ) : (
        <div className="archival-paper-grain relative min-h-screen w-full overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent)] selection:text-[var(--accent-ink)]">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3 focus:py-2 focus:bg-[var(--accent)] focus:text-[var(--accent-ink)] focus:text-xs focus:font-sans focus:font-medium"
          >
            Skip to content
          </a>

          <ArchivalNav
            brandName="U good bruh?"
            activeRoute={navActiveRoute}
            activeSection={activeSection}
            activeVisualsTab={route.workVisuals ? route.visualsTab : ''}
            theme={theme}
            onGoHome={() => goHome()}
            onOpenAbout={openAboutPage}
            onJumpToSection={jumpToSection}
            onOpenTech={openTechArchive}
            onOpenVisuals={() => openVisualsArchive('cinema')}
            onOpenBookmarks={() => openVisualsArchive('bookmarks')}
            onOpenCommand={() => setCommandOpen(true)}
            onToggleTheme={toggleTheme}
          />

          <main id="main-content" className="relative z-[1]">
            {route.aboutPage ? (
              <div key="route-about" className="route-stage">
                <AboutPage
                  name={personal.name}
                  location={personal.location}
                  leadParagraphs={about.leadParagraphs}
                  paragraphs={about.paragraphs}
                  closingLine={about.closingLine}
                  onBack={() => goHome()}
                  onOpenWriting={() => openWritingPage()}
                  onOpenOffTheRack={() => openVisualsArchive('cinema')}
                />
                <footer className="relative z-10 w-full border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-7 px-5 sm:px-8 lg:px-10">
                  <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] tabular-nums">
                    <p>&copy; {personal.name} · {personal.location}</p>
                    <div className="flex flex-wrap items-center gap-5">
                      <nav aria-label="Footer navigation" className="flex items-center gap-5 font-serif-editorial text-[16px] normal-case tracking-normal text-[var(--text-primary)]">
                        <button type="button" onClick={() => goHome()} className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-[var(--accent)] transition-colors cursor-pointer">
                          Home
                        </button>
                        <button type="button" onClick={openTechArchive} className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-[var(--accent)] transition-colors cursor-pointer">
                          Tech
                        </button>
                        <button type="button" onClick={() => openVisualsArchive('cinema')} className="inline-flex min-h-[44px] sm:min-h-0 items-center hover:text-[var(--accent)] transition-colors cursor-pointer">
                          Off the Rack
                        </button>
                      </nav>
                      <button
                        type="button"
                        onClick={() => smoothScrollToY(0, 620)}
                        className="min-h-[40px] sm:min-h-0 rounded-full border border-[var(--border-subtle)] px-3.5 py-2 sm:px-3 sm:py-1 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                      >
                        Top &uarr;
                      </button>
                    </div>
                  </div>
                </footer>
              </div>
            ) : route.workTech ? (
              <div key="route-tech" className="route-stage">
                <TechArchivePage
                  liveRepos={liveRepos}
                  githubUsername={personal.githubUsername}
                  githubUrl={personal.github}
                  theme={theme}
                  name={personal.name}
                  location={personal.location}
                  onBack={() => goHome()}
                  onOpenProject={openProjectPage}
                  onOpenVisuals={() => openVisualsArchive('cinema')}
                  onOpenWriting={() => openWritingPage()}
                />
              </div>
            ) : route.workVisuals ? (
              <div key="route-visuals" className="route-stage">
                <VisualsArchivePage
                  initialTab={route.visualsTab}
                  theme={theme}
                  name={personal.name}
                  location={personal.location}
                  interests={interests}
                  albums={favoriteAlbums}
                  books={readingRoom.books}
                  bookmarks={bookmarks}
                  letterboxdUrl={personal.letterboxd}
                  onBack={() => goHome()}
                  onOpenTech={openTechArchive}
                  onOpenWritingPage={openWritingPage}
                  onOpenCaseStudy={openCaseStudy}
                  onChangeTab={changeVisualsTab}
                />
              </div>
            ) : (
              <div key="route-home" className="route-stage">
                <ArchivalHero name={personal.name} />

                <CredoSection
                  leadParagraphs={about.leadParagraphs}
                  closingLine={about.closingLine}
                />

                <CareerLedgerSection
                  onOpenProject={openProjectPage}
                  onOpenTechArchive={openTechArchive}
                />

                <AtlasDossierSection
                  techCount={TECH_ARCHIVE_ENTRIES.length}
                  visualsCount={ME_PHOTOS.filter((p) => p.kind !== 'video').length}
                  onOpenTech={openTechArchive}
                  onOpenVisuals={() => openVisualsArchive('cinema')}
                />

                {/* Quiet Reading Shelf Teaser — Grounds Atlas Plinth onto subtle hairline */}
                <section
                  aria-labelledby="shelf-teaser-heading"
                  className="relative z-30 w-full border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-20 md:px-12 md:py-24"
                >
                  <div className="mx-auto max-w-5xl space-y-8">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div className="space-y-4">
                        <div className="flex items-center gap-2.5">
                          <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                          <span className="font-sans text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-primary)]/60">
                            Library · Shelf
                          </span>
                        </div>
                        <h2
                          id="shelf-teaser-heading"
                          className="font-sans text-[36px] font-medium leading-[1.02] tracking-[-0.035em] text-[var(--text-primary)] sm:text-[46px]"
                        >
                          Reading{' '}
                          <span className="font-serif-editorial italic font-normal tracking-[-0.015em]">
                            Shelf
                          </span>
                        </h2>
                      </div>

                      <button
                        type="button"
                        onClick={() => openVisualsArchive('books')}
                        className="group inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-primary)]/70 hover:text-[var(--accent)] transition-colors cursor-pointer"
                      >
                        <span className="underline decoration-[var(--text-primary)]/25 underline-offset-4 group-hover:decoration-[var(--accent)]">
                          Books &amp; writing
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 px-4 sm:px-6 pt-5 pb-6 overflow-hidden">
                      <ReadingRoomShelf books={readingRoom.books} />
                    </div>
                  </div>
                </section>

                <ArchivalContactFooter
                  name={personal.name}
                  email={personal.email}
                  location={personal.location}
                  githubUrl={personal.github}
                  linkedinUrl={personal.linkedin}
                  letterboxdUrl={personal.letterboxd}
                  theme={theme}
                  copiedEmail={copiedEmail}
                  onCopyEmail={handleCopyEmail}
                  onGoHome={() => goHome()}
                  onJumpToSection={jumpToSection}
                  onOpenTech={openTechArchive}
                  onOpenVisuals={() => openVisualsArchive('cinema')}
                />

                {/* Direct #/folder/:room overlay support preserved */}
                {activeRoom && (
                  <Suspense fallback={null}>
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
                      soundEnabled={false}
                      onOpenCaseStudy={openCaseStudy}
                    />
                  </Suspense>
                )}
              </div>
            )}
          </main>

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
      )}
    </>
  );
}

export default App;
