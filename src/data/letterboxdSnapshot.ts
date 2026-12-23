export interface LetterboxdFilm {
  title: string;
  year: string;
  rating: number | null;
  watchedDate: string;
  rewatch: boolean;
  tmdbId: string;
  link: string;
  poster: string;
}

export interface LetterboxdWatchlistItem {
  title: string;
  year: string;
  slug: string;
  link: string;
}

export interface LetterboxdList {
  title: string;
  link: string;
  note: string;
  pubDate: string;
}

export interface LetterboxdProfileStats {
  films: number;
  thisYear: number;
  lists: number;
  following: number;
  followers: number;
}

export interface LetterboxdProfileData {
  source: 'live' | 'snapshot';
  updatedAt: string;
  username: string;
  profileUrl: string;
  avatar: string;
  stats: LetterboxdProfileStats;
  watchlistCount: number;
  watched: LetterboxdFilm[];
  watchlist: LetterboxdWatchlistItem[];
  lists: LetterboxdList[];
}

export interface FavoriteFilmSlot {
  id: string;
  title: string;
  year: string;
  link: string;
  note?: string;
}

export interface LetterboxdUserOverrides {
  totalWatched: number | null;
  favorites: FavoriteFilmSlot[];
}

export const LETTERBOXD_OVERRIDES_KEY = 'vvd_letterboxd_overrides_v1';

// Only verified fact from Vishvajeet's own Letterboxd list ("My fav is - INTERSTELLAR").
// Remaining slots are left honestly editable so nothing is ever fabricated.
export const DEFAULT_LETTERBOXD_OVERRIDES: LetterboxdUserOverrides = {
  totalWatched: null,
  favorites: [
    {
      id: 'fav-1',
      title: 'Interstellar',
      year: '2014',
      link: 'https://letterboxd.com/film/interstellar/',
      note: 'Named favourite in 2014 list',
    },
    { id: 'fav-2', title: '', year: '', link: '' },
    { id: 'fav-3', title: '', year: '', link: '' },
    { id: 'fav-4', title: '', year: '', link: '' },
  ],
};

export function loadLetterboxdOverrides(): LetterboxdUserOverrides {
  if (typeof window === 'undefined') return DEFAULT_LETTERBOXD_OVERRIDES;
  try {
    const raw = window.localStorage.getItem(LETTERBOXD_OVERRIDES_KEY);
    if (!raw) return DEFAULT_LETTERBOXD_OVERRIDES;
    const parsed = JSON.parse(raw) as Partial<LetterboxdUserOverrides>;
    const totalWatched =
      typeof parsed.totalWatched === 'number' &&
      Number.isFinite(parsed.totalWatched) &&
      parsed.totalWatched >= 0 &&
      parsed.totalWatched <= 100000
        ? Math.floor(parsed.totalWatched)
        : null;
    const favs = Array.isArray(parsed.favorites) ? parsed.favorites : [];
    const normalizedFavs: FavoriteFilmSlot[] = [0, 1, 2, 3].map((idx) => {
      const slot = favs[idx];
      if (!slot || typeof slot !== 'object') {
        return DEFAULT_LETTERBOXD_OVERRIDES.favorites[idx];
      }
      const rawLink = typeof slot.link === 'string' ? slot.link.trim() : '';
      const safeLink =
        rawLink.startsWith('https://letterboxd.com/') || rawLink === ''
          ? rawLink
          : `https://letterboxd.com/search/${encodeURIComponent(String(slot.title || '').trim())}/`;
      return {
        id: `fav-${idx + 1}`,
        title: typeof slot.title === 'string' ? slot.title.slice(0, 120) : '',
        year: typeof slot.year === 'string' ? slot.year.replace(/\D/g, '').slice(0, 4) : '',
        link: safeLink,
        note: typeof slot.note === 'string' ? slot.note.slice(0, 80) : undefined,
      };
    });
    return { totalWatched, favorites: normalizedFavs };
  } catch {
    return DEFAULT_LETTERBOXD_OVERRIDES;
  }
}

export function saveLetterboxdOverrides(data: LetterboxdUserOverrides): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LETTERBOXD_OVERRIDES_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

