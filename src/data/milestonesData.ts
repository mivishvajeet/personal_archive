import { PORTFOLIO_CONFIG } from './portfolioData';
import { TOP_PROJECTS, TopProjectSlug } from './topProjects';

export interface CareerMilestone {
  id: string;
  index: string;
  title: string;
  nativeTitle?: string;
  discipline: string;
  period: string;
  focus: string;
  summary: string;
  highlights: string[];
  stack: string[];
  projectSlug?: TopProjectSlug;
  repoUrl: string;
}

/**
 * Verified project and learning milestones derived directly from Vishvajeet's
 * public repositories—zero fabricated employers, job titles, or employment dates.
 */
export const CAREER_MILESTONES: CareerMilestone[] = [
  {
    id: 'bharatmarg',
    index: '01',
    title: 'BharatMarg',
    nativeTitle: 'भारतमार्ग',
    discipline: 'Civic GIS & Infrastructure Atlas',
    period: 'Active · 2026',
    focus: 'Multi-modal Indian transport geography',
    summary:
      'Building a map-first discovery atlas connecting Bus, Rail, Metro, Roads, Air, and Water data across 36 States and UTs with strict evidence tags on every record.',
    highlights: [
      'Designed viewport-scoped spatial queries behind FastAPI and PostGIS so national layers stay responsive.',
      'Built a live source registry tracking discovered, downloaded, reviewed, and loaded stages instead of claiming fake coverage.',
      'Created dedicated atlases for government bus SRTUs, electrified rail corridors, and India’s metro networks.',
    ],
    stack: ['Python', 'FastAPI', 'PostGIS', 'MapLibre', 'TypeScript'],
    projectSlug: 'bharatmarg',
    repoUrl: 'https://github.com/mivishvajeet/BharatMarg',
  },
  {
    id: 'lokdarpan',
    index: '02',
    title: 'LokDarpan',
    nativeTitle: 'लोकदर्पण',
    discipline: 'Political Economy Observatory',
    period: 'Active · 2026',
    focus: 'Six decades of Maharashtra public records',
    summary:
      'Unifying 14 Assembly elections, 87 by-elections, 66 years of cabinets, and cooperative political economy data into one reproducible non-partisan observatory.',
    highlights: [
      'Enforced strict pre- vs. post-2008 delimitation boundary honesty—never fabricating seat swings across the break.',
      'Ran a forensic audit restoring 23 verified women winners from the 1972 ECI statistical report PDF.',
      'Backed the React, MapLibre GL, and D3 portal with 42 automated Python data-integrity and geometry QA checks.',
    ],
    stack: ['Python', 'TypeScript', 'MapLibre GL', 'D3', 'SQLite'],
    projectSlug: 'lokdarpan',
    repoUrl: 'https://github.com/mivishvajeet/LokDarpan',
  },
  {
    id: 'nanded-health',
    index: '03',
    title: 'Nanded Health Atlas',
    nativeTitle: 'नांदेड आरोग्य नकाशा',
    discipline: 'Public Health Data & Cartography',
    period: 'Built · 2026',
    focus: 'District-level evidence verification',
    summary:
      'Reconciled 6,386 core public-health records across 16 talukas and 1,588 revenue villages in Nanded from 114 catalogued primary, mirror, and peer-reviewed sources.',
    highlights: [
      'Cross-repaired 116 misplaced facility coordinates and quarantined 85 ambiguous records rather than guessing.',
      'Digitised 17 years of weekly IDSP outbreak bulletins (60 verified bulletins, 2010–2026) separating clinical cases from lab positives.',
      'Shipped a bilingual English and Marathi 10-page atlas with 34 passing Vitest integrity assertions.',
    ],
    stack: ['TypeScript', 'React 19', 'MapLibre GL', 'DuckDB', 'Vitest'],
    projectSlug: 'nanded-health',
    repoUrl: 'https://github.com/mivishvajeet/Nanded-Health',
  },
  {
    id: 'airlytics',
    index: '04',
    title: 'Airlytics',
    discipline: 'Streaming Data Engineering',
    period: 'Built · 2026',
    focus: 'Local-first ADS-B flight telemetry',
    summary:
      'Engineered a zero-cloud-cost streaming medallion pipeline turning public OpenSky Network flight vectors into replayable 15-minute aircraft sessions and analytical marts.',
    highlights: [
      'Buffered live ADS-B pings through Kafka (KRaft) into PySpark Structured Streaming with event-time watermarks.',
      'Added SQLite ICAO24 state tracking with consecutive-miss thresholds to avoid noisy false disappearance events.',
      'Modelled silver Parquet sessions into DuckDB analytical marts tested with dbt Core inside Docker Compose.',
    ],
    stack: ['Python', 'Apache Kafka', 'PySpark', 'dbt Core', 'DuckDB'],
    projectSlug: 'airlytics',
    repoUrl: 'https://github.com/mivishvajeet/Airlytics',
  },
  {
    id: 'data-reliability',
    index: '05',
    title: 'CommerceGuard & State Finance',
    discipline: 'Data Reliability & Applied AI',
    period: 'Systems · 2026',
    focus: 'Reconciliation pipelines & grounded exploration',
    summary:
      'Two focused backend explorations tackling financial settlement drift in e-commerce logs and natural-language querying over fragmented Indian state fiscal reports.',
    highlights: [
      'CommerceGuard automates end-of-day order-to-payment reconciliation via AWS S3, Jenkins, and PostgreSQL SQL checks.',
      'India State Finance standardizes multi-year fiscal tables behind FastAPI with grounded RAG exploration.',
      'PerfRCA Agent correlates Prometheus metrics and Elasticsearch logs to isolate load-test latency bottlenecks.',
    ],
    stack: ['Python', 'SQL', 'PostgreSQL', 'FastAPI', 'AWS S3'],
    repoUrl: 'https://github.com/mivishvajeet/CommerceGuard',
  },
  {
    id: 'side-b',
    index: '06',
    title: 'Buildlog & Side B of Life',
    discipline: 'Product Craft & Digital Publishing',
    period: 'Ongoing · 2026',
    focus: 'Editorial interfaces and writing rooms',
    summary:
      'Designing calm personal software—chronological build logs, a live Letterboxd cinema room, a spinning vinyl crate, a 3D reading shelf, and essays on how I think.',
    highlights: [
      'Buildlog gives iterative experiments a lightweight home to log milestones without heavy project-management noise.',
      'Side B of Life brings engineering craft, Desi Hip-Hop, cinema essays, and reading notes under one quiet roof.',
      'Iterating constantly on typography, warm paper contrast, responsive motion, and honest zero-bloat web UX.',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Editorial UX'],
    repoUrl: 'https://github.com/mivishvajeet/side-b-of-life',
  },
];

export type TechCategory = 'All' | 'Flagship Atlases' | 'Data & AI' | 'Web & Craft';

export interface TechArchiveEntry {
  id: string;
  index: string;
  title: string;
  nativeTitle?: string;
  tagline: string;
  category: Exclude<TechCategory, 'All'>;
  flagship: boolean;
  year: string;
  primaryLanguage: string;
  summary: string;
  problemStatement: string;
  architecture: string;
  highlights: string[];
  technologies: string[];
  stats?: Array<{ value: string; label: string }>;
  githubUrl: string;
  liveUrl?: string;
  projectSlug?: TopProjectSlug;
  pushedAt?: string;
  stars?: number;
  forks?: number;
}

const FLAGSHIP_ENTRIES: TechArchiveEntry[] = TOP_PROJECTS.map((project) => ({
  id: project.slug,
  index: project.index,
  title: project.title,
  nativeTitle: project.nativeTitle,
  tagline: project.tagline,
  category: project.slug === 'airlytics' ? 'Data & AI' : 'Flagship Atlases',
  flagship: true,
  year: project.year,
  primaryLanguage: project.primaryLanguage,
  summary: project.summary,
  problemStatement: project.aboutParagraphs[0] ?? project.summary,
  architecture: project.aboutParagraphs[1] ?? project.summary,
  highlights: project.highlights,
  technologies: project.technologies,
  stats: project.stats,
  githubUrl: project.githubUrl,
  liveUrl: project.liveUrl,
  projectSlug: project.slug,
  pushedAt: project.pushedAt,
  stars: project.stars,
  forks: project.forks,
}));

const EXTRA_IDS = new Set(['buildlog', 'commerceguard', 'india-state-finance', 'perfrca-agent', 'side-b-of-life']);

const ADDITIONAL_ENTRIES: TechArchiveEntry[] = PORTFOLIO_CONFIG.projects
  .filter((p) => EXTRA_IDS.has(p.id))
  .map((project, idx) => {
    const category: Exclude<TechCategory, 'All'> =
      project.category === 'Product & Web' ? 'Web & Craft' : 'Data & AI';
    return {
      id: project.id,
      index: String(FLAGSHIP_ENTRIES.length + idx + 1).padStart(2, '0'),
      title: project.title,
      tagline: project.subtitle,
      category,
      flagship: false,
      year: project.year,
      primaryLanguage: project.technologies[0] ?? 'TypeScript',
      summary: project.description,
      problemStatement: project.problemStatement,
      architecture: project.technicalApproach,
      highlights: [project.highlight, project.objectiveNote],
      technologies: project.technologies,
      githubUrl: project.githubUrl ?? PORTFOLIO_CONFIG.personal.github,
      liveUrl: project.liveUrl,
    };
  });

export const TECH_ARCHIVE_ENTRIES: TechArchiveEntry[] = [
  ...FLAGSHIP_ENTRIES,
  ...ADDITIONAL_ENTRIES,
];

export const TECH_CATEGORIES: TechCategory[] = [
  'All',
  'Flagship Atlases',
  'Data & AI',
  'Web & Craft',
];
