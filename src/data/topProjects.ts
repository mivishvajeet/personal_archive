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
  | 'lokdarpan'
  | 'nanded-health'
  | 'airlytics';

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
    slug: 'lokdarpan',
    index: '02',
    title: 'LokDarpan',
    nativeTitle: 'लोकदर्पण',
    tagline: 'Mirror of Maharashtra’s Democracy — Electoral & Cabinet Observatory (1960–2026)',
    summary:
      'Brings six decades of Maharashtra’s assembly elections (1962–2026), delimitation-honest pre- and post-2008 constituency maps, 66 years of cabinets, and cooperative political economy into one reproducible research observatory.',
    repo: 'LokDarpan',
    githubUrl: 'https://github.com/mivishvajeet/LokDarpan',
    year: '2026',
    primaryLanguage: 'TypeScript',
    technologies: ['Python', 'TypeScript', 'React', 'MapLibre GL', 'Recharts', 'D3', 'SQLite'],
    readTime: '6 min read',
    stats: [
      { value: '66 yrs', label: 'Cabinets (1960–2026)' },
      { value: '288', label: 'Assembly constituencies' },
      { value: '14 + 87', label: 'Elections & by-polls' },
    ],
    figureCaption:
      'Fig. 02 — Six decades of ECI electoral cycles, dual-era delimitation boundaries, cabinets, and political economy unified under strict provenance.',
    aboutHeading: 'Why we built LokDarpan',
    aboutParagraphs: [
      'Most election websites are built for election night: a bright map, a seat tally, and a winner’s photo. Forty-eight hours later the cycle moves on, and the historical record scatters back across disconnected ECI PDFs, academic CSV archives, pre- and post-2008 shapefiles, cooperative commission tables, and affidavit pages.',
      'LokDarpan brings six decades of Maharashtra’s public record into one open, reproducible, non-partisan research observatory so researchers, journalists, students, and citizens can inspect any constituency, trace party splits, review 66 years of cabinets, and verify every figure’s upstream source in seconds.',
    ],
    whatWeBuilt: [
      {
        title: '14 Assembly Elections & 87 By-Elections (1962–2026)',
        detail:
          'Unified historical returns across all 288 constituencies alongside audited pre-2008 (TCPD) and post-2008 (DataMeet) polygons, an interactive equal-area cartogram toggle, and a synchronized Comparison Studio.',
      },
      {
        title: '66 Years of Cabinets & Incumbency Models',
        detail:
          'Catalogued 29 historical ministries (1960–2014, 923 entries), 4 modern ministries (2014–2026), and 36 CM/President’s Rule terms alongside 7 TCPD pid-linked incumbency cycles (OOT AUC=0.798) and 2019→2024 candidate continuity matching.',
      },
      {
        title: 'Political Economy, Caste Surveys & 1972 Forensic Audit',
        detail:
          'Integrated 252 cooperative sugar mills, Census 2011 district aggregates, 745 ADR/MyNeta winner affidavits, CSDS–Lokniti survey headlines, and a forensic audit restoring 23 verified women winners from the 1972 ECI StatReport PDF.',
      },
      {
        title: 'Reproducible Pipeline & Editorial Observatory UI',
        detail:
          'Backed by a Python ingestion and spatial-QA pipeline (42 automated data-integrity tests) feeding a React, TypeScript, MapLibre GL, Recharts, and D3 web portal with full source attribution.',
      },
    ],
    decisions: [
      {
        title: 'Strict delimitation boundary honesty (pre- vs. post-2008)',
        detail:
          'Pre-2008 (1978–2004) and post-2008 (2009+) polygons never mix, and zero seat-level swing metrics are fabricated across the 2008 delimitation break.',
      },
      {
        title: 'Zero fabrication & clear separation of evidence types',
        detail:
          'Missing values stay NULL and render as Not available rather than zero, while official ECI counts, CSDS–Lokniti surveys, ADR declarations, and derived statistics remain visually distinct.',
      },
    ],
    highlights: [
      'Zero fabrication: missing data remains explicitly NULL with full upstream provenance links',
      '42 automated Python geometry & data-integrity QA tests alongside frontend runtime tests',
      'Synchronized multi-cycle comparison studio and equal-area cartogram views across 35 districts',
    ],
    fallbackLanguages: [
      { name: 'HTML', bytes: 1139652, percent: 40 },
      { name: 'TypeScript', bytes: 784149, percent: 28 },
      { name: 'JavaScript', bytes: 516874, percent: 18 },
      { name: 'Python', bytes: 371448, percent: 13 },
      { name: 'CSS', bytes: 4676, percent: 1 },
    ],
    pushedAt: '2026-12-27T14:15:59Z',
    stars: 0,
    forks: 0,
  },
  {
    slug: 'nanded-health',
    index: '03',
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
      'Fig. 03 — Proportional record breakdown and verification pipeline across 114 sources and 24 datasets.',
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
    index: '04',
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
    figureCaption: 'Fig. 04 — Local-first medallion streaming architecture running entirely via Docker Compose.',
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
