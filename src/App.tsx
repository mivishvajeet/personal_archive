import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronDown,
  Command,
  Copy,
  Github,
  Linkedin,
  Mail,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  BookmarkKind,
  PORTFOLIO_CONFIG,
  ProjectItem,
} from './data/portfolioData';
import { BOLLYWOOD_CASE_STUDY } from './data/cinemaCaseStudies';
import { WaveHeader } from './components/WaveHeader';
import { FrameGutters } from './components/FrameGutters';
import { CommandItem, CommandPalette } from './components/CommandPalette';
import { GitHubContributions } from './components/GitHubContributions';
import { StackIcon } from './components/StackIcon';
import { ReadingRoomShelf } from './components/ReadingRoomShelf';
import { EditorialFooter } from './components/EditorialFooter';
import { ProjectModal } from './components/ProjectModal';
import { CinemaCaseStudyPage } from './components/CinemaCaseStudyPage';

const THEME_STORAGE_KEY = 'vvd_theme';
const CASE_STUDY_HASH_PREFIX = '#/cinema/';

function getCaseStudySlugFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const h = window.location.hash;
  if (h.startsWith(CASE_STUDY_HASH_PREFIX)) {
    const slug = h.slice(CASE_STUDY_HASH_PREFIX.length).split('#')[0].trim();
    return slug === BOLLYWOOD_CASE_STUDY.slug ? slug : null;
  }
  return null;
}

