import React, { useEffect, useState } from 'react';
import { Github, Linkedin, Mail, Menu, Search, Volume2, VolumeX, X } from 'lucide-react';

export interface SiteNavItem {
  id: string;
  label: string;
  accent?: boolean;
}

interface SiteNavbarProps {
  brandName: string;
  items: SiteNavItem[];
  activeSection: string;
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  mobileMenuOpen: boolean;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  onToggleSound: () => void;
  onToggleMobileMenu: () => void;
  onCloseMobileMenu: () => void;
  onOpenCommand: () => void;
  onToggleTheme: (origin?: { x: number; y: number }) => void;
  onJumpToSection: (id: string) => void;
  paused?: boolean;
}

/** Soft mechanical switch click (respects global sound toggle) */
function playSwitchTick(enabled: boolean): void {
  if (!enabled) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.04);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.036, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 150);
  } catch {
    // Ignore audio context restrictions
  }
}

function getShortIstTime(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
      .format(new Date())
      .toLowerCase()
      .replace(/\s+/g, '');
  } catch {
    return 'ist';
  }
}

/** Rotating crescent-moon / sun-disk icon */
const ThemeMoonDot: React.FC<{ isDark: boolean }> = ({ isDark }) => (
  <span
    aria-hidden="true"
    className={`block size-[11px] rounded-full transition-[box-shadow,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
      isDark
        ? 'rotate-0 shadow-[inset_0_0_0_6px_currentColor]'
        : '-rotate-20 shadow-[inset_-3.5px_-2px_0_0_currentColor]'
    }`}
  />
);

/** Minimal sculpted bold non-italic Vishvajeet wordmark logo */
const BrandLogo: React.FC<{ name: string; compact?: boolean }> = ({ name, compact = false }) => (
  <span
    className={`vishvajeet-logo-wrap font-sans not-italic font-extrabold tracking-[-0.052em] leading-none select-none transition-opacity duration-200 hover:opacity-80 ${
      compact ? 'text-[17.5px] min-[390px]:text-[19px]' : 'text-[22px]'
    }`}
  >
    <span aria-hidden="true" className="vishvajeet-logo-shadow">
      {name}
    </span>
    <span className="vishvajeet-logo-face">
      {name}
    </span>
  </span>
);

const NAV_CURSOR_META: Record<string, { label: string; icon: string }> = {
  work: { label: "Everything I've built", icon: 'work' },
  stack: { label: 'Tools I work with', icon: 'stack' },
  folders: { label: 'Four archive rooms', icon: 'folder' },
  bookmarks: { label: 'Links worth keeping', icon: 'links' },
  writing: { label: 'How I think & write', icon: 'notes' },
  about: { label: 'A little about me', icon: 'user' },
  socials: { label: 'Say hello', icon: 'mail' },
};

