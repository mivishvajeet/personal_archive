/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  ArrowUpRight,
  ArrowRight,
  Download,
  Copy,
  Check,
  Sun,
  Moon,
  Menu,
  X,
} from 'lucide-react';
import { PORTFOLIO_CONFIG, ProjectItem } from './data/portfolioData';
import { ProjectModal } from './components/ProjectModal';
import { NotesModal } from './components/NotesModal';
import { IllustratedFooter } from './components/IllustratedFooter';
import { ScrollCatCompanion } from './components/ScrollCatCompanion';
import { downloadResumePdf } from './utils/resumePdf';

const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'curiosities', label: 'Curiosities' },
  { id: 'making', label: 'Making' },
  { id: 'notes', label: 'Notes' },
  { id: 'questions', label: 'Q&A' },
];

type ProjectCardTab = 'overview' | 'pipeline' | 'code';

export default function App() {
  const {
    personal,
    heroIntro,
    about,
    curiosities,
    making,
    notesSection,
    questions,
    closing,
    projects,
  } = PORTFOLIO_CONFIG;

  // Theme state with system preference detection
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('vvd_theme');
      if (saved === 'light' || saved === 'dark') return saved;
      return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('vvd_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;

    const applyThemeChange = () => {
      if (nextTheme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      setTheme(nextTheme);
    };

    root.classList.add('theme-transitioning');
    window.setTimeout(() => {
      root.classList.remove('theme-transitioning');
    }, 500);

    const docWithTransition = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };

    if (typeof docWithTransition.startViewTransition === 'function') {
      docWithTransition.startViewTransition(() => {
        applyThemeChange();
      });
    } else {
      applyThemeChange();
    }
  };

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroCatHovered, setHeroCatHovered] = useState(false);
  const [heroCatPurring, setHeroCatPurring] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hello');

  // Expandable projects index inside "Things I've been making"
  const [projectsExpanded, setProjectsExpanded] = useState(false);
  const [projectTabs, setProjectTabs] = useState<Record<string, ProjectCardTab>>({
    airlytics: 'overview',
    mahalens: 'overview',
    commerceguard: 'overview',
    'perfrca-agent': 'overview',
  });
  const [modalProject, setModalProject] = useState<ProjectItem | null>(null);

  // Unfinished thoughts notes reader modal
  const [isNotesOpen, setIsNotesOpen] = useState(false);

  // Email copy state
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0.05 }
    );

    ['hello', ...NAV_LINKS.map((l) => l.id), 'closing'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const setProjectTab = (projectId: string, tab: ProjectCardTab) => {
    setProjectTabs((prev) => ({ ...prev, [projectId]: tab }));
  };

  const handleOpenFeaturedProject = (id: string) => {
    const matched = projects.find((p) => p.id === id);
    if (matched) {
      setModalProject(matched);
    } else {
      setProjectsExpanded(true);
    }
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(personal.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2200);
  };

  return (
    <div className="min-h-screen bg-[#FAF6EE] dark:bg-[#070A10] text-[#111827] dark:text-[#F8FAFC] studio-grid-bg relative transition-colors duration-500">
      {/* Subtle Celestial Ambient Wash at Top of Page */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[460px] z-0 no-print transition-opacity duration-700"
        style={{
          background:
            theme === 'dark'
              ? 'radial-gradient(ellipse 70% 50% at 72% -8%, rgba(45, 212, 191, 0.09) 0%, rgba(245, 158, 11, 0.05) 45%, transparent 75%)'
              : 'radial-gradient(ellipse 70% 50% at 72% -8%, rgba(251, 146, 60, 0.13) 0%, rgba(20, 184, 166, 0.07) 45%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      {/* CLEAN 3-ZONE TOP BAR (NO VD LOGO) */}
      <header className="sticky top-0 z-40 bg-[#FAF6EE]/85 dark:bg-[#070A10]/85 backdrop-blur-md border-b border-[#E5DEC9]/80 dark:border-white/[0.07]">
        <div className="max-w-[1100px] mx-auto px-6 sm:px-10 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element wordmark */}
          <a
            href="#top"
            className="font-display text-sm sm:text-base font-semibold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 hover:text-amber-700 dark:hover:text-teal-300 transition-colors"
          >
            {personal.shortName}
          </a>

          {/* Zone 2: 5 concise single-line text links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  className={`text-xs font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b ${
                    isActive
                      ? 'text-slate-900 dark:text-white border-amber-600 dark:border-teal-400'
                      : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Theme Switcher + Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="relative h-9 px-3 rounded-lg bg-transparent border border-[#E5DEC9] dark:border-slate-800 hover:border-amber-600/50 dark:hover:border-teal-400/50 inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="relative w-3.5 h-3.5 inline-flex items-center justify-center">
                <Sun
                  className={`w-3.5 h-3.5 text-amber-400 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    theme === 'dark'
                      ? 'opacity-100 rotate-0 scale-100'
                      : 'opacity-0 rotate-90 scale-75 absolute'
                  }`}
                />
                <Moon
                  className={`w-3.5 h-3.5 text-amber-700 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    theme === 'light'
                      ? 'opacity-100 rotate-0 scale-100'
                      : 'opacity-0 -rotate-90 scale-75 absolute'
                  }`}
                />
              </span>
              <span className="hidden sm:inline-grid items-center overflow-hidden font-mono-code text-[11px]">
                <span
                  className={`col-start-1 row-start-1 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    theme === 'dark'
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 -translate-y-2 pointer-events-none'
                  }`}
                >
                  Daylight
                </span>
                <span
                  className={`col-start-1 row-start-1 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    theme === 'light'
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-2 pointer-events-none'
                  }`}
                >
                  Night Sky
                </span>
              </span>
            </button>

            <a
              href="#closing"
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-slate-900 dark:bg-teal-400 text-white dark:text-slate-950 text-xs font-semibold hover:bg-amber-700 dark:hover:bg-teal-300 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Say hello</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E5DEC9] dark:border-slate-800 text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E5DEC9] dark:border-slate-800 bg-[#FAF6EE] dark:bg-[#070A10] px-6 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {[...NAV_LINKS, { id: 'closing', label: 'Say hello' }].map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-amber-500/10 dark:hover:bg-slate-800/60"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* MAIN PURE MINIMAL LANDING PAGE */}
      <main
        id="top"
        className="relative z-10 max-w-[1100px] mx-auto px-6 sm:px-10 pb-20 space-y-28 sm:space-y-36"
      >
        {/* =================================================================
            00 — HERO & HELLO, INTERNET.
           ================================================================= */}
        <section id="hello" className="relative pt-14 sm:pt-20 lg:pt-24">
          {/* Sculptural Celestial Horizon Geometry */}
          <svg
            viewBox="0 0 1100 400"
            fill="none"
            className="pointer-events-none absolute right-0 top-4 w-full max-w-[860px] h-[340px] sm:h-[400px] opacity-80 dark:opacity-90 no-print"
            aria-hidden="true"
          >
            <path
              d="M180,315 Q580,210 1070,255"
              stroke={theme === 'dark' ? 'rgba(45, 212, 191, 0.2)' : 'rgba(217, 119, 6, 0.2)'}
              strokeWidth="1"
            />
            <g transform="translate(915, 118)">
              <circle
                cx="0"
                cy="0"
                r="70"
                stroke={theme === 'dark' ? 'rgba(245, 158, 11, 0.16)' : 'rgba(234, 88, 12, 0.16)'}
                strokeWidth="0.8"
                strokeDasharray="2 5"
              />
              <circle
                cx="0"
                cy="0"
                r="38"
                fill={theme === 'dark' ? 'rgba(245, 158, 11, 0.08)' : 'rgba(251, 146, 60, 0.13)'}
              />
              <circle
                cx="0"
                cy="0"
                r="16"
                fill={theme === 'dark' ? 'rgba(253, 230, 138, 0.18)' : 'rgba(249, 115, 22, 0.22)'}
              />
            </g>
            <path
              d="M650,64 L745,38 L835,80 L915,46"
              stroke={theme === 'dark' ? 'rgba(45, 212, 191, 0.26)' : 'rgba(13, 148, 136, 0.24)'}
              strokeWidth="0.75"
              strokeDasharray="2 4"
            />
            <circle cx="650" cy="64" r="2" fill={theme === 'dark' ? '#2DD4BF' : '#0D9488'} opacity="0.55" />
            <circle cx="745" cy="38" r="2.2" fill="#F59E0B" className="footer-star-1" />
            <circle cx="835" cy="80" r="1.8" fill={theme === 'dark' ? '#2DD4BF' : '#0D9488'} opacity="0.55" />
            <circle cx="915" cy="46" r="2" fill="#F59E0B" className="footer-star-2" />
          </svg>

          {/* Masthead: Name, Human, Subtitle */}
          <div className="relative z-10 max-w-3xl space-y-6 pb-14">
            <div className="space-y-2.5">
              <h1
                className="font-display font-semibold tracking-[-0.038em] text-slate-900 dark:text-white leading-[0.98]"
                style={{
                  fontSize: 'clamp(2.85rem, 6.2vw, 5rem)',
                  textWrap: 'balance',
                }}
              >
                {personal.name}
              </h1>
              <p className="font-serif-italic text-2xl sm:text-3xl text-amber-700 dark:text-teal-300 tracking-wide">
                {personal.humanLabel}
              </p>
            </div>

            <p className="font-display text-lg sm:text-xl text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {personal.subtitle}
            </p>
          </div>

          {/* Horizon Line + Perched Observatory Cat */}
          <div className="relative">
            <div
              onMouseEnter={() => setHeroCatHovered(true)}
              onMouseLeave={() => setHeroCatHovered(false)}
              onClick={() => {
                setHeroCatPurring(true);
                window.setTimeout(() => setHeroCatPurring(false), 2400);
              }}
              className="no-print hidden sm:flex items-center gap-2.5 absolute -top-[33px] right-4 z-20 cursor-pointer select-none"
              title="Click to say hi to the Observatory Cat"
            >
              <span
                className={`px-2.5 py-0.5 rounded bg-slate-900/90 dark:bg-[#0D131F]/95 border border-amber-500/30 dark:border-teal-500/30 font-mono-code text-[10px] text-amber-300 dark:text-teal-300 transition-all duration-300 ${
                  heroCatHovered || heroCatPurring
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-1 pointer-events-none'
                }`}
              >
                {heroCatPurring ? 'prrr... make yourself comfortable ✦' : 'Keeping you company'}
              </span>

              <svg width="42" height="34" viewBox="0 0 46 36" className="overflow-visible">
                <g className="footer-cat-tail" style={{ transformOrigin: '34px 32px' }}>
                  <path
                    d="M34,32 C42,31 45,23 42,16 C40,12 36,14 37,18"
                    fill="none"
                    stroke="#1E293B"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </g>
                <path d="M17,35 C16,24 20,18 26,18 C32,18 35,24 35,35 Z" fill="#1E293B" />
                <path
                  d="M27,18 C32,19 34.5,24 34.5,34"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                />
                <path d="M19,19.5 Q25,21.5 31,19.5" fill="none" stroke="#2DD4BF" strokeWidth="1.7" />
                <circle cx="24" cy="12" r="7" fill="#1E293B" />
                <polygon points="18,8 19.5,1 23.5,6" fill="#1E293B" />
                <g className="footer-cat-ear" style={{ transformOrigin: '27px 6px' }}>
                  <polygon points="24.5,6 28.5,1 30,8.5" fill="#1E293B" />
                  <polygon points="25.5,6 28,2.5 29,7.5" fill="#F59E0B" opacity="0.75" />
                </g>
                <ellipse
                  cx="20.5"
                  cy="11.5"
                  rx="1.3"
                  ry={heroCatHovered || heroCatPurring ? '0.45' : '1.4'}
                  fill="#2DD4BF"
                />
              </svg>
            </div>

            <div className="mistral-horizon-bar opacity-80" />
          </div>

          {/* Hello, internet. */}
          <div className="pt-12 sm:pt-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {heroIntro.heading}
              </h2>
            </div>

            <div className="lg:col-span-8 space-y-4 max-w-2xl">
              {heroIntro.lines.map((line, index) => (
                <p
                  key={index}
                  className={
                    index === 0
                      ? 'font-display text-lg sm:text-xl font-medium text-slate-900 dark:text-slate-100 leading-relaxed'
                      : index === heroIntro.lines.length - 1
                      ? 'font-serif-italic text-xl sm:text-2xl text-amber-700 dark:text-teal-300 pt-2 leading-relaxed'
                      : 'text-base text-slate-600 dark:text-slate-300 leading-relaxed'
                  }
                >
                  {line}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* =================================================================
            01 — A LITTLE ABOUT ME
           ================================================================= */}
        <section id="about" className="scroll-mt-24 pt-12 border-t border-[#E5DEC9]/80 dark:border-white/[0.08]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-2">
              <span className="font-mono-code text-xs text-amber-700 dark:text-teal-400 block">
                01
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {about.heading}
              </h2>
            </div>

            <div className="lg:col-span-8 space-y-4 max-w-2xl">
              {about.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={
                    index === about.paragraphs.length - 1
                      ? 'font-serif-italic text-xl text-amber-700 dark:text-teal-300 pt-1 leading-relaxed'
                      : 'text-base text-slate-600 dark:text-slate-300 leading-relaxed'
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* =================================================================
            02 — THINGS I KEEP COMING BACK TO
           ================================================================= */}
        <section id="curiosities" className="scroll-mt-24 space-y-10 pt-12 border-t border-[#E5DEC9]/80 dark:border-white/[0.08]">
          <div className="space-y-3">
            <span className="font-mono-code text-xs text-amber-700 dark:text-teal-400 block">
              02
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {curiosities.heading}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
            {curiosities.items.map((item, idx) => (
              <div
                key={item.id}
                className="observatory-card-rim pt-5 border-t border-[#E5DEC9]/80 dark:border-white/[0.07] space-y-2.5"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <span className="font-mono-code text-[11px] text-slate-400 tabular-nums">
                    0{idx + 1}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* =================================================================
            03 — THINGS I'VE BEEN MAKING (ZERO THUMBNAILS)
           ================================================================= */}
        <section id="making" className="scroll-mt-24 space-y-10 pt-12 border-t border-[#E5DEC9]/80 dark:border-white/[0.08]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-3">
              <span className="font-mono-code text-xs text-amber-700 dark:text-teal-400 block">
                03
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {making.heading}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {making.intro}
              </p>
            </div>

            <div className="lg:col-span-8 space-y-8">
              <div className="divide-y divide-[#E5DEC9]/80 dark:divide-white/[0.08]">
                {making.featured.map((item) => (
                  <div
                    key={item.id}
                    className="py-6 first:pt-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-4"
                  >
                    <div className="space-y-1.5 max-w-xl">
                      <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenFeaturedProject(item.id)}
                      className="no-print inline-flex items-center gap-1.5 font-mono-code text-xs text-amber-700 dark:text-teal-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{item.id === 'other-experiments' ? 'View archive' : 'Inspect'}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="no-print pt-1">
                <button
                  type="button"
                  onClick={() => setProjectsExpanded((prev) => !prev)}
                  className="group inline-flex items-center gap-2 font-display text-sm font-semibold text-slate-900 dark:text-white hover:text-amber-700 dark:hover:text-teal-300 transition-colors cursor-pointer"
                >
                  <span>
                    {projectsExpanded ? 'Hide detailed projects' : 'Explore my projects'}
                  </span>
                  <ArrowRight
                    className={`w-4 h-4 text-amber-700 dark:text-teal-400 transition-transform duration-300 ${
                      projectsExpanded ? 'rotate-90' : 'group-hover:translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Expandable Minimal Detailed Projects Archive (Zero Thumbnails) */}
          {projectsExpanded && (
            <div className="pt-8 border-t border-[#E5DEC9]/80 dark:border-white/[0.08] grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-10">
              {projects.map((project) => {
                const activeTab = projectTabs[project.id] || 'overview';
                return (
                  <article
                    key={project.id}
                    className="observatory-card-rim pt-6 pb-7 border-b border-[#E5DEC9]/80 dark:border-white/[0.07] flex flex-col justify-between space-y-5"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 font-mono-code text-xs text-slate-500 dark:text-slate-400">
                          <span className="text-amber-700 dark:text-teal-400 font-semibold tabular-nums">
                            {project.index}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{project.category}</span>
                        </div>

                        <div className="no-print flex items-center gap-4 font-mono-code text-xs">
                          <button
                            type="button"
                            onClick={() => setProjectTab(project.id, 'overview')}
                            className={`pb-0.5 border-b transition-colors cursor-pointer whitespace-nowrap ${
                              activeTab === 'overview'
                                ? 'text-slate-900 dark:text-white border-amber-600 dark:border-teal-400'
                                : 'text-slate-400 dark:text-slate-500 border-transparent hover:text-slate-700 dark:hover:text-slate-300'
                            }`}
                          >
                            Overview
                          </button>
                          <button
                            type="button"
                            onClick={() => setProjectTab(project.id, 'pipeline')}
                            className={`pb-0.5 border-b transition-colors cursor-pointer whitespace-nowrap ${
                              activeTab === 'pipeline'
                                ? 'text-slate-900 dark:text-white border-amber-600 dark:border-teal-400'
                                : 'text-slate-400 dark:text-slate-500 border-transparent hover:text-slate-700 dark:hover:text-slate-300'
                            }`}
                          >
                            Pipeline
                          </button>
                          <button
                            type="button"
                            onClick={() => setProjectTab(project.id, 'code')}
                            className={`pb-0.5 border-b transition-colors cursor-pointer whitespace-nowrap ${
                              activeTab === 'code'
                                ? 'text-slate-900 dark:text-white border-amber-600 dark:border-teal-400'
                                : 'text-slate-400 dark:text-slate-500 border-transparent hover:text-slate-700 dark:hover:text-slate-300'
                            }`}
                          >
                            {project.codeSnippet.language}
                          </button>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                          {project.title}
                        </h3>
                        <p className="font-mono-code text-xs text-amber-700 dark:text-teal-400 mt-0.5">
                          {project.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex-1">
                      {activeTab === 'overview' && (
                        <div className="space-y-3 text-sm leading-relaxed">
                          <p className="text-slate-700 dark:text-slate-200">
                            {project.description}
                          </p>
                          <p className="text-slate-500 dark:text-slate-400 text-[13px]">
                            {project.technicalApproach}
                          </p>
                        </div>
                      )}

                      {activeTab === 'pipeline' && (
                        <ol className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                          {project.architectureSteps.map((step, idx) => (
                            <li key={step} className="flex items-start gap-2.5">
                              <span className="font-mono-code text-amber-700 dark:text-teal-400 shrink-0 tabular-nums">
                                0{idx + 1}
                              </span>
                              <span className="leading-relaxed">{step}</span>
                            </li>
                          ))}
                        </ol>
                      )}

                      {activeTab === 'code' && (
                        <pre className="p-3.5 rounded-lg bg-slate-950 text-slate-100 border border-slate-800/80 font-mono-code text-xs leading-relaxed overflow-x-auto max-h-[200px]">
                          <code>{project.codeSnippet.code}</code>
                        </pre>
                      )}
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                      <span className="font-mono-code text-xs text-slate-500 dark:text-slate-400">
                        {project.technologies.join(' · ')}
                      </span>
                      <div className="no-print flex items-center gap-4 text-xs font-medium">
                        <button
                          type="button"
                          onClick={() => setModalProject(project)}
                          className="text-slate-800 dark:text-slate-200 hover:text-amber-700 dark:hover:text-teal-300 transition-colors cursor-pointer"
                        >
                          Case Study
                        </button>
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-amber-700 dark:text-teal-400 hover:underline"
                          >
                            <span>GitHub</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* =================================================================
            04 — A PLACE FOR UNFINISHED THOUGHTS
           ================================================================= */}
        <section id="notes" className="scroll-mt-24 pt-12 border-t border-[#E5DEC9]/80 dark:border-white/[0.08]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-2">
              <span className="font-mono-code text-xs text-amber-700 dark:text-teal-400 block">
                04
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {notesSection.heading}
              </h2>
            </div>

            <div className="lg:col-span-8 space-y-5 max-w-2xl">
              {notesSection.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-base text-slate-600 dark:text-slate-300 leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}

              <div className="no-print pt-2">
                <button
                  type="button"
                  onClick={() => setIsNotesOpen(true)}
                  className="group inline-flex items-center gap-2 font-display text-sm font-semibold text-slate-900 dark:text-white hover:text-amber-700 dark:hover:text-teal-300 transition-colors cursor-pointer"
                >
                  <span>Read my notes</span>
                  <ArrowRight className="w-4 h-4 text-amber-700 dark:text-teal-400 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            05 — A FEW QUESTIONS
           ================================================================= */}
        <section id="questions" className="scroll-mt-24 space-y-10 pt-12 border-t border-[#E5DEC9]/80 dark:border-white/[0.08]">
          <div className="space-y-2">
            <span className="font-mono-code text-xs text-amber-700 dark:text-teal-400 block">
              05
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {questions.heading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {questions.items.map((qa) => (
              <div
                key={qa.id}
                className="observatory-card-rim pt-5 border-t border-[#E5DEC9]/80 dark:border-white/[0.07] space-y-2.5"
              >
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {qa.question}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {qa.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* =================================================================
            06 — BEFORE YOU LEAVE / SAY HELLO.
           ================================================================= */}
        <section id="closing" className="scroll-mt-24 pt-12 border-t border-[#E5DEC9]/80 dark:border-white/[0.08]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-2">
              <span className="font-mono-code text-xs text-amber-700 dark:text-teal-400 block">
                06
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                {closing.heading}
              </h2>
            </div>

            <div className="lg:col-span-8 space-y-7 max-w-2xl">
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                {closing.body}
              </p>

              <div className="space-y-5">
                <a
                  href={`mailto:${personal.email}`}
                  className="inline-block font-serif-italic text-3xl sm:text-4xl text-amber-700 dark:text-teal-300 hover:underline"
                >
                  {closing.cta}
                </a>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2 font-mono-code text-xs text-slate-600 dark:text-slate-400">
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="no-print inline-flex items-center gap-1.5 text-slate-800 dark:text-slate-200 hover:text-amber-700 dark:hover:text-teal-400 transition-colors cursor-pointer"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-amber-700 dark:text-teal-400" />
                        <span>Copied {personal.email}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{personal.email}</span>
                      </>
                    )}
                  </button>

                  <a
                    href={personal.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-amber-700 dark:hover:text-teal-400 transition-colors"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>

                  <a
                    href={personal.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-amber-700 dark:hover:text-teal-400 transition-colors"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => downloadResumePdf(personal.linkedin)}
                    className="no-print inline-flex items-center gap-1.5 hover:text-amber-700 dark:hover:text-teal-400 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Resume PDF</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Scroll-Linked Walking Cat Companion along the bottom viewport rail */}
      <ScrollCatCompanion activeSection={activeSection} theme={theme} />

      {/* Custom Two-Layer Animated Illustrated Landscape & Functional Footer */}
      <IllustratedFooter
        personal={personal}
        linkedinUrl={personal.linkedin}
        theme={theme}
        onDownloadResume={() => downloadResumePdf(personal.linkedin)}
        navLinks={[...NAV_LINKS, { id: 'closing', label: 'Say hello' }]}
      />

      {/* Minimal Case Study Modal (No Thumbnail) */}
      <ProjectModal
        project={modalProject}
        onClose={() => setModalProject(null)}
      />

      {/* Unfinished Thoughts Notes Modal */}
      <NotesModal
        isOpen={isNotesOpen}
        onClose={() => setIsNotesOpen(false)}
        defaultNotes={notesSection.entries}
      />
    </div>
  );
}
