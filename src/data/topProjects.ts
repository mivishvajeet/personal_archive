export interface RepoLanguageStat {
  name: string;
  bytes: number;
  percent: number;
}

export interface GithubRepoSnapshot {
  slug: TopProjectSlug;
  repo: string;
  fullName: string;
  htmlUrl: string;
  homepage: string;
  description: string;
  language: string;
  languages: RepoLanguageStat[];
  topics: string[];
  stars: number;
  forks: number;
  defaultBranch: string;
  createdAt: string;
  pushedAt: string;
  readme: string;
}

export type TopProjectSlug =
  | 'bharatmarg'
  | 'nanded-health'
  | 'airlytics'
  | 'akath-publications';

export interface ProjectStat {
  value: string;
  label: string;
}

export interface ProjectDecision {
  title: string;
  detail: string;
}

export interface TopProject {
  slug: TopProjectSlug;
  index: string;
  title: string;
  nativeTitle?: string;
  tagline: string;
  summary: string;
  repo: string;
  githubUrl: string;
  liveUrl?: string;
  year: string;
  primaryLanguage: string;
  technologies: string[];
  readTime: string;
  stats: ProjectStat[];
  figureCaption: string;
  aboutHeading: string;
  aboutParagraphs: string[];
  whatWeBuilt: Array<{ title: string; detail: string }>;
  decisions: ProjectDecision[];
  highlights: string[];
  fallbackLanguages: RepoLanguageStat[];
  pushedAt: string;
  stars: number;
  forks: number;
}

