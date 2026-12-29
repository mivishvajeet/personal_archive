import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ME_PHOTOS, MePhoto } from './FoldersSection';
import type { BookmarkItem, FavoriteAlbum, InterestItem, ReadingShelfItem } from '../data/portfolioData';
import { WritingSection } from './WritingSection';
import { ReadingRoomShelf } from './ReadingRoomShelf';
import { BookmarksSection } from './BookmarksSection';

const CinemaRoom = lazy(() =>
  import('./CinemaRoom').then((m) => ({ default: m.CinemaRoom }))
);
const VinylCrate = lazy(() =>
  import('./VinylCrate').then((m) => ({ default: m.VinylCrate }))
);
const PlaylistRack = lazy(() =>
  import('./PlaylistRack').then((m) => ({ default: m.PlaylistRack }))
);

export type VisualsTab = 'cinema' | 'music' | 'books' | 'gallery' | 'bookmarks';

interface VisualsArchivePageProps {
  initialTab?: VisualsTab;
  theme: 'light' | 'dark';
  interests: InterestItem[];
  albums: FavoriteAlbum[];
  books: ReadingShelfItem[];
  bookmarks: BookmarkItem[];
  letterboxdUrl: string;
  onBack: () => void;
  onOpenTech: () => void;
  onOpenWritingPage: (essayId?: string) => void;
  onOpenCaseStudy: (slug: string) => void;
  onChangeTab?: (tab: VisualsTab) => void;
}

const TABS: Array<{ id: VisualsTab; num: string; label: string }> = [
  { id: 'cinema', num: '01', label: 'Cinema' },
  { id: 'music', num: '02', label: 'Music' },
  { id: 'books', num: '03', label: 'Writing' },
  { id: 'gallery', num: '04', label: 'Gallery' },
  { id: 'bookmarks', num: '05', label: 'Bookmarks' },
];

