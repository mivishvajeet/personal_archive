import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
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
  InterestItem,
  PORTFOLIO_CONFIG,
  ProjectItem,
} from './data/portfolioData';
import { WaveHeader } from './components/WaveHeader';
import { FrameGutters } from './components/FrameGutters';
import { CommandItem, CommandPalette } from './components/CommandPalette';
import { GitHubContributions } from './components/GitHubContributions';
import { StackIcon } from './components/StackIcon';
import { ReadingRoomShelf } from './components/ReadingRoomShelf';
import { EditorialFooter } from './components/EditorialFooter';
import { ProjectModal } from './components/ProjectModal';

const THEME_STORAGE_KEY = 'vvd_theme';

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
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage access errors
  }
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function getDelhiTimeLabel(): string {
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

const CuriosityMiniIcon: React.FC<{ id: InterestItem['id'] }> = ({ id }) => {
  const colorMap: Record<InterestItem['id'], string> = {
    cinema: 'text-[var(--accent-rose)]',
    music: 'text-[var(--accent-violet)]',
    books: 'text-[var(--accent-warm)]',
    philosophy: 'text-[var(--accent)]',
    football: 'text-[var(--accent-mint)]',
  };
  const cls = `w-4 h-4 shrink-0 ${colorMap[id]} transition-transform duration-200 group-hover:scale-110`;

  switch (id) {
    case 'cinema':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
          <path d="M3 9H21M8 5L6.5 9M14 5L12.5 9" stroke="currentColor" strokeWidth="1.5" />
          <path d="M10.5 12.2L14.5 14.3L10.5 16.4V12.2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case 'music':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M7.5 9.5C8.5 7.4 10.2 6.5 12 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'books':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <path
            d="M4 6.5C4 5.7 4.7 5 5.5 5H10.5C11.3 5 12 5.7 12 6.5V19C12 18.2 11.3 17.5 10.5 17.5H4V6.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M20 6.5C20 5.7 19.3 5 18.5 5H13.5C12.7 5 12 5.7 12 6.5V19C12 18.2 12.7 17.5 13.5 17.5H20V6.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'philosophy':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <path
            d="M17 4.5L19.5 7L9 17.5L5 18.5L6 14.5L17 4.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M5 20.5H19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'football':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={cls} aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
          <polygon
            points="12,8 15.5,10.6 14.2,14.8 9.8,14.8 8.5,10.6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};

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
  const [showDelhiTime, setShowDelhiTime] = useState(false);
  const [delhiTime, setDelhiTime] = useState(getDelhiTimeLabel);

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

  // Live ticking Delhi (IST) clock when hovered/focused/open
  useEffect(() => {
    if (!showDelhiTime) return;
    setDelhiTime(getDelhiTimeLabel());
    const id = window.setInterval(() => setDelhiTime(getDelhiTimeLabel()), 1000);
    return () => window.clearInterval(id);
  }, [showDelhiTime]);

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

  // Scroll-reveal observer for sections
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.reveal-section'));
    if (sections.length === 0) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined') {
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
  }, []);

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
      { id: 'about', label: 'Hello there !', group: 'Sections', hint: '#about', onSelect: () => jumpToSection('about') },
      { id: 'work', label: 'Work & Projects', group: 'Sections', hint: '#work', onSelect: () => jumpToSection('work') },
      { id: 'contributions', label: 'GitHub Contributions', group: 'Sections', hint: '#contributions', onSelect: () => jumpToSection('contributions') },
      { id: 'stack', label: 'Technology Stack', group: 'Sections', hint: '#stack', onSelect: () => jumpToSection('stack') },
      { id: 'interests', label: 'Curiosities', group: 'Sections', hint: '#interests', onSelect: () => jumpToSection('interests') },
      { id: 'reading-room', label: 'Reading Room (111 books)', group: 'Sections', hint: '#reading-room', onSelect: () => jumpToSection('reading-room') },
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
        id: 'goodreads',
        label: 'Open Goodreads (111 books)',
        group: 'Links',
        hint: 'goodreads.com',
        onSelect: () => window.location.assign(personal.goodreads),
      },
    ],
    [handleCopyEmail, jumpToSection, personal.email, personal.github, personal.goodreads, theme, toggleTheme]
  );

  const renderSocialIcon = (id: string) => {
    const cls = 'w-3.5 h-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-colors';
    if (id === 'github') return <Github className={cls} aria-hidden="true" />;
    if (id === 'linkedin') return <Linkedin className={cls} aria-hidden="true" />;
    if (id === 'goodreads') return <BookOpen className={cls} aria-hidden="true" />;
    return <Mail className={cls} aria-hidden="true" />;
  };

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

      {/* Compact Sticky Header aligned strictly to the 48rem (768px) center rail */}
      <header className="sticky top-0 z-30 w-full border-b border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-md no-print">
        <div className="mx-auto flex h-13 w-full max-w-[48rem] items-center justify-between gap-3 border-x border-[var(--border-subtle)] px-5 sm:px-6">
          <a
            href="#top"
            className="inline-flex items-center gap-1.5 text-sm font-medium tracking-tight text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors whitespace-nowrap"
          >
            <span className="font-serif-editorial text-lg leading-none">{personal.shortName}</span>
            <span className="font-mono-code text-[11px] text-[var(--text-muted)] hidden sm:inline">
              / {personal.location.toLowerCase()}
            </span>
          </a>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="px-2.5 py-1.5 rounded-[4px] font-mono-code text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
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
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden mx-auto max-w-[48rem] border-x border-t border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-3"
          >
            <div className="grid grid-cols-2 gap-1.5">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpToSection(item.id)}
                  className="min-h-[40px] px-3 py-2 rounded-[4px] text-left font-mono-code text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => jumpToSection('socials')}
                className="min-h-[40px] px-3 py-2 rounded-[4px] text-left font-mono-code text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
              >
                Socials
              </button>
            </div>
          </nav>
        )}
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
              {/* Row 1: Editorial Serif Name + Greeting Glyph + Interactive Location */}
              <div className="hero-reveal-1 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <h1 className="font-serif-editorial text-[28px] sm:text-[32px] leading-[1.1] text-[var(--text-primary)] tracking-[-0.01em]">
                  {personal.name}
                </h1>

                <span
                  className="hero-wave-pop inline-flex items-center justify-center text-[var(--accent-warm)]"
                  aria-hidden="true"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 3V21M3 12H21M5.6 5.6L18.4 18.4M18.4 5.6L5.6 18.4"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>

                <span className="text-[var(--text-faint)] select-none" aria-hidden="true">
                  ·
                </span>

                {/* Interactive India badge — hovering shows live Delhi time */}
                <span
                  className="relative inline-flex items-center"
                  onMouseEnter={() => setShowDelhiTime(true)}
                  onMouseLeave={() => setShowDelhiTime(false)}
                >
                  <button
                    type="button"
                    onFocus={() => setShowDelhiTime(true)}
                    onBlur={() => setShowDelhiTime(false)}
                    onClick={() => setShowDelhiTime((prev) => !prev)}
                    aria-label={`Location: ${personal.location}. Current Delhi time: ${delhiTime} IST`}
                    className="group inline-flex items-center gap-1.5 rounded-[4px] px-1.5 py-0.5 font-mono-code text-xs text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="text-[var(--accent-mint)] transition-transform duration-500 group-hover:rotate-180"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
                      <ellipse cx="12" cy="12" rx="4.2" ry="9" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M3.5 12H20.5" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                    <span>{personal.location}</span>
                  </button>

                  {/* Smooth hover tooltip displaying live Delhi time */}
                  <span
                    role="tooltip"
                    className={`pointer-events-none absolute left-0 sm:left-1/2 sm:-translate-x-1/2 bottom-full mb-1.5 z-20 inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono-code text-[11px] text-[var(--text-primary)] shadow-sm transition-all duration-200 ${
                      showDelhiTime
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-0 translate-y-1'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-mint)]" aria-hidden="true" />
                    <span>Delhi · {delhiTime} IST</span>
                  </span>
                </span>
              </div>

              {/* Row 2: Compact Expressive Headline with Inline Mini Data Glyph */}
              <p className="hero-reveal-2 font-display text-lg sm:text-[21px] font-semibold leading-[1.3] tracking-[-0.025em] text-[var(--text-primary)]">
                I build things, explore ideas{' '}
                <span
                  className="hero-sticker-pop inline-flex align-middle -mt-0.5 mx-0.5 h-[1.2em] w-[1.35em] items-center justify-center rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--accent-warm)]"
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
                <span className="text-[var(--text-primary)] underline decoration-dashed decoration-[var(--accent-warm)] underline-offset-4">
                  data engineering
                </span>
                , analytics, and software development—building practical pipelines, small web products, and keeping a quiet log of things worth remembering.
              </p>
            </div>
          </section>

          {/* ===============================================================
              2. HELLO THERE ! — Personal Journal Note (First Section After Hero)
             =============================================================== */}
          <section id="about" className="reveal-section scroll-mt-14" aria-labelledby="about-heading">
            <div className="ak-section-heading ak-section-heading-serif">
              <h2 id="about-heading" className="font-serif-editorial italic text-[25px] leading-8 font-medium">
                {about.heading}
              </h2>
            </div>

            <div className="px-5 sm:px-6 py-5 space-y-3 text-sm leading-[1.7] text-[var(--text-secondary)]">
              <div className="space-y-1">
                <p className="font-mono-code text-xs text-[var(--accent-warm)]">
                  {about.greeting}
                </p>
                <p className="font-display text-base font-medium text-[var(--text-primary)]">
                  {about.introLine}
                </p>
              </div>

              {about.leadParagraphs.map((para, idx) => (
                <p key={`lead-${idx}`}>{para}</p>
              ))}

              <div className="my-2 border-t border-dashed border-[var(--border-subtle)]" aria-hidden="true" />

              {about.paragraphs.map((para, idx) => (
                <p key={`body-${idx}`}>{para}</p>
              ))}
              <p className="pt-1 font-hand text-[22px] leading-snug text-[var(--accent-warm)]">
                {about.closingLine}
              </p>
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
                          ? 'bg-[var(--bg-secondary)] text-[var(--text-primary)] font-medium'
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
              {/* Featured Ongoing Venture Sub-Section: Building Akath Publications */}
              <a
                href={currentlyBuilding.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group block rounded-[6px] border border-dashed border-[var(--border-strong)] border-l-2 border-l-[var(--accent-warm)] bg-[var(--bg-surface)] px-4 py-3.5 hover:border-[var(--accent-warm)] transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 font-mono-code text-[11px]">
                      <span className="inline-flex items-center gap-1.5 text-[var(--accent-mint)]">
                        <span className="relative flex h-2 w-2" aria-hidden="true">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent-mint)] opacity-60" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--accent-mint)]" />
                        </span>
                        <span>{currentlyBuilding.label}</span>
                      </span>
                      <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
                      <span className="text-[var(--accent-warm)]">{currentlyBuilding.role}</span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-warm)] transition-colors">
                      {currentlyBuilding.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {currentlyBuilding.description}
                    </p>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 mt-0.5 shrink-0 text-[var(--text-faint)] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent-warm)]"
                    aria-hidden="true"
                  />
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
                      className="group inline-flex items-center gap-2.5 py-1 text-left cursor-pointer"
                    >
                      <span
                        className="inline-flex h-6 w-7 items-center justify-center rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-secondary)] text-[var(--text-primary)] -rotate-6 transition-transform duration-200 group-hover:rotate-0"
                        aria-hidden="true"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                          <path
                            d="M3 7.5C3 6.4 3.9 5.5 5 5.5H9.5L11.5 8H19C20.1 8 21 8.9 21 10V17.5C21 18.6 20.1 19.5 19 19.5H5C3.9 19.5 3 18.6 3 17.5V7.5Z"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>

                      <span className="relative inline-flex items-center px-2.5 py-0.5 -rotate-2 torn-paper-patch border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
                        <span
                          className="pointer-events-none absolute inset-0 torn-paper-dots opacity-20"
                          aria-hidden="true"
                        />
                        <span className="relative font-serif-editorial italic text-base leading-none text-[var(--text-primary)]">
                          {year}
                        </span>
                      </span>

                      <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
                        {yearProjects.length}
                      </span>

                      <ChevronDown
                        className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform duration-200 ${
                          isOpen ? 'rotate-0' : '-rotate-90'
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen && (
                      <ul className="space-y-0.5 pl-1">
                        {yearProjects.map((project, idx) => (
                          <li
                            key={project.id}
                            className="reveal-stagger"
                            style={{ '--stagger-delay': `${idx * 40}ms` } as React.CSSProperties}
                          >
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
                          </li>
                        ))}
                      </ul>
                    )}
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

                  {showEarlier && (
                    <ul className="mt-2 space-y-0.5 pl-1">
                      {earlierProjects.map((project) => (
                        <li key={project.id}>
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
                        </li>
                      ))}
                    </ul>
                  )}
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
              {filteredStack.map((group, gIdx) => {
                const indexColors = [
                  'text-[var(--accent)]',
                  'text-[var(--accent-mint)]',
                  'text-[var(--accent-warm)]',
                  'text-[var(--accent-violet)]',
                ];
                return (
                <div
                  key={group.index}
                  className="px-5 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-start gap-2.5 sm:gap-6"
                >
                  <div className="sm:w-52 shrink-0 flex items-baseline gap-2.5 pt-1">
                    <span className={`font-mono-code text-[11px] font-medium ${indexColors[gIdx % indexColors.length]}`}>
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
                        className={`inline-flex items-center gap-1.5 rounded-[6px] border border-dashed px-2.5 py-1 font-mono-code text-xs transition-colors ${
                          tech.level === 'hands-on'
                            ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-section-bar)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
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
                );
              })}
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
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedInterestId((prev) => (prev === item.id ? null : item.id))
                      }
                      className="group flex min-h-10 w-full items-center justify-between gap-3 py-2 text-left cursor-pointer"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <CuriosityMiniIcon id={item.id} />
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

                    {isExpanded && (
                      <div className="pb-3 pl-6.5 pr-2 space-y-1.5">
                        <p className="font-mono-code text-xs leading-relaxed text-[var(--text-secondary)]">
                          {item.detail}
                        </p>
                        {item.actionLabel && item.actionHref && (
                          <a
                            href={item.actionHref}
                            className="inline-flex items-center gap-1 font-mono-code text-[11px] text-[var(--accent)] hover:underline"
                          >
                            <span>{item.actionLabel}</span>
                            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* ===============================================================
              7. READING ROOM — Minimal Physical Bookshelf (Hover Shows Cover)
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
                Hover a spine · {readingRoom.totalCount} books
              </span>
            </div>

            <div className="px-4 sm:px-5 py-5">
              <ReadingRoomShelf
                books={readingRoom.books}
                totalCount={readingRoom.totalCount}
                goodreadsUrl={readingRoom.goodreadsUrl}
              />
            </div>
          </section>

          {/* ===============================================================
              8. BOOKMARKS — Links Only (Writing Removed)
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

            <div className="px-5 sm:px-6 py-4">
              <ul className="space-y-0.5">
                {bookmarks.map((bm) => (
                  <li key={bm.id}>
                    <a
                      href={bm.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex min-h-10 w-full items-center justify-between gap-3 rounded-[4px] px-2.5 py-2 hover:bg-[var(--bg-muted)] transition-colors"
                    >
                      <div className="flex min-w-0 flex-col sm:flex-row sm:items-baseline sm:gap-2.5">
                        <span className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors shrink-0">
                          {bm.title}
                        </span>
                        <span className="font-mono-code text-xs text-[var(--text-muted)] truncate">
                          {bm.description}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 shrink-0">
                        <span className="hidden sm:inline font-mono-code text-[11px] text-[var(--text-faint)]">
                          {bm.source}
                        </span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5 text-[var(--text-faint)] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                          aria-hidden="true"
                        />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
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
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}

export default App;