export const SiteNavbar: React.FC<SiteNavbarProps> = ({
  brandName,
  items,
  activeSection,
  theme,
  soundEnabled,
  mobileMenuOpen,
  email,
  githubUrl,
  linkedinUrl,
  onToggleSound,
  onToggleMobileMenu,
  onCloseMobileMenu,
  onOpenCommand,
  onToggleTheme,
  onJumpToSection,
  paused = false,
}) => {
  const [localTime, setLocalTime] = useState<string>(getShortIstTime);
  const [scrolled, setScrolled] = useState(false);
  const isDark = theme === 'dark';

  // Refresh clock once every 30s (lightweight, calm)
  useEffect(() => {
    if (paused) return;
    setLocalTime(getShortIstTime());
    const id = window.setInterval(() => setLocalTime(getShortIstTime()), 30_000);
    return () => window.clearInterval(id);
  }, [paused]);

  // Track scroll so mobile header stays transparent over the hero spotlight and softly frosted when scrolling
  useEffect(() => {
    if (paused) return;
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [paused]);

  // Close mobile menu on Escape
  useEffect(() => {
    if (!mobileMenuOpen || paused) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobileMenu();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen, onCloseMobileMenu, paused]);

  const handleThemeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    playSwitchTick(soundEnabled);
    const rect = e.currentTarget.getBoundingClientRect();
    onToggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  const handleSoundClick = () => {
    if (!soundEnabled) playSwitchTick(true);
    onToggleSound();
  };

  const handleBrandClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onCloseMobileMenu();
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    window.scrollTo(0, 0);
    window.location.reload();
  };

  return (
    <>
      {/* =================================================================
          1. DESKTOP FIXED LEFT RAIL (minimal sidebar, xl+)
         ================================================================= */}
      <aside
        aria-label="Site navigation"
        className="fixed top-0 left-[max(0px,calc((100vw-1400px)/2))] z-30 hidden xl:flex h-dvh w-[208px] 2xl:w-[236px] flex-col bg-transparent pl-6 pr-4 2xl:pl-8 2xl:pr-5 pt-7 pb-9 no-print"
      >
        <a
          href="#top"
          data-cursor="Home"
          data-cursor-icon="home"
          aria-label={`${brandName} — Home`}
          onClick={handleBrandClick}
          className="w-fit whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] rounded-[8px]"
        >
          <BrandLogo name={brandName} />
        </a>

        <nav aria-label="Sections" className="mt-20">
          <ul className="flex flex-col gap-3.5 text-[15px] leading-[1.4]">
            {items.map((item) => {
              const isActive = activeSection === item.id;
              const meta = NAV_CURSOR_META[item.id];
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    data-cursor={meta?.label ?? item.label}
                    data-cursor-icon={meta?.icon ?? 'spark'}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onJumpToSection(item.id);
                    }}
                    className={`sidebar-nav-link group/nav flex w-fit items-center hover:text-[var(--text-primary)] ${
                      isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    <span className="grid">
                      <span
                        className={`col-start-1 row-start-1 transition-[font-weight] duration-200 ${
                          isActive ? 'font-medium' : 'font-normal'
                        }`}
                      >
                        {item.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className="invisible col-start-1 row-start-1 font-medium"
                      >
                        {item.label}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`ml-2.5 size-1.5 rounded-full bg-[var(--accent)] shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_18%,transparent)] transition-opacity duration-300 ${
                        isActive ? 'opacity-100' : 'opacity-0 group-hover/nav:opacity-40'
                      }`}
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Bottom anchored personal note, links & live local clock */}
        <div className="mt-auto flex flex-col gap-7">
          <div className="flex flex-col gap-3.5">
            <a
              href={`mailto:${email}`}
              data-cursor="Say hello"
              data-cursor-icon="mail"
              className="group flex w-fit -rotate-3 flex-col font-serif-editorial italic leading-none text-[var(--text-muted)]"
            >
              <span className="ml-[26px] text-[18px]">say hi</span>
              <span className="border-b border-[var(--border-strong)] pr-2 pb-0.5 text-[15px] transition-colors group-hover:border-[var(--text-primary)] group-hover:text-[var(--text-primary)]">
                {email}
              </span>
            </a>

            <ul className="-ml-1 flex items-center gap-0.5">
              <li>
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="GitHub"
                  data-cursor-icon="external"
                  aria-label="GitHub (opens in a new tab)"
                  className="flex size-7 items-center justify-center text-[var(--text-faint)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <Github className="size-3.5" strokeWidth={1.6} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="LinkedIn"
                  data-cursor-icon="external"
                  aria-label="LinkedIn (opens in a new tab)"
                  className="flex size-7 items-center justify-center text-[var(--text-faint)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <Linkedin className="size-3.5" strokeWidth={1.6} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${email}`}
                  data-cursor="Write an email"
                  data-cursor-icon="mail"
                  aria-label="Email"
                  className="flex size-7 items-center justify-center text-[var(--text-faint)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <Mail className="size-3.5" strokeWidth={1.6} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          <span className="flex items-center gap-1.5 whitespace-nowrap text-[12px] text-[var(--text-muted)] tabular-nums">
            <svg
              width="13"
              height="13"
              viewBox="0 0 13 13"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              aria-hidden="true"
            >
              <circle cx="6.5" cy="6.5" r="5.6" />
              <path d="M6.5 3.2v3.3h2.3" strokeLinecap="round" />
            </svg>
            <span>{localTime} in nanded</span>
          </span>
        </div>
      </aside>

      {/* =================================================================
          2. DESKTOP TOP-RIGHT UTILITY ICONS (ultra-minimal borderless)
         ================================================================= */}
      <div className="fixed top-[20px] right-[max(24px,calc((100vw-1400px)/2+32px))] z-[45] hidden xl:flex items-center gap-1 no-print">
        <button
          type="button"
          onClick={onOpenCommand}
          aria-label="Open command palette (Cmd+K)"
          title="Search (⌘K)"
          className="inline-flex size-7 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
        >
          <Search className="size-[13px]" strokeWidth={1.6} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleSoundClick}
          aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
          aria-pressed={soundEnabled}
          title={soundEnabled ? 'Sound on' : 'Sound off'}
          className="inline-flex size-7 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
        >
          {soundEnabled ? (
            <Volume2 className="size-[13px]" strokeWidth={1.6} aria-hidden="true" />
          ) : (
            <VolumeX className="size-[13px]" strokeWidth={1.6} aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={handleThemeClick}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-pressed={isDark}
          title={isDark ? 'Light theme' : 'Dark theme'}
          className="inline-flex size-7 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
        >
          <ThemeMoonDot isDark={isDark} />
        </button>
      </div>

      {/* =================================================================
          3. TABLET & MOBILE MINIMAL HEADER (< xl, clears centered Dot Pill)
         ================================================================= */}
      <header
        className={`fixed top-0 inset-x-0 z-[45] flex xl:hidden h-[52px] w-full items-center justify-between px-4 sm:px-6 transition-[background-color,backdrop-filter] duration-300 no-print ${
          mobileMenuOpen
            ? 'bg-[var(--bg-canvas)]'
            : scrolled
              ? 'bg-[var(--bg-canvas)]/88 backdrop-blur-md'
              : 'bg-transparent'
        }`}
      >
        <a
          href="#top"
          aria-label={`${brandName} — Home`}
          onClick={handleBrandClick}
          className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)] rounded-[8px]"
        >
          <BrandLogo name={brandName} compact />
        </a>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={handleThemeClick}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex size-8 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer touch-manipulation"
          >
            <ThemeMoonDot isDark={isDark} />
          </button>

          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex size-8 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer touch-manipulation"
          >
            {mobileMenuOpen ? (
              <X className="size-4" strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Menu className="size-4" strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Full-Height Minimal Menu Drawer */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-40 xl:hidden flex flex-col justify-between bg-[var(--bg-canvas)] px-6 pt-24 pb-10 no-print"
        >
          <nav aria-label="Mobile sections">
            <ul className="flex flex-col gap-4 text-[26px] tracking-[-0.02em]">
              {items.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onJumpToSection(item.id)}
                      className={`flex items-center gap-3 text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'font-medium text-[var(--text-primary)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          className="size-1.5 rounded-full bg-[var(--accent)]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-end justify-between gap-4 pt-6">
            <div className="flex flex-col gap-1.5 text-[12px] text-[var(--text-muted)] tabular-nums">
              <a
                href={`mailto:${email}`}
                className="font-serif-editorial italic text-[20px] leading-none text-[var(--text-primary)]"
              >
                {email}
              </a>
              <span>{localTime} in nanded</span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  onCloseMobileMenu();
                  onOpenCommand();
                }}
                aria-label="Open command palette"
                className="inline-flex size-9 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Search className="size-4" strokeWidth={1.6} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleSoundClick}
                aria-label={soundEnabled ? 'Turn sound off' : 'Turn sound on'}
                className="inline-flex size-9 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="size-4" strokeWidth={1.6} aria-hidden="true" />
                ) : (
                  <VolumeX className="size-4" strokeWidth={1.6} aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={handleThemeClick}
                aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                className="inline-flex size-9 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
              >
                <ThemeMoonDot isDark={isDark} />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
