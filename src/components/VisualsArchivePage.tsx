import React, { lazy, startTransition, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ME_PHOTOS, MePhoto, PhotoChapter } from '../data/mePhotos';
import type { BookmarkItem, FavoriteAlbum, InterestItem, ReadingShelfItem } from '../data/portfolioData';
import { WritingSection } from './WritingSection';
import { ReadingRoomShelf } from './ReadingRoomShelf';
import { BookmarksSection } from './BookmarksSection';
import { ArchivalImageFooter } from './ArchivalImageFooter';
import { CinemaRoom } from './CinemaRoom';
import { handleSmoothImgLoad, preloadImages, smoothImgRef } from '../utils/imagePreload';

const loadVinylCrate = () => import('./VinylCrate');
const loadPlaylistRack = () => import('./PlaylistRack');

const VinylCrate = lazy(() =>
  loadVinylCrate().then((m) => ({ default: m.VinylCrate }))
);
const PlaylistRack = lazy(() =>
  loadPlaylistRack().then((m) => ({ default: m.PlaylistRack }))
);

export type VisualsTab = 'cinema' | 'music' | 'books' | 'gallery' | 'bookmarks';

interface VisualsArchivePageProps {
  initialTab?: VisualsTab;
  theme: 'light' | 'dark';
  name?: string;
  location?: string;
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

const GALLERY_CHAPTERS: Array<{ id: PhotoChapter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'roads', label: 'Roads' },
  { id: 'gatherings', label: 'Gatherings' },
  { id: 'quiet', label: 'Quiet' },
];

