import React, { useEffect, useRef } from 'react';

export interface AkoderNavItem {
  id: string;
  label: string;
  accent?: boolean;
}

interface AkoderNavbarProps {
  brandName: string;
  items: AkoderNavItem[];
  activeSection: string;
  theme: 'light' | 'dark';
  mobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onCloseMobileMenu: () => void;
  onOpenCommand: () => void;
  onToggleTheme: () => void;
  onJumpToSection: (id: string) => void;
}

/** Soft mechanical switch click (inspired by akoder.xyz's theme switch audio) */
function playSwitchTick(): void {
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
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.045);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 150);
  } catch {
    // Ignore audio context restrictions
  }
}

/** Hand-crafted mini-sticker icons rendered inside each split-tab's right square tile */
const NavTileSticker: React.FC<{ id: string }> = ({ id }) => {
  switch (id) {
    case 'work':
      // Mini terminal / pipeline window sticker
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <rect
            x="3"
            y="4.5"
            width="18"
            height="15"
            rx="3"
            fill="currentColor"
            fillOpacity="0.12"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path d="M3.5 9h17" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M7.5 13l2.2 1.8-2.2 1.8M11.8 16.4h4.2"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'stack':
      // Mini layered systems / stack sticker
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <path
            d="M12 4L4 8.2L12 12.4L20 8.2L12 4Z"
            fill="currentColor"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M4 12.2L12 16.4L20 12.2"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M4 16L12 20.2L20 16"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'reading-room':
      // Mini open book sticker
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <path
            d="M12 6.5C10.2 5.2 7.4 4.8 4.5 5.4V17.4C7.4 16.8 10.2 17.2 12 18.5C13.8 17.2 16.6 16.8 19.5 17.4V5.4C16.6 4.8 13.8 5.2 12 6.5Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M12 6.5V18.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'bookmarks':
      // Mini bookmark ribbon sticker
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <path
            d="M6.5 4.8C6.5 4.08 7.08 3.5 7.8 3.5H16.2C16.92 3.5 17.5 4.08 17.5 4.8V20L12 16.3L6.5 20V4.8Z"
            fill="currentColor"
            fillOpacity="0.15"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M9.5 8.5H14.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    default:
      // Mini compass / dot sticker
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <circle
            cx="12"
            cy="12"
            r="7.5"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
      );
  }
};

export const AkoderNavbar: React.FC<AkoderNavbarProps> = ({
  brandName,
  items,
  activeSection,
  theme,
  mobileMenuOpen,
  onToggleMobileMenu,
  onCloseMobileMenu,
  onOpenCommand,
  onToggleTheme,
  onJumpToSection,
}) => {
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  // Close mobile popover menu on Escape or outside pointer click
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobileMenu();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        onCloseMobileMenu();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [mobileMenuOpen, onCloseMobileMenu]);

  const handleThemeClick = () => {
    playSwitchTick();
    onToggleTheme();
  };

  return (
    <header className="pointer-events-none sticky top-3 sm:top-4 z-40 mx-auto -mb-11 flex h-11 w-full max-w-[48rem] items-center justify-between gap-2 sm:gap-4 px-3.5 sm:px-6 no-print">
      {/* Left: Brand Name Keycap + Tactile Split-Tabs (Desktop) / Menu Trigger (Mobile) */}
      <nav
        aria-label="Site navigation"
        className="ak-nav-reveal pointer-events-auto flex items-center gap-2"
      >
        <a
          href="#top"
          aria-label={`${brandName} — Back to top`}
          onClick={(e) => {
            e.preventDefault();
            onCloseMobileMenu();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="ak-nav-home-link"
        >
          <span className="ak-nav-home-face font-serif-editorial">
            {brandName}
          </span>
        </a>

        {/* Desktop Split-Tab Keycaps */}
        <div className="hidden items-center gap-1.5 md:flex">
          {items.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                data-active={isActive ? 'true' : 'false'}
                aria-current={isActive ? 'true' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onJumpToSection(item.id);
                }}
                className={`ak-nav-tab ${item.accent ? 'ak-nav-accent' : ''}`}
              >
                <span className="ak-nav-label">{item.label}</span>
                <span aria-hidden="true" className="ak-nav-tile">
                  <NavTileSticker id={item.id} />
                </span>
              </a>
            );
          })}
        </div>

        {/* Mobile Tactile Trigger + Staggered Floating Keycap Menu */}
        <div ref={menuContainerRef} className="relative md:hidden">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            data-state={mobileMenuOpen ? 'open' : 'closed'}
            className="ak-nav-tab ak-nav-mobile-trigger cursor-pointer"
          >
            <span className="ak-nav-label">Menu</span>
            <span aria-hidden="true" className="ak-nav-tile">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                className="ak-nav-plus"
                aria-hidden="true"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
          </button>

          {mobileMenuOpen && (
            <div
              role="menu"
              aria-label="Mobile navigation"
              className="absolute left-0 top-full mt-1 flex flex-col items-start gap-0.5"
            >
              {items.map((item, idx) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    data-active={isActive ? 'true' : 'false'}
                    style={{ '--item-delay': `${idx * 35}ms` } as React.CSSProperties}
                    onClick={() => onJumpToSection(item.id)}
                    className={`ak-nav-tab ak-nav-menu-item cursor-pointer ${
                      item.accent ? 'ak-nav-accent' : ''
                    }`}
                  >
                    <span className="ak-nav-label">{item.label}</span>
                    <span aria-hidden="true" className="ak-nav-tile">
                      <NavTileSticker id={item.id} />
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </nav>

      {/* Right: Search + Cross-Rotating Theme Keycaps */}
      <div className="ak-nav-reveal pointer-events-auto flex shrink-0 items-center">
        {/* Command Palette / Search */}
        <button
          type="button"
          onClick={onOpenCommand}
          aria-label="Open command palette (Cmd+K)"
          title="Search (⌘K)"
          className="ak-nav-utility cursor-pointer"
        >
          <span className="ak-nav-utility-face">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="size-[14.4px]"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.6-3.6" />
            </svg>
          </span>
        </button>

        {/* Theme Switch with Cross-Rotating Sun / Moon */}
        <button
          type="button"
          onClick={handleThemeClick}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          className="ak-nav-utility cursor-pointer"
        >
          <span className="ak-nav-utility-face">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="size-[14.4px] rotate-0 scale-100 transition-transform duration-300 dark:-rotate-90 dark:scale-0 motion-reduce:transition-none"
            >
              <circle cx="12" cy="12" r="4.2" />
              <path d="M12 2.5v2M12 19.5v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2.5 12h2M19.5 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="absolute size-[14.4px] rotate-90 scale-0 transition-transform duration-300 dark:rotate-0 dark:scale-100 motion-reduce:transition-none"
            >
              <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
            </svg>
          </span>
        </button>
      </div>
    </header>
  );
};
