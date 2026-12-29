import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Moon, Sun } from 'lucide-react';
import {
  WRITING_CATEGORIES,
  WRITING_ESSAYS,
  type WritingBlock,
  type WritingCategory,
  type WritingEssay,
} from '../data/writingData';
import { CosmicFooter } from './CosmicFooter';

function renderInlineEmphasis(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-[var(--text-primary)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={i} className="italic text-[var(--text-primary)]/90">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function renderEssayBlock(block: WritingBlock, idx: number): React.ReactNode {
  switch (block.type) {
    case 'h2':
      return (
        <h2
          key={idx}
          className="pt-6 font-serif-editorial text-[28px] sm:text-[34px] font-normal leading-[1.16] tracking-[-0.02em] text-[var(--text-primary)]"
        >
          {block.text}
        </h2>
      );
    case 'verse':
      return (
        <figure
          key={idx}
          className="my-8 rounded-r-[10px] border-l-2 border-[var(--text-primary)]/35 bg-[var(--bg-surface)]/75 px-5 py-5 sm:px-7 sm:py-6"
        >
          <blockquote
            lang={block.lang}
            className="space-y-1.5 text-[18px] sm:text-[20px] font-semibold leading-[1.75] tracking-[0.005em] text-[var(--text-primary)]"
          >
            {block.lines.map((line, lineIdx) => (
              <p key={lineIdx}>{line}</p>
            ))}
          </blockquote>
          {block.citation && (
            <figcaption className="mt-3 font-sans text-[11px] text-[var(--text-muted)]">
              ({block.citation})
            </figcaption>
          )}
        </figure>
      );
    case 'pullquote':
      return (
        <p
          key={idx}
          className="pt-3 font-serif-editorial text-[22px] sm:text-[26px] font-normal leading-[1.42] tracking-[-0.015em] text-[var(--text-primary)]"
        >
          {block.text}
        </p>
      );
    case 'divider':
      return (
        <hr
          key={idx}
          className="my-10 border-0 border-t border-[var(--border-subtle)]"
        />
      );
    case 'references':
      return (
        <section key={idx} aria-label={block.title} className="pt-2 space-y-6">
          <h2 className="font-serif-editorial text-[26px] sm:text-[30px] font-normal leading-[1.2] tracking-[-0.018em] text-[var(--text-primary)]">
            {block.title}
          </h2>
          <div className="space-y-6">
            {block.groups.map((group) => (
              <div key={group.heading} className="space-y-2.5">
                <h3 className="font-sans text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">
                  {group.heading}
                </h3>
                <ol className="space-y-2.5 text-[14.5px] sm:text-[15.5px] leading-[1.65] text-[var(--text-secondary)]">
                  {group.items.map((item) => (
                    <li key={item.index} className="flex items-baseline gap-3">
                      <span className="shrink-0 w-5 font-sans text-[11px] text-[var(--text-faint)] tabular-nums">
                        {item.index}.
                      </span>
                      <span className="min-w-0 flex-1">
                        {item.url && item.linkLabel ? (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-baseline gap-1 text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--border-strong)] hover:decoration-[var(--text-primary)] transition-colors"
                          >
                            <span>{item.linkLabel}</span>
                            <ArrowUpRight className="size-3.5 shrink-0 self-center text-[var(--text-muted)]" aria-hidden="true" />
                          </a>
                        ) : (
                          renderInlineEmphasis(item.text)
                        )}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>
      );
    case 'p':
    default:
      return <p key={idx}>{renderInlineEmphasis(block.text)}</p>;
  }
}

interface WritingPageProps {
  initialEssayId?: string | null;
  theme: 'light' | 'dark';
  onToggleTheme: (origin?: { x: number; y: number }) => void;
  onBack: () => void;
  onSelectEssay?: (essayId?: string) => void;
  onOpenCaseStudy?: (studyId: 'bollywood-star-economics') => void;
}

export const WritingPage: React.FC<WritingPageProps> = ({
  initialEssayId = null,
  theme,
  onToggleTheme,
  onBack,
  onSelectEssay,
  onOpenCaseStudy,
}) => {
  const [category, setCategory] = useState<WritingCategory>('all');
  const [activeEssay, setActiveEssay] = useState<WritingEssay | null>(() => {
    if (!initialEssayId) return null;
    const found = WRITING_ESSAYS.find((e) => e.id === initialEssayId) ?? null;
    return found && !found.externalUrl ? found : null;
  });

  useEffect(() => {
    if (initialEssayId) {
      const found = WRITING_ESSAYS.find((e) => e.id === initialEssayId) ?? null;
      setActiveEssay(found && !found.externalUrl ? found : null);
    } else {
      setActiveEssay(null);
    }
  }, [initialEssayId]);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [activeEssay?.id]);

  // Escape steps back from an article page to the Writing index, then home
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (activeEssay) {
          setActiveEssay(null);
          onSelectEssay?.(undefined);
        } else {
          onBack();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEssay, onBack, onSelectEssay]);

  const handleThemeClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onToggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  const openArticle = (essay: WritingEssay) => {
    setActiveEssay(essay);
    onSelectEssay?.(essay.id);
  };

  const backToIndex = () => {
    setActiveEssay(null);
    onSelectEssay?.(undefined);
  };

  const internalEssays = useMemo(
    () => WRITING_ESSAYS.filter((essay) => !essay.externalUrl),
    []
  );

  const visibleEssays = useMemo(() => {
    if (category === 'all') return WRITING_ESSAYS;
    return WRITING_ESSAYS.filter((essay) => essay.category === category);
  }, [category]);

  // Full dedicated article page (no popup/modal overlay)
  if (activeEssay) {
    const currentIdx = internalEssays.findIndex((e) => e.id === activeEssay.id);
    const prevEssay = currentIdx > 0 ? internalEssays[currentIdx - 1] : null;
    const nextEssay =
      currentIdx !== -1 && currentIdx < internalEssays.length - 1
        ? internalEssays[currentIdx + 1]
        : null;

    return (
      <div className="vd-page-enter flex min-h-screen flex-col overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent)] selection:text-[var(--accent-ink)]">
        <header className="fixed top-0 inset-x-0 z-40 bg-[var(--bg-canvas)] md:bg-[var(--bg-canvas)]/92 md:backdrop-blur-md border-b border-[var(--border-subtle)]/75">
          <div className="mx-auto flex h-14 max-w-[46rem] items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={backToIndex}
                className="inline-flex h-8 items-center gap-1.5 rounded-full text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
                <span>All writing</span>
              </button>
              <span className="text-[var(--border-strong)]" aria-hidden="true">/</span>
              <button
                type="button"
                onClick={onBack}
                className="text-[13px] text-[var(--text-faint)] transition-colors hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
              >
                Home
              </button>
            </div>

            <button
              type="button"
              onClick={handleThemeClick}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex size-8 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer touch-manipulation"
            >
              {theme === 'dark' ? (
                <Sun className="size-4" strokeWidth={1.7} aria-hidden="true" />
              ) : (
                <Moon className="size-4" strokeWidth={1.7} aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        <article className="mx-auto w-full max-w-[46rem] flex-1 px-4 sm:px-6 pt-24 sm:pt-30 pb-16 sm:pb-20">
          <header className="space-y-4 pb-8 sm:pb-10 border-b border-[var(--border-subtle)]">
            <p className="font-sans text-[11px] font-medium text-[var(--text-faint)] tabular-nums">
              {activeEssay.number} · {activeEssay.categoryLabel} · {activeEssay.year} ·{' '}
              {activeEssay.readTime} read
            </p>
            <h1 className="font-serif-editorial text-[36px] sm:text-[52px] font-normal leading-[1.06] tracking-[-0.025em] text-[var(--text-primary)] text-balance">
              {activeEssay.title}
            </h1>
            <p className="max-w-[58ch] text-[16px] sm:text-[18px] leading-[1.6] text-[var(--text-muted)]">
              {activeEssay.subtitle}
            </p>
          </header>

          <div className="pt-9 sm:pt-11 space-y-6 text-[16.5px] sm:text-[17.5px] leading-[1.82] text-[var(--text-secondary)]">
            {activeEssay.blocks && activeEssay.blocks.length > 0
              ? activeEssay.blocks.map((block, idx) => renderEssayBlock(block, idx))
              : activeEssay.body.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
          </div>

          {activeEssay.linkedCaseStudyId && onOpenCaseStudy && (
            <div className="mt-12 border-t border-[var(--border-subtle)] pt-7">
              <button
                type="button"
                onClick={() => onOpenCaseStudy(activeEssay.linkedCaseStudyId!)}
                className="inline-flex items-center gap-1.5 text-[14.5px] font-medium text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--border-strong)] hover:decoration-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <span>{activeEssay.linkedCaseStudyLabel ?? 'Open related essay'}</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Previous / Next article navigation */}
          {(prevEssay || nextEssay) && (
            <nav
              aria-label="More articles"
              className="mt-14 pt-8 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-6"
            >
              <div>
                {prevEssay && (
                  <button
                    type="button"
                    onClick={() => openArticle(prevEssay)}
                    className="group flex flex-col items-start gap-1 text-left cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-faint)]">
                      <ArrowLeft className="size-3" aria-hidden="true" />
                      <span>Previous</span>
                    </span>
                    <span className="font-serif-editorial text-[22px] leading-[1.2] text-[var(--text-primary)] group-hover:underline decoration-[var(--border-strong)] underline-offset-4">
                      {prevEssay.title}
                    </span>
                  </button>
                )}
              </div>

              <div className="sm:flex sm:justify-end">
                {nextEssay && (
                  <button
                    type="button"
                    onClick={() => openArticle(nextEssay)}
                    className="group flex flex-col items-start sm:items-end gap-1 text-left sm:text-right cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-faint)]">
                      <span>Next</span>
                      <ArrowRight className="size-3" aria-hidden="true" />
                    </span>
                    <span className="font-serif-editorial text-[22px] leading-[1.2] text-[var(--text-primary)] group-hover:underline decoration-[var(--border-strong)] underline-offset-4">
                      {nextEssay.title}
                    </span>
                  </button>
                )}
              </div>
            </nav>
          )}
        </article>

        <CosmicFooter
          maxWidthClass="max-w-[46rem]"
          tagline="Courage is attention, held steady."
          taglineEmoji="🧭"
        />
      </div>
    );
  }

  return (
    <div className="vd-page-enter flex min-h-screen flex-col overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent)] selection:text-[var(--accent-ink)]">
      {/* Fixed Minimal Top Navigation Bar */}
      <header className="fixed top-0 inset-x-0 z-40 bg-[var(--bg-canvas)] md:bg-[var(--bg-canvas)]/92 md:backdrop-blur-md border-b border-[var(--border-subtle)]/75">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-4 px-4 sm:px-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-8 items-center gap-1.5 rounded-full text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Home</span>
          </button>

          <span className="hidden sm:inline font-sans text-[11px] font-medium text-[var(--text-faint)]">
            Writing · How I Think,
          </span>

          <button
            type="button"
            onClick={handleThemeClick}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex size-8 items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer touch-manipulation"
          >
            {theme === 'dark' ? (
              <Sun className="size-4" strokeWidth={1.7} aria-hidden="true" />
            ) : (
              <Moon className="size-4" strokeWidth={1.7} aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 sm:px-8 pb-8 sm:pb-10">
        {/* Editorial Opening Header */}
        <section className="pt-26 sm:pt-34 pb-10 sm:pb-12 border-b border-[var(--border-subtle)] max-w-2xl">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-faint)]">
              Personal essays &amp; notes · {WRITING_ESSAYS.length} pieces
            </span>
          </div>
          <h1 className="mt-4 font-serif-editorial text-[48px] sm:text-[68px] font-normal leading-[0.98] tracking-[-0.03em] text-[var(--text-primary)] text-balance">
            How I Think,
          </h1>
          <p className="mt-5 max-w-[54ch] text-[15.5px] sm:text-[17px] leading-[1.7] text-[var(--text-secondary)]">
            A quiet shelf of things I return to: reflections on life, solitude, nostalgia, philosophy, small anchors worth keeping, and the Indian films that taught me how to pay attention.
          </p>
        </section>

        {/* Category Filter Tabs */}
        <section aria-label="Articles" className="pt-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-[var(--border-subtle)] pb-1">
            <h2 className="pb-2.5 text-[15px] font-medium text-[var(--text-primary)]">
              Articles
            </h2>

            <div
              role="tablist"
              aria-label="Filter articles by subject"
              className="flex items-center gap-5 overflow-x-auto no-scrollbar"
            >
              {WRITING_CATEGORIES.map((tab) => {
                const active = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(tab.id)}
                    className={`relative shrink-0 py-2.5 text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'font-medium text-[var(--text-primary)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[var(--text-primary)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Editorial Essay Index */}
          <div className="divide-y divide-[var(--border-subtle)]">
            {visibleEssays.map((essay) => (
              <article key={essay.id} className="group">
                {essay.externalUrl ? (
                  <a
                    href={essay.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="Open external link"
                    className="flex w-full items-start gap-4 sm:gap-8 py-7 sm:py-8 text-left transition-colors duration-200 hover:bg-[var(--bg-surface)]/55 -mx-3 px-3 rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    <span className="pt-1.5 shrink-0 font-sans text-[11px] font-medium text-[var(--text-faint)] tabular-nums">
                      {essay.number}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <h3 className="inline-flex items-baseline gap-2 font-serif-editorial text-[25px] sm:text-[31px] font-normal leading-[1.15] tracking-[-0.018em] text-[var(--text-primary)] group-hover:underline decoration-[var(--border-strong)] underline-offset-4">
                          <span>{essay.title}</span>
                          <ArrowUpRight className="size-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                        </h3>
                        <span className="shrink-0 font-sans text-[11px] text-[var(--text-faint)] tabular-nums">
                          {essay.readTime}
                        </span>
                      </div>

                      <p className="mt-2.5 max-w-[60ch] text-[15px] leading-[1.65] text-[var(--text-secondary)]">
                        {essay.subtitle}
                      </p>

                      <p className="mt-3 font-sans text-[11px] text-[var(--text-muted)]">
                        {essay.categoryLabel} · {essay.year}
                      </p>
                    </div>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => openArticle(essay)}
                    data-cursor="Read article"
                    className="flex w-full items-start gap-4 sm:gap-8 py-7 sm:py-8 text-left transition-colors duration-200 hover:bg-[var(--bg-surface)]/55 -mx-3 px-3 rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
                  >
                    <span className="pt-1.5 shrink-0 font-sans text-[11px] font-medium text-[var(--text-faint)] tabular-nums">
                      {essay.number}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <h3 className="font-serif-editorial text-[25px] sm:text-[31px] font-normal leading-[1.15] tracking-[-0.018em] text-[var(--text-primary)] group-hover:underline decoration-[var(--border-strong)] underline-offset-4">
                          {essay.title}
                        </h3>
                        <span className="shrink-0 font-sans text-[11px] text-[var(--text-faint)] tabular-nums">
                          {essay.readTime}
                        </span>
                      </div>

                      <p className="mt-2.5 max-w-[60ch] text-[15px] leading-[1.65] text-[var(--text-secondary)]">
                        {essay.subtitle}
                      </p>

                      <p className="mt-3 font-sans text-[11px] text-[var(--text-muted)]">
                        {essay.categoryLabel} · {essay.year}
                      </p>
                    </div>
                  </button>
                )}
              </article>
            ))}
          </div>
        </section>
      </main>

      <figure
        aria-hidden="true"
        className="writing-footer-mask pointer-events-none select-none relative z-0 -mt-2 sm:-mt-4 w-full overflow-hidden"
      >
        <div className="mx-auto h-[clamp(220px,31vw,420px)] w-full max-w-[1200px]">
          <img
            src="/art/writing-senate.webp"
            alt="Classical sunlit senate hall with marble columns and robed scholars"
            width={1200}
            height={618}
            loading="lazy"
            decoding="async"
            className="writing-footer-plate block h-full w-full object-cover object-[50%_38%]"
          />
        </div>
      </figure>

      <CosmicFooter
        maxWidthClass="max-w-4xl"
        tagline="Fear is the mind-killer"
        taglineEmoji="🏜️"
        className="!border-t-0"
      />
    </div>
  );
};