export const VisualsArchivePage: React.FC<VisualsArchivePageProps> = ({
  initialTab = 'cinema',
  theme,
  name,
  location,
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
  const [galleryChapter, setGalleryChapter] = useState<PhotoChapter>('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeAlbumId, setActiveAlbumId] = useState<string | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // Warm music tab chunks quietly once Off the Rack is mounted
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadVinylCrate();
      void loadPlaylistRack();
    }, 250);
    return () => window.clearTimeout(timer);
  }, []);

  const photosOnly = useMemo<MePhoto[]>(
    () => ME_PHOTOS.filter((item) => item.kind !== 'video'),
    []
  );
  const visiblePhotos = useMemo<MePhoto[]>(
    () =>
      galleryChapter === 'all'
        ? photosOnly
        : photosOnly.filter((item) => item.chapter === galleryChapter),
    [galleryChapter, photosOnly]
  );
  const cinemaInterest = useMemo(
    () => interests.find((i) => i.id === 'cinema'),
    [interests]
  );

  const handleSelectTab = (next: VisualsTab) => {
    setLightboxIdx(null);
    startTransition(() => {
      setTab(next);
    });
    onChangeTab?.(next);
  };

  useEffect(() => {
    if (lightboxIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      else if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % visiblePhotos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIdx, visiblePhotos.length]);

  const activePhoto = lightboxIdx !== null ? visiblePhotos[lightboxIdx] : null;

  useEffect(() => {
    if (lightboxIdx === null || visiblePhotos.length < 2) return;
    const nextPhoto = visiblePhotos[(lightboxIdx + 1) % visiblePhotos.length];
    const prevPhoto = visiblePhotos[(lightboxIdx - 1 + visiblePhotos.length) % visiblePhotos.length];
    preloadImages([nextPhoto?.src, prevPhoto?.src]);
  }, [lightboxIdx, visiblePhotos]);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Full-bleed edge-to-edge header painting merged identically to the footer image */}
      <div className="relative z-0 w-full overflow-hidden bg-[var(--bg-canvas)]">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 z-[1] w-full overflow-hidden"
        >
          <img
            src="/art/socrates-wide.webp"
            alt="The Death of Socrates painting by Jacques-Louis David"
            width={2160}
            height={780}
            loading="eager"
            decoding="async"
            style={{ objectPosition: '50% 24%' }}
            className="block h-full w-full object-cover brightness-[0.98] contrast-[1.05] saturate-[0.95] dark:brightness-[0.82] dark:contrast-[1.08] dark:saturate-[0.88]"
          />
        </div>

        {/* Soft top dissolve so the fixed navbar sits cleanly above the artwork */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-28 sm:h-32 bg-gradient-to-b from-[var(--bg-canvas)]/88 via-[var(--bg-canvas)]/45 to-transparent"
        />

        {/* Smooth bottom dissolve melting directly into the canvas and masthead */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[46%] bg-gradient-to-t from-[var(--bg-canvas)] via-[var(--bg-canvas)]/68 to-transparent"
        />

        {/* Clean breadcrumb positioned inside the top fade */}
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 lg:px-10 pt-20 sm:pt-24">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-primary)]/85 hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Back to Home</span>
            </button>

            <button
              type="button"
              onClick={onOpenTech}
              className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-primary)]/75 hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <span>Switch to Tech Archive</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Painting stage breathing room */}
        <div aria-hidden="true" className="relative z-[4] h-[clamp(220px,31vw,430px)] w-full" />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 lg:px-10 pb-8 sm:pb-12">
        {/* Masthead — rises gracefully into the bottom dissolve of the header painting */}
        <header className="relative z-10 -mt-16 sm:-mt-24 md:-mt-32 pb-12 sm:pb-16">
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
                onMouseEnter={() => {
                  if (item.id === 'music') {
                    void loadVinylCrate();
                    void loadPlaylistRack();
                  }
                }}
                onClick={() => handleSelectTab(item.id)}
                className={`inline-flex min-h-[44px] sm:min-h-0 items-baseline gap-2 py-2 sm:py-0 sm:pb-1.5 border-b-2 transition-colors cursor-pointer ${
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
            <section aria-label="Photography gallery" className="archival-fade-up space-y-10 sm:space-y-12">
              {/* Minimal Gallery Epigraph & Underline Chapter Filters */}
              <div className="space-y-6 border-b border-[var(--border-subtle)] pb-4">
                <blockquote className="not-italic max-w-[34ch] font-serif-editorial text-[26px] sm:text-[34px] lg:text-[38px] font-normal leading-[1.14] tracking-[-0.02em]">
                  <span className="text-[var(--text-primary)]">
                    The hardest thing about life{' '}
                  </span>
                  <span className="text-[var(--text-primary)]/72">
                    is that it keeps becoming{' '}
                  </span>
                  <span className="text-[var(--text-primary)]/48 transition-colors duration-500 ease-out hover:text-[var(--text-primary)]">
                    a memory
                  </span>
                  <span className="text-[var(--accent)]">.</span>
                </blockquote>

                <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2">
                  <div
                    role="tablist"
                    aria-label="Filter photographs by chapter"
                    className="flex items-center gap-4 sm:gap-5"
                  >
                    {GALLERY_CHAPTERS.map((chap) => {
                      const active = galleryChapter === chap.id;
                      const count =
                        chap.id === 'all'
                          ? photosOnly.length
                          : photosOnly.filter((p) => p.chapter === chap.id).length;
                      return (
                        <button
                          key={chap.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            setGalleryChapter(chap.id);
                            setLightboxIdx(null);
                          }}
                          className={`relative inline-flex min-h-[40px] sm:min-h-0 items-center py-2 sm:py-0 sm:pb-1 font-sans text-[12px] transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'font-medium text-[var(--text-primary)]'
                              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <span>{chap.label}</span>
                          <span className="ml-1 text-[10px] text-[var(--text-faint)] tabular-nums">
                            {count}
                          </span>
                          {active && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-x-0 -bottom-[1px] h-[1.5px] bg-[var(--accent)]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Compact Contact-Sheet Gallery — smaller crisp uniform frames matching reference archive rhythm */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-3.5 gap-y-6 sm:gap-x-4 sm:gap-y-7">
                {visiblePhotos.map((photo, idx) => (
                  <figure key={photo.id} className="group">
                    <button
                      type="button"
                      onClick={() => setLightboxIdx(idx)}
                      data-cursor="Inspect frame"
                      data-cursor-icon="expand"
                      className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent)]"
                    >
                      <div className="relative overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-1 transition-colors duration-200 group-hover:border-[var(--border-strong)]">
                        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--bg-surface)]">
                          <img
                            ref={smoothImgRef}
                            onLoad={handleSmoothImgLoad}
                            src={photo.smSrc || photo.src}
                            srcSet={
                              photo.thumb && photo.smSrc
                                ? `${photo.thumb} 320w, ${photo.smSrc} 640w`
                                : undefined
                            }
                            sizes="(max-width: 640px) 48vw, (max-width: 1024px) 25vw, 220px"
                            alt={`${photo.title} — ${photo.place}`}
                            loading={idx < 10 ? 'eager' : 'lazy'}
                            decoding="async"
                            style={{ objectPosition: photo.objectPosition }}
                            className="img-smooth block h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                          />
                        </div>
                      </div>

                      <figcaption className="mt-2 space-y-0.5 px-0.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="truncate font-serif-editorial text-[15px] leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                            {photo.title}
                          </p>
                          <span className="shrink-0 font-sans text-[9.5px] font-medium tabular-nums text-[var(--text-faint)]">
                            {photo.frame}
                          </span>
                        </div>
                        <p className="truncate font-sans text-[10.5px] text-[var(--text-faint)]">
                          {photo.place}
                        </p>
                      </figcaption>
                    </button>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {tab === 'cinema' && (
            <section aria-label="Cinema room" className="archival-fade-up">
              <CinemaRoom
                cinemaInterest={cinemaInterest}
                letterboxdUrl={letterboxdUrl}
                onOpenCaseStudy={onOpenCaseStudy}
              />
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

              {/* Writing Essays Index — minimal open hairline list */}
              <div className="pt-6 border-t border-[var(--border-subtle)]">
                <WritingSection onOpenWritingPage={onOpenWritingPage} />
              </div>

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
            </section>
          )}

          {tab === 'bookmarks' && (
            <BookmarksSection bookmarks={bookmarks} />
          )}
        </div>
      </div>

      {/* Closing full-bleed merged 4K battle painting footer (fine-tuned framing & contrast) */}
      <ArchivalImageFooter
        imageSrc="/art/battle-hydaspes-4k.webp"
        imageSrcSet="/art/battle-hydaspes-md.webp 1376w, /art/battle-hydaspes-4k.webp 2752w"
        imageSizes="100vw"
        imageAlt="Armored war elephants facing a warrior on a rearing black horse with a sweeping crimson cloak and ancient soldiers"
        imageWidth={2752}
        imageHeight={1536}
        objectPosition="50% 46%"
        stageHeightClass="h-[clamp(175px,25vw,320px)]"
        imageClassName="dossier-footer-plate"
        name={name}
        location={location}
        navItems={[
          { label: 'Home', onClick: onBack },
          { label: 'Tech', onClick: onOpenTech },
          { label: 'Writing', onClick: () => onOpenWritingPage() },
        ]}
      />

      {/* Full-Screen Lightbox — portaled to body above navbar/notch so Close is always visible & clickable */}
      {activePhoto &&
        lightboxIdx !== null &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            onClick={() => setLightboxIdx(null)}
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const startX = touchStartXRef.current;
              const endX = e.changedTouches[0]?.clientX ?? null;
              touchStartXRef.current = null;
              if (startX === null || endX === null) return;
              const delta = endX - startX;
              if (Math.abs(delta) > 54) {
                setLightboxIdx((prev) => {
                  if (prev === null) return null;
                  return delta < 0
                    ? (prev + 1) % visiblePhotos.length
                    : (prev - 1 + visiblePhotos.length) % visiblePhotos.length;
                });
              }
            }}
            className="fixed inset-0 z-[140] flex flex-col justify-between overscroll-none touch-pan-y bg-[#120f0d]/96 backdrop-blur-sm text-[#f5efe0] px-4 sm:px-8 pt-[max(1.1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]"
          >
            {/* Top Bar — always pinned above every header & notch */}
            <div
              className="flex items-center justify-between gap-4 font-sans text-[11px] font-medium uppercase tracking-[0.14em]"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="tabular-nums text-[#f5efe0]/75">
                No. {activePhoto.frame} · {lightboxIdx + 1} / {visiblePhotos.length}
              </span>

              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close photo"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#f5efe0]/40 bg-[#f5efe0]/14 px-4 text-[11.5px] font-medium tracking-[0.12em] text-[#f5efe0] transition-colors hover:bg-[#f5efe0]/25 active:scale-95 cursor-pointer"
              >
                <span>Close</span>
                <X className="size-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            {/* Center Image Stage with Prev/Next */}
            <div
              className="relative flex-1 flex items-center justify-center min-h-0 my-3 sm:my-5"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx(
                    (lightboxIdx - 1 + visiblePhotos.length) % visiblePhotos.length
                  )
                }
                aria-label="Previous photograph"
                className="absolute left-0 sm:left-2 z-10 inline-flex size-11 sm:size-12 items-center justify-center rounded-full border border-[#f5efe0]/28 bg-[#120f0d]/70 text-[#f5efe0] transition-colors hover:bg-[#f5efe0]/18 active:scale-95 cursor-pointer"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>

              <img
                key={activePhoto.id}
                ref={smoothImgRef}
                onLoad={handleSmoothImgLoad}
                src={activePhoto.src}
                alt={`${activePhoto.title} — ${activePhoto.place}`}
                decoding="async"
                className="img-smooth max-h-[70vh] max-w-[84vw] sm:max-w-[78vw] object-contain shadow-[0_28px_70px_rgba(0,0,0,0.65)]"
              />

              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((lightboxIdx + 1) % visiblePhotos.length)
                }
                aria-label="Next photograph"
                className="absolute right-0 sm:right-2 z-10 inline-flex size-11 sm:size-12 items-center justify-center rounded-full border border-[#f5efe0]/28 bg-[#120f0d]/70 text-[#f5efe0] transition-colors hover:bg-[#f5efe0]/18 active:scale-95 cursor-pointer"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </div>

            {/* Caption & Keyboard Hint */}
            <div
              className="mx-auto max-w-2xl text-center space-y-1"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="font-serif-editorial text-[24px] sm:text-[30px] leading-tight text-[#f5efe0]">
                {activePhoto.title}
              </h2>
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#f5efe0]/65">
                {activePhoto.place}
              </p>
              <p className="text-[13px] sm:text-[13.5px] text-[#f5efe0]/82">
                {activePhoto.note}
              </p>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