export const TOP_PROJECTS: TopProject[] = [
  {
    slug: 'bharatmarg',
    index: '01',
    title: 'BharatMarg',
    nativeTitle: 'भारतमार्ग',
    tagline: "India's Public Transport & Infrastructure Atlas",
    summary:
      'A map-first platform bringing India’s administrative geography and transport infrastructure—Bus, Rail, Metro, Roads, Air, and Water—into one searchable, evidence-aware atlas.',
    repo: 'BharatMarg',
    githubUrl: 'https://github.com/mivishvajeet/BharatMarg',
    year: '2026',
    primaryLanguage: 'Python',
    technologies: ['Python', 'FastAPI', 'React', 'TypeScript', 'PostgreSQL', 'PostGIS', 'MapLibre'],
    readTime: '4 min read',
    stats: [
      { value: '6', label: 'Transport modes' },
      { value: '36', label: 'States & UTs' },
      { value: 'PostGIS', label: 'Spatial backbone' },
    ],
    figureCaption: 'Fig. 01 — Multi-modal ingestion and provenance flow from public directories to the interactive atlas.',
    aboutHeading: 'Why we built BharatMarg',
    aboutParagraphs: [
      'Public transport data across India is fragmented across state road transport corporations, rail zone documents, metro expansion PDFs, and administrative census directories. A single map rarely connects where places actually sit with how connectivity is documented.',
      'BharatMarg is built as an evidence-first public discovery and research atlas. Instead of claiming live coverage where none exists, every record distinguishes between source-imported, estimated, incomplete, and independently verified entries.',
    ],
    whatWeBuilt: [
      {
        title: 'Explore India Map',
        detail:
          'Interactive MapLibre canvas with light/dark basemaps, place search, mode filters, state-to-village hierarchy navigation, viewport-based facility loading, and a contextual detail drawer.',
      },
      {
        title: 'National Government Bus Atlas',
        detail:
          '36 State/UT research tracker, government bus-organisation catalogue, MoRTH SRTU fleet history, and an indexed GTFS feed register with searchable tables.',
      },
      {
        title: 'Rail & India Metro Atlases',
        detail:
          'Rail corridor map layer with electrification and signalling provenance, plus a 3D-capable Metro network explorer with line selector, station search, timeline, and expansion notes.',
      },
      {
        title: 'District Access & Sources Registry',
        detail:
          'District-level coverage and village access analysis with CSV exports, paired with a live source registry tracking discovered, downloaded, reviewed, and loaded stages.',
      },
    ],
    decisions: [
      {
        title: 'Evidence tags over completeness theatre',
        detail:
          'Rather than hiding gaps or silently interpolating missing transit routes, every layer records whether it is imported, estimated, incomplete, or independently verified.',
      },
      {
        title: 'Viewport queries via PostGIS',
        detail:
          'Facility and hierarchy loading stay scoped to the visible map bounds behind FastAPI, keeping national-scale navigation responsive without bundling massive GeoJSON payloads.',
      },
    ],
    highlights: [
      'Evidence-aware schema separating raw imports from verified records',
      'Full-stack PostGIS spatial querying behind FastAPI',
      'Multi-modal coverage across Bus, Rail, Metro, Roads, Air, and Water',
    ],
    fallbackLanguages: [
      { name: 'Python', bytes: 536503, percent: 65 },
      { name: 'TypeScript', bytes: 286360, percent: 34 },
      { name: 'CSS', bytes: 3713, percent: 1 },
    ],
    pushedAt: '2026-12-19T08:44:17Z',
    stars: 1,
    forks: 0,
  },
  {
    slug: 'nanded-health',
    index: '02',
    title: 'Nanded Health',
    nativeTitle: 'नांदेड आरोग्य नकाशा',
    tagline: 'Evidence-backed public-health atlas for Nanded district',
    summary:
      'Reconciles 6,386 core public-health records (plus 285 WASH/One Health context points, 93 provisional NFHS-6 rows, and 54 historical HMIS indicators) across all 16 talukas and 1,588 revenue villages of Nanded district.',
    repo: 'Nanded-Health',
    githubUrl: 'https://github.com/mivishvajeet/Nanded-Health',
    year: '2026',
    primaryLanguage: 'TypeScript',
    technologies: ['TypeScript', 'React 19', 'Vite', 'MapLibre GL', 'Recharts', 'Python', 'DuckDB', 'Vitest'],
    readTime: '6 min read',
    stats: [
      { value: '6,386', label: 'Core records (+432 ext.)' },
      { value: '114', label: 'Catalogued sources' },
      { value: '60', label: 'IDSP bulletins (2010–26)' },
    ],
    figureCaption:
      'Fig. 02 — Proportional record breakdown and verification pipeline across 114 sources and 24 datasets.',
    aboutHeading: 'What Nanded Health is all about',
    aboutParagraphs: [
      'Citizens, students, researchers, journalists, and public-health teams trying to examine district health rely on scattered government directories, scanned PDF outbreak bulletins, Census tables, RTI budget manuals, and household surveys.',
      'Nanded Health Atlas reconciles 114 primary, mirror, and peer-reviewed sources across 24 datasets onto one traceable hierarchy covering Nanded’s 3,361,292 residents across 16 talukas (LGD 4095–4110) and 1,588 revenue villages—in both English and Marathi, paper-light and night-atlas themes.',
    ],
    whatWeBuilt: [
      {
        title: 'Reconciled 6,386 Core + 432 Extended Records',
        detail:
          'Unified 1,588 lazy-loaded revenue villages, 508 mapped healthcare facilities (345 cross-verified, 116 cross-repaired, and 85 quarantined rather than guessed), 4,121 verified ICDS Anganwadis, 104 NFHS-5 indicators, 5 mapped medical colleges, and 60 IDSP bulletins—expanded with 285 DuckDB-clipped WASH/waste/veterinary/tribal-school points, 93 provisional NFHS-6 rows, and 54 historical HMIS FY 2017–19 rows.',
      },
      {
        title: '10-Page Editorial & MapLibre GL JS Atlas',
        detail:
          'Hash-routed 10-page platform featuring an archival landing page (live 6,386 odometer and FIG. 01 real-coordinate point cloud), keyless OpenFreeMap vector styles with Esri fallback, 11 custom HiDPI SVG healthcare icons, lazy per-taluka village & Anganwadi chunks, dashed repair arcs, and a sortable 16-taluka register with CSV export.',
      },
      {
        title: '17-Year IDSP Scan, NFHS-6 Shifts, RHS & GMC RTI',
        detail:
          'Scanned 817 of 820 weekly IDSP PDFs (99.6%) into 60 verified bulletins (2010–2026; 2,020 clinical cases vs. 411 lab samples strictly separated), paired with provisional NFHS-6 (2023–24) comparisons, 74 4-round Maharashtra/India series (NFHS-3 → 6), transcribed MoHFW RHS 2022–23 tables, GMC Nanded’s 2026–31 Form 26G Blood Centre licence & Marathi RTI budget (2210 2481), and 10 verified PubMed PMIDs.',
      },
      {
        title: 'Automated Quality Gate (34/34 Vitest & Validator)',
        detail:
          'Verified geometry containment, coordinate bounds, privacy omissions, and catalog invariants across all 114 sources and 24 datasets using validate_data_catalog.py and 10 Vitest suites (34 passing assertions) alongside GitHub Pages deployment CI.',
      },
    ],
    decisions: [
      {
        title: 'Quarantine uncertain pins & resolve real homonyms instead of guessing',
        detail:
          '48 foreign-district Anganwadis were excluded and 85 ambiguous facilities quarantined rather than misplaced, while 116 coordinates were cross-repaired (PHC Umaribazar ~84.7 km, Chikhali Bk ~27 km), a 3-way Elegaon homonym was disambiguated (MH/NAN/2025/33/1525), and an officially mislabeled Shahdol (MP) IDSP bulletin (MH/NAN/2025/27/1208) was excluded.',
      },
      {
        title: 'Separate lab positives from cases & preserve conflicts verbatim',
        detail:
          'Strict evidence rules keep missing cells null rather than zero, never merge serum positives with clinical cases (e.g., Islapur 2026: 13 positive Hepatitis A sera vs. 12 cases), fix 5 inverted NFHS-5 polarities, and surface raw discrepancies verbatim (#7 insurance 18.8% vs. 15.7%, GMC ~750 vs. ~1,080 beds).',
      },
    ],
    highlights: [
      '114 catalogued sources across 24 datasets (incl. 10 PubMed PMIDs, MoHFW RHS 2022–23 & 2026 NHM CHO vacancies)',
      'Audited geocoding: 116 facilities repaired, 85 quarantined, 48 foreign-district Anganwadis excluded',
      '10-page bilingual English & Marathi atlas with paper-light and night-atlas themes',
      'Zero paid map keys—powered by OpenFreeMap vector tiles with Esri fallback',
    ],
    fallbackLanguages: [
      { name: 'TypeScript', bytes: 384442, percent: 71 },
      { name: 'CSS', bytes: 140739, percent: 26 },
      { name: 'Python', bytes: 16136, percent: 3 },
    ],
    pushedAt: '2026-12-23T19:32:47Z',
    stars: 0,
    forks: 0,
  },
  {
    slug: 'airlytics',
    index: '03',
    title: 'Airlytics',
    tagline: 'Free, local-first real-time flight telemetry & analytics',
    summary:
      'Turns live ADS-B flight positions from the OpenSky Network into structured streaming analytics using Kafka, PySpark Structured Streaming, Parquet, dbt Core, DuckDB, and Streamlit.',
    repo: 'Airlytics',
    githubUrl: 'https://github.com/mivishvajeet/Airlytics',
    year: '2026',
    primaryLanguage: 'Python',
    technologies: ['Python', 'Apache Kafka', 'PySpark', 'dbt Core', 'DuckDB', 'Parquet', 'Docker'],
    readTime: '4 min read',
    stats: [
      { value: '$0', label: 'Cloud infrastructure' },
      { value: '15 min', label: 'Session windows' },
      { value: '5', label: 'Pipeline stages' },
    ],
    figureCaption: 'Fig. 03 — Local-first medallion streaming architecture running entirely via Docker Compose.',
    aboutHeading: 'What Airlytics solves',
    aboutParagraphs: [
      'Live aviation transponder feeds are noisy, high-frequency, and tough to compare across time intervals without durable ingestion, deduplication, and clean analytical modeling.',
      'Airlytics is designed to run entirely on a developer machine with $0 cloud infrastructure—turning public OpenSky Network state vectors into replayable streaming pipelines and analytical marts using free, open-source software.',
    ],
    whatWeBuilt: [
      {
        title: 'OpenSky Poller & Snapshot Comparator',
        detail:
          'Python ingestion service polling OpenSky REST endpoints, normalizing and validating pings, maintaining a local SQLite ICAO24 state store, and emitting newly_observed, reappeared, and no_longer_observed events.',
      },
      {
        title: 'Kafka (KRaft) & PySpark Streaming',
        detail:
          'Durable local Kafka buffer feeding PySpark Structured Streaming jobs that handle event-time watermarks, deduplication, bronze flight pings, and 15-minute silver aircraft sessions written to Parquet.',
      },
      {
        title: 'dbt Core & DuckDB Analytical Marts',
        detail:
          'Local DuckDB warehouse transformed with dbt Core staging models, analytical marts, and automated data quality tests—requiring zero paid cloud services.',
      },
      {
        title: 'Streamlit Analytics Dashboard',
        detail:
          'Interactive local dashboard exploring live aircraft activity, altitude distributions, route patterns, and snapshot changes.',
      },
    ],
    decisions: [
      {
        title: 'Consecutive-miss thresholds for state drops',
        detail:
          'Transient ADS-B dropouts are common. Tracking ICAO24 state locally in SQLite prevents single missed polls from triggering noisy disappearance and reappearance events.',
      },
      {
        title: 'Kafka KRaft + DuckDB for zero-cost reproducibility',
        detail:
          'Avoiding ZooKeeper and cloud warehouses lets anyone spin up the full streaming-to-mart lifecycle on a single laptop.',
      },
    ],
    highlights: [
      '$0 infrastructure rule—runs completely locally via Docker Compose',
      'Dead-letter validation and consecutive-miss thresholds avoid false drops',
      'Clean bronze → silver → dbt mart medallion architecture',
    ],
    fallbackLanguages: [
      { name: 'Python', bytes: 186628, percent: 69 },
      { name: 'HTML', bytes: 47845, percent: 18 },
      { name: 'HCL', bytes: 33854, percent: 12 },
      { name: 'Dockerfile', bytes: 1679, percent: 1 },
    ],
    pushedAt: '2026-12-01T16:59:51Z',
    stars: 0,
    forks: 0,
  },
  {
    slug: 'akath-publications',
    index: '04',
    title: 'Akath Publications',
    nativeTitle: 'अकथ प्रकाशन',
    tagline: 'Independent Marathi literary publishing house & bookstore',
    summary:
      'A unified bilingual platform uniting Akath Prakashan’s website, book catalogue, server-calculated checkout, reader library, Vachankatta essays, author portal, and publishing CMS.',
    repo: 'akath-prakashan',
    githubUrl: 'https://github.com/mivishvajeet/akath-prakashan',
    liveUrl: 'https://akathpublication.arthsankalp.com/',
    year: '2026',
    primaryLanguage: 'TypeScript',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Express', 'Firebase', 'Vite'],
    readTime: '4 min read',
    stats: [
      { value: '8', label: 'Core modules' },
      { value: '2', label: 'Languages (MR / EN)' },
      { value: '2', label: 'Hosting runtimes' },
    ],
    figureCaption: 'Fig. 04 — Unified publishing flow connecting authors, editorial CMS, storefront, and readers.',
    aboutHeading: 'About Akath Prakashan',
    aboutParagraphs: [
      'Rooted in Nanded and Pune, Akath Prakashan is an independent Marathi literary publishing house built to bring thoughtful books, distinctive voices, and long-form conversations closer to readers.',
      'Instead of splitting the catalogue, essays, reader accounts, and author submissions across separate tools and social posts, this platform brings every publishing workflow into one calm, Devanagari-first web application.',
    ],
    whatWeBuilt: [
      {
        title: 'Book Catalogue & Storefront',
        detail:
          'Browse published titles, inspect rich book detail pages, search the catalogue, manage a cart with server-calculated quotes, and step through checkout and order tracking.',
      },
      {
        title: 'Vachankatta (वाचनकट्टा) & Reader Space',
        detail:
          'Editorial articles, reading lists, and first-page excerpts paired with reader reactions, accounts, wishlists, reviews, and saved addresses.',
      },
      {
        title: 'Author Workspace & CMS',
        detail:
          'Dedicated author portal for manuscript submission and resubmission, alongside an administrative CMS covering books, authors, excerpts, promotions, orders, and audit logs.',
      },
      {
        title: 'Dual Express & Static Hosting Architecture',
        detail:
          'Supports both an Express API runtime (using local snapshot persistence alongside Firebase Auth/Firestore integration) and a lightweight GitHub Pages static adapter for resilient deployment.',
      },
    ],
    decisions: [
      {
        title: 'Server-calculated checkout quotes',
        detail:
          'Cart totals and promotions are computed server-side rather than trusting client state, protecting pricing integrity across orders.',
      },
      {
        title: 'Devanagari-first bilingual typography',
        detail:
          'Line heights, spacing, and reading widths were tuned for Marathi script alongside English rather than treating Devanagari as a fallback font.',
      },
    ],
    highlights: [
      'Bilingual Marathi & English reading-first editorial interface',
      'End-to-end publishing house workflows from manuscript to storefront',
      'Installable responsive web experience with clean Devanagari typography',
    ],
    fallbackLanguages: [
      { name: 'TypeScript', bytes: 2320842, percent: 94 },
      { name: 'CSS', bytes: 85783, percent: 3 },
      { name: 'JavaScript', bytes: 56475, percent: 2 },
      { name: 'HTML', bytes: 9594, percent: 1 },
    ],
    pushedAt: '2026-12-15T16:15:53Z',
    stars: 0,
    forks: 0,
  },
];

export const TOP_PROJECT_SLUGS: ReadonlySet<string> = new Set(
  TOP_PROJECTS.map((p) => p.slug)
);

export function formatRepoDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d);
}