const RAW_WATCHLIST: ReadonlyArray<[string, string, string]> = [
  ['Digger', '2026', 'digger-2026'],
  ['The Host', '2006', 'the-host'],
  ['How to Make a Killing', '2026', 'how-to-make-a-killing-2026'],
  ['The Good, the Bad, the Weird', '2008', 'the-good-the-bad-the-weird'],
  ['Iratta', '2023', 'iratta'],
  ['The Summit of the Gods', '2021', 'the-summit-of-the-gods'],
  ['Vaazhai', '2024', 'vaazhai'],
  ['The Wrestler', '2008', 'the-wrestler'],
  ['Monster', '2023', 'monster-2023'],
  ['Manjummel Boys', '2024', 'manjummel-boys'],
  ['Ela Veezha Poonchira', '2022', 'ela-veezha-poonchira'],
  ['Mumbai Police', '2013', 'mumbai-police'],
  ['Joji', '2021', 'joji'],
  ['See How They Run', '2022', 'see-how-they-run-2022'],
  ['Come and See', '1985', 'come-and-see'],
  ['All That Breathes', '2022', 'all-that-breathes'],
  ['Shaun of the Dead', '2004', 'shaun-of-the-dead'],
  ['The French Dispatch of the Liberty, Kansas Evening Sun', '2021', 'the-french-dispatch-of-the-liberty-kansas'],
  ['The Power of the Dog', '2021', 'the-power-of-the-dog'],
  ['Seaspiracy', '2021', 'seaspiracy'],
  ['Coded Bias', '2020', 'coded-bias'],
  ['The Witch', '2015', 'the-witch-2015'],
  ['Harakiri', '1962', 'harakiri'],
  ['Inside Llewyn Davis', '2013', 'inside-llewyn-davis'],
  ['Ida', '2013', 'ida'],
  ['Luca', '2021', 'luca-2021'],
  ['Meet Joe Black', '1998', 'meet-joe-black'],
  ['The Artist', '2011', 'the-artist'],
  ['Nomadland', '2020', 'nomadland'],
  ['Bad Genius', '2017', 'bad-genius'],
  ['Nineteen Eighty-Four', '1984', 'nineteen-eighty-four-1984'],
  ['Minari', '2020', 'minari'],
  ['Life Is Beautiful', '1997', 'life-is-beautiful'],
  ['The King of Comedy', '1982', 'the-king-of-comedy'],
  ['Gangs of New York', '2002', 'gangs-of-new-york-2002'],
  ['Raging Bull', '1980', 'raging-bull'],
  ['Jack Reacher: Never Go Back', '2016', 'jack-reacher-never-go-back'],
  ['Defiance', '2008', 'defiance'],
  ['The Machinist', '2004', 'the-machinist'],
  ['Hamilton', '2020', 'hamilton-2020'],
  ['Greyhound', '2020', 'greyhound'],
  ['Relic', '2020', 'relic'],
  ['Ex Machina', '2015', 'ex-machina-2015'],
  ['Munich', '2005', 'munich'],
  ['Kundun', '1997', 'kundun'],
  ['Star Wars', '1977', 'star-wars'],
  ['Shrek the Third', '2007', 'shrek-the-third'],
  ['Fantastic Beasts and Where to Find Them', '2016', 'fantastic-beasts-and-where-to-find-them'],
  ['Seven Psychopaths', '2012', 'seven-psychopaths'],
  ['Take Shelter', '2011', 'take-shelter'],
  ['The Way Way Back', '2013', 'the-way-way-back'],
  ['About Time', '2013', 'about-time'],
  ['Under the Skin', '2013', 'under-the-skin-2013'],
  ['Bohemian Rhapsody', '2018', 'bohemian-rhapsody'],
  ['Dune', '1984', 'dune'],
  ['Corpus Christi', '2019', 'corpus-christi-2019'],
  ["I'm No Longer Here", '2019', 'im-no-longer-here'],
  ['First Cow', '2019', 'first-cow'],
  ['Silence', '2016', 'silence'],
  ['The Mind, Explained', '2019', 'the-mind-explained'],
  ['Stalker', '1979', 'stalker'],
  ['Bonjour Tristesse', '1958', 'bonjour-tristesse'],
  ['Star Wars: The Rise of Skywalker', '2019', 'star-wars-the-rise-of-skywalker'],
  ['Requiem for a Dream', '2000', 'requiem-for-a-dream'],
];

