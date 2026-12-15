import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ReadingShelfItem } from '../data/portfolioData';

interface ReadingRoomShelfProps {
  books: ReadingShelfItem[];
  totalCount: number;
  goodreadsUrl: string;
}

export const ReadingRoomShelf: React.FC<ReadingRoomShelfProps> = ({
  books,
  totalCount,
  goodreadsUrl,
}) => {
  const [activeId, setActiveId] = useState<string>(books[0]?.id ?? '');
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});

  const activeBook = books.find((b) => b.id === activeId) ?? books[0];

  const handleCoverError = (id: string) => {
    setFailedCovers((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <div className="space-y-3">
      {/* Minimal Physical Bookshelf: Spines stand neatly on 8px shelf bar; hovering or clicking reveals the book cover */}
      <div className="pt-1">
        <div
          className="overflow-x-auto"
          style={{ scrollbarWidth: 'none' }}
          role="group"
          aria-label="Reading room bookshelf — hover or click any book to view its cover"
        >
          <div className="flex items-end justify-start sm:justify-center gap-[5px] min-h-[234px] px-3 sm:px-4 pt-2">
            {books.map((book) => {
              const isOpen = activeId === book.id;
              const coverWidth = Math.round(book.height * 0.66);
              const showCoverImage = Boolean(book.coverUrl && !failedCovers[book.id]);

              return (
                <button
                  key={book.id}
                  type="button"
                  aria-pressed={isOpen}
                  aria-label={`${book.title} by ${book.author}`}
                  onMouseEnter={() => setActiveId(book.id)}
                  onFocus={() => setActiveId(book.id)}
                  onClick={() => setActiveId(book.id)}
                  style={{
                    height: `${book.height}px`,
                    width: `${isOpen ? coverWidth : book.spineWidth}px`,
                  }}
                  className="group relative flex-none rounded-t-[3px] rounded-b-[1px] overflow-hidden border border-[var(--border-subtle)] transition-[width,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer text-left focus-visible:z-10"
                >
                  {/* Vertical Spine View (Visible when closed) */}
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
                      className="w-2.5 h-[1.5px] opacity-40"
                      style={{ backgroundColor: book.spineText }}
                    />
                    <span
                      className="text-[11px] font-medium tracking-tight whitespace-nowrap overflow-hidden text-ellipsis max-h-[164px]"
                      style={{
                        writingMode: 'vertical-rl',
                        transform: 'rotate(180deg)',
                      }}
                    >
                      {book.title}
                    </span>
                    <span
                      className="w-2.5 h-[1.5px] opacity-40"
                      style={{ backgroundColor: book.spineText }}
                    />
                  </div>

                  {/* Full Book Cover View (Revealed on Hover / Focus / Click) */}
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
                        {/* Subtle realistic spine crease highlight */}
                        <div
                          className="pointer-events-none absolute inset-y-0 left-0 w-3"
                          style={{
                            background:
                              'linear-gradient(90deg, rgba(0,0,0,0.28) 0%, rgba(255,255,255,0.16) 28%, transparent 100%)',
                          }}
                        />
                      </div>
                    ) : (
                      /* Crisp editorial paperback dust-jacket cover for titles without external cover image */
                      <div
                        style={{
                          backgroundColor: book.spineBg,
                          color: book.spineText,
                        }}
                        className="relative w-full h-full p-3.5 flex flex-col justify-between"
                      >
                        <div
                          className="pointer-events-none absolute inset-y-0 left-0 w-2.5"
                          style={{
                            background:
                              'linear-gradient(90deg, rgba(0,0,0,0.35) 0%, rgba(255,255,255,0.12) 40%, transparent 100%)',
                          }}
                        />
                        <span className="font-mono-code text-[9px] uppercase tracking-[0.12em] opacity-70">
                          {book.shelf}
                        </span>
                        <div className="space-y-1.5">
                          <span className="block font-serif-editorial text-lg leading-[1.15]">
                            {book.title}
                          </span>
                          <span className="block font-mono-code text-[10px] opacity-75">
                            {book.author}
                          </span>
                        </div>
                        <span
                          className="block w-8 h-[1.5px] opacity-50"
                          style={{ backgroundColor: book.spineText }}
                        />
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Exact Akoder 8px Rounded Shelf Baseline Bar */}
        <div className="h-2 rounded-[8px] bg-[var(--border-subtle)] mx-2" aria-hidden="true" />
      </div>

      {/* Minimal 1-Line Caption for Hovered/Active Book + Goodreads Link */}
      {activeBook && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-2 pt-0.5">
          <p className="text-xs text-[var(--text-secondary)] truncate">
            <span className="font-medium text-[var(--text-primary)]">{activeBook.title}</span>
            <span className="text-[var(--text-faint)]"> · </span>
            <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
              {activeBook.author}
            </span>
          </p>

          <a
            href={goodreadsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1 self-start sm:self-auto font-mono-code text-[11px] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors shrink-0"
          >
            <span>All {totalCount} on Goodreads</span>
            <ArrowUpRight
              className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </div>
      )}
    </div>
  );
};
