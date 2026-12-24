import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, X } from 'lucide-react';
import {
  FEATURED_REFLECTION,
  WRITING_CATEGORIES,
  WRITING_ESSAYS,
  type WritingCategory,
  type WritingEssay,
} from '../data/writingData';

interface WritingSectionProps {
  onOpenCaseStudy?: (studyId: 'bollywood-star-economics') => void;
}

export const WritingSection: React.FC<WritingSectionProps> = ({ onOpenCaseStudy }) => {
  const [category, setCategory] = useState<WritingCategory>('all');
  const [activeEssay, setActiveEssay] = useState<WritingEssay | null>(null);

  const visibleEssays = useMemo(() => {
    if (category === 'all') return WRITING_ESSAYS;
    return WRITING_ESSAYS.filter((essay) => essay.category === category);
  }, [category]);

  // Escape key & scroll lock when reading an essay
  useEffect(() => {
    if (!activeEssay) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveEssay(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeEssay]);

  return (
    <section
      id="writing"
      data-bird-perch="true"
      className="reveal-section scroll-mt-14"
      aria-labelledby="writing-heading"
    >
      {/* Section Header */}
      <div className="ak-section-heading flex items-center justify-between gap-3">
        <span className="font-mono-code text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
          Writing
        </span>
        <span className="font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
          {WRITING_ESSAYS.length} notes
        </span>
      </div>

      {/* Editorial Opening Headline */}
      <div className="px-5 sm:px-6 pt-9 pb-8 border-b border-[var(--border-subtle)]">
        <h2
          id="writing-heading"
          className="font-serif-editorial text-[40px] sm:text-[50px] font-normal leading-[1.03] tracking-[-0.025em] text-[var(--text-primary)]"
        >
          How I Think,
        </h2>
        <p className="mt-3 max-w-[54ch] text-[14.5px] leading-[1.68] text-[var(--text-secondary)]">
          Unrushed notes on life, nostalgia, philosophy, things I keep returning to, and the Indian films that shaped how I watch the world.
        </p>
      </div>

      {/* Featured Standalone Reflection — generous visual breathing room */}
      <figure
        aria-label="Featured reflection"
        className="px-5 sm:px-10 py-14 sm:py-20 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/45"
      >
        <div className="mx-auto max-w-[58ch]">
          <figcaption className="mb-7 font-mono-code text-[10.5px] uppercase tracking-[0.09em] text-[var(--text-faint)]">
            Featured reflection — {FEATURED_REFLECTION.label}
          </figcaption>

          <blockquote className="space-y-6 font-serif-editorial text-[24px] sm:text-[29px] leading-[1.42] tracking-[-0.012em] text-[var(--text-primary)]">
            {FEATURED_REFLECTION.paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </blockquote>
        </div>
      </figure>

      {/* Curated Category Tabs (clean hairline underline style) */}
      <div className="px-5 sm:px-6 border-b border-[var(--border-subtle)]">
        <div
          role="tablist"
          aria-label="Filter writings by subject"
          className="flex items-center gap-5 overflow-x-auto no-scrollbar py-1"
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
                className={`relative shrink-0 py-3 text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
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
              data-cursor="Read note"
              className="flex w-full items-start gap-4 sm:gap-6 px-5 sm:px-6 py-6 text-left transition-colors duration-200 hover:bg-[var(--bg-surface)]/75 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
            >
              <span className="pt-1 shrink-0 font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                {essay.number}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-[16px] sm:text-[17.5px] font-medium leading-[1.3] tracking-[-0.016em] text-[var(--text-primary)] group-hover:underline decoration-[var(--border-strong)] underline-offset-4">
                    {essay.title}
                  </h3>
                  <span className="shrink-0 font-mono-code text-[10.5px] text-[var(--text-faint)] tabular-nums">
                    {essay.readTime}
                  </span>
                </div>

                <p className="mt-1.5 max-w-[60ch] text-[13.5px] leading-[1.58] text-[var(--text-secondary)]">
                  {essay.subtitle}
                </p>

                <p className="mt-2.5 font-mono-code text-[10.5px] text-[var(--text-muted)]">
                  {essay.categoryLabel}
                </p>
              </div>
            </button>
          </article>
        ))}
      </div>

      {/* Editorial Reader Overlay */}
      {activeEssay &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="essay-reader-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveEssay(null);
            }}
            className="ak-modal-backdrop fixed inset-0 z-[82] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-6"
          >
            <div className="ak-modal-panel relative flex max-h-[88vh] w-full max-w-[680px] flex-col overflow-hidden rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] shadow-[0_28px_72px_-20px_rgba(0,0,0,0.48)]">
              <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-5 sm:px-7 py-3.5">
                <div className="flex items-center gap-3 font-mono-code text-[11px] text-[var(--text-muted)]">
                  <span className="tabular-nums">{activeEssay.number}</span>
                  <span>·</span>
                  <span>{activeEssay.categoryLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveEssay(null)}
                  aria-label="Close note"
                  className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 sm:px-9 py-8 sm:py-10">
                <p className="font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                  {activeEssay.year} · {activeEssay.readTime} read
                </p>
                <h2
                  id="essay-reader-title"
                  className="mt-2 font-serif-editorial text-[34px] sm:text-[42px] font-normal leading-[1.08] tracking-[-0.02em] text-[var(--text-primary)]"
                >
                  {activeEssay.title}
                </h2>
                <p className="mt-3 text-[15px] leading-[1.6] text-[var(--text-muted)]">
                  {activeEssay.subtitle}
                </p>

                <div className="mt-8 space-y-5 text-[15.5px] leading-[1.78] text-[var(--text-secondary)]">
                  {activeEssay.body.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                {activeEssay.linkedCaseStudyId && onOpenCaseStudy && (
                  <div className="mt-9 border-t border-[var(--border-subtle)] pt-6">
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
    </section>
  );
};