type WorkFilter = 'all' | 'data' | 'web';
type StackFilter = 'all' | 'hands-on' | 'exploring';

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'stack', label: 'Stack' },
  { id: 'reading-room', label: 'Reading' },
  { id: 'bookmarks', label: 'Bookmarks' },
];

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors
  }
  return 'dark';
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
    bookmarks,
  } = PORTFOLIO_CONFIG;

  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [showLocalTime, setShowLocalTime] = useState(false);
  const [indiaTime, setIndiaTime] = useState(getIndiaTimeLabel);
  const [dynamicGreeting, setDynamicGreeting] = useState(getDynamicTimeGreeting);
  const [navVisible, setNavVisible] = useState(true);
  const navVisibleRef = useRef(true);
  const lastScrollYRef = useRef(0);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [activeSection, setActiveSection] = useState<string>('about');
  const activeSectionRef = useRef<string>('about');
  const [aboutExpanded, setAboutExpanded] = useState(false);

  // Work filters & collapsible year folders
  const [workFilter, setWorkFilter] = useState<WorkFilter>('all');
  const [openYears, setOpenYears] = useState<Record<string, boolean>>({
    '2026': true,
  });
  const [showEarlier, setShowEarlier] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  // Socials copy email feedback
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Curiosities expandable detail
  const [expandedInterestId, setExpandedInterestId] = useState<string | null>(null);

  // Stack level filter
  const [stackFilter, setStackFilter] = useState<StackFilter>('all');

  // Bookmarks expand/collapse (exact akoder.xyz 4 -> View all behavior)
  const [showAllBookmarks, setShowAllBookmarks] = useState(false);

  // Hash-routed same-tab Cinema Case Study view + smooth scroll restoration
  const [activeCaseStudySlug, setActiveCaseStudySlug] = useState<string | null>(
    getCaseStudySlugFromHash
  );
  const savedPortfolioScrollRef = useRef<number | null>(null);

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

  const openCaseStudy = useCallback(
    (slug: string) => {
      savedPortfolioScrollRef.current = window.scrollY;
      setMobileMenuOpen(false);
      setCommandOpen(false);
      const nextHash = `${CASE_STUDY_HASH_PREFIX}${slug}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash);
      }
      runViewTransition(() => setActiveCaseStudySlug(slug));
    },
    [runViewTransition]
  );

  const closeCaseStudy = useCallback(() => {
    const restoreY = savedPortfolioScrollRef.current;
    if (window.location.hash.startsWith(CASE_STUDY_HASH_PREFIX)) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    runViewTransition(() => setActiveCaseStudySlug(null));
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (restoreY !== null) {
          window.scrollTo({ top: restoreY, behavior: 'instant' as ScrollBehavior });
        } else {
          const el = document.getElementById('interests');
          if (el) el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' });
        }
      });
    });
  }, [runViewTransition]);

  useEffect(() => {
    const onHashOrPop = () => {
      const nextSlug = getCaseStudySlugFromHash();
      runViewTransition(() => setActiveCaseStudySlug(nextSlug));
      if (!nextSlug && savedPortfolioScrollRef.current !== null) {
        const y = savedPortfolioScrollRef.current;
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
        });
      }
    };
    window.addEventListener('hashchange', onHashOrPop);
    window.addEventListener('popstate', onHashOrPop);
    return () => {
      window.removeEventListener('hashchange', onHashOrPop);
      window.removeEventListener('popstate', onHashOrPop);
    };
  }, [runViewTransition]);

  // Sync theme class + localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Smooth theme cross-fade toggle
  const toggleTheme = useCallback(() => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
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

  // Zero-jank rAF scroll handler: GPU progress bar via ref, state updates only on discrete changes
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    let rafId = 0;

    const updateOnFrame = () => {
      rafId = 0;
      const y = window.scrollY;
      const lastY = lastScrollYRef.current;

      let nextVisible = navVisibleRef.current;
      if (y <= 72) {
        nextVisible = true;
      } else if (y > lastY + 8) {
        nextVisible = false;
      } else if (y < lastY - 6) {
        nextVisible = true;
      }
      lastScrollYRef.current = y;

      if (nextVisible !== navVisibleRef.current) {
        navVisibleRef.current = nextVisible;
        setNavVisible(nextVisible);
        if (!nextVisible) setMobileMenuOpen(false);
      }

      if (progressBarRef.current) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }

      const triggerY = y + 140;
      let current = NAV_ITEMS[0].id;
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

  // Scroll-reveal observer for sections (re-syncs cleanly when returning from case study view)
  useEffect(() => {
    if (activeCaseStudySlug) return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.reveal-section'));
    if (sections.length === 0) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined' || savedPortfolioScrollRef.current !== null) {
      sections.forEach((s) => s.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
    );

    sections.forEach((s) => observer.observe(s));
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
      { id: 'interests', label: 'Curiosities', group: 'Sections', hint: '#interests', onSelect: () => jumpToSection('interests') },
      { id: 'reading-room', label: 'Reading Room', group: 'Sections', hint: '#reading-room', onSelect: () => jumpToSection('reading-room') },
      { id: 'bookmarks', label: 'Bookmarks', group: 'Sections', hint: '#bookmarks', onSelect: () => jumpToSection('bookmarks') },
      { id: 'socials', label: 'Socials', group: 'Sections', hint: '#socials', onSelect: () => jumpToSection('socials') },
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
      handleCopyEmail,
      jumpToSection,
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
        <svg
          width="18"
          height="18"
          viewBox="0 0 576 512"
          fill="currentColor"
          aria-hidden="true"
        >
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
    <div className="relative min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent)] selection:text-[var(--accent-ink)]">
      {/* Skip to content link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3 focus:py-2 focus:rounded-[6px] focus:bg-[var(--accent)] focus:text-[var(--accent-ink)] focus:text-xs focus:font-mono-code"
      >
        Skip to content
      </a>

      {/* Akoder XL Outer Dotted Gutters with Pointer Spotlight */}
      <FrameGutters />

      {/* Auto-Hide / Scroll-Up Reveal Header (hides when scrolling down, reveals when scrolling up) */}
      <header
        className={`sticky top-0 z-30 w-full border-b border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-md transition-transform duration-300 ease-out will-change-transform no-print ${
          navVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="relative mx-auto flex h-13 w-full max-w-[48rem] items-center justify-between gap-3 border-x border-[var(--border-subtle)] px-5 sm:px-6">
          <a
            href="#top"
            className="inline-flex items-center font-serif-editorial text-lg leading-none tracking-tight text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
          >
            {personal.shortName}
          </a>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={`relative px-2.5 py-1.5 rounded-[4px] font-mono-code text-xs transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-[var(--text-primary)] font-medium'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2.5 -bottom-[9px] h-[2px] rounded-full bg-[var(--accent)]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Akoder Beveled Utility Buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Open quick command palette"
              className="ak-util-btn inline-flex h-8 items-center gap-1.5 rounded-[6px] px-2.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 sm:hidden" aria-hidden="true" />
              <Command className="hidden sm:inline w-3 h-3" aria-hidden="true" />
              <span className="hidden sm:inline font-mono-code text-[11px]">K</span>
            </button>

            <a
              href={personal.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="ak-util-btn inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Github className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className="ak-util-btn inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="ak-util-btn md:hidden inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Menu className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Hairline GPU reading progress bar along bottom edge of header */}
          <div
            ref={progressBarRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-[var(--accent)] origin-left will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        {/* Smooth Accordion Mobile Drawer */}
        <div
          className={`ak-accordion md:hidden ${mobileMenuOpen ? '' : 'pointer-events-none'}`}
          data-open={mobileMenuOpen ? 'true' : 'false'}
          aria-hidden={!mobileMenuOpen}
        >
          <div className="ak-accordion-inner">
            <nav
              aria-label="Mobile navigation"
              className="mx-auto max-w-[48rem] border-x border-t border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-3"
            >
              <div className="grid grid-cols-2 gap-1.5">
                {NAV_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    tabIndex={mobileMenuOpen ? 0 : -1}
                    onClick={() => jumpToSection(item.id)}
                    className="min-h-[40px] px-3 py-2 rounded-[4px] text-left font-mono-code text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
                <button
                  type="button"
                  tabIndex={mobileMenuOpen ? 0 : -1}
                  onClick={() => jumpToSection('socials')}
                  className="min-h-[40px] px-3 py-2 rounded-[4px] text-left font-mono-code text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
                >
                  Socials
                </button>
              </div>
            </nav>
          </div>
        </div>
      </header>

      {/* Main 48rem (768px) Solid-Bordered Editorial Column */}
      <div className="relative z-10 mx-auto w-full max-w-[48rem] border-x border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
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
                  <h1 className="font-serif-editorial text-[23px] sm:text-[32px] leading-[1.1] text-[var(--text-primary)] tracking-[-0.01em] whitespace-nowrap">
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

              {/* Row 2: Compact Expressive Headline with Inline Mini Data Glyph */}
              <p className="hero-reveal-2 font-display text-lg sm:text-[21px] font-semibold leading-[1.3] tracking-[-0.025em] text-[var(--text-primary)]">
                I build things, explore ideas{' '}
                <span
                  className="hero-sticker-pop inline-flex align-middle -mt-0.5 mx-0.5 h-[1.2em] w-[1.35em] items-center justify-center rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--accent)]"
                  aria-hidden="true"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="4" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M7 12L10 9.5L13 11.5L17 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M9 20H15M12 17V20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </span>{' '}
                and occasionally make sense of data.
              </p>

              {/* Row 3: Concise 2-line Personal Intro */}
              <p className="hero-reveal-3 max-w-[60ch] text-sm leading-relaxed text-[var(--text-muted)]">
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
              <h2 id="about-heading" className="font-serif-editorial italic text-[25px] leading-8 font-medium">
                {about.heading}
              </h2>
            </div>

            <div className="px-5 sm:px-6 py-5 space-y-3 text-sm leading-[1.7] text-[var(--text-secondary)]">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <p className="font-mono-code text-xs font-medium text-[var(--accent)]">
                  {dynamicGreeting}
                </p>
                <p className="font-display text-base font-medium text-[var(--text-primary)]">
                  {about.introLine}
                </p>
              </div>

              {about.leadParagraphs.map((para, idx) => (
                <p key={`lead-${idx}`}>{para}</p>
              ))}

              <div
                className="ak-accordion"
                data-open={aboutExpanded ? 'true' : 'false'}
                aria-hidden={!aboutExpanded}
              >
                <div className="ak-accordion-inner">
                  <div className="pt-2 space-y-3 border-t border-dashed border-[var(--border-subtle)]">
                    {about.paragraphs.map((para, idx) => (
                      <p key={`body-${idx}`}>{para}</p>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                <p className="font-hand text-[22px] leading-snug text-[var(--accent-warm)]">
                  {about.closingLine}
                </p>
                <button
                  type="button"
                  aria-expanded={aboutExpanded}
                  onClick={() => setAboutExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono-code text-[11px] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                >
                  <span>{aboutExpanded ? 'Show less' : 'Read more'}</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-200 ${
                      aboutExpanded ? 'rotate-180' : 'rotate-0'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </section>

          {/* ===============================================================
              3. WORK — Starts Right After "Hello there !" (Verified 2026 Years)
             =============================================================== */}
          <section id="work" className="reveal-section scroll-mt-14" aria-labelledby="work-heading">
            <div className="ak-section-heading flex flex-wrap items-center justify-between gap-2">
              <h2 id="work-heading" className="text-xl font-medium">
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
              {/* Featured Ongoing Venture Sub-Section: Editorial Status Header + Crisp Display Card */}
              <a
                href={currentlyBuilding.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block overflow-hidden rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-all duration-200 hover:border-[var(--border-strong)]"
              >
                <div className="flex items-center justify-between gap-3 border-b border-dashed border-[var(--border-subtle)] bg-[var(--bg-section-bar)] px-4 py-2">
                  <div className="flex flex-wrap items-center gap-2 font-mono-code text-[10.5px]">
                    <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-mint)] opacity-55" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent-mint)]" />
                    </span>
                    <span className="uppercase tracking-[0.1em] font-medium text-[var(--accent-mint)]">
                      {currentlyBuilding.label}
                    </span>
                    <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
                    <span className="text-[var(--text-muted)]">{currentlyBuilding.role}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono-code text-[10.5px] text-[var(--text-faint)] group-hover:text-[var(--accent)] transition-colors shrink-0">
                    <span className="hidden sm:inline">Visit</span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>

                <div className="border-l-2 border-l-[var(--accent-mint)]/75 px-4 py-3.5 space-y-1.5">
                  <h3 className="font-serif-editorial text-[22px] leading-tight tracking-[-0.01em] text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                    {currentlyBuilding.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-[var(--text-secondary)] max-w-[58ch]">
                    {currentlyBuilding.description}
                  </p>
                </div>
              </a>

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

                      <span className="font-serif-editorial text-[21px] leading-none tracking-[-0.01em] text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors tabular-nums">
                        {year}
                      </span>

                      <span
                        className="flex-1 border-t border-dashed border-[var(--border-subtle)]"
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
                              <div className="group flex items-start justify-between gap-2 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] transition-colors mb-2">
                                <button
                                  type="button"
                                  onClick={() => setSelectedProject(project)}
                                  className="flex flex-1 min-w-0 flex-col gap-2 px-3.5 py-3 text-left cursor-pointer"
                                >
                                  <div className="flex items-center justify-between gap-2 w-full">
                                    <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                      <span className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors shrink-0">
                                        {project.title}
                                      </span>
                                      <span className="font-mono-code text-[11px] font-medium text-[var(--accent)]">
                                        Flagship
                                      </span>
                                      <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
                                      <span className="font-mono-code text-xs text-[var(--text-muted)]">
                                        {project.subtitle}
                                      </span>
                                    </div>
                                    <ArrowUpRight
                                      className="w-3.5 h-3.5 shrink-0 text-[var(--text-faint)] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                                      aria-hidden="true"
                                    />
                                  </div>
                                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                                    {project.description}
                                  </p>

                                  {/* Compact Monochrome Data-Flow Pipeline Schematic */}
                                  {project.pipelineSteps && project.pipelineSteps.length > 0 && (
                                    <div
                                      className="flex flex-wrap items-center gap-1.5 pt-0.5 font-mono-code text-[10px]"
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
                                </button>

                                {project.githubUrl && (
                                  <a
                                    href={project.githubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`Open ${project.title} on GitHub`}
                                    className="mr-1.5 mt-2.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] text-[var(--text-faint)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
                                  >
                                    <Github className="w-3.5 h-3.5" aria-hidden="true" />
                                  </a>
                                )}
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
                <div className="pt-2 border-t border-dashed border-[var(--border-subtle)]">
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
              <h2 id="contributions-heading" className="text-xl font-medium">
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
          <section id="stack" className="reveal-section scroll-mt-14" aria-labelledby="stack-heading">
            <div className="ak-section-heading flex flex-wrap items-center justify-between gap-2">
              <h2 id="stack-heading" className="text-xl font-medium">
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

            <div className="divide-y divide-dashed divide-[var(--border-subtle)]">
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
              6. CURIOSITIES — Minimal Compact Expandable Rows
             =============================================================== */}
          <section id="interests" className="reveal-section scroll-mt-14" aria-labelledby="interests-heading">
            <div className="ak-section-heading flex items-center justify-between gap-3">
              <h2 id="interests-heading" className="text-xl font-medium">
                Curiosities
              </h2>
              <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
                Off the clock
              </span>
            </div>

            <div className="px-5 sm:px-6 py-3 divide-y divide-dashed divide-[var(--border-subtle)]">
              {interests.map((item) => {
                const isExpanded = expandedInterestId === item.id;
                return (
                  <div key={item.id}>
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedInterestId((prev) => (prev === item.id ? null : item.id))
                        }
                        className="group flex min-h-10 flex-1 min-w-0 items-center justify-between gap-3 py-2 text-left cursor-pointer"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-[var(--bg-secondary)] text-[14px] leading-none transition-transform duration-200 group-hover:scale-110"
                            aria-hidden="true"
                          >
                            {item.emoji}
                          </span>
                          <span className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors shrink-0">
                            {item.title}
                          </span>
                          <span className="font-mono-code text-xs text-[var(--text-muted)] truncate">
                            {item.description}
                          </span>
                        </div>
                        <ChevronDown
                          className={`w-3.5 h-3.5 shrink-0 text-[var(--text-faint)] transition-transform duration-200 ${
                            isExpanded ? 'rotate-180 text-[var(--accent)]' : 'rotate-0'
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {item.actionExternal && item.actionLabel && item.actionHref && (
                        <a
                          href={item.actionHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 font-mono-code text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
                        >
                          <span>{item.actionLabel}</span>
                          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    <div
                      className={`ak-accordion ${isExpanded ? '' : 'pointer-events-none'}`}
                      data-open={isExpanded ? 'true' : 'false'}
                      aria-hidden={!isExpanded}
                    >
                      <div className="ak-accordion-inner">
                        <div className="pb-4 pl-8.5 pr-1 space-y-3">
                          <p className="font-mono-code text-xs leading-relaxed text-[var(--text-secondary)]">
                            {item.detail}
                          </p>
                          {item.highlights && item.highlights.length > 0 && (
                            <p className="font-mono-code text-[11px] text-[var(--text-muted)]">
                              {item.highlightsLabel && (
                                <span className="text-[var(--accent)]">{item.highlightsLabel}: </span>
                              )}
                              {item.highlights.join(' · ')}
                            </p>
                          )}

                          {/* Clean Editorial Case Study Card Revealed Inside Expanded Cinema */}
                          {item.id === 'cinema' && (
                            <a
                              href={`${CASE_STUDY_HASH_PREFIX}${BOLLYWOOD_CASE_STUDY.slug}`}
                              tabIndex={isExpanded ? 0 : -1}
                              onClick={(e) => {
                                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                                  return;
                                }
                                e.preventDefault();
                                openCaseStudy(BOLLYWOOD_CASE_STUDY.slug);
                              }}
                              className="group block rounded-[6px] border border-[var(--border-subtle)] border-l-2 border-l-[var(--accent)] bg-[var(--bg-surface)] px-4 py-3.5 transition-all duration-200 hover:border-[var(--border-strong)] hover:border-l-[var(--accent)]"
                            >
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono-code text-[10px] uppercase tracking-[0.11em]">
                                <span className="font-medium text-[var(--accent)]">Case Study</span>
                                <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
                                <span className="text-[var(--text-muted)]">
                                  {BOLLYWOOD_CASE_STUDY.timeframe}
                                </span>
                                <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
                                <span className="text-[var(--text-muted)]">
                                  {BOLLYWOOD_CASE_STUDY.readTime}
                                </span>
                              </div>

                              <h4 className="mt-1.5 font-serif-editorial text-[19px] sm:text-[20px] leading-[1.26] text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                                {BOLLYWOOD_CASE_STUDY.title}
                              </h4>

                              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                                {BOLLYWOOD_CASE_STUDY.subtitle}
                              </p>

                              <div className="mt-3 pt-2.5 border-t border-dashed border-[var(--border-subtle)] flex items-center justify-between gap-2 font-mono-code text-[11px]">
                                <span className="text-[var(--text-faint)]">
                                  {BOLLYWOOD_CASE_STUDY.boxOfficeRows.length} films · {BOLLYWOOD_CASE_STUDY.references.length} sources
                                </span>
                                <span className="inline-flex items-center gap-1 text-[var(--text-secondary)] group-hover:text-[var(--accent)] transition-colors">
                                  <span>Read case study</span>
                                  <ArrowRight
                                    className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                                    aria-hidden="true"
                                  />
                                </span>
                              </div>
                            </a>
                          )}

                          {item.actionLabel && item.actionHref && (
                            <a
                              href={item.actionHref}
                              target={item.actionExternal ? '_blank' : undefined}
                              rel={item.actionExternal ? 'noopener noreferrer' : undefined}
                              tabIndex={isExpanded ? 0 : -1}
                              className="inline-flex items-center gap-1 font-mono-code text-[11px] text-[var(--accent)] hover:underline"
                            >
                              <span>{item.actionLabel}</span>
                              <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ===============================================================
              7. READING ROOM — 3D Interactive Rotating Bookshelf
             =============================================================== */}
          <section
            id="reading-room"
            className="reveal-section scroll-mt-14"
            aria-labelledby="reading-heading"
          >
            <div className="ak-section-heading flex items-center justify-between gap-3">
              <h2 id="reading-heading" className="text-xl font-medium">
                {readingRoom.heading}
              </h2>
              <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
                Drag or click · {readingRoom.books.length} books
              </span>
            </div>

            <div className="px-4 sm:px-5 py-5">
              <ReadingRoomShelf books={readingRoom.books} />
            </div>
          </section>

          {/* ===============================================================
              8. BOOKMARKS — Exact akoder.xyz 2-Column Blueprint Card Grid
             =============================================================== */}
          <section
            id="bookmarks"
            className="reveal-section scroll-mt-14"
            aria-labelledby="bookmarks-heading"
          >
            <div className="ak-section-heading flex items-center justify-between gap-3">
              <h2 id="bookmarks-heading" className="text-xl font-medium">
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
              9. SOCIALS — Ultra-Minimal Compact Inline Strip
             =============================================================== */}
          <section id="socials" className="reveal-section scroll-mt-14" aria-labelledby="socials-heading">
            <div className="ak-section-heading flex items-center justify-between gap-3">
              <h2 id="socials-heading" className="text-xl font-medium">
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
