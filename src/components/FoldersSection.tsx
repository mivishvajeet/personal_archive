import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Grid,
  Layers,
  Shuffle,
  X,
} from 'lucide-react';
import type { BookmarkItem, ProjectItem, ReadingShelfItem } from '../data/portfolioData';

export type PhotoChapter = 'all' | 'roads' | 'gatherings' | 'quiet';
type GalleryViewMode = 'contact' | 'deck';
type ActiveFolderId = 'me' | 'roads' | 'books' | 'feed' | null;

export interface MePhoto {
  id: string;
  frame: string;
  src: string;
  thumb: string;
  title: string;
  place: string;
  note: string;
  chapter: Exclude<PhotoChapter, 'all'>;
  orientation: 'portrait' | 'landscape';
  objectPosition: string;
}

const ME_PHOTOS: MePhoto[] = [
  {
    id: 'ladakh-himalayan',
    frame: '01',
    src: '/assets/me/ladakh-himalayan.webp',
    thumb: '/assets/me/ladakh-himalayan.thumb.webp',
    title: 'High valley pause',
    place: 'Ladakh',
    note: 'Quiet valley, cold river, and a Royal Enfield Himalayan idling by the stones.',
    chapter: 'roads',
    orientation: 'portrait',
    objectPosition: '50% 78%',
  },
  {
    id: 'misty-balcony-laptop',
    frame: '02',
    src: '/assets/me/misty-balcony-laptop.webp',
    thumb: '/assets/me/misty-balcony-laptop.thumb.webp',
    title: 'Shipping in the clouds',
    place: 'Hillside balcony',
    note: 'Yellow railing, pine fog rolling past, and a laptop open under a Pink Floyd tee.',
    chapter: 'quiet',
    orientation: 'portrait',
    objectPosition: '30% 78%',
  },
  {
    id: 'charminar-night',
    frame: '03',
    src: '/assets/me/charminar-night.webp',
    thumb: '/assets/me/charminar-night.thumb.webp',
    title: 'Late walk by the arches',
    place: 'Charminar · Night market',
    note: 'Hood up, cap tilted, wandering through street lights beneath the old stone.',
    chapter: 'gatherings',
    orientation: 'landscape',
    objectPosition: '46% 32%',
  },
  {
    id: 'golden-pass-bike',
    frame: '04',
    src: '/assets/me/golden-pass-bike.webp',
    thumb: '/assets/me/golden-pass-bike.thumb.webp',
    title: 'Packing up for the pass',
    place: 'Ladakh',
    note: 'Checking gear beside the bike before the road cuts straight into golden hills.',
    chapter: 'roads',
    orientation: 'landscape',
    objectPosition: '50% 56%',
  },
  {
    id: 'orange-pheta',
    frame: '05',
    src: '/assets/me/orange-pheta.webp',
    thumb: '/assets/me/orange-pheta.thumb.webp',
    title: 'Saffron pheta',
    place: 'Celebration afternoon',
    note: 'Traditional orange pheta paired with a teal jacket and dark shades.',
    chapter: 'gatherings',
    orientation: 'portrait',
    objectPosition: '55% 24%',
  },
  {
    id: 'blue-lake',
    frame: '06',
    src: '/assets/me/blue-lake.webp',
    thumb: '/assets/me/blue-lake.thumb.webp',
    title: 'Still water, thin air',
    place: 'Ladakh · Mountain lake',
    note: 'Sharp mountain wind and a sheet of blue mirroring the brown ridges.',
    chapter: 'roads',
    orientation: 'portrait',
    objectPosition: '52% 62%',
  },
  {
    id: 'haldi-friends',
    frame: '07',
    src: '/assets/me/haldi-friends.webp',
    thumb: '/assets/me/haldi-friends.thumb.webp',
    title: 'Good company in yellow',
    place: 'Haldi evening',
    note: 'Mid-conversation laughs with friends in matching festive kurtas.',
    chapter: 'gatherings',
    orientation: 'landscape',
    objectPosition: '50% 38%',
  },
  {
    id: 'classic-350-mist',
    frame: '08',
    src: '/assets/me/classic-350-mist.webp',
    thumb: '/assets/me/classic-350-mist.thumb.webp',
    title: 'Parked in passing fog',
    place: 'Mountain road',
    note: 'Leaning on a sky-blue Classic 350 while low clouds drifted across the hills.',
    chapter: 'roads',
    orientation: 'portrait',
    objectPosition: '48% 82%',
  },
  {
    id: 'grey-blazer-florals',
    frame: '09',
    src: '/assets/me/grey-blazer-florals.webp',
    thumb: '/assets/me/grey-blazer-florals.thumb.webp',
    title: 'Dressed up',
    place: 'Evening reception',
    note: 'Grey blazer, navy tie, round glasses, and warm chandelier light.',
    chapter: 'gatherings',
    orientation: 'portrait',
    objectPosition: '48% 36%',
  },
  {
    id: 'magnetic-hill',
    frame: '10',
    src: '/assets/me/magnetic-hill.webp',
    thumb: '/assets/me/magnetic-hill.thumb.webp',
    title: 'Gravity check',
    place: 'Magnetic Hill · Ladakh',
    note: 'Standing below a towering canyon wall as an army bus rolled past the signpost.',
    chapter: 'roads',
    orientation: 'portrait',
    objectPosition: '50% 60%',
  },
  {
    id: 'foggy-ridge',
    frame: '11',
    src: '/assets/me/foggy-ridge.webp',
    thumb: '/assets/me/foggy-ridge.thumb.webp',
    title: 'Somewhere above the mist',
    place: 'Hilltop wall',
    note: 'Five minutes of thick white fog and checking messages with nowhere to rush.',
    chapter: 'quiet',
    orientation: 'portrait',
    objectPosition: '50% 56%',
  },
  {
    id: 'wedding-lights-kurta',
    frame: '12',
    src: '/assets/me/wedding-lights-kurta.webp',
    thumb: '/assets/me/wedding-lights-kurta.thumb.webp',
    title: 'Under string lights',
    place: 'Wedding night',
    note: 'Patterned blue kurta, dark waistcoat, and curtains of warm bulbs.',
    chapter: 'gatherings',
    orientation: 'portrait',
    objectPosition: '50% 28%',
  },
  {
    id: 'biryani-table',
    frame: '13',
    src: '/assets/me/biryani-table.webp',
    thumb: '/assets/me/biryani-table.thumb.webp',
    title: 'Pause for biryani',
    place: 'Outdoor table',
    note: 'Mid-bite seriousness over a warm bowl of biryani and a tall glass of nimbu pani.',
    chapter: 'quiet',
    orientation: 'portrait',
    objectPosition: '46% 32%',
  },
  {
    id: 'mountain-river',
    frame: '14',
    src: '/assets/me/mountain-river.webp',
    thumb: '/assets/me/mountain-river.thumb.webp',
    title: 'Glacial stream',
    place: 'Ladakh · Canyon river',
    note: 'Ice-cold snowmelt rushing past smooth white boulders beneath sheer rock walls.',
    chapter: 'roads',
    orientation: 'portrait',
    objectPosition: '60% 66%',
  },
];

