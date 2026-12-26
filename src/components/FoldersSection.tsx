import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { FavoriteAlbum, InterestItem, ReadingShelfItem } from '../data/portfolioData';
import type { CinemaCaseStudy } from '../data/cinemaCaseStudies';
import { ReadingRoomShelf } from './ReadingRoomShelf';

const VinylCrate = lazy(() =>
  import('./VinylCrate').then((m) => ({ default: m.VinylCrate }))
);
const CinemaRoom = lazy(() =>
  import('./CinemaRoom').then((m) => ({ default: m.CinemaRoom }))
);
const CinemaFooter = lazy(() =>
  import('./CinemaFooter').then((m) => ({ default: m.CinemaFooter }))
);
const MessiReel = lazy(() =>
  import('./MessiReel').then((m) => ({ default: m.MessiReel }))
);
const PlaylistRack = lazy(() =>
  import('./PlaylistRack').then((m) => ({ default: m.PlaylistRack }))
);
const loadViewfinderStudy = () => import('./ViewfinderStudy');
const ViewfinderStudy = lazy(() =>
  loadViewfinderStudy().then((m) => ({ default: m.ViewfinderStudy }))
);

export type ArchiveRoomId = 'rack' | 'listening' | 'frame' | 'grandstand';
export type PhotoChapter = 'all' | 'roads' | 'gatherings' | 'quiet';
type GalleryViewMode = 'contact' | 'deck';

export interface MePhoto {
  id: string;
  frame: string;
  kind?: 'photo' | 'video';
  src: string;
  smSrc: string;
  thumb: string;
  poster?: string;
  title: string;
  place: string;
  note: string;
  chapter: Exclude<PhotoChapter, 'all'>;
  orientation: 'portrait' | 'landscape';
  objectPosition: string;
}

export const PASSPORT_PHOTO_ID = 'passport-id';

