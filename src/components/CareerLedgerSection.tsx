import React, { useState } from 'react';
import { ArrowUpRight, Plus } from 'lucide-react';
import { CAREER_MILESTONES } from '../data/milestonesData';
import type { TopProjectSlug } from '../data/topProjects';

interface CareerLedgerSectionProps {
  onOpenProject: (slug: TopProjectSlug) => void;
  onOpenTechArchive: () => void;
}

export const CareerLedgerSection: React.FC<CareerLedgerSectionProps> = ({
  onOpenProject,
  onOpenTechArchive,
}) => {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="w-full bg-[var(--bg-canvas)] px-5 py-20 text-[var(--text-primary)] md:px-12 md:py-28 lg:py-32 scroll-mt-16"
    >
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-12 md:grid-cols-12 md:items-start md:gap-10 lg:gap-16">
        {/* Sticky Left Column — Exact Reference Styling */}
        <header className="md:sticky md:top-28 md:col-span-5">
          <div className="mb-5 flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span className="font-sans text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-primary)]/60">
              Project · Ledger
            </span>
          </div>

          <h2
            id="experience-heading"
            className="font-sans text-[48px] font-bold leading-[0.95] tracking-[-0.045em] text-[var(--text-primary)] sm:text-[60px] md:text-[56px] lg:text-[72px]"
          >
            Where
            <br />
            I&rsquo;ve{' '}
            <span className="font-serif-editorial font-normal italic tracking-[-0.02em]">
              built
            </span>
            <span className="text-[var(--accent)]">.</span>
          </h2>

          <p className="mt-5 max-w-xs font-sans text-sm leading-relaxed text-[var(--text-primary)]/60">
            Select an entry to view milestones, architecture notes, and highlights from public repositories.
          </p>
        </header>

        {/* Right Column — Exact Reference Hairline Expandable Accordion Ledger */}
        <ol className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] md:col-span-7">
          {CAREER_MILESTONES.map((item) => {
            const isOpen = openId === item.id;
            const isActive = item.period.toLowerCase().includes('active');
            return (
              <li key={item.id} className="min-w-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`ledger-details-${item.id}`}
                  onClick={() => setOpenId((prev) => (prev === item.id ? null : item.id))}
                  className="group grid w-full grid-cols-[1fr_auto] items-start gap-x-4 gap-y-1 py-5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[var(--focus-ring)] sm:grid-cols-[112px_1fr_auto] sm:items-baseline sm:gap-x-6 sm:py-6"
                >
                  <span className="col-span-2 font-sans text-[12px] font-medium tabular-nums tracking-[0.02em] text-[var(--text-primary)]/50 transition-colors group-hover:text-[var(--accent)]/85 sm:col-span-1 sm:text-[13px]">
                    {item.period}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <h3
                        className={`font-sans text-[17px] font-bold leading-[1.2] tracking-[-0.02em] transition-all duration-200 group-hover:translate-x-0.5 sm:text-[19px] ${
                          isOpen
                            ? 'text-[var(--accent)]'
                            : 'text-[var(--text-primary)] group-hover:text-[var(--accent)]'
                        }`}
                      >
                        {item.title}
                      </h3>
                      {item.nativeTitle && (
                        <span className="font-sans text-[13px] font-normal text-[var(--text-primary)]/55">
                          {item.nativeTitle}
                        </span>
                      )}
                      {isActive && (
                        <span className="inline-flex items-center gap-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--accent)]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                          Active
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-sans text-[13px] text-[var(--text-primary)]/60">
                      {item.discipline}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                      isOpen
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)] rotate-45'
                        : 'border-[var(--text-primary)]/20 text-[var(--text-primary)]/65 group-hover:border-[var(--accent)]/60 group-hover:text-[var(--accent)]'
                    }`}
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  </span>
                </button>

                {/* Smooth Accordion Body */}
                <div
                  id={`ledger-details-${item.id}`}
                  aria-hidden={!isOpen}
                  className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="min-h-0">
                    <div className="pb-6 sm:pl-[136px] space-y-4">
                      <p className="font-sans text-[13.5px] leading-[1.7] text-[var(--text-primary)]/75">
                        {item.summary}
                      </p>

                      <ul className="space-y-2.5">
                        {item.highlights.map((note, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <span
                              aria-hidden="true"
                              className="mt-[10px] h-px w-3 shrink-0 bg-[var(--accent)]/70"
                            />
                            <p className="font-sans text-[13.5px] font-normal leading-[1.7] text-[var(--text-primary)]/75">
                              {note}
                            </p>
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
                        <span className="font-mono-code text-[10.5px] text-[var(--text-primary)]/50">
                          {item.stack.join(' · ')}
                        </span>

                        <div className="flex items-center gap-4">
                          {item.projectSlug ? (
                            <button
                              type="button"
                              onClick={() => onOpenProject(item.projectSlug!)}
                              className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-1 py-1.5 sm:py-0 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--accent)] hover:underline underline-offset-4 cursor-pointer"
                            >
                              <span>Case study</span>
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={onOpenTechArchive}
                              className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-1 py-1.5 sm:py-0 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--accent)] hover:underline underline-offset-4 cursor-pointer"
                            >
                              <span>Archive</span>
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          )}

                          <a
                            href={item.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-1 py-1.5 sm:py-0 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-primary)]/65 hover:text-[var(--accent)] hover:underline underline-offset-4"
                          >
                            <span>GitHub</span>
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};
