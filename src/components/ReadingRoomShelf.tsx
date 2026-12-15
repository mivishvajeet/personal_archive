import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ReadingShelfItem } from '../data/portfolioData';

interface ReadingRoomShelfProps {
  books: ReadingShelfItem[];
}

export const ReadingRoomShelf: React.FC<ReadingRoomShelfProps> = ({ books }) => {
  const [activeId, setActiveId] = useState<string>(books[0]?.id ?? '');
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const activeIndex = Math.max(
    0,
    books.findIndex((b) => b.id === activeId)
  );
  const activeBook = books[activeIndex] ?? books[0];

  const handleCoverError = (id: string) => {
    setFailedCovers((prev) => ({ ...prev, [id]: true }));
  };

  const selectBookAt = (nextIdx: number) => {
    const target = books[(nextIdx + books.length) % books.length];
    if (!target) return;
    setActiveId(target.id);
    const el = itemRefs.current[target.id];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  };

  return (
    <div className="space-y-3">
      {/* Tactile Physical Bookshelf with HD book covers on hover/tap & mobile scroll cues */}
      <div className="relative pt-1">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-20 w-5 bg-gradient-to-r from-[var(--bg-canvas)] to-transparent sm:hidden"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-20 w-7 bg-gradient-to-l from-[var(--bg-canvas)] to-transparent sm:hidden"
          aria-hidden="true"
        />

        <div
          className="overflow-x-auto scroll-smooth"
          style={{ scrollbarWidth: 'none' }}
          role="group"
          aria-label="Reading room bookshelf — hover or tap any book to view its cover"
        >
          <div className="flex items-end justify-start sm:justify-center gap-[5px] min-h-[236px] px-4 pt-2 pb-[1px]">
            {books.map((book) => {
              const isOpen = activeId === book.id;
              const coverWidth = Math.round(book.height * 0.66);
              const showCoverImage = Boolean(book.coverUrl && !failedCovers[book.id]);

              return (
                <button
                  key={book.id}
                  ref={(node) => {
                    itemRefs.current[book.id] = node;
                  }}
                  type="button"
                  aria-pressed={isOpen}
                  aria-label={`${book.title} by ${book.author}`}
                  onMouseEnter={() => setActiveId(book.id)}
                  onFocus={() => setActiveId(book.id)}
                  onClick={() => {
                    setActiveId(book.id);
                    const el = itemRefs.current[book.id];
                    if (el && window.innerWidth < 640) {
                      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                    }
                  }}
                  style={{
                    height: `${book.height}px`,
                    width: `${isOpen ? coverWidth : book.spineWidth}px`,
                  }}
                  className={`group relative flex-none rounded-t-[3px] rounded-b-[1px] overflow-hidden border transition-[width,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer text-left focus-visible:z-10 ${
                    isOpen
                      ? 'border-[var(--border-strong)] shadow-[0_10px_22px_-8px_rgba(0,0,0,0.45)] z-10'
                      : 'border-[var(--border-subtle)] shadow-[0_6px_12px_-6px_rgba(0,0,0,0.35)] hover:-translate-y-0.5'
                  }`}
                >
                  {/* Vertical Spine View */}
                  <div
                    aria-hidden={isOpen}
                    style={{
                      backgroundColor: book.spineBg,
                      color: book.spineText,
                    }}
                    className={`absolute inset-0 flex flex-col items-center justify-between py-3 px-1 transition-opacity duration-200 ${
                      isOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'
                    }`}
                  >
                    <span
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.05) 22%, rgba(0,0,0,0.04) 76%, rgba(0,0,0,0.28) 100%)',
                      }}
                    />
                    <span
                      className="relative z-10 w-3 h-[1.5px] opacity-45"
                      style={{ backgroundColor: book.spineText }}
                    />
                    <span
                      className="relative z-10 text-[11px] font-medium tracking-tight whitespace-nowrap overflow-hidden text-ellipsis max-h-[164px]"
                      style={{
                        writingMode: 'vertical-rl',
                        transform: 'rotate(180deg)',
                      }}
                    >
                      {book.title}
                    </span>
                    <span
                      className="relative z-10 w-3 h-[1.5px] opacity-45"
                      style={{ backgroundColor: book.spineText }}
                    />
                  </div>

                  {/* Full High-Res Book Cover View (Revealed on Hover / Focus / Tap) */}
                  <div
                    aria-hidden={!isOpen}
                    className={`absolute inset-0 transition-opacity duration-250 ${
                      isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    {showCoverImage ? (
                      <div className="relative w-full h-full bg-[var(--bg-secondary)]">
                        <img
                          src={book.coverUrl}
                          alt={`Book cover of ${book.title} by ${book.author}`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => handleCoverError(book.id)}
                          className="w-full h-full object-cover"
                        />
                        <div
                          className="pointer-events-none absolute inset-y-0 left-0 w-3.5"
                          style={{
                            background:
                              'linear-gradient(90deg, rgba(0,0,0,0.34) 0%, rgba(255,255,255,0.22) 26%, rgba(0,0,0,0.08) 46%, transparent 100%)',
                          }}
                        />
                      </div>
                    ) : (
                      /* Ultra-crisp literary hardcover jacket for Hindi classic Gunahon Ka Devta */
                      <div
                        style={{
                          backgroundColor: book.spineBg,
                          color: book.spineText,
                        }}
                        className="relative w-full h-full p-3.5 flex flex-col justify-between"
                      >
                        <div
                          className="pointer-events-none absolute inset-y-0 left-0 w-3"
                          style={{
                            background:
                              'linear-gradient(90deg, rgba(0,0,0,0.38) 0%, rgba(255,255,255,0.14) 36%, transparent 100%)',
                          }}
                        />
                        <div className="relative z-10 flex items-center justify-between">
                          <span className="font-mono-code text-[8px] tracking-[0.12em] opacity-75">
                            {book.shelf}
                          </span>
                        </div>
                        <div className="relative z-10 border-y border-amber-200/30 py-2.5 space-y-1">
                          {book.nativeTitle && (
                            <span className="block text-sm font-semibold tracking-normal opacity-95">
                              {book.nativeTitle}
                            </span>
                          )}
                          <span className="block font-serif-editorial text-lg leading-[1.12]">
                            {book.title}
                          </span>
                        </div>
                        <span className="relative z-10 block font-mono-code text-[10px] opacity-80">
                          {book.author}
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Grounded 8px Shelf Bar */}
        <div
          className="h-2 rounded-[8px] bg-[var(--border-subtle)] mx-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_2px_6px_-2px_rgba(0,0,0,0.18)]"
          aria-hidden="true"
        />
      </div>

      {/* Active Book Note + Touch-Friendly Prev/Next Stepper */}
      {activeBook && (
        <div className="px-2 pt-1 flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-xs text-[var(--text-secondary)]">
              <span className="font-medium text-[var(--text-primary)]">{activeBook.title}</span>
              <span className="text-[var(--text-faint)]"> · </span>
              <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
                {activeBook.author}
              </span>
              <span className="hidden sm:inline text-[var(--text-faint)]"> · </span>
              <span className="hidden sm:inline font-mono-code text-[10px] text-[var(--text-faint)]">
                {activeBook.shelf}
              </span>
            </p>
            <p className="font-mono-code text-[11px] leading-relaxed text-[var(--text-muted)]">
              {activeBook.note}
            </p>
          </div>

          {/* Compact Previous / Next Book Controls for effortless touch & keyboard browsing */}
          <div className="flex items-center gap-1 shrink-0 pt-0.5">
            <button
              type="button"
              onClick={() => selectBookAt(activeIndex - 1)}
              aria-label="Previous book on shelf"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="font-mono-code text-[10px] text-[var(--text-faint)] px-1 tabular-nums">
              {activeIndex + 1}/{books.length}
            </span>
            <button
              type="button"
              onClick={() => selectBookAt(activeIndex + 1)}
              aria-label="Next book on shelf"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