export const ME_PHOTOS: MePhoto[] = [
  {
    id: 'kurta-fairy-lights',
    frame: '01',
    kind: 'photo',
    src: '/assets/me/kurta-fairy-lights.webp',
    smSrc: '/assets/me/kurta-fairy-lights.sm.webp',
    thumb: '/assets/me/kurta-fairy-lights.thumb.webp',
    title: 'Under string lights',
    place: 'Wedding night',
    note: 'Patterned blue kurta, dark waistcoat, and curtains of warm bulbs.',
    chapter: 'gatherings',
    orientation: 'portrait',
    objectPosition: '50% 26%',
  },
  {
    id: 'ladakh-river-bike',
    frame: '02',
    kind: 'photo',
    src: '/assets/me/ladakh-river-bike.webp',
    smSrc: '/assets/me/ladakh-river-bike.sm.webp',
    thumb: '/assets/me/ladakh-river-bike.thumb.webp',
    title: 'Valley by the river',
    place: 'Ladakh',
    note: 'White-and-red Himalayan parked on river stones with wide mountain light behind.',
    chapter: 'roads',
    orientation: 'landscape',
    objectPosition: '55% 46%',
  },
  {
    id: 'ladakh-dog-shades',
    frame: '03',
    kind: 'photo',
    src: '/assets/me/ladakh-dog-shades.webp',
    smSrc: '/assets/me/ladakh-dog-shades.sm.webp',
    thumb: '/assets/me/ladakh-dog-shades.thumb.webp',
    title: 'Brief truce at altitude',
    place: 'Ladakh',
    note: 'Shared ten quiet minutes in the sun with a local mountain dog who had better posture than me.',
    chapter: 'roads',
    orientation: 'portrait',
    objectPosition: '52% 38%',
  },
  {
    id: 'leh-street-crew',
    frame: '04',
    kind: 'photo',
    src: '/assets/me/leh-street-crew.webp',
    smSrc: '/assets/me/leh-street-crew.sm.webp',
    thumb: '/assets/me/leh-street-crew.thumb.webp',
    title: 'Old town walk',
    place: 'Leh · Street',
    note: 'Sunglasses on, hollyhocks by the mud wall, and snowy peaks peeking above the lane.',
    chapter: 'gatherings',
    orientation: 'portrait',
    objectPosition: '50% 42%',
  },
  {
    id: 'auto-rickshaw-clip',
    frame: '05',
    kind: 'video',
    src: '/assets/me/auto-rickshaw-clip.mp4',
    smSrc: '/assets/me/auto-rickshaw-clip.poster.webp',
    thumb: '/assets/me/auto-rickshaw-clip.thumb.webp',
    poster: '/assets/me/auto-rickshaw-clip.poster.webp',
    title: 'Auto ride passing through',
    place: 'Afternoon reel · 2s',
    note: 'Muted by default. Sunlight bouncing off the hood of an auto mid-commute.',
    chapter: 'roads',
    orientation: 'landscape',
    objectPosition: '55% 40%',
  },
  {
    id: 'charminar-night-market',
    frame: '06',
    kind: 'photo',
    src: '/assets/me/charminar-night-market.webp',
    smSrc: '/assets/me/charminar-night-market.sm.webp',
    thumb: '/assets/me/charminar-night-market.thumb.webp',
    title: 'Late walk by the arches',
    place: 'Charminar · Night market',
    note: 'Hood up, cap tilted, wandering through street lights beneath the old stone.',
    chapter: 'gatherings',
    orientation: 'landscape',
    objectPosition: '46% 32%',
  },
  {
    id: 'grey-suit-florals',
    frame: '07',
    kind: 'photo',
    src: '/assets/me/grey-suit-florals.webp',
    smSrc: '/assets/me/grey-suit-florals.sm.webp',
    thumb: '/assets/me/grey-suit-florals.thumb.webp',
    title: 'Dressed up',
    place: 'Evening reception',
    note: 'Grey blazer, navy tie, round glasses, and warm chandelier light.',
    chapter: 'gatherings',
    orientation: 'portrait',
    objectPosition: '48% 32%',
  },
  {
    id: 'bw-barca-tree',
    frame: '08',
    kind: 'photo',
    src: '/assets/me/bw-barca-tree.webp',
    smSrc: '/assets/me/bw-barca-tree.sm.webp',
    thumb: '/assets/me/bw-barca-tree.thumb.webp',
    title: 'Monochrome under the canopy',
    place: 'Hillside · B&W',
    note: 'Same shirt, different mood — bark texture and dappled light in black and white.',
    chapter: 'quiet',
    orientation: 'portrait',
    objectPosition: '56% 62%',
  },
  {
    id: 'golden-pass-himalayan',
    frame: '09',
    kind: 'photo',
    src: '/assets/me/golden-pass-himalayan.webp',
    smSrc: '/assets/me/golden-pass-himalayan.sm.webp',
    thumb: '/assets/me/golden-pass-himalayan.thumb.webp',
    title: 'Golden pass stop',
    place: 'Ladakh highway',
    note: 'Dusty denim jacket, helmet on the mirror, and golden hills stretching forever.',
    chapter: 'roads',
    orientation: 'portrait',
    objectPosition: '50% 52%',
  },
  {
    id: 'sunburst-guitar-room',
    frame: '10',
    kind: 'photo',
    src: '/assets/me/sunburst-guitar-room.webp',
    smSrc: '/assets/me/sunburst-guitar-room.sm.webp',
    thumb: '/assets/me/sunburst-guitar-room.thumb.webp',
    title: 'Six strings after dusk',
    place: 'At home',
    note: 'Working out a chord progression on a sunburst electric against pink walls.',
    chapter: 'quiet',
    orientation: 'portrait',
    objectPosition: '50% 72%',
  },
  {
    id: 'archway-glimpse-clip',
    frame: '11',
    kind: 'video',
    src: '/assets/me/archway-glimpse-clip.mp4',
    smSrc: '/assets/me/archway-glimpse-clip.poster.webp',
    thumb: '/assets/me/archway-glimpse-clip.thumb.webp',
    poster: '/assets/me/archway-glimpse-clip.poster.webp',
    title: 'Carved arch ceiling',
    place: 'Quiet moment · 4s',
    note: 'Muted by default. Backwards cap, looking around the room before catching the lens.',
    chapter: 'quiet',
    orientation: 'portrait',
    objectPosition: '50% 44%',
  },
  {
    id: 'valley-flannel',
    frame: '12',
    kind: 'photo',
    src: '/assets/me/valley-flannel.webp',
    smSrc: '/assets/me/valley-flannel.sm.webp',
    thumb: '/assets/me/valley-flannel.thumb.webp',
    title: 'Between the poplars',
    place: 'Mountain ridge',
    note: 'Cold valley air, green flannel, and pale blue peaks fading behind the trees.',
    chapter: 'roads',
    orientation: 'portrait',
    objectPosition: '50% 42%',
  },
  {
    id: 'canopy-squad',
    frame: '13',
    kind: 'photo',
    src: '/assets/me/canopy-squad.webp',
    smSrc: '/assets/me/canopy-squad.sm.webp',
    thumb: '/assets/me/canopy-squad.thumb.webp',
    title: 'Under the straw canopy',
    place: 'Afternoon out',
    note: 'Everyone crowded onto one wooden booth laughing over tea and lunch.',
    chapter: 'gatherings',
    orientation: 'portrait',
    objectPosition: '50% 40%',
  },
  {
    id: 'confessional-quiet',
    frame: '14',
    kind: 'photo',
    src: '/assets/me/confessional-quiet.webp',
    smSrc: '/assets/me/confessional-quiet.sm.webp',
    thumb: '/assets/me/confessional-quiet.thumb.webp',
    title: 'A quiet minute',
    place: 'Old church',
    note: 'Barefoot on green carpet beside dark carved wood and leaded glass.',
    chapter: 'quiet',
    orientation: 'portrait',
    objectPosition: '46% 42%',
  },
  {
    id: 'bw-community-candid',
    frame: '15',
    kind: 'photo',
    src: '/assets/me/bw-community-candid.webp',
    smSrc: '/assets/me/bw-community-candid.sm.webp',
    thumb: '/assets/me/bw-community-candid.thumb.webp',
    title: 'Crowd in monochrome',
    place: 'Gathering · B&W',
    note: 'One sharp frame out of a noisy afternoon.',
    chapter: 'gatherings',
    orientation: 'landscape',
    objectPosition: '50% 38%',
  },
  {
    id: 'waterside-lights',
    frame: '16',
    kind: 'photo',
    src: '/assets/me/waterside-lights.webp',
    smSrc: '/assets/me/waterside-lights.sm.webp',
    thumb: '/assets/me/waterside-lights.thumb.webp',
    title: 'Lights across the water',
    place: 'Lakefront · Night',
    note: 'City reflections shaking across dark water after a long evening walk.',
    chapter: 'quiet',
    orientation: 'landscape',
    objectPosition: '50% 50%',
  },
  {
    id: 'toddler-beanie-hold',
    frame: '17',
    kind: 'photo',
    src: '/assets/me/toddler-beanie-hold.webp',
    smSrc: '/assets/me/toddler-beanie-hold.sm.webp',
    thumb: '/assets/me/toddler-beanie-hold.thumb.webp',
    title: 'Little captain in red knit',
    place: 'Family',
    note: 'Checking out everything except the camera.',
    chapter: 'gatherings',
    orientation: 'portrait',
    objectPosition: '50% 32%',
  },
  {
    id: 'couch-polaroid-kids',
    frame: '18',
    kind: 'photo',
    src: '/assets/me/couch-polaroid-kids.webp',
    smSrc: '/assets/me/couch-polaroid-kids.sm.webp',
    thumb: '/assets/me/couch-polaroid-kids.thumb.webp',
    title: 'Sofa print with the crew',
    place: 'Home · Print',
    note: 'Four kids, one sofa, and the original instant print kept intact.',
    chapter: 'gatherings',
    orientation: 'landscape',
    objectPosition: '52% 45%',
  },
  {
    id: 'gym-gnr-mirror',
    frame: '19',
    kind: 'photo',
    src: '/assets/me/gym-gnr-mirror.webp',
    smSrc: '/assets/me/gym-gnr-mirror.sm.webp',
    thumb: '/assets/me/gym-gnr-mirror.thumb.webp',
    title: 'Guns N’ Roses & early sets',
    place: 'Gym mirror',
    note: 'Cap low, hoodie on, before the day actually starts.',
    chapter: 'quiet',
    orientation: 'portrait',
    objectPosition: '50% 30%',
  },
  {
    id: 'sunset-lake-peaks',
    frame: '20',
    kind: 'photo',
    src: '/assets/me/sunset-lake-peaks.webp',
    smSrc: '/assets/me/sunset-lake-peaks.sm.webp',
    thumb: '/assets/me/sunset-lake-peaks.thumb.webp',
    title: 'Golden hour by the lake',
    place: 'High-altitude lake',
    note: 'Pink striped shirt, still water, and the last stripe of gold burning off the ridge behind.',
    chapter: 'roads',
    orientation: 'portrait',
    objectPosition: '50% 42%',
  },
  {
    id: 'enfield-night-bw',
    frame: '21',
    kind: 'photo',
    src: '/assets/me/enfield-night-bw.webp',
    smSrc: '/assets/me/enfield-night-bw.sm.webp',
    thumb: '/assets/me/enfield-night-bw.thumb.webp',
    title: 'Parked under the streetlights',
    place: 'Night ride · B&W',
    note: 'Chrome headlight blazing against dark leaves and a quiet empty road.',
    chapter: 'roads',
    orientation: 'portrait',
    objectPosition: '52% 48%',
  },
  {
    id: 'snow-trek-trio',
    frame: '22',
    kind: 'photo',
    src: '/assets/me/snow-trek-trio.webp',
    smSrc: '/assets/me/snow-trek-trio.sm.webp',
    thumb: '/assets/me/snow-trek-trio.thumb.webp',
    title: 'Break above the snowline',
    place: 'Winter trek',
    note: 'Microspikes strapped on, trekking poles across the snow, and peaks running edge to edge.',
    chapter: 'roads',
    orientation: 'landscape',
    objectPosition: '56% 50%',
  },
  {
    id: 'desert-dunes-atv',
    frame: '23',
    kind: 'photo',
    src: '/assets/me/desert-dunes-atv.webp',
    smSrc: '/assets/me/desert-dunes-atv.sm.webp',
    thumb: '/assets/me/desert-dunes-atv.thumb.webp',
    title: 'Sand and throttle',
    place: 'Desert dunes',
    note: 'Keffiyeh wrapped against wind and sand, parked between two trail quads.',
    chapter: 'roads',
    orientation: 'portrait',
    objectPosition: '52% 50%',
  },
  {
    id: 'foggy-cliff-edge',
    frame: '24',
    kind: 'photo',
    src: '/assets/me/foggy-cliff-edge.webp',
    smSrc: '/assets/me/foggy-cliff-edge.sm.webp',
    thumb: '/assets/me/foggy-cliff-edge.thumb.webp',
    title: 'Cloud level lookout',
    place: 'Misty ridge',
    note: 'Entire valley swallowed by fog while waiting for one bar of signal.',
    chapter: 'roads',
    orientation: 'portrait',
    objectPosition: '50% 56%',
  },
  {
    id: 'garden-lunch-wide',
    frame: '25',
    kind: 'photo',
    src: '/assets/me/garden-lunch-wide.webp',
    smSrc: '/assets/me/garden-lunch-wide.sm.webp',
    thumb: '/assets/me/garden-lunch-wide.thumb.webp',
    title: 'The whole shaded booth',
    place: 'Garden cafe · Wide',
    note: 'Stepping back far enough to keep the grass, curtains, and full table in one frame.',
    chapter: 'gatherings',
    orientation: 'landscape',
    objectPosition: '50% 48%',
  },
  {
    id: 'college-trees-crew',
    frame: '26',
    kind: 'photo',
    src: '/assets/me/college-trees-crew.webp',
    smSrc: '/assets/me/college-trees-crew.sm.webp',
    thumb: '/assets/me/college-trees-crew.thumb.webp',
    title: 'The whole campus crew',
    place: 'College days',
    note: 'Three rows squeezed under the courtyard trees before everyone scattered after graduation.',
    chapter: 'gatherings',
    orientation: 'landscape',
    objectPosition: '50% 52%',
  },
  {
    id: 'hostel-mirror-trio',
    frame: '27',
    kind: 'photo',
    src: '/assets/me/hostel-mirror-trio.webp',
    smSrc: '/assets/me/hostel-mirror-trio.sm.webp',
    thumb: '/assets/me/hostel-mirror-trio.thumb.webp',
    title: 'Three in a spotted mirror',
    place: 'Hostel',
    note: 'Water specks across the glass, hoodies on, and zero concern for cleaning the mirror first.',
    chapter: 'gatherings',
    orientation: 'portrait',
    objectPosition: '50% 34%',
  },
  {
    id: 'yellow-plaid-dinner',
    frame: '28',
    kind: 'photo',
    src: '/assets/me/yellow-plaid-dinner.webp',
    smSrc: '/assets/me/yellow-plaid-dinner.sm.webp',
    thumb: '/assets/me/yellow-plaid-dinner.thumb.webp',
    title: 'Dessert negotiation',
    place: 'Dinner out',
    note: 'Reaching straight across the brownie plate while the yellow-and-blue plaid steals the frame.',
    chapter: 'gatherings',
    orientation: 'landscape',
    objectPosition: '56% 36%',
  },
  {
    id: 'chelsea-3d-glasses',
    frame: '29',
    kind: 'photo',
    src: '/assets/me/chelsea-3d-glasses.webp',
    smSrc: '/assets/me/chelsea-3d-glasses.sm.webp',
    thumb: '/assets/me/chelsea-3d-glasses.thumb.webp',
    title: 'Cloud ceiling & red frames',
    place: 'Indoors',
    note: 'Chelsea shirt, borrowed red 3D glasses, and painted clouds stretching across the wood beams.',
    chapter: 'quiet',
    orientation: 'portrait',
    objectPosition: '50% 62%',
  },
  {
    id: 'carrom-board-match',
    frame: '30',
    kind: 'photo',
    src: '/assets/me/carrom-board-match.webp',
    smSrc: '/assets/me/carrom-board-match.sm.webp',
    thumb: '/assets/me/carrom-board-match.thumb.webp',
    title: 'Locked in on the rebound',
    place: 'Hostel room',
    note: 'Freshly shaved head, dark hoodie, studying the carrom board like a chessboard.',
    chapter: 'quiet',
    orientation: 'portrait',
    objectPosition: '52% 42%',
  },
  {
    id: 'hostel-balcony-night',
    frame: '31',
    kind: 'photo',
    src: '/assets/me/hostel-balcony-night.webp',
    smSrc: '/assets/me/hostel-balcony-night.sm.webp',
    thumb: '/assets/me/hostel-balcony-night.thumb.webp',
    title: 'Floodlights over the court',
    place: 'Hostel balcony · Night',
    note: 'White court lines glowing below while the whole wing stayed awake.',
    chapter: 'quiet',
    orientation: 'landscape',
    objectPosition: '62% 38%',
  },
  {
    id: 'mural-binoculars',
    frame: '32',
    kind: 'photo',
    src: '/assets/me/mural-binoculars.webp',
    smSrc: '/assets/me/mural-binoculars.sm.webp',
    thumb: '/assets/me/mural-binoculars.thumb.webp',
    title: 'Third passenger on the mural',
    place: 'Painted wall',
    note: 'Arms folded right beneath someone scanning the horizon with binoculars.',
    chapter: 'quiet',
    orientation: 'landscape',
    objectPosition: '54% 58%',
  },
  {
    id: 'lowlight-midnight-selfie',
    frame: '33',
    kind: 'photo',
    src: '/assets/me/lowlight-midnight-selfie.webp',
    smSrc: '/assets/me/lowlight-midnight-selfie.sm.webp',
    thumb: '/assets/me/lowlight-midnight-selfie.thumb.webp',
    title: 'Late lamp glare',
    place: 'After midnight',
    note: 'Unfiltered frame tilted into one warm corner lamp.',
    chapter: 'quiet',
    orientation: 'landscape',
    objectPosition: '62% 66%',
  },
  {
    id: 'batman-cafe-candid',
    frame: '34',
    kind: 'photo',
    src: '/assets/me/batman-cafe-candid.webp',
    smSrc: '/assets/me/batman-cafe-candid.sm.webp',
    thumb: '/assets/me/batman-cafe-candid.thumb.webp',
    title: 'Gotham tee at the window',
    place: 'Mall cafe',
    note: 'Caught looking out through the glass with a phone in hand and neon drifting past.',
    chapter: 'quiet',
    orientation: 'portrait',
    objectPosition: '56% 48%',
  },
  {
    id: 'passport-id',
    frame: 'ID',
    kind: 'photo',
    src: '/assets/me/passport-id.webp',
    smSrc: '/assets/me/passport-id.sm.webp',
    thumb: '/assets/me/passport-id.thumb.webp',
    title: 'Passport print',
    place: 'Official edition · Nanded',
    note: 'Rescued straight off the concrete, straightened, and pinned to the archive.',
    chapter: 'quiet',
    orientation: 'portrait',
    objectPosition: '50% 28%',
  },
];

