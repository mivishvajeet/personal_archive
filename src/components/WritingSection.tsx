import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { WRITING_ESSAYS } from '../data/writingData';

interface WritingSectionProps {
  onOpenWritingPage: (essayId?: string) => void;
}

export const WritingSection: React.FC<WritingSectionProps> = ({ onOpenWritingPage }) => {
  return (
    <section
      id="writing"
      data-bird-perch="true"
      className="reveal-section scroll-mt-14"
      aria-labelledby="writing-heading"
    >
      {/* Section Header */}
      <div className="vd-section-heading flex items-center justify-between gap-3">
        <span className="font-mono-code text-[11px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
          Writing
        </span>
        <span className="font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
          {WRITING_ESSAYS.length} articles
        </span>
      </div>

      {/* Compact Editorial Gateway — Clicking "How I Think," opens the dedicated Writing page */}
      <div className="px-4 sm:px-6 pt-8 sm:pt-9 pb-6 sm:pb-7 border-b border-[var(--border-subtle)]">
        <button
          type="button"
          onClick={() => onOpenWritingPage()}
          data-cursor="Open writing"
          className="group inline-flex flex-wrap items-baseline gap-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
        >
          <h2
            id="writing-heading"
            className="font-serif-editorial text-[42px] sm:text-[54px] font-normal leading-[1] tracking-[-0.025em] text-[var(--text-primary)] group-hover:underline decoration-[var(--border-strong)] underline-offset-8"
          >
            How I Think,
          </h2>
          <ArrowUpRight
            className="size-6 sm:size-7 text-[var(--text-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)] shrink-0"
            aria-hidden="true"
          />
        </button>

        <p className="mt-3 max-w-[54ch] text-[14.5px] leading-[1.68] text-[var(--text-secondary)]">
          Notes on life, nostalgia, philosophy, things I keep returning to, and the Indian films that shaped how I watch the world.
        </p>
      </div>

      {/* Quiet Article Index Preview — first 4 items on home; opens Writing page for all */}
      <div className="divide-y divide-[var(--border-subtle)]">
        {WRITING_ESSAYS.slice(0, 4).map((essay) =>
          essay.externalUrl ? (
            <a
              key={essay.id}
              href={essay.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="Open external link"
              className="group flex w-full items-baseline gap-3.5 sm:gap-4 px-4 sm:px-6 py-4 text-left transition-colors duration-200 hover:bg-[var(--bg-surface)]/75 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span className="shrink-0 font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                {essay.number}
              </span>
              <span className="min-w-0 flex-1 inline-flex items-baseline gap-1.5 text-[15px] font-normal leading-[1.4] text-[var(--text-primary)] group-hover:underline decoration-[var(--border-strong)] underline-offset-4 truncate">
                <span className="truncate">{essay.title}</span>
                <ArrowUpRight className="size-3.5 shrink-0 text-[var(--text-faint)]" aria-hidden="true" />
              </span>
              <span className="hidden sm:inline shrink-0 font-mono-code text-[10.5px] text-[var(--text-faint)]">
                {essay.categoryLabel}
              </span>
              <span className="shrink-0 font-mono-code text-[10.5px] text-[var(--text-faint)] tabular-nums">
                {essay.readTime}
              </span>
            </a>
          ) : (
            <button
              key={essay.id}
              type="button"
              onClick={() => onOpenWritingPage(essay.id)}
              data-cursor="Open article"
              className="group flex w-full items-baseline gap-3.5 sm:gap-4 px-4 sm:px-6 py-4 text-left transition-colors duration-200 hover:bg-[var(--bg-surface)]/75 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
            >
              <span className="shrink-0 font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                {essay.number}
              </span>
              <span className="min-w-0 flex-1 text-[15px] font-normal leading-[1.4] text-[var(--text-primary)] group-hover:underline decoration-[var(--border-strong)] underline-offset-4 truncate">
                {essay.title}
              </span>
              <span className="hidden sm:inline shrink-0 font-mono-code text-[10.5px] text-[var(--text-faint)]">
                {essay.categoryLabel}
              </span>
              <span className="shrink-0 font-mono-code text-[10.5px] text-[var(--text-faint)] tabular-nums">
                {essay.readTime}
              </span>
            </button>
          )
        )}
      </div>

      {WRITING_ESSAYS.length > 4 && (
        <div className="px-4 sm:px-6 pt-3 pb-1">
          <button
            type="button"
            onClick={() => onOpenWritingPage()}
            className="inline-flex cursor-pointer items-center gap-1.5 font-mono-code text-[11px] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
          >
            <span>View all {WRITING_ESSAYS.length} articles</span>
            <ArrowUpRight className="size-3" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
};