const CHAPTER_TABS: Array<{ id: PhotoChapter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'roads', label: 'Roads' },
  { id: 'gatherings', label: 'Gatherings' },
  { id: 'quiet', label: 'Quiet' },
];

const DECK_TILTS = [-2.4, 1.7, -1.1, 2.3, -1.9, 1.4, -0.8, 2.0, -1.6, 1.1, -2.1, 1.5, -1.0, 1.9];

interface FoldersSectionProps {
  books: ReadingShelfItem[];
  projects: ProjectItem[];
  bookmarks: BookmarkItem[];
  onSelectProject: (project: ProjectItem) => void;
}

interface FolderStackCard {
  src?: string;
  objectPosition?: string;
  label?: string;
  kicker?: string;
  bg?: string;
  fg?: string;
  kind?: 'photo' | 'feed-card' | 'spine';
}

/** Tactile front-plate embossed glyph matching adenekan.me */
const FolderGlyph: React.FC<{ kind: 'me' | 'photos' | 'books' | 'feed' }> = ({ kind }) => {
  if (kind === 'me') {
    return (
      <div className="relative h-9 w-11 opacity-90 transition-opacity duration-300 group-hover:opacity-100 max-sm:scale-[0.72]">
        <div className="absolute top-0 left-[13px] size-[17px] rounded-full border-[2.4px] border-[var(--folder-glyph)]" />
        <div className="absolute top-[20px] left-[4px] h-[16px] w-9 rounded-t-full border-[2.4px] border-b-0 border-[var(--folder-glyph)]" />
      </div>
    );
  }
  if (kind === 'photos') {
    return (
      <div className="relative h-9 w-11 opacity-90 transition-opacity duration-300 group-hover:opacity-100 max-sm:scale-[0.72]">
        <div className="absolute top-0 left-0 h-[24px] w-[29px] -rotate-8 rounded-[6px] border-[2.4px] border-[var(--folder-glyph)]" />
        <div className="absolute top-[9px] left-[11px] h-[24px] w-[30px] rounded-[6px] border-[2.4px] border-[var(--folder-glyph)] bg-[var(--folder-front-a)]" />
      </div>
    );
  }
  if (kind === 'books') {
    return (
      <div className="relative h-9 w-11 opacity-90 transition-opacity duration-300 group-hover:opacity-100 max-sm:scale-[0.72]">
        <div className="absolute top-1 left-1 h-[27px] w-[17px] rounded-l-[5px] border-[2.4px] border-r-[1.2px] border-[var(--folder-glyph)]" />
        <div className="absolute top-1 right-1 h-[27px] w-[17px] rounded-r-[5px] border-[2.4px] border-l-[1.2px] border-[var(--folder-glyph)]" />
      </div>
    );
  }
  return (
    <div className="relative h-9 w-11 opacity-90 transition-opacity duration-300 group-hover:opacity-100 max-sm:scale-[0.72]">
      <div className="absolute top-0 left-[3px] h-[15px] w-[38px] rounded-[5px] border-[2.4px] border-[var(--folder-glyph)]" />
      <div className="absolute top-[19px] left-[3px] h-[16px] w-[38px] rounded-t-[5px] border-[2.4px] border-b-0 border-[var(--folder-glyph)]" />
    </div>
  );
};

interface FolderTileProps {
  label: string;
  meta: string;
  cursorLabel: string;
  glyph: 'me' | 'photos' | 'books' | 'feed';
  stack: FolderStackCard[];
  onOpen: () => void;
  expanded: boolean;
}

