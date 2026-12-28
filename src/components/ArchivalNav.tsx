import React, { useEffect, useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';

export type ArchivalNavRoute = 'home' | 'tech' | 'visuals';

interface ArchivalNavProps {
  brandName?: string;
  activeRoute: ArchivalNavRoute;
  activeSection?: string;
  theme: 'light' | 'dark';
  onGoHome: () => void;
  onJumpToSection: (sectionId: string) => void;
  onOpenTech: () => void;
  onOpenVisuals: () => void;
  onOpenCommand: () => void;
  onToggleTheme: (origin?: { x: number; y: number }) => void;
}

const DESKTOP_LINKS: Array<{
  label: string;
  key: 'home' | 'experience' | 'tech' | 'visuals' | 'contact';
}> = [
  { label: 'Home', key: 'home' },
  { label: 'Experience', key: 'experience' },
  { label: 'Tech', key: 'tech' },
  { label: 'Visuals', key: 'visuals' },
  { label: 'Contact', key: 'contact' },
];

const MOBILE_LINKS: Array<{
  num: string;
  label: string;
  key: 'home' | 'experience' | 'tech' | 'visuals' | 'contact';
}> = [
  { num: '01', label: 'Home', key: 'home' },
  { num: '02', label: 'Experience', key: 'experience' },
  { num: '03', label: 'Tech', key: 'tech' },
  { num: '04', label: 'Visuals', key: 'visuals' },
  { num: '05', label: 'Contact', key: 'contact' },
];

export const ArchivalNav: React.FC<ArchivalNavProps> = ({
  brandName = 'U good bruh?',
  activeRoute,
  activeSection = '',
  theme,
  onGoHome,
  onJumpToSection,
  onOpenTech,
  onOpenVisuals,
  onOpenCommand,
  onToggleTheme,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  const handleLink = (key: 'home' | 'experience' | 'tech' | 'visuals' | 'contact') => {
    setMobileOpen(false);
    if (key === 'home') {
      if (activeRoute === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        onGoHome();
      }
      return;
    }
    if (key === 'tech') {
      onOpenTech();
      return;
    }
    if (key === 'visuals') {
      onOpenVisuals();
      return;
    }
    if (key === 'experience') {
      onJumpToSection('experience');
      return;
    }
    onJumpToSection('contact');
  };

  const isKeyActive = (key: 'home' | 'experience' | 'tech' | 'visuals' | 'contact') =>
    (key === 'home' && activeRoute === 'home' && !activeSection) ||
    (key === 'tech' && activeRoute === 'tech') ||
    (key === 'visuals' && activeRoute === 'visuals') ||
    (key === 'experience' && activeRoute === 'home' && activeSection === 'experience') ||
    (key === 'contact' && activeRoute === 'home' && activeSection === 'contact');

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[var(--bg-canvas)]/92 backdrop-blur-md border-b border-[var(--border-subtle)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8 md:px-10">
        {/* Left: Exact Reference Brand Greeting (non-italic, matching size) */}
        <button
          type="button"
          onClick={() => handleLink('home')}
          className="group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 font-sans text-sm font-medium tracking-[-0.015em] md:text-[15px] leading-none text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--focus-ring)]"
          aria-label="Home"
        >
          <span>{brandName}</span>
        </button>

        {/* Center/Right: Exact Reference Uppercase Sans Links with Crimson Underline */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 lg:gap-8">
          <ul className="flex items-center gap-6 lg:gap-8">
            {DESKTOP_LINKS.map((item) => {
              const active = isKeyActive(item.key);
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => handleLink(item.key)}
                    className={`group relative inline-flex items-center py-1 font-sans text-[12px] font-medium uppercase tracking-[0.16em] whitespace-nowrap transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--focus-ring)] ${
                      active
                        ? 'text-[var(--accent)]'
                        : 'text-[var(--text-primary)]/75 hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      aria-hidden="true"
                      className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left bg-[var(--accent)] transition-transform duration-200 ease-out motion-reduce:transition-none ${
                        active ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-60 group-hover:scale-x-100'
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right: Quiet Utilities + Mobile Circular Trigger */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenCommand}
            aria-label="Search archive (Command K)"
            title="Search archive (⌘K)"
            className="inline-flex size-9 items-center justify-center rounded-full text-[var(--text-primary)]/70 hover:text-[var(--accent)] hover:bg-[var(--bg-secondary)]/60 transition-colors cursor-pointer"
          >
            <Search className="size-4" strokeWidth={1.7} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              onToggleTheme({
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
              });
            }}
            aria-label={theme === 'dark' ? 'Switch to light parchment mode' : 'Switch to obsidian dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="inline-flex size-9 items-center justify-center rounded-full text-[var(--text-primary)]/70 hover:text-[var(--accent)] hover:bg-[var(--bg-secondary)]/60 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="size-4" strokeWidth={1.7} aria-hidden="true" />
            ) : (
              <Moon className="size-4" strokeWidth={1.7} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--text-primary)]/20 text-[var(--text-primary)] transition-all duration-150 hover:border-[var(--accent)]/60 hover:text-[var(--accent)] active:scale-95 md:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Exact Reference Collapsible Mobile Menu */}
      <div
        id="mobile-nav-menu"
        className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none md:hidden ${
          mobileOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
        aria-hidden={!mobileOpen}
      >
        <div className="min-h-0">
          <ul className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 pb-4 pt-1">
            {MOBILE_LINKS.map((item) => {
              const active = isKeyActive(item.key);
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    tabIndex={mobileOpen ? 0 : -1}
                    onClick={() => handleLink(item.key)}
                    className={`group flex w-full items-center justify-between py-3.5 text-left transition-colors cursor-pointer ${
                      active ? 'text-[var(--accent)]' : 'text-[var(--text-primary)] hover:text-[var(--accent)]'
                    }`}
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="font-sans text-[11px] font-medium tabular-nums text-[var(--accent)]/75">
                        {item.num}
                      </span>
                      <span className={`font-serif-editorial text-[26px] leading-none ${active ? 'italic' : ''}`}>
                        {item.label}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </header>
  );
};