export const VisualsArchivePage: React.FC<VisualsArchivePageProps> = ({
  initialTab = 'cinema',
  theme,
  interests,
  albums,
  books,
  bookmarks,
  letterboxdUrl,
  onBack,
  onOpenTech,
  onOpenWritingPage,
  onOpenCaseStudy,
  onChangeTab,
}) => {
  const [tab, setTab] = useState<VisualsTab>(initialTab);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeAlbumId, setActiveAlbumId] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const photosOnly = useMemo<MePhoto[]>(
    () => ME_PHOTOS.filter((item) => item.kind !== 'video'),
    []
  );
  const cinemaInterest = useMemo(
    () => interests.find((i) => i.id === 'cinema'),
    [interests]
  );

  const handleSelectTab = (next: VisualsTab) => {
    setTab(next);
    setLightboxIdx(null);
    onChangeTab?.(next);
  };

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      else if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % photosOnly.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + photosOnly.length) % photosOnly.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, photosOnly.length]);

  const activePhoto = lightboxIdx !== null ? photosOnly[lightboxIdx] : null;

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)] pt-24">
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 lg:px-10 pb-8 sm:pb-12">
        {/* Top Navigation Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={onOpenTech}
            className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            <span>Switch to Tech Archive</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Creative Gallery Plate Hero for Dossier 02 · Off the Rack — crisp upper detail, dissolving gracefully into the masthead */}
        <figure className="relative left-1/2 -translate-x-1/2 w-screen pt-4 sm:pt-6">
          <div className="archival-merge-mask-y relative mx-auto h-[clamp(270px,39vw,540px)] w-full max-w-[1440px] overflow-hidden">
            <img
              src="/art/socrates-wide.webp"
              alt="The Death of Socrates painting by Jacques-Louis David"
              width={2160}
              height={780}
              loading="eager"
              decoding="async"
              className="archival-merge-plate block h-full w-full object-cover object-[50%_28%]"
            />
          </div>
        </figure>

        {/* Masthead — rises gracefully into the faded lower edge of the painting */}
        <header className="relative z-10 -mt-12 sm:-mt-20 md:-mt-28 pb-12 sm:pb-16">
          <div className="max-w-3xl space-y-5">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              <span className="font-sans text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-primary)]/60">
                Dossier 02 · Off the Rack
              </span>
            </div>
            <h1 className="font-sans text-[42px] sm:text-[56px] lg:text-[66px] font-bold leading-[0.98] tracking-[-0.04em] text-[var(--text-primary)]">
              Cinema, Sound,{' '}
              <span className="font-serif-editorial italic font-normal tracking-[-0.015em] underline decoration-[var(--accent)]/60 decoration-[1.5px] underline-offset-[6px]">
                Frames &amp; Words
              </span>
            </h1>
            <p className="font-sans text-[15px] sm:text-[16px] leading-[1.7] text-[var(--text-primary)]/70 max-w-[60ch]">
              Everything outside the spreadsheets and pipelines—road photographs, my live Letterboxd diary, Desi Hip-Hop and Marathi records, books that stuck around, and unfinished thoughts.
            </p>
          </div>
        </header>

        {/* Segmented Editorial Tab Bar */}
        <div
          role="tablist"
          aria-label="Creative archive rooms"
          className="flex flex-wrap items-center gap-x-7 gap-y-3 pb-5 border-b border-[var(--border-subtle)]"
        >
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectTab(item.id)}
                className={`inline-flex items-baseline gap-2 pb-1.5 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent)] text-[var(--accent)] font-medium'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="font-sans text-[11px] font-medium tabular-nums text-[var(--text-faint)]">
                  {item.num}
                </span>
                <span className="font-serif-editorial text-[24px] leading-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tab Panels */}
        <div className="pt-10 sm:pt-12">
          {tab === 'gallery' && (
            <section aria-label="Photography gallery" className="archival-fade-up space-y-8">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <p className="text-[14px] text-[var(--text-secondary)] max-w-[54ch]">
                  Select any frame to open the full-screen lightbox. Use arrow keys or Escape to step through.
                </p>
                <span className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-faint)] tabular-nums">
                  {photosOnly.length} photographs
                </span>
              </div>

              {/* Asymmetrical Editorial Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {photosOnly.map((photo, idx) => {
                  const isWide = idx % 5 === 0 && photo.orientation === 'landscape';
                  return (
                    <figure
                      key={photo.id}
                      className={`group ${isWide ? 'sm:col-span-2' : ''}`}
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxIdx(idx)}
                        className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]"
                      >
                        <div className="relative overflow-hidden bg-[var(--bg-secondary)] border border-[var(--border-subtle)] p-2">
                          <div
                            className={`relative overflow-hidden w-full ${
                              isWide
                                ? 'aspect-[16/10]'
                                : photo.orientation === 'landscape'
                                  ? 'aspect-[4/3]'
                                  : 'aspect-[4/5]'
                            }`}
                          >
                            <img
                              src={photo.smSrc || photo.src}
                              alt={`${photo.title} — ${photo.place}`}
                              loading="lazy"
                              decoding="async"
                              style={{ objectPosition: photo.objectPosition }}
                              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                            />
                          </div>
                        </div>

                        <figcaption className="mt-3 flex items-baseline justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-serif-editorial text-[21px] leading-tight text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors truncate">
                              {photo.title}
                            </p>
                            <p className="text-[12.5px] text-[var(--text-muted)] truncate">
                              {photo.place}
                            </p>
                          </div>
                          <span className="font-sans text-[10.5px] font-medium tabular-nums text-[var(--text-faint)] shrink-0">
                            {photo.frame}
                          </span>
                        </figcaption>
                      </button>
                    </figure>
                  );
                })}
              </div>
            </section>
          )}

          {tab === 'cinema' && (
            <section aria-label="Cinema room" className="archival-fade-up">
              <Suspense
                fallback={
                  <p className="py-12 font-sans text-[13px] text-[var(--text-muted)]">
                    Loading cinema room…
                  </p>
                }
              >
                <CinemaRoom
                  cinemaInterest={cinemaInterest}
                  letterboxdUrl={letterboxdUrl}
                  onOpenCaseStudy={onOpenCaseStudy}
                />
              </Suspense>
            </section>
          )}

          {tab === 'music' && (
            <section aria-label="Music and vinyl crate" className="archival-fade-up space-y-16">
              <Suspense
                fallback={
                  <p className="py-12 font-sans text-[13px] text-[var(--text-muted)]">
                    Loading vinyl crate…
                  </p>
                }
              >
                <VinylCrate
                  albums={albums}
                  activeAlbumId={activeAlbumId}
                  onOpenAlbum={(id) => setActiveAlbumId(id)}
                  onCloseAlbum={() => setActiveAlbumId(null)}
                />

                <div className="pt-10 border-t border-[var(--border-subtle)]">
                  <PlaylistRack theme={theme} />
                </div>
              </Suspense>
            </section>
          )}

          {tab === 'books' && (
            <section aria-label="Books, philosophy and writing" className="archival-fade-up space-y-16">
              {/* Philosophy Quote — open on parchment */}
              <blockquote className="max-w-3xl border-l-2 border-[var(--accent)] pl-5 sm:pl-7 py-1 space-y-4">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--accent)]">
                  Philosophy · Stoic Reminder
                </p>
                <p className="font-serif-editorial text-[clamp(1.35rem,2.35vw,1.9rem)] leading-[1.32] text-[var(--text-primary)]">
                  &ldquo;Think of the life you have lived until now as over and, as a dead man, see what&rsquo;s left as a bonus and live it according to Nature. Love the hand that fate deals you and play it as your own, for what could be more fitting?&rdquo;
                </p>
                <footer className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                  — Marcus Aurelius · Meditations
                </footer>
              </blockquote>

              {/* Interactive 3D Reading Shelf — open on parchment */}
              <div className="space-y-4 pt-6 border-t border-[var(--border-subtle)]">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="font-serif-editorial text-[34px] leading-none text-[var(--text-primary)]">
                    Reading <span className="italic text-[var(--accent)]">Shelf</span>
                  </h2>
                  <span className="font-sans text-[11px] font-medium tabular-nums text-[var(--text-faint)]">
                    {books.length} books
                  </span>
                </div>
                <div className="overflow-hidden pt-2 pb-4">
                  <ReadingRoomShelf books={books} />
                </div>
              </div>

              {/* Writing Essays Index — minimal open hairline list */}
              <div className="pt-6 border-t border-[var(--border-subtle)]">
                <WritingSection onOpenWritingPage={onOpenWritingPage} />
              </div>
            </section>
          )}

          {tab === 'bookmarks' && (
            <BookmarksSection bookmarks={bookmarks} />
          )}
        </div>
      </div>

      {/* Closing artwork: ultra-sharp 4K-remastered classical battle painting framed seamlessly above the footer */}
      <figure
        aria-hidden="true"
        className="dossier-footer-mask pointer-events-none select-none relative z-0 -mt-2 sm:-mt-4 w-full overflow-hidden"
      >
        <div className="mx-auto h-[clamp(230px,44vw,590px)] w-full max-w-[1380px]">
          <img
            src="/art/battle-hydaspes-4k.webp"
            alt="Armored war elephants facing a warrior on a rearing black horse with a sweeping crimson cloak and ancient soldiers"
            width={2752}
            height={1536}
            loading="lazy"
            decoding="async"
            className="dossier-footer-plate block h-full w-full object-cover object-[50%_50%]"
          />
        </div>
      </figure>

      {/* Full-Screen Keyboard-Navigable Lightbox */}
      {activePhoto && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#14110f]/94 text-[#f5efe0] p-4 sm:p-8"
        >
          <div
            className="flex items-center justify-between gap-4 font-sans text-[11px] font-medium uppercase tracking-[0.14em]"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="tabular-nums opacity-80">
              Frame {activePhoto.frame} · {lightboxIdx + 1} / {photosOnly.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#f5efe0]/25 hover:bg-[#f5efe0]/10 transition-colors cursor-pointer"
            >
              <span>Close</span>
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div
            className="relative flex-1 flex items-center justify-center min-h-0 my-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setLightboxIdx((lightboxIdx - 1 + photosOnly.length) % photosOnly.length)
              }
              aria-label="Previous photograph"
              className="absolute left-1 sm:left-4 z-10 inline-flex size-10 sm:size-12 items-center justify-center border border-[#f5efe0]/25 bg-[#14110f]/60 hover:bg-[#f5efe0]/15 transition-colors cursor-pointer"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>

            <img
              src={activePhoto.src}
              alt={`${activePhoto.title} — ${activePhoto.place}`}
              className="max-h-[72vh] max-w-[90vw] sm:max-w-[78vw] object-contain shadow-2xl"
            />

            <button
              type="button"
              onClick={() => setLightboxIdx((lightboxIdx + 1) % photosOnly.length)}
              aria-label="Next photograph"
              className="absolute right-1 sm:right-4 z-10 inline-flex size-10 sm:size-12 items-center justify-center border border-[#f5efe0]/25 bg-[#14110f]/60 hover:bg-[#f5efe0]/15 transition-colors cursor-pointer"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div
            className="mx-auto max-w-2xl text-center space-y-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-serif-editorial text-[26px] sm:text-[30px] leading-tight">
              {activePhoto.title}
            </h2>
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] opacity-70">
              {activePhoto.place}
            </p>
            <p className="text-[13.5px] opacity-85">{activePhoto.note}</p>
          </div>
        </div>
      )}
    </div>
  );
};
