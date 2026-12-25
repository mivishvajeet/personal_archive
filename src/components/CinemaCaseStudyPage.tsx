import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  Film,
  Link2,
  Moon,
  Sun,
} from 'lucide-react';
import { CinemaCaseStudy } from '../data/cinemaCaseStudies';
import { CinemaFooter } from './CinemaFooter';
import { FrameGutters } from './FrameGutters';
import { CinemaArticlesSection } from './CinemaArticlesSection';

interface CinemaCaseStudyPageProps {
  study: CinemaCaseStudy;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onBack: () => void;
  personal: {
    name: string;
    location: string;
    email: string;
    github: string;
    linkedin: string;
  };
}

type TableFilter = 'all' | 'flop' | 'hit';

export const CinemaCaseStudyPage: React.FC<CinemaCaseStudyPageProps> = ({
  study,
  theme,
  onToggleTheme,
  onBack,
  personal,
}) => {
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [tableFilter, setTableFilter] = useState<TableFilter>('all');
  const [copiedLink, setCopiedLink] = useState(false);
  const [referencesOpen, setReferencesOpen] = useState(false);

  // Start cleanly at top while keeping browser tab title strictly as Vishvajeet
  useEffect(() => {
    document.title = 'Vishvajeet';
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  // Escape key returns smoothly to portfolio
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  // Zero-jank GPU reading progress bar driven via rAF + ref
  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const filteredRows = useMemo(() => {
    if (tableFilter === 'all') return study.boxOfficeRows;
    if (tableFilter === 'flop') {
      return study.boxOfficeRows.filter((r) => r.verdictTone === 'flop' || r.verdictTone === 'mixed');
    }
    return study.boxOfficeRows.filter((r) => r.verdictTone === 'hit');
  }, [study.boxOfficeRows, tableFilter]);

  const handleCopyShareLink = () => {
    try {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const scrollToAnchor = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const getVerdictClasses = (tone: 'flop' | 'mixed' | 'hit') => {
    if (tone === 'hit') {
      return {
        dot: 'bg-[var(--accent-mint)]',
        text: 'text-[var(--accent-mint)] font-medium',
      };
    }
    if (tone === 'flop') {
      return {
        dot: theme === 'dark' ? 'bg-rose-400' : 'bg-rose-600',
        text: theme === 'dark' ? 'text-rose-300' : 'text-rose-700',
      };
    }
    return {
      dot: 'bg-[var(--accent)]',
      text: 'text-[var(--text-secondary)]',
    };
  };

  return (
    <div className="vd-page-enter relative min-h-screen overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent)] selection:text-[var(--accent-ink)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-[6px] focus:bg-[var(--bg-surface)] focus:px-3 focus:py-2 focus:font-mono-code focus:text-xs focus:text-[var(--text-primary)] focus:ring-2 focus:ring-[var(--accent)]"
      >
        Skip to content
      </a>
      {/* Matching XL Outer Dotted Gutters */}
      <FrameGutters />

      {/* Sticky Minimal Article Header with Live Reading Progress */}
      <header className="sticky top-0 z-30 w-full bg-[var(--bg-canvas)]/96 md:bg-[var(--bg-canvas)]/88 md:backdrop-blur-md border-b border-[var(--border-subtle)]/75 [transform:translateZ(0)] no-print">
        <div className="relative mx-auto flex h-13 w-full max-w-[48rem] items-center justify-between gap-3 px-5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="group inline-flex items-center gap-1.5 rounded-[5px] px-2 py-1.5 -ml-2 font-mono-code text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--accent)] transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
              <span>Back</span>
            </button>
            <span className="text-[var(--border-strong)] select-none" aria-hidden="true">
              /
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono-code text-xs text-[var(--text-muted)] truncate">
              <Film className="w-3.5 h-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              <span className="truncate">Cinema · Case Study</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyShareLink}
              aria-label="Copy case study link"
              className="vd-util-btn inline-flex h-8 items-center gap-1.5 px-2.5 rounded-[6px] font-mono-code text-[11px] text-[var(--text-secondary)] hover:text-[var(--accent)] cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[var(--accent-mint)]" aria-hidden="true" />
                  <span className="hidden sm:inline text-[var(--accent-mint)]">Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Share</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="vd-util-btn inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-secondary)] hover:text-[var(--accent)] cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Live GPU Reading Progress Line */}
          <div
            ref={progressBarRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -bottom-[1px] h-[2px] origin-left bg-[var(--accent)] will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </header>

      {/* Main Framed Editorial Article Column (curtain scrolling over sticky CinemaFooter) */}
      <main id="main-content" className="relative z-10 w-full bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)] shadow-[0_24px_64px_rgba(0,0,0,0.42)]">
        <div className="mx-auto w-full max-w-[48rem] bg-[var(--bg-canvas)]">
          <article className="pb-16">
          {/* Masthead */}
          <div className="px-5 sm:px-8 pt-10 sm:pt-14 pb-8 border-b border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono-code text-[11px] uppercase tracking-[0.12em] text-[var(--accent)]">
              <span>{study.kicker}</span>
              <span className="text-[var(--text-faint)]" aria-hidden="true">
                ·
              </span>
              <span className="text-[var(--text-muted)]">{study.timeframe}</span>
            </div>

            <h1 className="mt-4 font-sans text-[30px] sm:text-[40px] font-normal leading-[1.12] tracking-[-0.03em] text-[var(--text-primary)] text-balance">
              {study.title}
            </h1>

            <p className="mt-4 text-[16px] sm:text-[17px] leading-[1.65] text-[var(--text-secondary)] max-w-[60ch]">
              {study.subtitle}
            </p>

            {/* Author & Reading Metadata Bar */}
            <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3 font-mono-code text-[11px] text-[var(--text-muted)]">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="text-[var(--text-primary)] font-medium">{study.author}</span>
                <span className="text-[var(--text-faint)]" aria-hidden="true">
                  ·
                </span>
                <span>{study.location}</span>
                <span className="text-[var(--text-faint)]" aria-hidden="true">
                  ·
                </span>
                <span>{study.readTime}</span>
              </div>
              <span>{study.references.length} cited sources</span>
            </div>

            {/* Minimal Section Contents Strip */}
            <nav
              aria-label="Case study sections"
              className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono-code text-[11px] text-[var(--text-muted)]"
            >
              {study.sections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToAnchor(sec.id)}
                  className="inline-flex items-center gap-1.5 py-0.5 hover:text-[var(--accent)] transition-colors cursor-pointer"
                >
                  <span className="text-[var(--accent)]">{sec.number}</span>
                  <span>{sec.heading}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setReferencesOpen(true);
                  window.requestAnimationFrame(() => scrollToAnchor('references'));
                }}
                className="inline-flex items-center gap-1.5 py-0.5 hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                <span className="text-[var(--accent)]">04</span>
                <span>References</span>
              </button>
            </nav>
          </div>

          {/* Opening Lead Paragraphs */}
          <div className="px-5 sm:px-8 py-8 space-y-5 text-[15.5px] sm:text-[16.5px] leading-[1.82] text-[var(--text-secondary)]">
            {study.introParagraphs.map((para, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'text-[var(--text-primary)] text-[16px] sm:text-[17.5px] leading-[1.78]'
                    : undefined
                }
              >
                {para}
              </p>
            ))}
          </div>

          {/* Body Sections */}
          {study.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-16"
              aria-labelledby={`heading-${section.id}`}
            >
              {/* Calm Hairline Section Header */}
              <div className="vd-section-heading flex items-baseline gap-2.5">
                <span className="font-mono-code text-xs font-medium text-[var(--accent)]">
                  {section.number}
                </span>
                <h2
                  id={`heading-${section.id}`}
                  className="font-sans text-[20px] sm:text-[22px] font-normal leading-[1.2] tracking-[-0.022em] text-[var(--text-primary)]"
                >
                  {section.heading}
                </h2>
              </div>

              <div className="px-5 sm:px-8 py-7 space-y-5">
                {section.lead && (
                  <p className="text-[15.5px] sm:text-[16.5px] leading-[1.8] text-[var(--text-primary)]">
                    {section.lead}
                  </p>
                )}

                {/* Box Office Comparison Data Table */}
                {section.hasBoxOfficeTable && (
                  <div className="my-6 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-section-bar)] px-4 py-2.5">
                      <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
                        Hindi Box Office Scorecard · 2024–2026
                      </span>
                      <div
                        className="flex items-center gap-1"
                        role="group"
                        aria-label="Filter box office table"
                      >
                        {(
                          [
                            { id: 'all', label: `All (${study.boxOfficeRows.length})` },
                            { id: 'flop', label: 'Struggled' },
                            { id: 'hit', label: 'Blockbusters' },
                          ] as { id: TableFilter; label: string }[]
                        ).map((tab) => {
                          const active = tableFilter === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setTableFilter(tab.id)}
                              className={`px-2 py-0.5 rounded-[4px] font-mono-code text-[11px] transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[var(--bg-secondary)] text-[var(--accent)] font-medium'
                                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                              }`}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[600px]">
                        <thead>
                          <tr className="border-b border-[var(--border-subtle)] font-mono-code text-[10.5px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
                            <th scope="col" className="py-2.5 pl-4 pr-3 font-medium">
                              Film (Year)
                            </th>
                            <th scope="col" className="py-2.5 px-3 font-medium">
                              Type
                            </th>
                            <th scope="col" className="py-2.5 px-3 font-medium text-right">
                              Budget
                            </th>
                            <th scope="col" className="py-2.5 px-3 font-medium text-right">
                              Worldwide Gross
                            </th>
                            <th scope="col" className="py-2.5 pl-3 pr-4 font-medium">
                              Result
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-subtle)] text-[13px]">
                          {filteredRows.map((row) => {
                            const verdict = getVerdictClasses(row.verdictTone);
                            return (
                              <tr
                                key={row.film}
                                className="hover:bg-[var(--bg-section-bar)] transition-colors"
                              >
                                <td className="py-2.5 pl-4 pr-3 font-medium text-[var(--text-primary)]">
                                  {row.film}
                                </td>
                                <td className="py-2.5 px-3 text-xs text-[var(--text-muted)]">
                                  {row.type}
                                </td>
                                <td className="py-2.5 px-3 font-mono-code text-xs text-right tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
                                  {row.budget}
                                </td>
                                <td className="py-2.5 px-3 font-mono-code text-xs text-right tabular-nums text-[var(--text-primary)] whitespace-nowrap">
                                  {row.gross}
                                </td>
                                <td className="py-2.5 pl-3 pr-4 whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center gap-1.5 font-mono-code text-[11.5px] ${verdict.text}`}
                                  >
                                    <span
                                      className={`h-1.5 w-1.5 rounded-full shrink-0 ${verdict.dot}`}
                                      aria-hidden="true"
                                    />
                                    <span>{row.result}</span>
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Key Industry Shifts Strip */}
                {section.hasKeyStats && (
                  <div className="my-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {study.keyStats.map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5"
                      >
                        <p className="font-mono-code text-lg font-medium tracking-tight text-[var(--accent)] tabular-nums">
                          {stat.value}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {stat.label}
                        </p>
                        <p className="mt-1.5 font-mono-code text-[10px] text-[var(--text-faint)]">
                          {stat.source}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Body Prose */}
                <div className="space-y-5 text-[15.5px] sm:text-[16.5px] leading-[1.82] text-[var(--text-secondary)]">
                  {section.paragraphs.map((para, idx) => {
                    const isClosingSummary =
                      section.id === 'formula-is-cracking' &&
                      idx === section.paragraphs.length - 1;
                    return (
                      <p
                        key={idx}
                        className={
                          isClosingSummary
                            ? 'pt-4 border-t border-[var(--border-subtle)] text-[var(--text-primary)] font-normal'
                            : undefined
                        }
                      >
                        {para}
                      </p>
                    );
                  })}
                </div>
              </div>
            </section>
          ))}

          {/* Expandable References Section */}
          <section id="references" className="scroll-mt-16" aria-labelledby="references-heading">
            <button
              type="button"
              aria-expanded={referencesOpen}
              aria-controls="references-panel"
              onClick={() => setReferencesOpen((prev) => !prev)}
              className="vd-section-heading group flex w-full items-center justify-between gap-3 text-left transition-colors hover:bg-[var(--bg-secondary)] cursor-pointer"
            >
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono-code text-xs font-medium text-[var(--accent)]">04</span>
                <h2
                  id="references-heading"
                  className="font-sans text-[20px] sm:text-[22px] font-normal leading-[1.2] tracking-[-0.022em] text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors"
                >
                  References
                </h2>
              </div>
              <span className="inline-flex items-center gap-2 font-mono-code text-[11px] text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors">
                <span>
                  {study.references.length} sources · {referencesOpen ? 'Hide' : 'Expand'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[var(--text-muted)] transition-transform duration-200 ${
                    referencesOpen ? 'rotate-180 text-[var(--accent)]' : 'rotate-0'
                  }`}
                  aria-hidden="true"
                />
              </span>
            </button>

            <div
              id="references-panel"
              className={`vd-accordion ${referencesOpen ? '' : 'pointer-events-none'}`}
              data-open={referencesOpen ? 'true' : 'false'}
              aria-hidden={!referencesOpen}
            >
              <div className="vd-accordion-inner">
                <ol className="px-5 sm:px-8 py-6 space-y-2.5">
                  {study.references.map((ref) => (
                    <li
                      key={ref.id}
                      className="group flex items-baseline gap-3 text-xs sm:text-[13px] leading-relaxed"
                    >
                      <span className="font-mono-code text-[11px] text-[var(--text-faint)] w-5 shrink-0 tabular-nums">
                        {String(ref.id).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="text-[var(--text-secondary)]">{ref.citation} </span>
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={referencesOpen ? 0 : -1}
                          className="inline-flex items-center gap-0.5 font-mono-code text-[11.5px] text-[var(--accent)] hover:underline break-all"
                        >
                          <span>{ref.sourceDomain}</span>
                          <ArrowUpRight
                            className="w-3 h-3 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                          />
                        </a>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          {/* Bottom Return Navigation Bar */}
          <div className="mx-5 sm:mx-8 mt-6 pt-6 border-t border-dashed border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              className="group inline-flex items-center gap-2 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 font-mono-code text-xs text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <ArrowLeft
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
              <span>Back to portfolio</span>
            </button>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Scroll back to top of case study"
              className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono-code text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <ArrowUp className="w-3 h-3" aria-hidden="true" />
              <span>Top</span>
            </button>
          </div>

          {/* Cinema Articles Section at Bottom of Cinema Page */}
          <div className="px-5 sm:px-8 mt-10">
            <CinemaArticlesSection
              currentCaseStudySlug={study.slug}
              onOpenCaseStudy={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            />
          </div>
        </article>
        </div>
      </main>

      {/* Sticky Curtain-Reveal ASCII IMAX Cinema Footer (The Prestige, Ford v Ferrari, The Batman, Dune) */}
      <CinemaFooter theme={theme} name={personal.name} initialReel="prestige" />
    </div>
  );
};