const FolderTile: React.FC<FolderTileProps> = ({
  label,
  meta,
  cursorLabel,
  glyph,
  stack,
  onOpen,
  expanded,
}) => {
  const cardMotion = [
    'top-[6%] inset-x-[13%] -rotate-[3.5deg] group-hover:-translate-x-[23%] group-hover:-translate-y-[18px] sm:group-hover:-translate-y-[22px] group-hover:-rotate-[11deg]',
    'top-[11%] inset-x-[11%] rotate-[2.5deg] group-hover:translate-x-[23%] group-hover:-translate-y-[18px] sm:group-hover:-translate-y-[22px] group-hover:rotate-[10deg]',
    'top-[17%] inset-x-[15%] -rotate-[1deg] group-hover:-translate-y-[28px] sm:group-hover:-translate-y-[36px] group-hover:rotate-0',
  ];

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      data-cursor={cursorLabel}
      data-cursor-icon="folder"
      className="group flex w-full cursor-pointer flex-col items-center gap-2.5 sm:gap-3 rounded-[16px] text-center transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
    >
      <div aria-hidden="true" className="relative aspect-[1.2] w-[min(152px,100%)] sm:w-full">
        {/* Back tab */}
        <div className="absolute top-0 left-0 h-[28%] w-[41%] rounded-tl-[11px] bg-[var(--folder-back)]" />
        {/* Responsive SVG shoulder curve joined flush from y=0 into back plate */}
        <svg
          viewBox="0 0 28 24"
          preserveAspectRatio="none"
          className="absolute top-0 left-[40.5%] h-[11%] w-[16%] pointer-events-none"
        >
          <path
            d="M0 0 C11 0, 14 21, 28 21 L28 24 L0 24 Z"
            fill="var(--folder-back)"
          />
        </svg>
        {/* Back plate */}
        <div className="absolute inset-x-0 top-[9.5%] bottom-0 rounded-[12px] bg-[var(--folder-back)] shadow-[inset_0_0_0_0.5px_var(--folder-rim)]" />

        {/* Peeking fanned inserts */}
        <div className="absolute inset-x-[6%] top-[10%] bottom-[22%]">
          {stack.slice(0, 3).map((item, idx) => (
            <div
              key={idx}
              style={item.bg ? { backgroundColor: item.bg, color: item.fg ?? '#ededeb' } : undefined}
              className={`absolute h-[94%] origin-[50%_140%] overflow-hidden rounded-[7px] bg-[var(--bg-surface)] shadow-[0_3px_10px_rgba(0,0,0,0.20),inset_0_0_0_0.5px_rgba(255,255,255,0.12)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none ${cardMotion[idx]}`}
            >
              {item.src ? (
                <img
                  src={item.src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: item.objectPosition ?? 'center' }}
                  className="size-full object-cover"
                />
              ) : item.kind === 'feed-card' ? (
                <div className="flex size-full flex-col justify-between p-2 text-left">
                  <div className="flex items-center justify-between gap-1">
                    <span className="size-1.5 rounded-full bg-current opacity-60" />
                    <span className="font-mono-code text-[7.5px] opacity-45">{item.kicker}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="block h-[2px] w-6 rounded-full bg-current opacity-20" />
                    <span className="block font-sans text-[9.5px] font-medium leading-tight tracking-[-0.02em] opacity-90 truncate">
                      {item.label}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex size-full flex-col justify-between p-2 text-left">
                  <span className="h-1 w-5 rounded-full bg-current opacity-35" />
                  <span className="font-mono-code text-[9px] font-medium leading-tight opacity-85 line-clamp-2">
                    {item.label}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Front tactile plate */}
        <div className="absolute inset-x-0 top-[21.5%] bottom-0 flex items-center justify-center rounded-[12px] bg-[linear-gradient(180deg,var(--folder-front-a)_0%,var(--folder-front-b)_100%)] shadow-[inset_0_-1px_0_var(--folder-lip),inset_0_1px_0_var(--folder-lip),inset_0_0_0_0.5px_var(--folder-rim),0_-3px_10px_var(--folder-shadow)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-[1.5px]">
          <FolderGlyph kind={glyph} />
        </div>
      </div>

      <div className="flex flex-col items-center gap-0.5">
        <span className="text-[14px] font-normal tracking-[-0.015em] text-[var(--text-primary)] transition-colors duration-200 group-hover:text-[var(--accent)]">
          {label}
        </span>
        <span className="font-mono-code text-[10.5px] text-[var(--text-faint)] tabular-nums">
          {meta}
        </span>
      </div>
    </button>
  );
};

export const FoldersSection: React.FC<FoldersSectionProps> = ({
  books,
  projects,
  bookmarks,
  onSelectProject,
}) => {
  const [activeFolder, setActiveFolder] = useState<ActiveFolderId>(null);
  const [chapter, setChapter] = useState<PhotoChapter>('all');
  const [viewMode, setViewMode] = useState<GalleryViewMode>('contact');
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  // Deck state with live drag/flick physics
  const [deckOrder, setDeckOrder] = useState<string[]>(() => ME_PHOTOS.map((p) => p.id));
  const [deckIndex, setDeckIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [deckFling, setDeckFling] = useState<'left' | 'right' | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const touchStartX = useRef<number | null>(null);
  const deckStripRef = useRef<HTMLDivElement | null>(null);
  const lightboxStripRef = useRef<HTMLDivElement | null>(null);

  const visiblePhotos = useMemo(() => {
    if (chapter === 'all') return ME_PHOTOS;
    return ME_PHOTOS.filter((p) => p.chapter === chapter);
  }, [chapter]);

  const orderedDeck = useMemo(() => {
    const allowed = new Set(visiblePhotos.map((p) => p.id));
    const map = new Map(visiblePhotos.map((p) => [p.id, p]));
    return deckOrder.filter((id) => allowed.has(id)).map((id) => map.get(id)!);
  }, [deckOrder, visiblePhotos]);

  const safeDeckIndex = orderedDeck.length > 0 ? deckIndex % orderedDeck.length : 0;
  const activeDeckPhoto = orderedDeck[safeDeckIndex];

  const lightboxIndex = useMemo(() => {
    if (!lightboxId) return -1;
    return visiblePhotos.findIndex((p) => p.id === lightboxId);
  }, [lightboxId, visiblePhotos]);

  const lightboxPhoto = lightboxIndex >= 0 ? visiblePhotos[lightboxIndex] : null;
  const selectedBook = useMemo(
    () => (selectedBookId ? books.find((b) => b.id === selectedBookId) ?? null : null),
    [books, selectedBookId]
  );

  const openPhotoFolder = useCallback((initialChapter: PhotoChapter, folder: 'me' | 'roads') => {
    setChapter(initialChapter);
    setDeckIndex(0);
    setDragX(0);
    setDeckFling(null);
    setLightboxId(null);
    setViewMode('contact');
    setActiveFolder(folder);
  }, []);

  const closeAll = useCallback(() => {
    setLightboxId(null);
    setSelectedBookId(null);
    setActiveFolder(null);
  }, []);

  const stepLightbox = useCallback(
    (delta: number) => {
      if (visiblePhotos.length === 0 || lightboxIndex < 0) return;
      const next = (lightboxIndex + delta + visiblePhotos.length) % visiblePhotos.length;
      setLightboxId(visiblePhotos[next].id);
    },
    [visiblePhotos, lightboxIndex]
  );

  const stepDeck = useCallback(
    (dir: 'prev' | 'next') => {
      if (orderedDeck.length <= 1 || deckFling) return;
      setDeckFling(dir === 'next' ? 'left' : 'right');
      window.setTimeout(() => {
        setDeckIndex((prev) =>
          dir === 'next'
            ? (prev + 1) % orderedDeck.length
            : (prev - 1 + orderedDeck.length) % orderedDeck.length
        );
        setDragX(0);
        setDeckFling(null);
      }, 190);
    },
    [orderedDeck.length, deckFling]
  );

  const shuffleDeck = useCallback(() => {
    setDeckOrder((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
    setDeckIndex(0);
    setDragX(0);
  }, []);

  // Auto-center active thumbnail in Deck & Lightbox filmstrips
  useEffect(() => {
    if (viewMode !== 'deck' || !deckStripRef.current) return;
    const btn = deckStripRef.current.querySelector<HTMLButtonElement>('[data-current="true"]');
    btn?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [safeDeckIndex, viewMode, chapter]);

  useEffect(() => {
    if (!lightboxPhoto || !lightboxStripRef.current) return;
    const btn = lightboxStripRef.current.querySelector<HTMLButtonElement>('[data-current="true"]');
    btn?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [lightboxPhoto]);

  // Body scroll lock & Escape / Arrow keyboard controls
  useEffect(() => {
    if (!activeFolder) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxId) {
          setLightboxId(null);
        } else if (selectedBookId) {
          setSelectedBookId(null);
        } else {
          setActiveFolder(null);
        }
        return;
      }
      if (lightboxId) {
        if (e.key === 'ArrowRight') stepLightbox(1);
        if (e.key === 'ArrowLeft') stepLightbox(-1);
        return;
      }
      if ((activeFolder === 'me' || activeFolder === 'roads') && viewMode === 'deck') {
        if (e.key === 'ArrowRight') stepDeck('next');
        if (e.key === 'ArrowLeft') stepDeck('prev');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeFolder, lightboxId, selectedBookId, stepLightbox, viewMode, stepDeck]);

  // Live pointer drag handlers for the top Polaroid card
  const handleDeckPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleDeckPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    if (Math.abs(dx) > 6) dragStartRef.current.moved = true;
    setDragX(dx);
  };

  const handleDeckPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const { moved } = dragStartRef.current;
    dragStartRef.current = null;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (dragX < -72) {
      stepDeck('next');
    } else if (dragX > 72) {
      stepDeck('prev');
    } else if (!moved) {
      setDragX(0);
      stepDeck('next');
    } else {
      setDragX(0);
    }
  };

  const handleLightboxTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleLightboxTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) < 44) return;
    stepLightbox(dx < 0 ? 1 : -1);
  };

  // Pick 3 crisp book covers that exist on disk
  const coverBooks = books.filter((b) => Boolean(b.coverUrl)).slice(0, 3);
  const isPhotoModal = activeFolder === 'me' || activeFolder === 'roads';

  // Compute ordered visible slice (front 4 cards rendered with stable photo.id keys)
  const deckStackItems = useMemo(() => {
    const count = Math.min(4, orderedDeck.length);
    const items: Array<{ photo: MePhoto; depth: number; itemIdx: number }> = [];
    for (let depth = count - 1; depth >= 0; depth -= 1) {
      const itemIdx = (safeDeckIndex + depth) % orderedDeck.length;
      const photo = orderedDeck[itemIdx];
      if (photo) items.push({ photo, depth, itemIdx });
    }
    return items;
  }, [orderedDeck, safeDeckIndex]);

  return (
    <>
      {/* =================================================================
          FOLDERS SECTION — Tactile layered folders (adenekan.me craft)
         ================================================================= */}
      <section
        id="folders"
        className="reveal-section scroll-mt-14"
        aria-labelledby="folders-heading"
      >
        <div className="ak-section-heading flex items-center justify-between gap-3">
          <h2
            id="folders-heading"
            className="text-[20px] sm:text-[22px] font-normal leading-[1.2] tracking-[-0.022em]"
          >
            Folders
          </h2>
          <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
            Snapshots &amp; keepsakes
          </span>
        </div>

        <div className="px-5 sm:px-6 pt-7 pb-9">
          <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-4 sm:gap-x-6">
            <FolderTile
              label="Me"
              meta={`${ME_PHOTOS.length} frames`}
              cursorLabel="Open Me folder"
              glyph="me"
              expanded={activeFolder === 'me'}
              onOpen={() => openPhotoFolder('all', 'me')}
              stack={[
                {
                  src: '/assets/me/charminar-night.thumb.webp',
                  objectPosition: '46% 30%',
                },
                {
                  src: '/assets/me/misty-balcony-laptop.thumb.webp',
                  objectPosition: '28% 78%',
                },
                {
                  src: '/assets/me/ladakh-himalayan.thumb.webp',
                  objectPosition: '50% 78%',
                },
              ]}
            />

            <FolderTile
              label="On the road"
              meta="6 frames"
              cursorLabel="Open road trip"
              glyph="photos"
              expanded={activeFolder === 'roads'}
              onOpen={() => openPhotoFolder('roads', 'roads')}
              stack={[
                {
                  src: '/assets/me/blue-lake.thumb.webp',
                  objectPosition: '52% 62%',
                },
                {
                  src: '/assets/me/classic-350-mist.thumb.webp',
                  objectPosition: '48% 82%',
                },
                {
                  src: '/assets/me/golden-pass-bike.thumb.webp',
                  objectPosition: '50% 56%',
                },
              ]}
            />

            <FolderTile
              label="Shelf"
              meta={`${books.length} books`}
              cursorLabel="Browse books"
              glyph="books"
              expanded={activeFolder === 'books'}
              onOpen={() => {
                setSelectedBookId(null);
                setActiveFolder('books');
              }}
              stack={
                coverBooks.length >= 3
                  ? coverBooks.map((b) => ({ src: b.coverUrl, objectPosition: 'center' }))
                  : books.slice(0, 3).map((b) => ({
                      label: b.title,
                      bg: b.spineBg,
                      fg: b.spineText,
                      kind: 'spine' as const,
                    }))
              }
            />

            <FolderTile
              label="Feed"
              meta={`${projects.length + bookmarks.length} items`}
              cursorLabel="Open feed"
              glyph="feed"
              expanded={activeFolder === 'feed'}
              onOpen={() => setActiveFolder('feed')}
              stack={[
                {
                  kind: 'feed-card',
                  kicker: projects[0]?.index ?? '01',
                  label: projects[0]?.title ?? 'Airlytics',
                  bg: '#1c1c1a',
                  fg: '#ededeb',
                },
                {
                  kind: 'feed-card',
                  kicker: projects[1]?.index ?? '02',
                  label: projects[1]?.title ?? 'Buildlog',
                  bg: '#2c2c29',
                  fg: '#ededeb',
                },
                {
                  kind: 'feed-card',
                  kicker: projects[2]?.index ?? '03',
                  label: projects[2]?.title.split(' ')[0] ?? 'Akath',
                  bg: '#f2f1ec',
                  fg: '#141413',
                },
              ]}
            />
          </div>
        </div>
      </section>

      {/* =================================================================
          FOLDER DRAWER / MODAL — Me Gallery (Contact Sheet + Polaroid Deck)
         ================================================================= */}
      {isPhotoModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Me photo folder"
          className="ak-modal-backdrop fixed inset-0 z-50 flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]"
        >
          {/* Sticky Top Chrome */}
          <div className="shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 sm:px-8">
            <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2 text-[14px]">
                <button
                  type="button"
                  onClick={closeAll}
                  className="text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Folders
                </button>
                <span className="text-[var(--text-faint)]" aria-hidden="true">
                  /
                </span>
                <span className="truncate font-medium tracking-[-0.015em]">
                  {chapter === 'roads' && activeFolder === 'roads' ? 'On the road' : 'Me'}
                </span>
                <span className="font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                  {visiblePhotos.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div
                  role="group"
                  aria-label="Gallery layout"
                  className="flex items-center rounded-[7px] border border-[var(--border-subtle)] p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('contact')}
                    aria-pressed={viewMode === 'contact'}
                    data-cursor="Contact sheet"
                    className={`inline-flex h-7 items-center gap-1.5 rounded-[5px] px-2.5 font-mono-code text-[11px] transition-colors cursor-pointer ${
                      viewMode === 'contact'
                        ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Grid className="size-3" aria-hidden="true" />
                    <span className="hidden sm:inline">Sheet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('deck')}
                    aria-pressed={viewMode === 'deck'}
                    data-cursor="Shuffle deck"
                    className={`inline-flex h-7 items-center gap-1.5 rounded-[5px] px-2.5 font-mono-code text-[11px] transition-colors cursor-pointer ${
                      viewMode === 'deck'
                        ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Layers className="size-3" aria-hidden="true" />
                    <span className="hidden sm:inline">Deck</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={closeAll}
                  aria-label="Close folder"
                  data-cursor="Close"
                  className="inline-flex size-8 items-center justify-center rounded-[7px] border border-[var(--border-subtle)] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Quiet underline chapter filter row */}
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
              <div className="flex items-center gap-5 overflow-x-auto">
                {CHAPTER_TABS.map((tab) => {
                  const active = chapter === tab.id;
                  const count =
                    tab.id === 'all'
                      ? ME_PHOTOS.length
                      : ME_PHOTOS.filter((p) => p.chapter === tab.id).length;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setChapter(tab.id);
                        setDeckIndex(0);
                        setDragX(0);
                      }}
                      className={`relative shrink-0 pb-2.5 pt-1 text-[13px] transition-colors cursor-pointer ${
                        active
                          ? 'text-[var(--text-primary)] font-medium'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span className="ml-1.5 font-mono-code text-[10px] text-[var(--text-faint)] tabular-nums">
                        {count}
                      </span>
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

              {viewMode === 'deck' && (
                <button
                  type="button"
                  onClick={shuffleDeck}
                  className="mb-2 inline-flex shrink-0 items-center gap-1.5 font-mono-code text-[11px] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <Shuffle className="size-3" aria-hidden="true" />
                  <span>Shuffle</span>
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Sheet OR Interactive Polaroid Deck */}
          {viewMode === 'contact' ? (
            <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 sm:py-9">
              <div className="mx-auto max-w-5xl">
                <div className="mb-7 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                  <p className="max-w-md text-[14px] leading-relaxed text-[var(--text-secondary)]">
                    Between mountain passes, late-night walks, misty balconies, and days dressed up
                    with friends.
                  </p>
                  <span className="font-mono-code text-[11px] text-[var(--text-faint)]">
                    Tap any frame to inspect
                  </span>
                </div>

                {/* Editorial Bento Contact Sheet */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 sm:grid-flow-dense gap-x-5 gap-y-8">
                  {visiblePhotos.map((photo, idx) => {
                    const isWide = photo.orientation === 'landscape';
                    const tilt = DECK_TILTS[idx % DECK_TILTS.length];
                    return (
                      <figure
                        key={photo.id}
                        style={{ '--card-tilt': `${tilt * 0.5}deg` } as React.CSSProperties}
                        className={`group flex flex-col gap-2.5 ${isWide ? 'sm:col-span-2' : ''}`}
                      >
                        <button
                          type="button"
                          onClick={() => setLightboxId(photo.id)}
                          data-cursor={`Frame ${photo.frame}`}
                          data-cursor-icon="expand"
                          className={`relative block w-full overflow-hidden rounded-[8px] bg-[var(--bg-secondary)] shadow-[inset_0_0_0_0.5px_var(--border-subtle)] text-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:rotate-[var(--card-tilt)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer ${
                            isWide ? 'aspect-[4/3] sm:aspect-[16/10]' : 'aspect-[3/4]'
                          }`}
                        >
                          <img
                            src={photo.src}
                            alt={`${photo.title} — ${photo.place}`}
                            loading={idx < 4 ? 'eager' : 'lazy'}
                            decoding="async"
                            style={{ objectPosition: photo.objectPosition }}
                            className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-2.5 right-2.5 inline-flex size-7 items-center justify-center rounded-full bg-black/55 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                          >
                            <Expand className="size-3.5" />
                          </span>
                        </button>

                        <figcaption className="flex items-baseline justify-between gap-3 px-0.5">
                          <div className="min-w-0">
                            <span className="font-mono-code mr-2 text-[10.5px] text-[var(--text-faint)] tabular-nums">
                              {photo.frame}
                            </span>
                            <span className="text-[13.5px] font-medium text-[var(--text-primary)]">
                              {photo.title}
                            </span>
                          </div>
                          <span className="shrink-0 font-mono-code text-[10.5px] text-[var(--text-muted)]">
                            {photo.place}
                          </span>
                        </figcaption>
                      </figure>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* Physical Draggable Polaroid Deck Mode (stable photo.id keys) */
            <div className="flex flex-1 flex-col items-center justify-between overflow-hidden px-4 sm:px-8 py-5 sm:py-6">
              <div className="relative flex w-full max-w-xl flex-1 items-center justify-center min-h-[340px]">
                {deckStackItems.map(({ photo, depth, itemIdx }) => {
                  const isTop = depth === 0;
                  const baseRot =
                    depth === 0 ? 0 : DECK_TILTS[itemIdx % DECK_TILTS.length] * 1.9;
                  const dragRot = isTop ? Math.max(-14, Math.min(14, dragX * 0.06)) : 0;
                  const tx =
                    isTop && deckFling
                      ? deckFling === 'left'
                        ? -210
                        : 210
                      : isTop
                        ? dragX
                        : depth * 9 * (itemIdx % 2 === 0 ? 1 : -1);
                  const ty = depth * 6;
                  const scale = isTop ? 1 : 1 - depth * 0.045;
                  const rot =
                    isTop && deckFling
                      ? deckFling === 'left'
                        ? -14
                        : 14
                      : baseRot + dragRot;
                  const opacity =
                    isTop && deckFling
                      ? 0.1
                      : isTop
                        ? Math.max(0.55, 1 - Math.abs(dragX) / 380)
                        : 1 - depth * 0.15;

                  return (
                    <div
                      key={photo.id}
                      style={{
                        zIndex: 10 - depth,
                        transform: `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${scale})`,
                        opacity,
                        touchAction: isTop ? 'pan-y' : 'auto',
                        transition:
                          isTop && isDragging
                            ? 'none'
                            : 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease',
                      }}
                      onPointerDown={isTop ? handleDeckPointerDown : undefined}
                      onPointerMove={isTop ? handleDeckPointerMove : undefined}
                      onPointerUp={isTop ? handleDeckPointerUp : undefined}
                      onPointerCancel={isTop ? handleDeckPointerUp : undefined}
                      role={isTop ? 'button' : undefined}
                      tabIndex={isTop ? 0 : undefined}
                      aria-label={isTop ? `Next photo after ${photo.title}` : undefined}
                      onKeyDown={(e) => {
                        if (isTop && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault();
                          stepDeck('next');
                        }
                      }}
                      className={`absolute w-[min(364px,88vw)] select-none rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 pb-4 shadow-[0_22px_48px_-18px_rgba(0,0,0,0.42)] will-change-transform ${
                        isTop
                          ? isDragging
                            ? 'cursor-grabbing'
                            : 'cursor-grab'
                          : 'pointer-events-none'
                      }`}
                    >
                      <div
                        className={`relative w-full overflow-hidden rounded-[3px] bg-[var(--bg-secondary)] ${
                          photo.orientation === 'landscape' ? 'aspect-[4/3]' : 'aspect-[4/5]'
                        }`}
                      >
                        <img
                          src={photo.src}
                          alt={`${photo.title} — ${photo.place}`}
                          decoding="async"
                          style={{ objectPosition: photo.objectPosition }}
                          className="size-full object-cover select-none pointer-events-none"
                          draggable={false}
                        />
                        {isTop && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setLightboxId(photo.id);
                            }}
                            aria-label={`View ${photo.title} full size`}
                            data-cursor="Expand"
                            data-cursor-icon="expand"
                            className="absolute top-2.5 right-2.5 inline-flex size-8 items-center justify-center rounded-full bg-black/55 text-white transition-transform hover:scale-105 cursor-pointer"
                          >
                            <Expand className="size-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="mt-3 flex items-end justify-between gap-3 px-1">
                        <div className="min-w-0 text-left">
                          <p className="font-hand text-[22px] leading-none text-[var(--text-primary)] truncate">
                            {photo.title}
                          </p>
                          <p className="mt-1 font-mono-code text-[10.5px] text-[var(--text-muted)]">
                            {photo.place}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono-code text-[10.5px] text-[var(--text-faint)] tabular-nums">
                          {photo.frame}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Deck Controls + Auto-Centering Filmstrip */}
              <div className="mt-3 flex w-full max-w-xl flex-col items-center gap-3">
                {activeDeckPhoto && (
                  <p
                    aria-live="polite"
                    className="max-w-md text-center text-[12.5px] leading-relaxed text-[var(--text-secondary)]"
                  >
                    {activeDeckPhoto.note}
                  </p>
                )}

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => stepDeck('prev')}
                    aria-label="Previous photo"
                    className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                  >
                    <ArrowLeft className="size-4" />
                  </button>
                  <span className="font-mono-code min-w-[58px] text-center text-[11px] text-[var(--text-muted)] tabular-nums">
                    {String(safeDeckIndex + 1).padStart(2, '0')} /{' '}
                    {String(orderedDeck.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepDeck('next')}
                    aria-label="Next photo"
                    className="inline-flex size-9 items-center justify-center rounded-full border border-[var(--border-subtle)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                  >
                    <ArrowRight className="size-4" />
                  </button>
                </div>

                <div
                  ref={deckStripRef}
                  className="flex max-w-full items-center gap-1.5 overflow-x-auto px-2 pb-1 pt-0.5"
                >
                  {orderedDeck.map((photo, idx) => {
                    const current = idx === safeDeckIndex;
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        data-current={current ? 'true' : undefined}
                        onClick={() => {
                          setDragX(0);
                          setDeckIndex(idx);
                        }}
                        aria-label={`Jump to ${photo.title}`}
                        className={`relative size-9 shrink-0 overflow-hidden rounded-[4px] transition-all cursor-pointer ${
                          current
                            ? 'ring-2 ring-[var(--text-primary)] opacity-100 scale-105'
                            : 'opacity-40 hover:opacity-85'
                        }`}
                      >
                        <img
                          src={photo.thumb}
                          alt=""
                          loading="lazy"
                          style={{ objectPosition: photo.objectPosition }}
                          className="size-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="hidden sm:block font-mono-code text-[10px] text-[var(--text-faint)]">
                  Drag, click card, or use arrow keys
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================
          FULL-SCREEN LIGHTBOX (object-contain, keyboard + swipe + strip)
         ================================================================= */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxPhoto.title}
          onTouchStart={handleLightboxTouchStart}
          onTouchEnd={handleLightboxTouchEnd}
          className="ak-modal-backdrop fixed inset-0 z-[60] flex flex-col justify-between bg-[#0b0b0a] text-[#ededeb]"
        >
          <div className="flex h-14 shrink-0 items-center justify-between px-4 sm:px-6">
            <span className="font-mono-code text-[11px] text-[#a3a29c] tabular-nums">
              Frame {lightboxPhoto.frame} · {lightboxIndex + 1} / {visiblePhotos.length}
            </span>
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline font-mono-code text-[10.5px] text-[#73726d]">
                ← → navigate · esc close
              </span>
              <button
                type="button"
                onClick={() => setLightboxId(null)}
                aria-label="Close lightbox"
                className="inline-flex size-9 items-center justify-center rounded-full bg-white/10 text-[#ededeb] transition-colors hover:bg-white/20 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 sm:px-16">
            <button
              type="button"
              onClick={() => stepLightbox(-1)}
              aria-label="Previous frame"
              className="hidden sm:inline-flex absolute left-4 size-10 items-center justify-center rounded-full bg-white/10 text-[#ededeb] transition-colors hover:bg-white/20 cursor-pointer"
            >
              <ChevronLeft className="size-5" />
            </button>

            <img
              key={lightboxPhoto.id}
              src={lightboxPhoto.src}
              alt={`${lightboxPhoto.title} — ${lightboxPhoto.place}`}
              className="ak-modal-panel max-h-full max-w-full rounded-[6px] object-contain"
            />

            <button
              type="button"
              onClick={() => stepLightbox(1)}
              aria-label="Next frame"
              className="hidden sm:inline-flex absolute right-4 size-10 items-center justify-center rounded-full bg-white/10 text-[#ededeb] transition-colors hover:bg-white/20 cursor-pointer"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>

          <div className="shrink-0 space-y-3 px-4 pt-3 pb-5 sm:px-8">
            <div className="mx-auto flex max-w-2xl flex-col items-center text-center gap-0.5">
              <div className="flex flex-wrap items-baseline justify-center gap-x-2.5 gap-y-0.5">
                <h3 className="text-[15px] font-medium text-[#ededeb]">{lightboxPhoto.title}</h3>
                <span className="font-mono-code text-[11px] text-[#8f8e88]">
                  {lightboxPhoto.place}
                </span>
              </div>
              <p className="text-[12.5px] text-[#a3a29c]">{lightboxPhoto.note}</p>
            </div>

            <div
              ref={lightboxStripRef}
              className="flex max-w-full items-center justify-center gap-1.5 overflow-x-auto px-2 pb-0.5 pt-0.5"
            >
              {visiblePhotos.map((photo) => {
                const active = photo.id === lightboxPhoto.id;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    data-current={active ? 'true' : undefined}
                    onClick={() => setLightboxId(photo.id)}
                    aria-label={`View ${photo.title}`}
                    className={`size-9 shrink-0 overflow-hidden rounded-[4px] transition-all cursor-pointer ${
                      active
                        ? 'ring-2 ring-[#ededeb] opacity-100 scale-105'
                        : 'opacity-40 hover:opacity-80'
                    }`}
                  >
                    <img
                      src={photo.thumb}
                      alt=""
                      style={{ objectPosition: photo.objectPosition }}
                      className="size-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          SHELF FOLDER MODAL — Real books + clickable reading notes
         ================================================================= */}
      {activeFolder === 'books' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shelf folder"
          className="ak-modal-backdrop fixed inset-0 z-50 flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]"
        >
          <div className="shrink-0 border-b border-[var(--border-subtle)] px-4 sm:px-8">
            <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[14px]">
                <button
                  type="button"
                  onClick={closeAll}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Folders
                </button>
                <span className="text-[var(--text-faint)]">/</span>
                <span className="font-medium">Shelf</span>
                <span className="font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                  {books.length}
                </span>
              </div>
              <button
                type="button"
                onClick={closeAll}
                aria-label="Close shelf folder"
                className="inline-flex size-8 items-center justify-center rounded-[7px] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-7">
            <div className="mx-auto max-w-4xl space-y-7">
              {selectedBook && (
                <div className="ak-modal-panel flex flex-col sm:flex-row gap-5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
                  <div
                    style={{
                      backgroundColor: selectedBook.spineBg,
                      color: selectedBook.spineText,
                    }}
                    className="h-36 w-24 shrink-0 overflow-hidden rounded-[5px] shadow-[0_6px_16px_-6px_rgba(0,0,0,0.35)]"
                  >
                    {selectedBook.coverUrl ? (
                      <img
                        src={selectedBook.coverUrl}
                        alt={selectedBook.title}
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full flex-col justify-between p-2">
                        <span className="font-mono-code text-[8px] uppercase opacity-75">
                          {selectedBook.shelf}
                        </span>
                        <p className="text-[11px] font-semibold leading-tight">
                          {selectedBook.title}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="font-mono-code text-[10.5px] uppercase tracking-wider text-[var(--text-faint)]">
                          {selectedBook.shelf}
                        </span>
                        <h3 className="text-[17px] font-medium leading-tight text-[var(--text-primary)]">
                          {selectedBook.title}
                        </h3>
                        <p className="font-mono-code text-[11px] text-[var(--text-muted)]">
                          {selectedBook.author}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedBookId(null)}
                        aria-label="Close book note"
                        className="inline-flex size-7 shrink-0 items-center justify-center rounded-[5px] text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                    <p className="text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                      {selectedBook.note}
                    </p>
                    {selectedBook.keyIdeas.length > 0 && (
                      <p className="font-mono-code text-[11px] leading-relaxed text-[var(--text-muted)]">
                        {selectedBook.keyIdeas.join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-5 gap-y-7">
                {books.map((book) => {
                  const active = selectedBookId === book.id;
                  return (
                    <button
                      key={book.id}
                      type="button"
                      onClick={() => setSelectedBookId((prev) => (prev === book.id ? null : book.id))}
                      className="group flex flex-col gap-2 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                    >
                      <div
                        style={{ backgroundColor: book.spineBg, color: book.spineText }}
                        className={`relative aspect-[2/3] w-full overflow-hidden rounded-[6px] shadow-[0_6px_18px_-8px_rgba(0,0,0,0.35)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1 ${
                          active ? 'ring-2 ring-[var(--text-primary)] ring-offset-2 ring-offset-[var(--bg-canvas)]' : ''
                        }`}
                      >
                        {book.coverUrl ? (
                          <img
                            src={book.coverUrl}
                            alt={book.title}
                            loading="lazy"
                            className="size-full object-cover"
                          />
                        ) : (
                          <div className="flex size-full flex-col justify-between p-3">
                            <span className="font-mono-code text-[9px] uppercase tracking-wider opacity-75">
                              {book.shelf}
                            </span>
                            <div>
                              <p className="text-[14px] font-semibold leading-snug">{book.title}</p>
                              {book.nativeTitle && (
                                <p className="mt-1 text-[12px] opacity-85">{book.nativeTitle}</p>
                              )}
                            </div>
                            <span className="font-mono-code text-[10px] opacity-75">
                              {book.shortAuthor}
                            </span>
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-[13px] font-medium leading-tight text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                          {book.title}
                        </p>
                        <p className="mt-0.5 font-mono-code text-[10.5px] text-[var(--text-muted)]">
                          {book.shortAuthor}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          FEED FOLDER MODAL — Real projects & saved bookmarks
         ================================================================= */}
      {activeFolder === 'feed' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Feed folder"
          className="ak-modal-backdrop fixed inset-0 z-50 flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]"
        >
          <div className="shrink-0 border-b border-[var(--border-subtle)] px-4 sm:px-8">
            <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[14px]">
                <button
                  type="button"
                  onClick={closeAll}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Folders
                </button>
                <span className="text-[var(--text-faint)]">/</span>
                <span className="font-medium">Feed</span>
                <span className="font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                  {projects.length + bookmarks.length}
                </span>
              </div>
              <button
                type="button"
                onClick={closeAll}
                aria-label="Close feed folder"
                className="inline-flex size-8 items-center justify-center rounded-[7px] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-7">
            <div className="mx-auto max-w-3xl space-y-9">
              <div>
                <div className="mb-3 flex items-baseline justify-between">
                  <h3 className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--text-faint)]">
                    Builds
                  </h3>
                  <span className="font-mono-code text-[10.5px] text-[var(--text-faint)] tabular-nums">
                    {projects.length}
                  </span>
                </div>
                <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                  {projects.map((proj) => (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => {
                        setActiveFolder(null);
                        onSelectProject(proj);
                      }}
                      className="group flex w-full items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-[var(--bg-section-bar)] cursor-pointer"
                    >
                      <div className="flex min-w-0 items-baseline gap-3">
                        <span className="shrink-0 font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                          {proj.index}
                        </span>
                        <div className="min-w-0">
                          <p className="text-[14px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                            {proj.title}
                          </p>
                          <p className="mt-0.5 truncate font-mono-code text-[11px] text-[var(--text-muted)]">
                            {proj.subtitle}
                          </p>
                        </div>
                      </div>
                      <span className="flex shrink-0 items-center gap-2 font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                        <span>{proj.year}</span>
                        <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--text-primary)]" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-baseline justify-between">
                  <h3 className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--text-faint)]">
                    Saved links
                  </h3>
                  <span className="font-mono-code text-[10.5px] text-[var(--text-faint)] tabular-nums">
                    {bookmarks.length}
                  </span>
                </div>
                <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                  {bookmarks.map((bm) => (
                    <a
                      key={bm.id}
                      href={bm.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between gap-4 py-3.5 transition-colors hover:bg-[var(--bg-section-bar)]"
                    >
                      <div className="min-w-0">
                        <p className="text-[14px] font-normal text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                          {bm.title}
                        </p>
                        <p className="mt-0.5 truncate font-mono-code text-[11px] text-[var(--text-muted)]">
                          {bm.source} · {bm.category}
                        </p>
                      </div>
                      <ArrowUpRight className="size-3.5 shrink-0 text-[var(--text-faint)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
