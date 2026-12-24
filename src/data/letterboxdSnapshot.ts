export interface LetterboxdFilm {
  title: string;
  year: string;
  rating: number | null;
  watchedDate: string;
  rewatch: boolean;
  tmdbId: string;
  link: string;
  poster: string;
  fallbackPoster?: string;
}

export interface LetterboxdWatchlistItem {
  title: string;
  year: string;
  slug: string;
  link: string;
  poster?: string;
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

const RAW_WATCHLIST: ReadonlyArray<[string, string, string, string]> = [
  ['Digger', '2026', 'digger-2026', 'https://m.media-amazon.com/images/M/MV5BN2E0YTg1M2YtOGQyYi00NDFkLTk3NzUtYmEyNTZhYThhZDQ0XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['The Host', '2006', 'the-host', 'https://m.media-amazon.com/images/M/MV5BMjZkZThmZjMtZWQzMS00NGY0LThlNjUtNzEyNDRiOGRlZmQwXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['How to Make a Killing', '2026', 'how-to-make-a-killing-2026', 'https://m.media-amazon.com/images/M/MV5BOTkwY2JjMWYtOGU4YS00ZTg0LWIzYzUtZDkxNDE5NWNkNWM1XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['The Good, the Bad, the Weird', '2008', 'the-good-the-bad-the-weird', 'https://m.media-amazon.com/images/M/MV5BMmQ1ZjI5MjItZGM4YS00ZDc5LWEzMDAtNzM2OTA1NTQyZmRkXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Iratta', '2023', 'iratta', 'https://m.media-amazon.com/images/M/MV5BYmI1ZGMyYzUtOWE0NC00MThjLTgyMzEtYzY3MGI4ZWNlMzNlXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['The Summit of the Gods', '2021', 'the-summit-of-the-gods', 'https://m.media-amazon.com/images/M/MV5BNWRjZjc5MWYtZWE2Zi00MmExLWFmZmQtOGZlMzUxZjAwM2RjXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Vaazhai', '2024', 'vaazhai', 'https://m.media-amazon.com/images/M/MV5BZjFkYjY1ZjQtMDU2OS00ZTUwLWE5YmQtOGNlZGNmMzg5YTViXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['The Wrestler', '2008', 'the-wrestler', 'https://m.media-amazon.com/images/M/MV5BMTc5MjYyOTg4MF5BMl5BanBnXkFtZTcwNDc2MzQwMg@@._V1_UX360_.jpg'],
  ['Monster', '2023', 'monster-2023', 'https://m.media-amazon.com/images/M/MV5BMGJjYzVhYjEtNWYwMy00YTk5LWExMjYtNTdjODMyZTU3MzQwXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Manjummel Boys', '2024', 'manjummel-boys', 'https://m.media-amazon.com/images/M/MV5BMDVkOGEzZDgtYWU4Yi00MDA3LWE4YmQtYjQxNDgwNDYxNGU4XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Ela Veezha Poonchira', '2022', 'ela-veezha-poonchira', 'https://m.media-amazon.com/images/M/MV5BZjk1MjM1OTMtOGYxNS00ODA5LTg3NWQtOTkxNzU4MWY5MzFkXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Mumbai Police', '2013', 'mumbai-police', 'https://m.media-amazon.com/images/M/MV5BYzk2NWMyMWQtMzQ5ZS00ODVkLThlMWUtYTUxMmVmZmE4NGYzXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Joji', '2021', 'joji', 'https://m.media-amazon.com/images/M/MV5BODc4MTNjOWMtNzZjNS00NDVlLWE4NWItMTZiNzZjMDdjYmM3XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['See How They Run', '2022', 'see-how-they-run-2022', 'https://m.media-amazon.com/images/M/MV5BMGNiNDNlNjQtMGEzMC00NmNjLWJhYWYtODBhNjQ3Mjc2YjZmXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Come and See', '1985', 'come-and-see', 'https://m.media-amazon.com/images/M/MV5BNDlkZmVkZDAtZGFmMS00OWIzLWJkY2YtNWE5NjNhNjhiZGE3XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['All That Breathes', '2022', 'all-that-breathes', 'https://m.media-amazon.com/images/M/MV5BYTE4OTAzMTYtYTBhMi00YTE2LWExOTAtMzViN2RhMTFjNjAwXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Shaun of the Dead', '2004', 'shaun-of-the-dead', 'https://m.media-amazon.com/images/M/MV5BNzNjZGE4YTUtOWU3OC00Mzg2LThjNWItMzUwYzEwMDgxYmVjXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['The French Dispatch of the Liberty, Kansas Evening Sun', '2021', 'the-french-dispatch-of-the-liberty-kansas', 'https://m.media-amazon.com/images/M/MV5BMTU1YmNkZWYtYmExNC00YWE1LTk2NWEtMTQ2ODhmYTA5MmZiXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['The Power of the Dog', '2021', 'the-power-of-the-dog', 'https://m.media-amazon.com/images/M/MV5BNzgyMzA2NDEtZWUxNy00MDNmLTllMDYtNzZmNTU5ZWVmMzhlXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Seaspiracy', '2021', 'seaspiracy', 'https://m.media-amazon.com/images/M/MV5BOWUzZDNjZTEtZDM1Mi00ODVkLWI4Y2UtYjAwZGVlM2YwNTg4XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Coded Bias', '2020', 'coded-bias', 'https://m.media-amazon.com/images/M/MV5BYzY4NTdkYTQtMjU3ZS00MTZjLWJlM2UtMDkwNDU5ZDVhZTE2XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['The Witch', '2015', 'the-witch-2015', 'https://m.media-amazon.com/images/M/MV5BMTUyNzkwMzAxOF5BMl5BanBnXkFtZTgwMzc1OTk1NjE@._V1_UX360_.jpg'],
  ['Harakiri', '1962', 'harakiri', 'https://m.media-amazon.com/images/M/MV5BZThiZjU5ZDQtZDI4Mi00ZGYyLTkzOTktYmIzZTFlZTkxYzg5XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Inside Llewyn Davis', '2013', 'inside-llewyn-davis', 'https://m.media-amazon.com/images/M/MV5BMjAxNjcyNDQxM15BMl5BanBnXkFtZTgwNzU2NDA0MDE@._V1_UX360_.jpg'],
  ['Ida', '2013', 'ida', 'https://m.media-amazon.com/images/M/MV5BZjVhZTUwM2MtM2FmZC00MTQyLTk5MjctZDYwNzJkYzFkNWM1XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Luca', '2021', 'luca-2021', 'https://m.media-amazon.com/images/M/MV5BMWMyNGNlZTktODVkNS00ZmMyLTk0NmUtNWVjOWU1MWMzZGMzXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Meet Joe Black', '1998', 'meet-joe-black', 'https://m.media-amazon.com/images/M/MV5BMjVjNjAwYWItMDc0ZC00MTEwLWJiN2MtM2U4YThjNWE5YTZmXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['The Artist', '2011', 'the-artist', 'https://m.media-amazon.com/images/M/MV5BYjEwOGZmM2QtNjY4Mi00NjI0LTkyZjItZDEzZGI1YTEzMDg1XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Nomadland', '2020', 'nomadland', 'https://m.media-amazon.com/images/M/MV5BZGNkOWQ0ZjMtMTc4Ny00NDRhLTgyMjUtNzFmZDM0MTc3N2JjXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Bad Genius', '2017', 'bad-genius', 'https://m.media-amazon.com/images/M/MV5BMjJhNTYxOGUtYWQxMS00YjYwLWFmMWItOWViN2QyZmZhNDM3XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Nineteen Eighty-Four', '1984', 'nineteen-eighty-four-1984', 'https://m.media-amazon.com/images/M/MV5BYTlhOTc3M2QtNmRhNy00ZjhhLTg3MzgtMGRhZjhkZTEwMjUzXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Minari', '2020', 'minari', 'https://m.media-amazon.com/images/M/MV5BNWVmNDE3YzMtZWQ3Ny00YjhkLWEzN2QtZjNhYWNlMGI2N2NkXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Life Is Beautiful', '1997', 'life-is-beautiful', 'https://m.media-amazon.com/images/M/MV5BZTBhOGYzZjQtYzE0Mi00MGIwLWE0MWYtNzMxNTM2OTFkM2NjXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['The King of Comedy', '1982', 'the-king-of-comedy', 'https://m.media-amazon.com/images/M/MV5BYTQxNGUwNmUtMDJhYy00ZjM1LWFjZjQtYmI5ZGY4YTZmZWQyXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Gangs of New York', '2002', 'gangs-of-new-york-2002', 'https://m.media-amazon.com/images/M/MV5BMTQ0MDA0MTUtYzkzMi00NDY3LThhZDEtNGM4MWUwYzMyZDk5XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Raging Bull', '1980', 'raging-bull', 'https://m.media-amazon.com/images/M/MV5BMjlkYmYyZWQtNTZkOS00ZjA0LWEwNWUtNzE2ZGNiYjg0MjA2XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Jack Reacher: Never Go Back', '2016', 'jack-reacher-never-go-back', 'https://m.media-amazon.com/images/M/MV5BODQ3ODQ3NDI4NV5BMl5BanBnXkFtZTgwMDY1Mzk5OTE@._V1_UX360_.jpg'],
  ['Defiance', '2008', 'defiance', 'https://m.media-amazon.com/images/M/MV5BM2YzY2UzMDUtODM1NS00MmNlLTg0Y2EtYjhiODczMmExMGFlXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['The Machinist', '2004', 'the-machinist', 'https://m.media-amazon.com/images/M/MV5BY2I1MmUxYmMtZjk3OC00N2MwLWI2YjAtNGQxODA1Y2I3YTI4XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Hamilton', '2020', 'hamilton-2020', 'https://m.media-amazon.com/images/M/MV5BYTc3MWIyMzAtMTZmNC00YmNjLWIyZTgtMmU4NjZkYzZkOThkXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Greyhound', '2020', 'greyhound', 'https://m.media-amazon.com/images/M/MV5BZTU3YzY0NjktMmRhMC00MzYyLWI0YmUtZGJkMzJjMWYwZDZkXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Relic', '2020', 'relic', 'https://m.media-amazon.com/images/M/MV5BMTNjYzA3OTItNzQ2NC00OTZjLWJiMzYtNWQ1YWQ5YTc0YjI2XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Ex Machina', '2015', 'ex-machina-2015', 'https://m.media-amazon.com/images/M/MV5BNzZlNjk3ZmEtYjE4ZC00YWNkLTllYjYtOTI3N2I4MmE0ZDIyXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Munich', '2005', 'munich', 'https://m.media-amazon.com/images/M/MV5BMTcwNzYzMzMwMF5BMl5BanBnXkFtZTcwMzMzODczMQ@@._V1_UX360_.jpg'],
  ['Kundun', '1997', 'kundun', 'https://m.media-amazon.com/images/M/MV5BZGFjNDFkMTMtYmM0ZS00NmQwLTkzNjUtZWYwYjA0ZWMxMDI1XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Star Wars', '1977', 'star-wars', 'https://m.media-amazon.com/images/M/MV5BOGUwMDk0Y2MtNjBlNi00NmRiLTk2MWYtMGMyMDlhYmI4ZDBjXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Shrek the Third', '2007', 'shrek-the-third', 'https://m.media-amazon.com/images/M/MV5BOTgyMjc3ODk2MV5BMl5BanBnXkFtZTcwMjY0MjEzMw@@._V1_UX360_.jpg'],
  ['Fantastic Beasts and Where to Find Them', '2016', 'fantastic-beasts-and-where-to-find-them', 'https://m.media-amazon.com/images/M/MV5BMjMxOTM1OTI4MV5BMl5BanBnXkFtZTgwODE5OTYxMDI@._V1_UX360_.jpg'],
  ['Seven Psychopaths', '2012', 'seven-psychopaths', 'https://m.media-amazon.com/images/M/MV5BMTgwMzUxMjc0M15BMl5BanBnXkFtZTcwMzQ2MjYyOA@@._V1_UX360_.jpg'],
  ['Take Shelter', '2011', 'take-shelter', 'https://m.media-amazon.com/images/M/MV5BNzgzODA5MTU3MF5BMl5BanBnXkFtZTcwODY4MDEwNg@@._V1_UX360_.jpg'],
  ['The Way Way Back', '2013', 'the-way-way-back', 'https://m.media-amazon.com/images/M/MV5BNTU5ODk5NDg0Nl5BMl5BanBnXkFtZTcwNzQwMjI1OQ@@._V1_UX360_.jpg'],
  ['About Time', '2013', 'about-time', 'https://m.media-amazon.com/images/M/MV5BMTA1ODUzMDA3NzFeQTJeQWpwZ15BbWU3MDgxMTYxNTk@._V1_UX360_.jpg'],
  ['Under the Skin', '2013', 'under-the-skin-2013', 'https://m.media-amazon.com/images/M/MV5BMTU1MDEwMDg4Nl5BMl5BanBnXkFtZTgwOTk3NTcxMTE@._V1_UX360_.jpg'],
  ['Bohemian Rhapsody', '2018', 'bohemian-rhapsody', 'https://m.media-amazon.com/images/M/MV5BMTA2NDc3Njg5NDVeQTJeQWpwZ15BbWU4MDc1NDcxNTUz._V1_UX360_.jpg'],
  ['Dune', '1984', 'dune', 'https://m.media-amazon.com/images/M/MV5BMGJlMGM3NDAtOWNhMy00MWExLWI2MzEtMDQ0ZDIzZDY5ZmQ2XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Corpus Christi', '2019', 'corpus-christi-2019', 'https://m.media-amazon.com/images/M/MV5BZWNiMjZjODMtZWI4OC00YmE4LWIwYzktY2Q4OGNhODFiMjg5XkEyXkFqcGc@._V1_UX360_.jpg'],
  ["I'm No Longer Here", '2019', 'im-no-longer-here', 'https://m.media-amazon.com/images/M/MV5BZTM3OWZjOTQtNTA0My00YTNkLWJhY2MtNWI5YzA1ZTE2Y2QxXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['First Cow', '2019', 'first-cow', 'https://m.media-amazon.com/images/M/MV5BMjNiZTA3MDYtYzRiZi00OTdiLWI5NjItMTllZDQxMWM5NTQyXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Silence', '2016', 'silence', 'https://m.media-amazon.com/images/M/MV5BMjY3OTk0NjA2NV5BMl5BanBnXkFtZTgwNTg3Mjc2MDI@._V1_UX360_.jpg'],
  ['The Mind, Explained', '2019', 'the-mind-explained', 'https://m.media-amazon.com/images/M/MV5BNzE3ODhiNmItMGU5Ny00ZDExLTlkMTAtMjZmY2ViZmM0NmZjXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Stalker', '1979', 'stalker', 'https://m.media-amazon.com/images/M/MV5BMDIzMDRiYjgtM2U1Yy00MjlhLTliODMtM2E5NDI5Njc3YmZkXkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Bonjour Tristesse', '1958', 'bonjour-tristesse', 'https://m.media-amazon.com/images/M/MV5BMTAzOTY5NTU2NDJeQTJeQWpwZ15BbWU4MDAyNzMyMTAx._V1_UX360_.jpg'],
  ['Star Wars: The Rise of Skywalker', '2019', 'star-wars-the-rise-of-skywalker', 'https://m.media-amazon.com/images/M/MV5BODg5ZTNmMTUtYThlNy00NjljLWE0MGUtYmQ1NDg4NWU5MjQ1XkEyXkFqcGc@._V1_UX360_.jpg'],
  ['Requiem for a Dream', '2000', 'requiem-for-a-dream', 'https://m.media-amazon.com/images/M/MV5BN2ZlMjIzZjctYzA2My00ZWYyLWI4ZjctMGI2NWYyNzFiZjAwXkEyXkFqcGc@._V1_UX360_.jpg'],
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
      fallbackPoster:
        'https://m.media-amazon.com/images/M/MV5BNDhiOTAwMjktZDc0ZS00MzVmLWFkNzktOGEzZTdlNzcyNDAxXkEyXkFqcGc@._V1_UX360_.jpg',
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
      fallbackPoster:
        'https://m.media-amazon.com/images/M/MV5BODg3ZTM2YWQtZDE5Ny00NGNiLTkzYjgtYWVlYjNkOTg5NDI1XkEyXkFqcGc@._V1_UX360_.jpg',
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
      fallbackPoster:
        'https://m.media-amazon.com/images/M/MV5BMTY1NjM0MzgxMV5BMl5BanBnXkFtZTgwNDc4NTY0NjM@._V1_UX360_.jpg',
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
      fallbackPoster:
        'https://m.media-amazon.com/images/M/MV5BZjE3ZDI0MmItMDIyMC00NzU2LTk2OTQtZTUxYTlkMjlkNmY3XkEyXkFqcGc@._V1_UX360_.jpg',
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
      fallbackPoster:
        'https://m.media-amazon.com/images/M/MV5BYWE4NWVmZjItN2Y0ZC00YmMzLThhNWEtM2VkZjA3MmFlNjdmXkEyXkFqcGc@._V1_UX360_.jpg',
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
      fallbackPoster:
        'https://m.media-amazon.com/images/M/MV5BOWM3NmYyMjAtMjU3YS00MDJjLThmNDItNWUzZmFmMzk5NTEyXkEyXkFqcGc@._V1_UX360_.jpg',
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
      fallbackPoster:
        'https://m.media-amazon.com/images/M/MV5BZTljMTZjZTItZjMzZi00NDBhLWFmMzAtOGNiNTlhY2MxMzg5XkEyXkFqcGc@._V1_UX360_.jpg',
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
      fallbackPoster:
        'https://m.media-amazon.com/images/M/MV5BMDA5MTZlZDEtYzhiYi00MWIyLWI1NWMtNTA0OGY4NWI5ZGVlXkEyXkFqcGc@._V1_UX360_.jpg',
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
      fallbackPoster:
        'https://m.media-amazon.com/images/M/MV5BOGZjZWI1NTItOGUwZC00YWZkLWIxZWEtNzE2ZTIxODdjNmZmXkEyXkFqcGc@._V1_UX360_.jpg',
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
      fallbackPoster:
        'https://m.media-amazon.com/images/M/MV5BYTA2NTA5NDYtMzlkOC00MTQxLWI0NDQtMzk2M2YzMGE4MTkxXkEyXkFqcGc@._V1_UX360_.jpg',
    },
  ],
  watchlist: RAW_WATCHLIST.map(([title, year, slug, poster]) => ({
    title,
    year,
    slug,
    link: `https://letterboxd.com/film/${slug}/`,
    poster,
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
