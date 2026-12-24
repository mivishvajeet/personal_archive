import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowUpRight, Moon, Sun, X } from 'lucide-react';
import {
  FEATURED_REFLECTION,
  WRITING_CATEGORIES,
  WRITING_ESSAYS,
  type WritingCategory,
  type WritingEssay,
} from '../data/writingData';

interface WritingPageProps {
  initialEssayId?: string | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onBack: () => void;
  onOpenCaseStudy?: (studyId: 'bollywood-star-economics') => void;
}

export const WritingPage: React.FC<WritingPageProps> = ({
  initialEssayId = null,
  theme,
  onToggleTheme,
  onBack,
  onOpenCaseStudy,
}) => {
  const [category, setCategory] = useState<WritingCategory>('all');
  const [activeEssay, setActiveEssay] = useState<WritingEssay | null>(() => {
    if (!initialEssayId) return null;
    return WRITING_ESSAYS.find((e) => e.id === initialEssayId) ?? null;
  });

  useEffect(() => {
    if (initialEssayId) {
      const found = WRITING_ESSAYS.find((e) => e.id === initialEssayId) ?? null;
      setActiveEssay(found);
    } else {
      setActiveEssay(null);
    }
  }, [initialEssayId]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Escape closes essay reader first, otherwise navigates back to home
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeEssay) {
          e.preventDefault();
          setActiveEssay(null);
        } else {
          e.preventDefault();
          onBack();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEssay, onBack]);

  useEffect(() => {
    if (!activeEssay) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [activeEssay]);

  const visibleEssays = useMemo(() => {
    if (category === 'all') return WRITING_ESSAYS;
    return WRITING_ESSAYS.filter((essay) => essay.category === category);
  }, [category]);

  return (
    <div className="ak-page-enter min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] selection:bg-[var(--accent)] selection:text-[var(--accent-ink)]">
      {/* Sticky Minimal Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-4 px-5 sm:px-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)] cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Home</span>
          </button>

          <span className="hidden sm:inline font-mono-code text-[11px] text-[var(--text-faint)]">
            Writing · How I Think,
          </span>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="size-4" aria-hidden="true" />
            ) : (
              <Moon className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 sm:px-8 pb-24">
        {/* Editorial Opening Header */}
        <section className="pt-14 sm:pt-20 pb-12 border-b border-[var(--border-subtle)]">
          <p className="font-mono-code text-[11px] text-[var(--text-faint)]">
            Personal essays &amp; notes · {WRITING_ESSAYS.length} pieces
          </p>
          <h1 className="mt-4 font-serif-editorial text-[52px] sm:text-[72px] font-normal leading-[0.98] tracking-[-0.03em] text-[var(--text-primary)] text-balance">
            How I Think,
          </h1>
          <p className="mt-5 max-w-[58ch] text-[16px] sm:text-[17px] leading-[1.7] text-[var(--text-secondary)]">
            A quiet shelf of things I return to: reflections on time, ordinary days, nostalgia, philosophy, small anchors worth keeping, and the Indian films that taught me how to pay attention.
          </p>
        </section>

        {/* Featured Standalone Reflection — generous visual breathing room */}
        <figure
          aria-label="Featured reflection"
          className="py-16 sm:py-24 border-b border-[var(--border-subtle)]"
        >
          <div className="mx-auto max-w-[56ch]">
            <figcaption className="mb-8 font-mono-code text-[11px] tracking-[0.04em] text-[var(--text-faint)]">
              Featured reflection · {FEATURED_REFLECTION.label}
            </figcaption>

            <blockquote className="space-y-7 font-serif-editorial text-[26px] sm:text-[34px] leading-[1.4] tracking-[-0.015em] text-[var(--text-primary)]">
              {FEATURED_REFLECTION.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </blockquote>
          </div>
        </figure>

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
                <button
                  type="button"
                  onClick={() => setActiveEssay(essay)}
                  data-cursor="Read article"
                  className="flex w-full items-start gap-5 sm:gap-8 py-8 text-left transition-colors duration-200 hover:bg-[var(--bg-surface)]/55 -mx-3 px-3 rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
                >
                  <span className="pt-1.5 shrink-0 font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                    {essay.number}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h3 className="font-serif-editorial text-[26px] sm:text-[31px] font-normal leading-[1.15] tracking-[-0.018em] text-[var(--text-primary)] group-hover:underline decoration-[var(--border-strong)] underline-offset-4">
                        {essay.title}
                      </h3>
                      <span className="shrink-0 font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                        {essay.readTime}
                      </span>
                    </div>

                    <p className="mt-2.5 max-w-[60ch] text-[15px] leading-[1.65] text-[var(--text-secondary)]">
                      {essay.subtitle}
                    </p>

                    <p className="mt-3 font-mono-code text-[11px] text-[var(--text-muted)]">
                      {essay.categoryLabel} · {essay.year}
                    </p>
                  </div>
                </button>
              </article>
            ))}
          </div>
        </section>
      </main>

      {/* Editorial Reader Overlay */}
      {activeEssay &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="writing-reader-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveEssay(null);
            }}
            className="ak-modal-backdrop fixed inset-0 z-[82] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-6"
          >
            <div className="ak-modal-panel relative flex max-h-[88vh] w-full max-w-[700px] flex-col overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-[0_28px_72px_-20px_rgba(0,0,0,0.48)]">
              <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-5 sm:px-7 py-3.5">
                <div className="flex items-center gap-2.5 font-mono-code text-[11px] text-[var(--text-muted)]">
                  <span className="tabular-nums">{activeEssay.number}</span>
                  <span>·</span>
                  <span>{activeEssay.categoryLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveEssay(null)}
                  aria-label="Close article"
                  className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 sm:px-10 py-8 sm:py-11">
                <p className="font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                  {activeEssay.year} · {activeEssay.readTime} read
                </p>
                <h2
                  id="writing-reader-title"
                  className="mt-2.5 font-serif-editorial text-[34px] sm:text-[44px] font-normal leading-[1.06] tracking-[-0.022em] text-[var(--text-primary)] text-balance"
                >
                  {activeEssay.title}
                </h2>
                <p className="mt-3.5 text-[15.5px] leading-[1.6] text-[var(--text-muted)]">
                  {activeEssay.subtitle}
                </p>

                <div className="mt-9 space-y-5 text-[16px] leading-[1.82] text-[var(--text-secondary)]">
                  {activeEssay.body.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                {activeEssay.linkedCaseStudyId && onOpenCaseStudy && (
                  <div className="mt-10 border-t border-[var(--border-subtle)] pt-6">
                    <button
                      type="button"
                      onClick={() => {
                        const target = activeEssay.linkedCaseStudyId!;
                        setActiveEssay(null);
                        onOpenCaseStudy(target);
                      }}
                      className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--text-primary)] underline underline-offset-4 decoration-[var(--border-strong)] hover:decoration-[var(--text-primary)] transition-colors cursor-pointer"
                    >
                      <span>{activeEssay.linkedCaseStudyLabel ?? 'Open related essay'}</span>
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
