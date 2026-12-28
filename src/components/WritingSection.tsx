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
      <div className="flex items-center justify-between gap-3 pb-4">
        <span className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
          Writing
        </span>
        <span className="font-sans text-[11px] font-medium text-[var(--text-faint)] tabular-nums">
          {WRITING_ESSAYS.length} articles
        </span>
      </div>

      {/* Compact Editorial Gateway — Clicking "How I Think," opens the dedicated Writing page */}
      <div className="pt-2 pb-8 border-b border-[var(--border-subtle)]">
        <button
          type="button"
          onClick={() => onOpenWritingPage()}
          data-cursor="Open writing"
          className="group inline-flex flex-wrap items-baseline gap-3 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
        >
          <h2
            id="writing-heading"
            className="font-serif-editorial text-[42px] sm:text-[54px] font-normal leading-[1] tracking-[-0.025em] text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors"
          >
            How I Think,
          </h2>
          <ArrowUpRight
            className="size-6 sm:size-7 text-[var(--text-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)] shrink-0"
            aria-hidden="true"
          />
        </button>

        <p className="mt-3 max-w-[54ch] text-[14.5px] leading-[1.68] text-[var(--text-secondary)]">
          Notes on life, nostalgia, philosophy, things I keep returning to, and the Indian films that shaped how I watch the world.
        </p>
      </div>

      {/* Minimal Hairline Article Index */}
      <div className="divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
        {WRITING_ESSAYS.slice(0, 4).map((essay) =>
          essay.externalUrl ? (
            <a
              key={essay.id}
              href={essay.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="Open external link"
              className="group flex w-full items-baseline gap-4 py-4.5 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <span className="shrink-0 font-sans text-[11px] font-medium text-[var(--text-faint)] group-hover:text-[var(--accent)] transition-colors tabular-nums">
                {essay.number}
              </span>
              <span className="min-w-0 flex-1 inline-flex items-baseline gap-1.5 font-serif-editorial text-[21px] sm:text-[23px] font-normal leading-[1.2] text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors truncate">
                <span className="truncate">{essay.title}</span>
                <ArrowUpRight className="size-3.5 shrink-0 text-[var(--text-faint)] group-hover:text-[var(--accent)]" aria-hidden="true" />
              </span>
              <span className="hidden sm:inline shrink-0 font-sans text-[10.5px] font-medium uppercase tracking-[0.1em] text-[var(--text-faint)]">
                {essay.categoryLabel}
              </span>
              <span className="shrink-0 font-sans text-[11px] text-[var(--text-faint)] tabular-nums">
                {essay.readTime}
              </span>
            </a>
          ) : (
            <button
              key={essay.id}
              type="button"
              onClick={() => onOpenWritingPage(essay.id)}
              data-cursor="Open article"
              className="group flex w-full items-baseline gap-4 py-4.5 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
            >
              <span className="shrink-0 font-sans text-[11px] font-medium text-[var(--text-faint)] group-hover:text-[var(--accent)] transition-colors tabular-nums">
                {essay.number}
              </span>
              <span className="min-w-0 flex-1 font-serif-editorial text-[21px] sm:text-[23px] font-normal leading-[1.2] text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors truncate">
                {essay.title}
              </span>
              <span className="hidden sm:inline shrink-0 font-sans text-[10.5px] font-medium uppercase tracking-[0.1em] text-[var(--text-faint)]">
                {essay.categoryLabel}
              </span>
              <span className="shrink-0 font-sans text-[11px] text-[var(--text-faint)] tabular-nums">
                {essay.readTime}
              </span>
            </button>
          )
        )}
      </div>

      {WRITING_ESSAYS.length > 4 && (
        <div className="pt-4">
          <button
            type="button"
            onClick={() => onOpenWritingPage()}
            className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] transition-colors hover:text-[var(--accent)]"
          >
            <span>View all {WRITING_ESSAYS.length} articles</span>
            <ArrowUpRight className="size-3" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
};
