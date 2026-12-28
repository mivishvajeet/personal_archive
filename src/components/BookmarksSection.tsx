import React, { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { BookmarkItem, BookmarkKind } from '../data/portfolioData';

interface BookmarksSectionProps {
  bookmarks: BookmarkItem[];
}

type BookmarkFilter = 'all' | BookmarkKind;

const FILTERS: Array<{ id: BookmarkFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'youtube', label: 'Video' },
  { id: 'article', label: 'Reading' },
  { id: 'x', label: 'Threads' },
];

export const BookmarksSection: React.FC<BookmarksSectionProps> = ({
  bookmarks,
}) => {
  const [filter, setFilter] = useState<BookmarkFilter>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return bookmarks;
    return bookmarks.filter((item) => item.kind === filter);
  }, [bookmarks, filter]);

  return (
    <section
      id="bookmarks"
      aria-label="Bookmarks and saved links"
      className="archival-fade-up space-y-10 sm:space-y-12"
    >
      {/* Seamless Full-Width Background Artwork — smooth vertical + radial CSS gradient masks dissolve all edges into var(--bg-canvas) */}
      <div>
        <div className="archival-merge-mask-y relative left-1/2 -translate-x-1/2 w-screen h-[clamp(260px,38vw,540px)] overflow-hidden">
          <img
            src="/art/socrates-wide.webp"
            alt="The Death of Socrates painting by Jacques-Louis David"
            width={2160}
            height={780}
            loading="lazy"
            decoding="async"
            className="archival-merge-plate block h-full w-full object-cover object-[50%_44%]"
          />
        </div>

        {/* Centered Editorial Title — directly meets faded bottom edge with no gap or divider */}
        <header className="relative z-10 mx-auto -mt-10 sm:-mt-16 md:-mt-24 max-w-2xl text-center space-y-2.5">
          <p className="font-mono-code text-[10.5px] uppercase tracking-[0.18em] text-[var(--accent)]/85">
            Bookmarks
          </p>

          <h2 className="font-sans text-[34px] sm:text-[48px] font-medium leading-[1.02] tracking-[-0.035em] text-[var(--text-primary)]">
            Links worth{' '}
            <span className="font-serif-editorial italic font-normal tracking-[-0.015em] underline decoration-[var(--accent)]/55 decoration-[1.5px] underline-offset-[6px]">
              keeping
            </span>
          </h2>
        </header>
      </div>

      {/* Minimal Filter Tabs */}
      <div
        role="group"
        aria-label="Filter bookmarks by type"
        className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-x-6 sm:gap-x-7 gap-y-2 pb-3.5 border-b border-[var(--border-subtle)] font-mono-code text-[10.5px] sm:text-[11px] uppercase tracking-[0.14em]"
      >
        {FILTERS.map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(item.id)}
              className={`pb-1 transition-colors cursor-pointer ${
                active
                  ? 'text-[var(--accent)] border-b border-[var(--accent)] font-medium'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border-b border-transparent'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Minimal Brutalist Hairline Index — ultra-compact single rows on mobile */}
      <ol className="mx-auto max-w-3xl divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
        {filtered.map((item, idx) => (
          <li key={item.id}>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-baseline gap-3.5 sm:gap-6 py-3.5 sm:py-5 transition-colors hover:text-[var(--accent)]"
            >
              <span className="shrink-0 font-mono-code text-[10.5px] sm:text-[11px] tabular-nums text-[var(--text-faint)] group-hover:text-[var(--accent)] transition-colors">
                {String(idx + 1).padStart(2, '0')}
              </span>

              <div className="min-w-0 flex-1 sm:space-y-1">
                <h3 className="font-serif-editorial text-[19px] sm:text-[25px] leading-[1.2] tracking-[-0.01em] text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                  {item.title}
                </h3>
                <p className="hidden sm:block font-sans text-[13.5px] leading-[1.6] text-[var(--text-muted)]">
                  {item.description}
                </p>
              </div>

              <div className="hidden sm:flex shrink-0 items-center gap-2 font-mono-code text-[10.5px] uppercase tracking-[0.1em] text-[var(--text-faint)] group-hover:text-[var(--accent)] transition-colors">
                <span>{item.source}</span>
                <ArrowUpRight
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
              </div>

              <ArrowUpRight
                className="sm:hidden shrink-0 size-3.5 text-[var(--text-faint)] group-hover:text-[var(--accent)] transition-colors"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
};