const ME_PHOTO_COUNT = ME_PHOTOS.filter((p) => p.kind !== 'video').length;
const ME_CLIP_COUNT = ME_PHOTOS.filter((p) => p.kind === 'video').length;

const ROOM_ORDER: Array<{ id: ArchiveRoomId; label: string; shortLabel: string }> = [
  { id: 'rack', label: 'Off the Rack', shortLabel: 'Photos' },
  { id: 'listening', label: 'The Listening Room', shortLabel: 'Listening' },
  { id: 'frame', label: 'Cinema', shortLabel: 'Cinema' },
  { id: 'grandstand', label: 'Mess', shortLabel: 'Mess' },
];

const CHAPTER_TABS: Array<{ id: PhotoChapter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'roads', label: 'Roads' },
  { id: 'gatherings', label: 'Gatherings' },
  { id: 'quiet', label: 'Quiet' },
];

const DECK_TILTS = [-2.4, 1.7, -1.1, 2.3, -1.9, 1.4, -0.8, 2.0, -1.6, 1.1, -2.1, 1.5, -1.0, 1.9];

export interface AboutEssays {
  heading: string;
  introLine: string;
  leadParagraphs: string[];
  paragraphs: string[];
  closingLine: string;
}

interface FoldersSectionProps {
  activeRoom: ArchiveRoomId | null;
  activePhotoId: string | null;
  activeAlbumId: string | null;
  onOpenRoom: (room: ArchiveRoomId, replace?: boolean) => void;
  onOpenPhoto: (photoId: string, replace?: boolean) => void;
  onOpenAlbum: (albumId: string, replace?: boolean) => void;
  onStepBack: () => void;
  onCloseAll: () => void;
  about?: AboutEssays;
  interests: InterestItem[];
  books: ReadingShelfItem[];
  albums: FavoriteAlbum[];
  letterboxdUrl: string;
  cinemaStudy: CinemaCaseStudy;
  theme: 'dark' | 'light';
  soundEnabled?: boolean;
  onOpenCaseStudy: (slug: string, fromRoom?: ArchiveRoomId) => void;
}

interface FolderStackCard {
  src?: string;
  objectPosition?: string;
  label?: string;
  kicker?: string;
  bg?: string;
  fg?: string;
  kind?: 'photo' | 'sleeve' | 'slate';
}

const FolderGlyph: React.FC<{ kind: ArchiveRoomId }> = ({ kind }) => {
  if (kind === 'rack') {
    return (
      <div className="relative h-9 w-11 opacity-90 transition-opacity duration-300 group-hover:opacity-100 max-sm:scale-[0.74]">
        <div className="absolute top-0 left-[13px] size-[17px] rounded-full border-[2.4px] border-[var(--folder-glyph)]" />
        <div className="absolute top-[20px] left-[4px] h-[16px] w-9 rounded-t-full border-[2.4px] border-b-0 border-[var(--folder-glyph)]" />
      </div>
    );
  }
  if (kind === 'listening') {
    return (
      <div className="relative h-9 w-11 opacity-90 transition-opacity duration-300 group-hover:opacity-100 max-sm:scale-[0.74]">
        <div className="absolute top-[2px] left-[6px] size-8 rounded-full border-[2.4px] border-[var(--folder-glyph)]" />
        <div className="absolute top-[14px] left-[18px] size-2 rounded-full bg-[var(--folder-glyph)]" />
      </div>
    );
  }
  if (kind === 'frame') {
    return (
      <div className="relative h-9 w-11 opacity-90 transition-opacity duration-300 group-hover:opacity-100 max-sm:scale-[0.74]">
        <div className="absolute inset-x-[4px] top-[5px] bottom-[5px] rounded-[5px] border-[2.4px] border-[var(--folder-glyph)]" />
        <div className="absolute left-[11px] top-[5px] bottom-[5px] w-[2px] bg-[var(--folder-glyph)]" />
        <div className="absolute right-[11px] top-[5px] bottom-[5px] w-[2px] bg-[var(--folder-glyph)]" />
      </div>
    );
  }
  return (
    <div className="relative h-9 w-11 opacity-90 transition-opacity duration-300 group-hover:opacity-100 max-sm:scale-[0.74]">
      <div className="absolute top-1 left-1 h-[27px] w-[17px] rounded-l-[5px] border-[2.4px] border-r-[1.2px] border-[var(--folder-glyph)]" />
      <div className="absolute top-1 right-1 h-[27px] w-[17px] rounded-r-[5px] border-[2.4px] border-l-[1.2px] border-[var(--folder-glyph)]" />
    </div>
  );
};

interface FolderTileProps {
  room: ArchiveRoomId;
  label: string;
  meta: string;
  cursorLabel: string;
  cursorIcon: string;
  stack: FolderStackCard[];
  onOpen: () => void;
  expanded: boolean;
}

