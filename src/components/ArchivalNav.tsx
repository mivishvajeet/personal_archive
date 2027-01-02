import React, { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { preloadRouteAssets } from '../utils/imagePreload';

export type ArchivalNavRoute = 'home' | 'about' | 'tech' | 'visuals';

interface ArchivalNavProps {
  brandName?: string;
  activeRoute: ArchivalNavRoute;
  activeSection?: string;
  activeVisualsTab?: string;
  theme: 'light' | 'dark';
  onGoHome: () => void;
  onOpenAbout?: () => void;
  onJumpToSection: (sectionId: string) => void;
  onOpenTech: () => void;
  onOpenVisuals: () => void;
  onOpenBookmarks?: () => void;
  onOpenCommand: () => void;
  onToggleTheme: (origin?: { x: number; y: number }) => void;
}

const DESKTOP_LINKS: Array<{
  label: string;
  key: 'home' | 'about' | 'experience' | 'tech' | 'visuals' | 'contact';
}> = [
  { label: 'Home', key: 'home' },
  { label: 'About', key: 'about' },
  { label: 'Project', key: 'experience' },
  { label: 'Tech', key: 'tech' },
  { label: 'Off the Rack', key: 'visuals' },
  { label: 'Contact', key: 'contact' },
];

const MOBILE_LINKS: Array<{
  num: string;
  label: string;
  key: 'home' | 'about' | 'experience' | 'tech' | 'visuals' | 'bookmarks' | 'contact';
}> = [
  { num: '01', label: 'Home', key: 'home' },
  { num: '02', label: 'About', key: 'about' },
  { num: '03', label: 'Project', key: 'experience' },
  { num: '04', label: 'Tech', key: 'tech' },
  { num: '05', label: 'Off the Rack', key: 'visuals' },
  { num: '06', label: 'Bookmarks', key: 'bookmarks' },
  { num: '07', label: 'Contact', key: 'contact' },
];

export const ArchivalNav: React.FC<ArchivalNavProps> = ({
  brandName = 'Vishvajeet',
  activeRoute,
  activeSection = '',
  activeVisualsTab = '',
  theme,
  onGoHome,
  onOpenAbout,
  onJumpToSection,
  onOpenTech,
  onOpenVisuals,
  onOpenBookmarks,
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

  const handleLink = (key: 'home' | 'about' | 'experience' | 'tech' | 'visuals' | 'bookmarks' | 'contact') => {
    setMobileOpen(false);
    if (key === 'home') {
      if (activeRoute === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        onGoHome();
      }
      return;
    }
    if (key === 'about') {
      onOpenAbout?.();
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
    if (key === 'bookmarks') {
      onOpenBookmarks?.();
      return;
    }
    if (key === 'experience') {
      onJumpToSection('experience');
      return;
    }
    onJumpToSection('contact');
  };

  const isKeyActive = (key: 'home' | 'about' | 'experience' | 'tech' | 'visuals' | 'bookmarks' | 'contact') =>
    (key === 'home' && activeRoute === 'home' && !activeSection) ||
    (key === 'about' && activeRoute === 'about') ||
    (key === 'tech' && activeRoute === 'tech') ||
    (key === 'visuals' && activeRoute === 'visuals' && activeVisualsTab !== 'bookmarks') ||
    (key === 'bookmarks' && activeRoute === 'visuals' && activeVisualsTab === 'bookmarks') ||
    (key === 'experience' && activeRoute === 'home' && activeSection === 'experience') ||
    (key === 'contact' && activeRoute === 'home' && activeSection === 'contact');

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        scrolled || mobileOpen
          ? 'bg-[var(--bg-canvas)]/96 md:bg-[var(--bg-canvas)]/92 md:backdrop-blur-md border-b border-[var(--border-subtle)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8 md:px-10">
        {/* Left: Exact Reference Brand Greeting (non-italic, matching size) */}
        <button
          type="button"
          onClick={() => handleLink('home')}
          className="group inline-flex min-h-[44px] md:min-h-0 items-center gap-2.5 whitespace-nowrap shrink-0 font-sans text-[12.7px] font-medium tracking-[-0.015em] md:text-[13.7px] leading-none text-[var(--text-primary)] hover:text-[var(--accent)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--focus-ring)]"
          aria-label="Home"
        >
          <img
            src="/art/nav-avatar.webp"
            alt=""
            width={192}
            height={192}
            decoding="async"
            className="size-7 sm:size-[29px] shrink-0 rounded-full object-cover ring-1 ring-[var(--border-strong)]/60 shadow-[0_2px_6px_rgba(0,0,0,0.14)] transition-transform duration-200 group-hover:scale-105"
          />
          <span className="relative inline-flex items-baseline leading-none">
            <span className="relative inline-grid items-center overflow-hidden py-1 leading-[1.2]">
              <span className="col-start-1 row-start-1 font-serif-editorial text-[20px] sm:text-[21.5px] font-normal leading-[1.1] tracking-[-0.02em] text-[var(--text-primary)] dark:text-[var(--accent)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[120%] group-hover:opacity-0 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:opacity-100">
                {brandName}
              </span>
              <span
                aria-hidden="true"
                className="col-start-1 row-start-1 translate-y-[120%] opacity-0 font-sans text-[15px] sm:text-[16px] font-medium leading-[1.2] tracking-[0.01em] text-[var(--text-primary)] dark:text-[var(--accent-hover)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:hidden"
              >
                विश्वजीत
              </span>
            </span>
            <span
              aria-hidden="true"
              className="ml-[1px] font-serif-editorial text-[21px] sm:text-[22px] leading-none text-[var(--accent)] dark:text-[var(--text-muted)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-125 dark:group-hover:text-[var(--accent-hover)]"
            >
              .
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-0.5 left-0 right-1 h-px origin-left scale-x-0 bg-[var(--accent)]/60 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
            />
          </span>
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
                    onMouseEnter={() => preloadRouteAssets(item.key)}
                    onPointerDown={() => preloadRouteAssets(item.key)}
                    onClick={() => handleLink(item.key)}
                    className={`group relative inline-flex items-center py-1 font-sans text-[10.7px] font-medium uppercase tracking-[0.16em] whitespace-nowrap transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--focus-ring)] ${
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

        {/* Right: Theme Toggle + Mobile Circular Trigger */}
        <div className="flex items-center gap-1.5 shrink-0">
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
            className="inline-flex size-11 md:size-9 items-center justify-center rounded-full text-[var(--text-primary)]/70 hover:text-[var(--accent)] hover:bg-[var(--bg-secondary)]/60 active:scale-95 transition-colors cursor-pointer"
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
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--text-primary)]/20 text-[var(--text-primary)] transition-all duration-150 hover:border-[var(--accent)]/60 hover:text-[var(--accent)] active:scale-95 md:hidden cursor-pointer"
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
                    onPointerDown={() => preloadRouteAssets(item.key)}
                    onClick={() => handleLink(item.key)}
                    className={`group flex w-full min-h-[48px] items-center justify-between py-4 text-left transition-colors cursor-pointer ${
                      active ? 'text-[var(--accent)]' : 'text-[var(--text-primary)] hover:text-[var(--accent)]'
                    }`}
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="font-sans text-[9.7px] font-medium tabular-nums text-[var(--accent)]/75">
                        {item.num}
                      </span>
                      <span className="font-serif-editorial text-[24px] leading-none">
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