// Verified snapshot captured directly from letterboxd.com/mivishvajeet/rss/ and /watchlist/.
// Refreshed automatically from GET /api/letterboxd when online.
export const LETTERBOXD_SNAPSHOT: LetterboxdProfileData = {
  source: 'snapshot',
  updatedAt: '2026-12-22T13:13:50Z',
  username: 'mivishvajeet',
  profileUrl: 'https://letterboxd.com/mivishvajeet/',
  avatar:
    'https://a.ltrbxd.com/resized/avatar/upload/2/0/4/3/5/7/7/shard/avtr-0-48-0-48-crop.jpg?v=b0dc4bbd1c',
  stats: {
    films: 565,
    thisYear: 26,
    lists: 11,
    following: 6,
    followers: 5,
  },
  watchlistCount: 64,
  watched: [
    {
      title: 'Dune: Part Three',
      year: '2026',
      rating: 4,
      watchedDate: '2026-12-20',
      rewatch: false,
      tmdbId: '1170608',
      link: 'https://letterboxd.com/mivishvajeet/film/dune-part-three/',
      poster:
        'https://a.ltrbxd.com/resized/film-poster/1/0/5/7/4/6/1/1057461-dune-part-three-0-600-0-900-crop.jpg?v=f577c5b9e7',
    },
    {
      title: 'World War Z',
      year: '2013',
      rating: null,
      watchedDate: '2026-12-02',
      rewatch: false,
      tmdbId: '72190',
      link: 'https://letterboxd.com/mivishvajeet/film/world-war-z/',
      poster:
        'https://a.ltrbxd.com/resized/film-poster/5/7/2/9/2/57292-world-war-z-0-600-0-900-crop.jpg?v=9391f2d1b7',
    },
    {
      title: 'Vice',
      year: '2018',
      rating: null,
      watchedDate: '2026-12-02',
      rewatch: false,
      tmdbId: '429197',
      link: 'https://letterboxd.com/mivishvajeet/film/vice-2018/',
      poster:
        'https://a.ltrbxd.com/resized/film-poster/3/6/2/3/6/5/362365-vice-0-600-0-900-crop.jpg?v=69d45c87f7',
    },
    {
      title: 'Hope',
      year: '2026',
      rating: null,
      watchedDate: '2026-11-15',
      rewatch: false,
      tmdbId: '1058424',
      link: 'https://letterboxd.com/mivishvajeet/film/hope-2026/',
      poster:
        'https://a.ltrbxd.com/resized/film-poster/9/5/4/6/6/3/954663-hope-2026-0-600-0-900-crop.jpg?v=102a8bfda2',
    },
    {
      title: 'Ramayana: Rise of a Legend',
      year: '2026',
      rating: null,
      watchedDate: '2026-11-05',
      rewatch: false,
      tmdbId: '656908',
      link: 'https://letterboxd.com/mivishvajeet/film/ramayana-rise-of-a-legend/',
      poster:
        'https://a.ltrbxd.com/resized/film-poster/5/8/2/4/6/6/582466-ramayana-rise-of-a-legend-0-600-0-900-crop.jpg?v=68491e1f52',
    },
    {
      title: 'Cloverfield',
      year: '2008',
      rating: null,
      watchedDate: '2026-10-29',
      rewatch: false,
      tmdbId: '7191',
      link: 'https://letterboxd.com/mivishvajeet/film/cloverfield/',
      poster:
        'https://a.ltrbxd.com/resized/sm/upload/07/hp/61/ut/as01o40tJ2FhtheqeXf7bVZ0EQO-0-600-0-900-crop.jpg?v=08b1fe1af9',
    },
    {
      title: 'Evil Dead Burn',
      year: '2026',
      rating: 3,
      watchedDate: '2026-10-21',
      rewatch: false,
      tmdbId: '1212763',
      link: 'https://letterboxd.com/mivishvajeet/film/evil-dead-burn/',
      poster:
        'https://a.ltrbxd.com/resized/film-poster/1/0/9/7/0/2/2/1097022-evil-dead-burn-0-600-0-900-crop.jpg?v=398ff82d46',
    },
    {
      title: 'Resident Evil: Welcome to Raccoon City',
      year: '2021',
      rating: null,
      watchedDate: '2026-09-28',
      rewatch: false,
      tmdbId: '460458',
      link: 'https://letterboxd.com/mivishvajeet/film/resident-evil-welcome-to-raccoon-city/',
      poster:
        'https://a.ltrbxd.com/resized/film-poster/3/9/2/2/8/5/392285-resident-evil-welcome-to-raccoon-city-0-600-0-900-crop.jpg?v=4af64764dc',
    },
    {
      title: 'Resident Evil',
      year: '2026',
      rating: 5,
      watchedDate: '2026-09-21',
      rewatch: false,
      tmdbId: '1423191',
      link: 'https://letterboxd.com/mivishvajeet/film/resident-evil-2026/',
      poster:
        'https://a.ltrbxd.com/resized/film-poster/1/3/0/2/7/1/7/1302717-untitled-resident-evil-reboot-0-600-0-900-crop.jpg?v=a688bf1bc7',
    },
    {
      title: 'A Complete Unknown',
      year: '2024',
      rating: 4,
      watchedDate: '2026-08-29',
      rewatch: false,
      tmdbId: '661539',
      link: 'https://letterboxd.com/mivishvajeet/film/a-complete-unknown/',
      poster:
        'https://a.ltrbxd.com/resized/film-poster/5/8/6/5/8/3/586583-a-complete-unknown-0-600-0-900-crop.jpg?v=f14ab6ecf6',
    },
  ],
  watchlist: RAW_WATCHLIST.map(([title, year, slug]) => ({
    title,
    year,
    slug,
    link: `https://letterboxd.com/film/${slug}/`,
  })),
  lists: [
    {
      title: 'Bollywood Underrated Gems !',
      link: 'https://letterboxd.com/mivishvajeet/list/bollywood-underrated-gems/',
      note: 'Overlooked Hindi films worth revisiting.',
      pubDate: 'Sat, 19 Jun 2021 03:28:04 +1200',
    },
    {
      title: 'Beauty of Regional Cinema',
      link: 'https://letterboxd.com/mivishvajeet/list/beauty-of-regional-cinema/',
      note: 'Standout stories across Indian languages.',
      pubDate: 'Fri, 18 Jun 2021 21:59:39 +1200',
    },
    {
      title: 'Marathi Must Watch',
      link: 'https://letterboxd.com/mivishvajeet/list/marathi-must-watch/',
      note: 'Essential Marathi cinema.',
      pubDate: 'Mon, 20 Jul 2020 05:40:45 +1200',
    },
    {
      title: 'PERFECT CASTING',
      link: 'https://letterboxd.com/mivishvajeet/list/perfect-casting/',
      note: 'This list includes some of my favourite performances ever.',
      pubDate: 'Fri, 23 Jul 2021 19:44:41 +1200',
    },
    {
      title: '2014 - was a stand out year in film.',
      link: 'https://letterboxd.com/mivishvajeet/list/2014-was-a-stand-out-year-in-film/',
      note: 'My fav is - INTERSTELLAR what about you?',
      pubDate: 'Fri, 25 Jun 2021 02:23:40 +1200',
    },
    {
      title: 'Best Psychological Thriller Movies',
      link: 'https://letterboxd.com/mivishvajeet/list/best-psychological-thriller-movies/',
      note: 'Tension, expectation, and unreliable perspectives.',
      pubDate: 'Wed, 22 Jul 2020 19:00:22 +1200',
    },
    {
      title: 'Inspired by true events !',
      link: 'https://letterboxd.com/mivishvajeet/list/inspired-by-true-events/',
      note: 'Real stories translated to screen.',
      pubDate: 'Sun, 20 Jun 2021 05:13:33 +1200',
    },
    {
      title: 'LGBTQ + Films',
      link: 'https://letterboxd.com/mivishvajeet/list/lgbtq-films/',
      note: 'Curated queer cinema watchlist and favourites.',
      pubDate: 'Fri, 18 Jun 2021 21:45:22 +1200',
    },
    {
      title: 'Must Watch',
      link: 'https://letterboxd.com/mivishvajeet/list/must-watch/',
      note: 'Core films worth recommending to anyone.',
      pubDate: 'Tue, 18 Aug 2020 05:24:25 +1200',
    },
    {
      title: 'Best War Drama',
      link: 'https://letterboxd.com/mivishvajeet/list/best-war-drama/',
      note: 'Gripping war dramas on film.',
      pubDate: 'Fri, 24 Jul 2020 08:10:43 +1200',
    },
  ],
};