const FolderTile: React.FC<FolderTileProps> = ({
  room,
  label,
  meta,
  cursorLabel,
  cursorIcon,
  stack,
  onOpen,
  expanded,
}) => {
  const cardMotion = [
    'top-[6%] inset-x-[13%] -rotate-[3.5deg] group-hover:-translate-x-[23%] group-hover:-translate-y-[18px] sm:group-hover:-translate-y-[24px] group-hover:-rotate-[11deg] group-focus-visible:-translate-x-[20%] group-focus-visible:-translate-y-[16px] group-focus-visible:-rotate-[10deg]',
    'top-[11%] inset-x-[11%] rotate-[2.5deg] group-hover:translate-x-[23%] group-hover:-translate-y-[18px] sm:group-hover:-translate-y-[24px] group-hover:rotate-[10deg] group-focus-visible:translate-x-[20%] group-focus-visible:-translate-y-[16px] group-focus-visible:rotate-[9deg]',
    'top-[17%] inset-x-[15%] -rotate-[1deg] group-hover:-translate-y-[28px] sm:group-hover:-translate-y-[38px] group-hover:rotate-0 group-focus-visible:-translate-y-[24px] group-focus-visible:rotate-0',
  ];

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      data-cursor={cursorLabel}
      data-cursor-icon={cursorIcon}
      className="group flex w-full cursor-pointer flex-col items-center gap-2.5 sm:gap-3 rounded-[16px] text-center transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
    >
      <div aria-hidden="true" className="relative aspect-[1.2] w-[min(156px,100%)] sm:w-full">
        {/* Back tab */}
        <div className="absolute top-0 left-0 h-[28%] w-[41.5%] rounded-tl-[11px] bg-[var(--folder-back)]" />
        {/* Seamless flush SVG shoulder curve */}
        <svg
          viewBox="0 0 28 24"
          preserveAspectRatio="none"
          className="absolute top-0 left-[40.2%] h-[11.5%] w-[16.5%] pointer-events-none"
        >
          <path d="M0 0 C11 0, 14 21, 28 21 L28 25 L0 25 Z" fill="var(--folder-back)" />
        </svg>
        {/* Back plate */}
        <div className="absolute inset-x-0 top-[9.5%] bottom-0 rounded-[12px] bg-[var(--folder-back)] shadow-[inset_0_0_0_0.5px_var(--folder-rim)]" />

        {/* Peeking fanned inserts */}
        <div className="absolute inset-x-[6%] top-[10%] bottom-[22%]">
          {stack.slice(0, 3).map((item, idx) => (
            <div
              key={idx}
              style={item.bg ? { backgroundColor: item.bg, color: item.fg ?? '#ededeb' } : undefined}
              className={`absolute h-[94%] origin-[50%_140%] overflow-hidden rounded-[7px] bg-[var(--bg-surface)] shadow-[0_4px_12px_rgba(0,0,0,0.22),inset_0_0_0_0.5px_rgba(255,255,255,0.12)] transition-transform duration-500 ease-[cubic-bezier(0.32,1.38,0.64,1)] motion-reduce:transition-none will-change-transform ${cardMotion[idx]}`}
            >
              {item.src ? (
                <img
                  src={item.src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  style={{ objectPosition: item.objectPosition ?? 'center' }}
                  className="size-full object-cover"
                />
              ) : item.kind === 'slate' ? (
                <div className="flex size-full flex-col justify-between p-2 text-left">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-code text-[7.5px] opacity-55 tabular-nums">
                      {item.kicker}
                    </span>
                    <span className="h-[1px] w-4 bg-current opacity-30" />
                  </div>
                  <span className="font-serif-editorial text-[13px] italic leading-tight opacity-92 truncate">
                    {item.label}
                  </span>
                </div>
              ) : (
                <div className="flex size-full flex-col justify-between p-2 text-left">
                  <span className="font-mono-code text-[7.5px] opacity-50">{item.kicker}</span>
                  <div className="space-y-1">
                    <span className="block h-[1px] w-5 bg-current opacity-25" />
                    <span className="block font-sans text-[9.5px] font-medium leading-tight tracking-[-0.015em] opacity-90 truncate">
                      {item.label}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Front tactile plate */}
        <div className="absolute inset-x-0 top-[21.5%] bottom-0 flex items-center justify-center rounded-[12px] bg-[linear-gradient(180deg,var(--folder-front-a)_0%,var(--folder-front-b)_100%)] shadow-[inset_0_-1px_0_var(--folder-lip),inset_0_1px_0_var(--folder-lip),inset_0_0_0_0.5px_var(--folder-rim),0_-3px_10px_var(--folder-shadow)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-[1.5px] group-focus-visible:translate-y-[1.5px]">
          <FolderGlyph kind={room} />
        </div>
      </div>

      <div className="flex flex-col items-center gap-0.5">
        <span className="text-[13.5px] sm:text-[14px] font-normal leading-snug tracking-[-0.015em] text-[var(--text-primary)] transition-colors duration-200 group-hover:text-[var(--accent)]">
          {label}
        </span>
        <span className="font-mono-code text-[10.5px] text-[var(--text-faint)]">{meta}</span>
      </div>
    </button>
  );
};

interface RoomPagerProps {
  current: ArchiveRoomId;
  onSelect: (room: ArchiveRoomId) => void;
}

const RoomPager: React.FC<RoomPagerProps> = ({ current, onSelect }) => {
  const idx = ROOM_ORDER.findIndex((r) => r.id === current);
  const prev = ROOM_ORDER[(idx - 1 + ROOM_ORDER.length) % ROOM_ORDER.length];
  const next = ROOM_ORDER[(idx + 1) % ROOM_ORDER.length];

  return (
    <div className="mt-14 border-t border-[var(--border-subtle)] pt-6 pb-4 flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={() => onSelect(prev.id)}
        className="group flex flex-col items-start gap-0.5 text-left cursor-pointer min-w-0"
      >
        <span className="inline-flex items-center gap-1.5 font-mono-code text-[10.5px] text-[var(--text-muted)]">
          <ArrowLeft className="size-3 transition-transform duration-150 group-hover:-translate-x-0.5" />
          <span>Previous</span>
        </span>
        <span className="truncate text-[14px] font-medium tracking-[-0.015em] text-[var(--text-primary)]">
          {prev.label}
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelect(next.id)}
        className="group flex flex-col items-end gap-0.5 text-right cursor-pointer min-w-0"
      >
        <span className="inline-flex items-center gap-1.5 font-mono-code text-[10.5px] text-[var(--text-muted)]">
          <span>Next</span>
          <ArrowRight className="size-3 transition-transform duration-150 group-hover:translate-x-0.5" />
        </span>
        <span className="truncate text-[14px] font-medium tracking-[-0.015em] text-[var(--text-primary)]">
          {next.label}
        </span>
      </button>
    </div>
  );
};

export const FoldersSection: React.FC<FoldersSectionProps> = ({
  activeRoom,
  activePhotoId,
  activeAlbumId,
  onOpenRoom,
  onOpenPhoto,
  onOpenAlbum,
  onStepBack,
  onCloseAll,
  interests,
  books,
  albums,
  letterboxdUrl,
  cinemaStudy: _cinemaStudy,
  theme,
  soundEnabled = true,
  onOpenCaseStudy,
}) => {
  // Smooth mount/exit animation strictly decoupled from browser history
  const [mountedRoom, setMountedRoom] = useState<ArchiveRoomId | null>(activeRoom);
  const mountedRoomRef = useRef<ArchiveRoomId | null>(activeRoom);
  const [overlayState, setOverlayState] = useState<'opening' | 'open' | 'closing'>('opening');
  const closeTimerRef = useRef<number | null>(null);
  const deckTimerRef = useRef<number | null>(null);

  // Off the Rack viewer state
  const [chapter, setChapter] = useState<PhotoChapter>('all');
  const [viewMode, setViewMode] = useState<GalleryViewMode>('contact');
  const [deckOrder, setDeckOrder] = useState<string[]>(() => ME_PHOTOS.map((p) => p.id));
  const [deckIndex, setDeckIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [deckFling, setDeckFling] = useState<'left' | 'right' | null>(null);
  const [lightboxMuted, setLightboxMuted] = useState(true);
  const lightboxVideoRef = useRef<HTMLVideoElement | null>(null);

  const dragStartRef = useRef<{ x: number; moved: boolean } | null>(null);
  const touchStartX = useRef<number | null>(null);
  const deckStripRef = useRef<HTMLDivElement | null>(null);
  const lightboxStripRef = useRef<HTMLDivElement | null>(null);
  const roomScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const idleTimer = window.setTimeout(() => {
      void loadViewfinderStudy();
    }, 900);
    return () => {
      window.clearTimeout(idleTimer);
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      if (deckTimerRef.current) window.clearTimeout(deckTimerRef.current);
    };
  }, []);

  // Smooth open/switch/exit overlay transitions without self-canceling rAFs
  useEffect(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (activeRoom) {
      const wasClosed = mountedRoomRef.current === null;
      mountedRoomRef.current = activeRoom;
      setMountedRoom(activeRoom);
      if (wasClosed) {
        setOverlayState('opening');
        let raf2 = 0;
        const raf1 = window.requestAnimationFrame(() => {
          raf2 = window.requestAnimationFrame(() => setOverlayState('open'));
        });
        return () => {
          window.cancelAnimationFrame(raf1);
          if (raf2) window.cancelAnimationFrame(raf2);
        };
      }
      setOverlayState('open');
      return;
    }

    if (mountedRoomRef.current) {
      setOverlayState('closing');
      closeTimerRef.current = window.setTimeout(() => {
        mountedRoomRef.current = null;
        setMountedRoom(null);
        closeTimerRef.current = null;
      }, 240);
    }
  }, [activeRoom]);

  // Reset room scroll when changing rooms or opening/closing album detail
  useEffect(() => {
    if (roomScrollRef.current) {
      roomScrollRef.current.scrollTop = 0;
    }
  }, [mountedRoom, activeAlbumId]);

  const interestById = useMemo(
    () => new Map(interests.map((item) => [item.id, item])),
    [interests]
  );

  const musicInterest = interestById.get('music');
  const cinemaInterest = interestById.get('cinema');
  const booksInterest = interestById.get('books');
  const philosophyInterest = interestById.get('philosophy');

  // Always reset lightbox video mute to true on photo/video change
  useEffect(() => {
    setLightboxMuted(true);
    if (lightboxVideoRef.current) {
      lightboxVideoRef.current.muted = true;
    }
  }, [activePhotoId]);

  const passportPhoto = useMemo(
    () => ME_PHOTOS.find((p) => p.id === PASSPORT_PHOTO_ID) ?? null,
    []
  );

  const visiblePhotos = useMemo(() => {
    if (chapter === 'all') return ME_PHOTOS;
    return ME_PHOTOS.filter((p) => p.chapter === chapter);
  }, [chapter]);

  // Grid excludes passport photo only when it is featured inside the Passport ID header card
  const showPassportFeature = chapter === 'all' || chapter === 'quiet';
  const gridPhotos = useMemo(
    () =>
      showPassportFeature
        ? visiblePhotos.filter((p) => p.id !== PASSPORT_PHOTO_ID)
        : visiblePhotos,
    [showPassportFeature, visiblePhotos]
  );

  const orderedDeck = useMemo(() => {
    const allowed = new Set(visiblePhotos.map((p) => p.id));
    const map = new Map(visiblePhotos.map((p) => [p.id, p]));
    return deckOrder.filter((id) => allowed.has(id)).map((id) => map.get(id)!);
  }, [deckOrder, visiblePhotos]);

  const safeDeckIndex = orderedDeck.length > 0 ? deckIndex % orderedDeck.length : 0;
  const activeDeckPhoto = orderedDeck[safeDeckIndex];

  const lightboxIndex = useMemo(() => {
    if (!activePhotoId) return -1;
    const inVisible = visiblePhotos.findIndex((p) => p.id === activePhotoId);
    return inVisible >= 0 ? inVisible : ME_PHOTOS.findIndex((p) => p.id === activePhotoId);
  }, [activePhotoId, visiblePhotos]);

  const lightboxList = useMemo(() => {
    if (!activePhotoId) return visiblePhotos;
    return visiblePhotos.some((p) => p.id === activePhotoId) ? visiblePhotos : ME_PHOTOS;
  }, [activePhotoId, visiblePhotos]);

  const lightboxPhoto = lightboxIndex >= 0 ? lightboxList[lightboxIndex] : null;

  const stepLightbox = useCallback(
    (delta: number) => {
      if (lightboxList.length === 0 || lightboxIndex < 0) return;
      const next = (lightboxIndex + delta + lightboxList.length) % lightboxList.length;
      onOpenPhoto(lightboxList[next].id, true);
    },
    [lightboxList, lightboxIndex, onOpenPhoto]
  );

  const stepDeck = useCallback(
    (dir: 'prev' | 'next') => {
      if (orderedDeck.length <= 1 || deckFling) return;
      setDeckFling(dir === 'next' ? 'left' : 'right');
      if (deckTimerRef.current) window.clearTimeout(deckTimerRef.current);
      deckTimerRef.current = window.setTimeout(() => {
        setDeckIndex((prev) =>
          dir === 'next'
            ? (prev + 1) % orderedDeck.length
            : (prev - 1 + orderedDeck.length) % orderedDeck.length
        );
        setDragX(0);
        setDeckFling(null);
        deckTimerRef.current = null;
      }, 190);
    },
    [orderedDeck.length, deckFling]
  );

  const shuffleDeck = useCallback(() => {
    if (deckTimerRef.current) {
      window.clearTimeout(deckTimerRef.current);
      deckTimerRef.current = null;
    }
    setDeckOrder((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
    setDeckFling(null);
    setDeckIndex(0);
    setDragX(0);
  }, []);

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

  // Body scroll lock & Escape / Arrow keyboard handling
  useEffect(() => {
    if (!mountedRoom) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onStepBack();
        return;
      }
      if (lightboxPhoto) {
        if (e.key === 'ArrowRight') stepLightbox(1);
        if (e.key === 'ArrowLeft') stepLightbox(-1);
        return;
      }
      if (mountedRoom === 'rack' && viewMode === 'deck') {
        if (e.key === 'ArrowRight') stepDeck('next');
        if (e.key === 'ArrowLeft') stepDeck('prev');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mountedRoom, lightboxPhoto, onStepBack, stepLightbox, viewMode, stepDeck]);

  const handleDeckPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartRef.current = { x: e.clientX, moved: false };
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
    const finalDx = e.clientX - dragStartRef.current.x;
    const { moved } = dragStartRef.current;
    dragStartRef.current = null;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (finalDx < -68) {
      stepDeck('next');
    } else if (finalDx > 68) {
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

  const coverBooks = useMemo(() => books.filter((b) => Boolean(b.coverUrl)).slice(0, 3), [books]);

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

  const selectedAlbum = useMemo(
    () => (activeAlbumId ? albums.find((a) => a.id === activeAlbumId) ?? null : null),
    [activeAlbumId, albums]
  );

  const currentRoomIdx = ROOM_ORDER.findIndex((r) => r.id === mountedRoom);
  const currentMeta = ROOM_ORDER[currentRoomIdx] ?? null;
  const nextRoom = currentRoomIdx >= 0 ? ROOM_ORDER[(currentRoomIdx + 1) % ROOM_ORDER.length] : null;
  const prevRoom =
    currentRoomIdx >= 0
      ? ROOM_ORDER[(currentRoomIdx - 1 + ROOM_ORDER.length) % ROOM_ORDER.length]
      : null;

  const backLabel = activeAlbumId
    ? 'Back to crate'
    : lightboxPhoto
      ? 'Off the Rack'
      : 'Folders';

  return (
    <>
      {/* =================================================================
          FOLDERS INDEX — Four Tactile Archive Folders
         ================================================================= */}
      <section
        id="folders"
        data-bird-perch="true"
        className="reveal-section scroll-mt-14"
        aria-labelledby="folders-heading"
      >
        <div className="vd-section-heading flex items-center justify-between gap-3">
          <h2
            id="folders-heading"
            className="text-[20px] sm:text-[22px] font-normal leading-[1.2] tracking-[-0.022em]"
          >
            Folders
          </h2>
          <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
            Four rooms
          </span>
        </div>

        <div className="px-4 sm:px-6 pt-6 sm:pt-7 pb-8 sm:pb-9">
          <div className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-4 sm:gap-x-6">
            <FolderTile
              room="rack"
              label="Off the Rack"
              meta={`${ME_PHOTO_COUNT} photos · ${ME_CLIP_COUNT} clips`}
              cursorLabel="Open Off the Rack"
              cursorIcon="folder"
              expanded={activeRoom === 'rack'}
              onOpen={() => onOpenRoom('rack')}
              stack={[
                {
                  src: '/assets/me/charminar-night-market.thumb.webp',
                  objectPosition: '46% 32%',
                },
                {
                  src: '/assets/me/passport-id.thumb.webp',
                  objectPosition: '50% 24%',
                },
                {
                  src: '/assets/me/golden-pass-himalayan.thumb.webp',
                  objectPosition: '50% 50%',
                },
              ]}
            />

            <FolderTile
              room="listening"
              label="The Listening Room"
              meta={`${albums.length} albums · audio`}
              cursorLabel="Enter Listening Room"
              cursorIcon="music"
              expanded={activeRoom === 'listening'}
              onOpen={() => onOpenRoom('listening')}
              stack={[
                {
                  kind: 'sleeve',
                  kicker: '1994',
                  label: 'Illmatic',
                  bg: '#24201c',
                  fg: '#f0ece5',
                },
                {
                  kind: 'sleeve',
                  kicker: '2012',
                  label: 'ORANGE',
                  bg: '#332014',
                  fg: '#f7ede3',
                },
                {
                  kind: 'sleeve',
                  kicker: 'Crate',
                  label: `${albums.length} LPs`,
                  bg: '#f2f1ec',
                  fg: '#141413',
                },
              ]}
            />

            <FolderTile
              room="frame"
              label="Cinema"
              meta="Letterboxd · articles"
              cursorLabel="Open Cinema"
              cursorIcon="film"
              expanded={activeRoom === 'frame'}
              onOpen={() => onOpenRoom('frame')}
              stack={[
                {
                  kind: 'slate',
                  kicker: '2024–26',
                  label: 'Star econ',
                  bg: '#181817',
                  fg: '#ededeb',
                },
                {
                  kind: 'slate',
                  kicker: 'Log',
                  label: 'Letterboxd',
                  bg: '#2a2a28',
                  fg: '#ededeb',
                },
                {
                  kind: 'slate',
                  kicker: 'Essay',
                  label: 'Cinema',
                  bg: '#141413',
                  fg: '#ededeb',
                },
              ]}
            />

            <div
              onMouseEnter={() => void loadViewfinderStudy()}
              onFocus={() => void loadViewfinderStudy()}
              onTouchStart={() => void loadViewfinderStudy()}
            >
              <FolderTile
                room="grandstand"
                label="Mess"
                meta="Messi & Stoicism"
                cursorLabel="Enter Mess"
                cursorIcon="books"
                expanded={activeRoom === 'grandstand'}
                onOpen={() => onOpenRoom('grandstand')}
                stack={
                  coverBooks.length >= 3
                    ? coverBooks.map((b) => ({ src: b.coverUrl, objectPosition: 'center' }))
                    : books.slice(0, 3).map((b) => ({
                        kind: 'sleeve' as const,
                        kicker: b.shelf,
                        label: b.title,
                        bg: b.spineBg,
                        fg: b.spineText,
                      }))
                }
              />
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          THEME-SYNCED FULL-VIEWPORT ROOM OVERLAY (Portaled above site chrome)
         ================================================================= */}
      {mountedRoom &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={currentMeta?.label ?? 'Archive room'}
            data-state={overlayState}
            className="folder-room-overlay fixed inset-0 z-[70] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]"
          >
            {/* Sticky Top Bar — Prominent Sticky Pill Back Button + Close */}
            <div className="shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-md px-3 sm:px-8">
              <div className="mx-auto flex h-12 sm:h-14 max-w-5xl items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onStepBack}
                    aria-label={`Back to ${backLabel}`}
                    className="inline-flex h-9 sm:h-10 shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-[13px] font-medium text-[var(--text-primary)] shadow-xs transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-secondary)] cursor-pointer whitespace-nowrap"
                  >
                    <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{backLabel}</span>
                  </button>

                <span className="hidden sm:inline truncate text-[14px] text-[var(--text-muted)]">
                  {currentMeta?.label}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {mountedRoom === 'rack' && (
                  <div
                    role="group"
                    aria-label="Gallery layout"
                    className="flex items-center rounded-[8px] border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-surface)]"
                  >
                    <button
                      type="button"
                      onClick={() => setViewMode('contact')}
                      aria-pressed={viewMode === 'contact'}
                      data-cursor="Contact sheet"
                      className={`inline-flex h-7 items-center gap-1.5 rounded-[6px] px-2.5 font-mono-code text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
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
                      className={`inline-flex h-7 items-center gap-1.5 rounded-[6px] px-2.5 font-mono-code text-[11px] transition-colors cursor-pointer whitespace-nowrap ${
                        viewMode === 'deck'
                          ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Layers className="size-3" aria-hidden="true" />
                      <span className="hidden sm:inline">Deck</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={onCloseAll}
                  aria-label="Exit folder"
                  data-cursor="Close"
                  className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Chapter tabs inside Off the Rack */}
            {mountedRoom === 'rack' && (
              <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-1 sm:px-0">
                <div className="flex items-center gap-5 overflow-x-auto no-scrollbar">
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
                          if (deckTimerRef.current) {
                            window.clearTimeout(deckTimerRef.current);
                            deckTimerRef.current = null;
                          }
                          setDeckFling(null);
                          setChapter(tab.id);
                          setDeckIndex(0);
                          setDragX(0);
                        }}
                        className={`relative shrink-0 pb-2.5 pt-1 text-[13px] transition-colors cursor-pointer whitespace-nowrap ${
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
                    className="mb-2 inline-flex shrink-0 items-center gap-1.5 font-mono-code text-[11px] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
                  >
                    <Shuffle className="size-3" aria-hidden="true" />
                    <span>Shuffle</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* ---------------------------------------------------------------
              ROOM 1: OFF THE RACK — Personal Photography ({ME_PHOTOS.length} items)
             --------------------------------------------------------------- */}
          {mountedRoom === 'rack' &&
            (viewMode === 'contact' ? (
              <div
                key="rack-sheet"
                ref={roomScrollRef}
                className="folder-room-stage flex-1 overflow-y-auto px-4 sm:px-8 pt-6 pb-8 sm:py-9"
              >
                <div className="mx-auto max-w-5xl">
                  {/* Creative Archive Passport ID Card — featuring cropped physical print */}
                  {showPassportFeature && passportPhoto && (
                    <div className="mb-10 border-b border-[var(--border-subtle)] pb-9">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-9">
                        <button
                          type="button"
                          onClick={() => onOpenPhoto(passportPhoto.id)}
                          data-cursor="Inspect ID"
                          data-cursor-icon="expand"
                          aria-label="Open passport photo full size"
                          className="group relative mx-auto sm:mx-0 shrink-0 -rotate-[2deg] rounded-[3px] bg-white p-2.5 pb-4 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.34),0_0_0_0.5px_rgba(0,0,0,0.12)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:rotate-0 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
                        >
                          {/* Subtle archival masking tape accent at top */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-2.5 left-1/2 h-4 w-11 -translate-x-1/2 rotate-[1.5deg] rounded-[1px] bg-[#ede6d6]/85 shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
                          />
                          <div className="relative h-[156px] w-[122px] sm:h-[168px] sm:w-[132px] overflow-hidden bg-[#dde3ee]">
                            <img
                              src={passportPhoto.smSrc}
                              srcSet={`${passportPhoto.smSrc} 640w, ${passportPhoto.src} 1004w`}
                              sizes="132px"
                              alt="Vishvajeet Dhawale — passport photo"
                              loading="eager"
                              decoding="async"
                              className="size-full object-cover object-top"
                            />
                            {/* Whisper-thin embossed studio seal corner */}
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute -right-2 -bottom-2 flex size-10 items-center justify-center rounded-full border border-dashed border-[#1e293b]/35 font-mono-code text-[8px] tracking-widest text-[#1e293b]/55 -rotate-12 bg-white/40"
                            >
                              VD·01
                            </span>
                          </div>
                          <div className="mt-2 flex items-center justify-between px-0.5">
                            <span className="font-mono-code text-[9px] tracking-[0.06em] uppercase text-[#52525b]">
                              ID · 35×45mm
                            </span>
                            <span className="font-mono-code text-[9px] text-[#71717a]">
                              IND
                            </span>
                          </div>
                        </button>

                        <div className="min-w-0 flex-1 text-center sm:text-left">
                          <p className="font-mono-code text-[11px] text-[var(--text-muted)] tracking-[0.02em]">
                            Personal Archive · Off the Rack
                          </p>
                          <h3 className="mt-1.5 font-serif-editorial text-[34px] sm:text-[40px] leading-[1.06] tracking-[-0.02em] text-[var(--text-primary)]">
                            Vishvajeet Dhawale
                          </h3>
                          <p className="mt-2.5 max-w-md mx-auto sm:mx-0 text-[13.5px] leading-[1.6] text-[var(--text-secondary)]">
                            Roads, family rooms, bad mirror lighting, borrowed dogs, and a passport photo lifted straight off concrete — all kept in one drawer.
                          </p>
                          <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-1.5 border-t border-[var(--border-subtle)] pt-3.5 font-mono-code text-[11px] text-[var(--text-muted)] tabular-nums">
                            <span>Nanded, IN</span>
                            <span>{ME_PHOTO_COUNT} frames</span>
                            <span>{ME_CLIP_COUNT} silent clips</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 sm:grid-flow-dense gap-x-5 gap-y-8">
                    {gridPhotos.map((photo, idx) => {
                      const isWide = photo.orientation === 'landscape';
                      const isVideo = photo.kind === 'video';
                      const tilt = DECK_TILTS[idx % DECK_TILTS.length];
                      return (
                        <figure
                          key={photo.id}
                          style={{ '--card-tilt': `${tilt * 0.45}deg` } as React.CSSProperties}
                          className={`group flex flex-col gap-2 ${isWide ? 'sm:col-span-2' : ''}`}
                        >
                          <button
                            type="button"
                            onClick={() => onOpenPhoto(photo.id)}
                            data-cursor={isVideo ? 'Play clip' : `Frame ${photo.frame}`}
                            data-cursor-icon="expand"
                            className={`relative block w-full overflow-hidden rounded-[8px] bg-[var(--bg-secondary)] shadow-[inset_0_0_0_0.5px_var(--border-subtle)] text-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:rotate-[var(--card-tilt)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer ${
                              isWide ? 'aspect-[4/3] sm:aspect-[16/10]' : 'aspect-[3/4]'
                            }`}
                          >
                            {isVideo ? (
                              <video
                                src={photo.src}
                                poster={photo.poster}
                                muted
                                loop
                                autoPlay
                                playsInline
                                preload="metadata"
                                aria-label={`${photo.title} — ${photo.place}`}
                                style={{ objectPosition: photo.objectPosition }}
                                className="size-full object-cover pointer-events-none"
                              />
                            ) : (
                              <img
                                src={photo.src}
                                srcSet={`${photo.smSrc} 640w, ${photo.src} 1280w`}
                                sizes={
                                  isWide
                                    ? '(max-width: 639px) 92vw, (max-width: 1023px) 92vw, 680px'
                                    : '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 330px'
                                }
                                alt={`${photo.title} — ${photo.place}`}
                                loading={idx < 4 ? 'eager' : 'lazy'}
                                decoding="async"
                                referrerPolicy="no-referrer"
                                style={{ objectPosition: photo.objectPosition }}
                                className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                              />
                            )}
                            {isVideo && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 font-mono-code text-[10px] text-white/90"
                              >
                                <VolumeX className="size-3" />
                                <span>Clip</span>
                              </span>
                            )}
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

                  <RoomPager current="rack" onSelect={(r) => onOpenRoom(r, true)} />
                </div>
              </div>
            ) : (
              <div
                key="rack-deck"
                className="folder-room-stage flex flex-1 flex-col items-center justify-between overflow-y-auto overflow-x-hidden px-4 sm:px-8 py-4 sm:py-6"
              >
                <div className="relative flex w-full max-w-xl flex-1 items-center justify-center min-h-[290px] sm:min-h-[360px] py-2">
                  {deckStackItems.map(({ photo, depth, itemIdx }) => {
                    const isTop = depth === 0;
                    const baseRot =
                      depth === 0 ? 0 : DECK_TILTS[itemIdx % DECK_TILTS.length] * 1.9;
                    const dragRot = isTop ? Math.max(-14, Math.min(14, dragX * 0.06)) : 0;
                    const tx =
                      isTop && deckFling
                        ? deckFling === 'left'
                          ? -230
                          : 230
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
                        ? 0.05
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
                        className={`absolute w-[min(276px,72vw)] sm:w-[min(320px,38vh)] select-none rounded-[7px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 pb-3.5 shadow-[0_22px_48px_-18px_rgba(0,0,0,0.42)] will-change-transform ${
                          isTop
                            ? isDragging
                              ? 'cursor-grabbing'
                              : 'cursor-grab'
                            : 'pointer-events-none'
                        }`}
                      >
                        <div className="relative w-full">
                          <div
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
                            className={`relative w-full overflow-hidden rounded-[3px] bg-[var(--bg-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                              photo.orientation === 'landscape' ? 'aspect-[4/3]' : 'aspect-[4/5]'
                            }`}
                          >
                            {photo.kind === 'video' ? (
                              <video
                                src={photo.src}
                                poster={photo.poster}
                                muted
                                loop
                                autoPlay={isTop}
                                playsInline
                                preload="metadata"
                                aria-label={`${photo.title} — ${photo.place}`}
                                style={{ objectPosition: photo.objectPosition }}
                                className="size-full object-cover select-none pointer-events-none"
                              />
                            ) : (
                              <img
                                src={photo.src}
                                srcSet={`${photo.smSrc} 640w, ${photo.src} 1280w`}
                                sizes="320px"
                                alt={`${photo.title} — ${photo.place}`}
                                decoding="async"
                                referrerPolicy="no-referrer"
                                style={{ objectPosition: photo.objectPosition }}
                                className="size-full object-cover select-none pointer-events-none"
                                draggable={false}
                              />
                            )}
                          </div>
                          {isTop && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenPhoto(photo.id);
                              }}
                              aria-label={`View ${photo.title} full size`}
                              data-cursor="Expand"
                              data-cursor-icon="expand"
                              className="absolute top-2.5 right-2.5 z-20 inline-flex size-9 items-center justify-center rounded-full bg-black/60 text-white transition-transform hover:scale-105 cursor-pointer"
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

                <div className="mt-2 flex w-full max-w-xl flex-col items-center gap-2.5">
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
                    className="w-full overflow-x-auto px-2 pb-1 pt-0.5 no-scrollbar"
                  >
                    <div className="mx-auto flex w-fit items-center gap-1.5">
                      {orderedDeck.map((photo, idx) => {
                        const current = idx === safeDeckIndex;
                        return (
                          <button
                            key={photo.id}
                            type="button"
                            data-current={current ? 'true' : undefined}
                            onClick={() => {
                              if (deckTimerRef.current) {
                                window.clearTimeout(deckTimerRef.current);
                                deckTimerRef.current = null;
                              }
                              setDeckFling(null);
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
                              referrerPolicy="no-referrer"
                              style={{ objectPosition: photo.objectPosition }}
                              className="size-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            ))}

          {/* ---------------------------------------------------------------
              ROOM 2: THE LISTENING ROOM — Studio Vinyl Console & Tracklists
             --------------------------------------------------------------- */}
          {mountedRoom === 'listening' && (
            <div
              key="listening"
              ref={roomScrollRef}
              className="folder-room-stage flex-1 overflow-y-auto px-5 sm:px-8 pt-6 pb-10 sm:py-10"
            >
              <div className="mx-auto max-w-4xl">
                {!activeAlbumId && (
                  <header className="mb-9 flex flex-col gap-5 border-b border-[var(--border-subtle)] pb-8 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-3">
                      <span className="font-mono-code text-[11px] text-[var(--text-faint)]">
                        {musicInterest?.kicker ?? 'On Repeat'} · {albums.length} pressed favorites
                      </span>
                      <h3 className="font-serif-editorial text-[42px] sm:text-[54px] leading-[1] tracking-[-0.024em] text-[var(--text-primary)]">
                        The Listening Room
                      </h3>
                      {musicInterest && (
                        <div className="space-y-2 pt-0.5">
                          <p className="max-w-[46ch] font-serif-editorial italic text-[20px] sm:text-[22px] leading-[1.36] text-[var(--text-primary)]">
                            {musicInterest.description}
                          </p>
                          {musicInterest.detail && (
                            <p className="max-w-[56ch] text-[13.5px] leading-[1.68] text-[var(--text-secondary)]">
                              {musicInterest.detail}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </header>
                )}

                <section className={activeAlbumId ? '' : 'pb-6'}>
                  <Suspense
                    fallback={
                      <div className="py-12 text-center font-mono-code text-[11px] text-[var(--text-faint)]">
                        Loading records…
                      </div>
                    }
                  >
                    <VinylCrate
                      albums={albums}
                      activeAlbumId={activeAlbumId}
                      onOpenAlbum={(albumId) => onOpenAlbum(albumId, Boolean(activeAlbumId))}
                      onCloseAlbum={onStepBack}
                    />
                  </Suspense>
                </section>

                {!activeAlbumId && (
                  <Suspense fallback={null}>
                    <PlaylistRack theme={theme} />
                  </Suspense>
                )}

                {!activeAlbumId && (
                  <RoomPager current="listening" onSelect={(r) => onOpenRoom(r, true)} />
                )}
              </div>
            </div>
          )}

          {/* ---------------------------------------------------------------
              ROOM 3: CINEMA — Letterboxd Feed, Articles & Atmospheric Stage Footer
             --------------------------------------------------------------- */}
          {mountedRoom === 'frame' && (
            <div
              key="frame"
              ref={roomScrollRef}
              className="folder-room-stage relative flex-1 overflow-y-auto overflow-x-clip bg-[#080807]"
            >
              <div className="relative z-10 w-full bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)] shadow-[0_24px_64px_rgba(0,0,0,0.45)]">
                <div className="mx-auto max-w-4xl px-5 sm:px-8 pt-6 pb-8 sm:pt-8">
                  <Suspense
                    fallback={
                      <div className="py-12 text-center font-mono-code text-[11px] text-[var(--text-faint)]">
                        Loading cinema room…
                      </div>
                    }
                  >
                    <CinemaRoom
                      cinemaInterest={cinemaInterest}
                      letterboxdUrl={letterboxdUrl}
                      onOpenCaseStudy={(slug) => onOpenCaseStudy(slug, 'frame')}
                    />
                  </Suspense>

                  <RoomPager current="frame" onSelect={(r) => onOpenRoom(r, true)} />
                </div>
              </div>

              <Suspense fallback={null}>
                <CinemaFooter theme={theme} name="Vishvajeet Dhawale" initialReel="prestige" />
              </Suspense>
            </div>
          )}

          {/* ---------------------------------------------------------------
              ROOM 4: MESS — Football, Lionel Messi, Philosophy & Reading Shelf
             --------------------------------------------------------------- */}
          {mountedRoom === 'grandstand' && (
            <div
              key="grandstand"
              ref={roomScrollRef}
              className="folder-room-stage flex-1 overflow-y-auto px-5 sm:px-8 pt-6 pb-12 sm:py-12"
            >
              <div className="mx-auto max-w-5xl">
                {/* Atmospheric Editorial Opening */}
                <header className="relative mb-12 pb-9 border-b border-[var(--border-subtle)]">
                  <div
                    aria-hidden="true"
                    className="mb-7 h-[2px] w-24 rounded-full bg-gradient-to-r from-[#004d98] via-[#a50044] to-[#edbb00]"
                  />
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                    <h3 className="font-serif-editorial text-[54px] sm:text-[72px] leading-[0.94] tracking-[-0.03em] text-[var(--text-primary)]">
                      Mess
                    </h3>
                    <p className="max-w-[42ch] text-[15px] leading-[1.68] text-[var(--text-secondary)]">
                      A quiet corner for the sport I stay up late to watch, the way of thinking I try to hold onto, the frames I pause on, and the books that stay open on my table.
                    </p>
                  </div>
                </header>

                {/* Feature Spread: Lionel Messi Cinema Showcase + Honest Fan Notes */}
                <section className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.85fr)] gap-9 lg:gap-12 items-start border-b border-[var(--border-subtle)] pb-14">
                  <div className="w-full">
                    <Suspense
                      fallback={
                        <div className="aspect-[16/10] w-full rounded-[10px] bg-[var(--bg-secondary)]" />
                      }
                    >
                      <MessiReel soundEnabled={soundEnabled} />
                    </Suspense>
                  </div>

                  <div className="flex flex-col justify-center space-y-6 lg:pt-2">
                    <div className="space-y-2">
                      <p className="font-mono-code text-[11px] text-[var(--text-faint)]">
                        The game I love
                      </p>
                      <h4 className="font-serif-editorial text-[34px] sm:text-[40px] leading-[1.08] tracking-[-0.02em] text-[var(--text-primary)] text-balance">
                        Late nights, quiet rooms, and watching number ten.
                      </h4>
                    </div>

                    <div className="space-y-4 text-[15.5px] leading-[1.82] text-[var(--text-secondary)] max-w-[48ch]">
                      <p>
                        There is nothing quite like pulling a chair close at half past one in the morning before a big European night. For ninety minutes the whole day slows down to one pitch, heavy legs in extra time, and that brief hush right before the ball hits the net.
                      </p>
                      <p>
                        Watching Messi grow up changed how I even look at sport. He never looked like he was trying to win an argument with the camera. He walked while everybody else rushed, saw a door nobody else noticed, slipped past two challenges without drama, and rolled the ball into the corner as calmly as setting down a cup of tea.
                      </p>
                      <p>
                        I still try to watch matches calmly. It rarely survives past the eightieth minute.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Behind the Viewfinder — Interactive Cinematography & Frame Observation */}
                <Suspense
                  fallback={
                    <div className="my-14 aspect-[16/9] w-full rounded-[10px] bg-[var(--bg-secondary)]" />
                  }
                >
                  <ViewfinderStudy soundEnabled={soundEnabled} />
                </Suspense>

                {/* Philosophy I Follow — and Why I Follow It */}
                <section className="border-b border-[var(--border-subtle)] py-14 space-y-9">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-2">
                      <p className="font-mono-code text-[11px] text-[var(--text-faint)]">
                        How I try to live
                      </p>
                      <h4 className="font-serif-editorial text-[34px] sm:text-[44px] leading-[1.06] tracking-[-0.022em] text-[var(--text-primary)] text-balance">
                        Philosophy I follow, and why.
                      </h4>
                    </div>
                    <p className="max-w-[38ch] text-[14px] leading-[1.68] text-[var(--text-secondary)]">
                      {philosophyInterest?.description ??
                        'Mostly borrowed from Stoicism, trimmed down to things I actually remember when a week gets messy.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 border-t border-[var(--border-subtle)]">
                    {[
                      {
                        num: '01',
                        title: 'Control ends where other people begin',
                        why: 'I learned this the hard way after losing whole evenings to things I could not steer. What belongs to me is simple: my effort, my patience, how honestly I show up. Everything past that — luck, timing, noise — belongs to the weather.',
                      },
                      {
                        num: '02',
                        title: 'Leave a small gap before reacting',
                        why: 'Most regrets are just fast sentences. Taking ten quiet seconds before replying, deciding, or taking something personally usually strips half the exaggeration straight out of the moment.',
                      },
                      {
                        num: '03',
                        title: 'Care deeply, hold outcomes lightly',
                        why: 'People mistake calm for not caring. For me it is the opposite: work seriously, love the craft, care about your friends — just stop bargaining your peace of mind against whether the scoreboard swings your way.',
                      },
                      {
                        num: '04',
                        title: 'Respect the ordinary days',
                        why: 'Big milestones are loud and over in an afternoon. Almost everything worth keeping — good health, quiet trust, getting slightly better at a skill — is built on plain Tuesdays nobody posts about.',
                      },
                    ].map((item, idx) => (
                      <article
                        key={item.num}
                        className={`py-8 space-y-3 border-b border-[var(--border-subtle)] ${
                          idx % 2 === 0 ? 'md:pr-10 md:border-r' : 'md:pl-10'
                        }`}
                      >
                        <span className="font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                          {item.num}
                        </span>
                        <h5 className="font-serif-editorial text-[26px] leading-[1.16] tracking-[-0.015em] text-[var(--text-primary)]">
                          {item.title}
                        </h5>
                        <p className="text-[14.5px] leading-[1.78] text-[var(--text-secondary)] max-w-[46ch]">
                          {item.why}
                        </p>
                      </article>
                    ))}
                  </div>
                </section>

                {/* The Reading Shelf */}
                <section className="pt-14 space-y-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="space-y-1.5">
                      <h4 className="font-serif-editorial text-[32px] leading-tight text-[var(--text-primary)]">
                        The Reading Shelf
                      </h4>
                      {booksInterest && (
                        <p className="text-[14.5px] leading-relaxed text-[var(--text-secondary)] max-w-[54ch]">
                          {booksInterest.detail}
                        </p>
                      )}
                    </div>
                    <span className="font-mono-code text-[11px] text-[var(--text-faint)] tabular-nums">
                      {books.length} books
                    </span>
                  </div>

                  <ReadingRoomShelf books={books} />
                </section>

                <RoomPager current="grandstand" onSelect={(r) => onOpenRoom(r, true)} />
              </div>
            </div>
          )}

          {/* Thumb-Friendly Bottom Back Bar — Mobile Only (< sm, compact 56px) */}
          <div className="sm:hidden shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/95 backdrop-blur-md px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onStepBack}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[var(--text-primary)] px-4 text-[13px] font-medium text-[var(--bg-canvas)] active:scale-[0.97] transition-transform cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                <span>Back</span>
              </button>

              <span className="truncate text-[12.5px] font-medium text-[var(--text-muted)]">
                {selectedAlbum ? selectedAlbum.title : currentMeta?.shortLabel}
              </span>

              {prevRoom && nextRoom && !activeAlbumId ? (
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenRoom(prevRoom.id, true)}
                    aria-label={`Previous room: ${prevRoom.label}`}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] cursor-pointer"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenRoom(nextRoom.id, true)}
                    aria-label={`Next room: ${nextRoom.label}`}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] cursor-pointer"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onCloseAll}
                  className="inline-flex h-10 shrink-0 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-[12.5px] text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
                >
                  Exit
                </button>
              )}
            </div>
          </div>
        </div>,
          document.body
        )}

      {/* =================================================================
          THEME-SYNCED FULL-SCREEN LIGHTBOX (Off the Rack photos)
         ================================================================= */}
      {lightboxPhoto &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxPhoto.title}
            onTouchStart={handleLightboxTouchStart}
            onTouchEnd={handleLightboxTouchEnd}
            className="vd-modal-backdrop fixed inset-0 z-[85] flex flex-col justify-between bg-[var(--bg-canvas)] text-[var(--text-primary)]"
          >
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] px-3 sm:px-6">
            <button
              type="button"
              onClick={onStepBack}
              aria-label="Back to Off the Rack"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-[13px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Gallery</span>
              <span className="font-mono-code text-[11px] text-[var(--text-muted)] tabular-nums ml-1">
                {lightboxIndex + 1}/{lightboxList.length}
              </span>
            </button>

            <button
              type="button"
              onClick={onStepBack}
              aria-label="Close photo"
              className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 py-4 sm:px-16">
            <button
              type="button"
              onClick={() => stepLightbox(-1)}
              aria-label="Previous frame"
              className="hidden sm:inline-flex absolute left-4 size-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
            >
              <ChevronLeft className="size-5" />
            </button>

            {lightboxPhoto.kind === 'video' ? (
              <div className="vd-modal-panel relative flex max-h-full max-w-full items-center justify-center">
                <video
                  key={lightboxPhoto.id}
                  ref={lightboxVideoRef}
                  src={lightboxPhoto.src}
                  poster={lightboxPhoto.poster}
                  muted={lightboxMuted}
                  loop
                  autoPlay
                  playsInline
                  controls
                  preload="metadata"
                  aria-label={`${lightboxPhoto.title} — ${lightboxPhoto.place}`}
                  className="max-h-[68vh] max-w-full rounded-[8px] bg-black object-contain shadow-[0_24px_54px_-22px_rgba(0,0,0,0.42)]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = !lightboxMuted;
                    setLightboxMuted(next);
                    if (lightboxVideoRef.current) {
                      lightboxVideoRef.current.muted = next;
                    }
                  }}
                  aria-label={lightboxMuted ? 'Unmute video' : 'Mute video'}
                  className="absolute top-3 right-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-black/65 px-3 font-mono-code text-[11px] text-white transition-colors hover:bg-black/80 cursor-pointer"
                >
                  {lightboxMuted ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
                  <span>{lightboxMuted ? 'Muted' : 'Sound'}</span>
                </button>
              </div>
            ) : (
              <img
                key={lightboxPhoto.id}
                src={lightboxPhoto.src}
                srcSet={`${lightboxPhoto.smSrc} 640w, ${lightboxPhoto.src} 1280w`}
                sizes="95vw"
                alt={`${lightboxPhoto.title} — ${lightboxPhoto.place}`}
                referrerPolicy="no-referrer"
                className="vd-modal-panel max-h-full max-w-full rounded-[8px] object-contain shadow-[0_24px_54px_-22px_rgba(0,0,0,0.42)]"
              />
            )}

            <button
              type="button"
              onClick={() => stepLightbox(1)}
              aria-label="Next frame"
              className="hidden sm:inline-flex absolute right-4 size-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] cursor-pointer"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>

          <div className="shrink-0 space-y-2.5 border-t border-[var(--border-subtle)] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8">
            <div className="mx-auto flex max-w-2xl flex-col items-center text-center gap-0.5">
              <div className="flex flex-wrap items-baseline justify-center gap-x-2.5 gap-y-0.5">
                <h3 className="text-[15px] font-medium text-[var(--text-primary)]">
                  {lightboxPhoto.title}
                </h3>
                <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
                  {lightboxPhoto.place}
                </span>
              </div>
              <p className="text-[12.5px] text-[var(--text-secondary)]">{lightboxPhoto.note}</p>
            </div>

            <div
              ref={lightboxStripRef}
              className="w-full overflow-x-auto px-2 pb-0.5 pt-0.5 no-scrollbar"
            >
              <div className="mx-auto flex w-fit items-center gap-1.5">
                {lightboxList.map((photo) => {
                  const active = photo.id === lightboxPhoto.id;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      data-current={active ? 'true' : undefined}
                      onClick={() => onOpenPhoto(photo.id, true)}
                      aria-label={`View ${photo.title}`}
                      className={`size-9 shrink-0 overflow-hidden rounded-[4px] transition-all cursor-pointer ${
                        active
                          ? 'ring-2 ring-[var(--text-primary)] opacity-100 scale-105'
                          : 'opacity-40 hover:opacity-80'
                      }`}
                    >
                      <img
                        src={photo.thumb}
                        alt=""
                        referrerPolicy="no-referrer"
                        style={{ objectPosition: photo.objectPosition }}
                        className="size-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mobile thumb-friendly Lightbox step/back bar */}
            <div className="flex sm:hidden items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={onStepBack}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--text-primary)] px-4 text-[13px] font-medium text-[var(--bg-canvas)] cursor-pointer"
              >
                <ArrowLeft className="size-3.5" />
                <span>Back</span>
              </button>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepLightbox(-1)}
                  aria-label="Previous photo"
                  className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] cursor-pointer"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepLightbox(1)}
                  aria-label="Next photo"
                  className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] cursor-pointer"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
};
