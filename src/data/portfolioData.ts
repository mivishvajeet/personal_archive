export interface PipelineStep {
  label: string;
  sublabel: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  year: string;
  title: string;
  subtitle: string;
  category: 'Data Engineering' | 'Data Reliability' | 'Product & Web' | 'Analytics & AI';
  primary: boolean;
  flagship?: boolean;
  pipelineSteps?: PipelineStep[];
  description: string;
  problemStatement: string;
  technicalApproach: string;
  technologies: string[];
  highlight: string;
  objectiveNote: string;
  githubUrl?: string;
  liveUrl?: string;
}

export interface StackItem {
  name: string;
  level: 'hands-on' | 'exploring';
  detail: string;
}

export interface StackGroup {
  index: string;
  title: string;
  items: StackItem[];
}

export interface InterestItem {
  id: 'cinema' | 'music' | 'books' | 'philosophy' | 'football';
  index: string;
  emoji: string;
  title: string;
  kicker: string;
  description: string;
  detail: string;
  highlightsLabel?: string;
  highlights?: string[];
  actionLabel?: string;
  actionHref?: string;
  actionExternal?: boolean;
}

export type BookShelfGroup = 'Economics & History' | 'Literature' | 'Thought & Essays';

export interface ReadingShelfItem {
  id: string;
  title: string;
  nativeTitle?: string;
  author: string;
  shortAuthor: string;
  shelf: string;
  group: BookShelfGroup;
  note: string;
  keyIdeas: string[];
  coverUrl?: string;
  spineBg: string;
  spineText: string;
  bandColor: string;
  height: number;
  spineWidth: number;
}

export type BookmarkKind = 'youtube' | 'x' | 'article';

export interface FavoriteAlbum {
  id: string;
  title: string;
  artist: string;
  year: string;
  shelf: 'Hip-Hop' | 'Rock & Pop' | 'Indian & Marathi';
  bg: string;
  fg: string;
  accent?: string;
  itunesId?: number;
  searchQuery?: string;
  country?: 'US' | 'IN';
}

export interface BookmarkItem {
  id: string;
  title: string;
  source: string;
  category: string;
  description: string;
  url: string;
  kind: BookmarkKind;
}

export const PORTFOLIO_CONFIG = {
  personal: {
    name: 'Vishvajeet Dhawale',
    shortName: 'Vishvajeet',
    roleLine: 'Data & Software Engineering',
    headline: 'Jack of all trades, master of none',
    intro:
      'I work across data engineering, analytics, and software development—building practical pipelines, tools, and small web products from curiosity outward.',
    secondaryIntro:
      'Outside spreadsheets, queries, and code, this space collects the films, music, football, books, and unfinished thoughts I keep coming back to.',
    location: 'Nanded, India',
    statusNote: 'Building & exploring',
    email: 'mivishvajeet@hotmail.com',
    github: 'https://github.com/mivishvajeet',
    githubUsername: 'mivishvajeet',
    githubDisplay: '@mivishvajeet',
    linkedin: 'https://www.linkedin.com/in/mivishvajeet',
    linkedinDisplay: 'in/mivishvajeet',
    letterboxd: 'https://letterboxd.com/mivishvajeet/',
  },

  socials: [
    {
      id: 'github',
      label: 'GitHub',
      handle: '@mivishvajeet',
      href: 'https://github.com/mivishvajeet',
      external: true,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'in/mivishvajeet',
      href: 'https://www.linkedin.com/in/mivishvajeet',
      external: true,
    },
    {
      id: 'email',
      label: 'Email',
      handle: 'mivishvajeet@hotmail.com',
      href: 'mailto:mivishvajeet@hotmail.com',
      external: false,
    },
  ],

  projects: [
    {
      id: 'airlytics',
      index: '01',
      year: '2026',
      title: 'Airlytics',
      subtitle: 'Real-Time Flight Tracking & Airspace Analytics',
      category: 'Data Engineering',
      primary: true,
      flagship: true,
      pipelineSteps: [
        { label: 'OpenSky API', sublabel: 'Live ADS-B' },
        { label: 'Python Ingest', sublabel: 'Normalize' },
        { label: 'PostgreSQL', sublabel: 'Snapshots' },
        { label: 'Delta Queries', sublabel: 'Trajectories' },
      ],
      description:
        'Ingests live aircraft state vectors via the OpenSky API, stores structured snapshots in PostgreSQL, and surfaces movement, altitude, and airspace deltas across time intervals.',
      problemStatement:
        'Live aviation transponder feeds produce noisy, high-frequency state vectors that are difficult to compare across time intervals without structured snapshot storage and delta computation.',
      technicalApproach:
        'Built an automated Python ingestion service polling REST endpoints from the OpenSky Network API, normalizing state vectors into PostgreSQL tables, and computing state-to-state trajectory and altitude transitions.',
      technologies: ['Python', 'OpenSky API', 'PostgreSQL', 'REST APIs'],
      highlight:
        'Real-time aviation data ingestion, snapshot comparison, and aircraft movement analysis.',
      objectiveNote:
        'Architectural Scope: Multi-interval flight state comparison and repeatable telemetry ingestion.',
      githubUrl: 'https://github.com/mivishvajeet/Airlytics',
    },
    {
      id: 'buildlog',
      index: '02',
      year: '2026',
      title: 'Buildlog',
      subtitle: 'Project Tracking & Development Workflow Platform',
      category: 'Product & Web',
      primary: true,
      description:
        'A focused workspace for tracking builds, documenting engineering decisions, and keeping iterative development milestones structured in one place.',
      problemStatement:
        'Side projects and iterative engineering experiments often lose momentum when progress notes, tasks, and build decisions scatter across disconnected docs and chats.',
      technicalApproach:
        'Designed a clean chronological workflow interface pairing structured project entries with lightweight status updates so builders can log what shipped and what changed without heavy project management overhead.',
      technologies: ['React', 'Next.js', 'TypeScript', 'PostgreSQL'],
      highlight:
        'Lightweight milestone tracking and chronological build journaling for ongoing engineering work.',
      objectiveNote:
        'Architectural Scope: Minimal developer-first project logging built for daily clarity.',
      githubUrl: 'https://github.com/mivishvajeet/buildlog',
    },
    {
      id: 'lokdarpan',
      index: '03',
      year: '2026',
      title: 'LokDarpan',
      subtitle: 'Mirror of Maharashtra’s Democracy — Electoral & Cabinet Observatory (1960–2026)',
      category: 'Data Engineering',
      primary: true,
      description:
        'Unifies six decades of Maharashtra Assembly elections (1962–2026), audited pre/post-2008 constituency boundaries, 66 years of cabinets, and cooperative political economy in one reproducible observatory.',
      problemStatement:
        'Electoral returns, historical cabinets, delimitation-era shapefiles, and economic indicators scatter across disconnected PDFs and archives after every election cycle.',
      technicalApproach:
        'Built an automated Python ingestion and QA pipeline feeding a lazy-loaded React, TypeScript, MapLibre GL, and Recharts research portal with strict zero-fabrication provenance.',
      technologies: ['Python', 'TypeScript', 'React', 'MapLibre GL'],
      highlight:
        'Six decades of Maharashtra public records with strict delimitation honesty and upstream provenance.',
      objectiveNote:
        'Architectural Scope: Automated 42-test integrity pipeline paired with an editorial visual observatory.',
      githubUrl: 'https://github.com/mivishvajeet/LokDarpan',
    },
    {
      id: 'side-b-of-life',
      index: '04',
      year: '2026',
      title: 'Side B of Life',
      subtitle: 'A Little Offbeat — Personal Journal & Digital Space',
      category: 'Product & Web',
      primary: true,
      description:
        'Like the B-side of a record, collecting the films, music, football, books, and engineering craft that make a personal corner of the internet feel human.',
      problemStatement:
        'Most personal sites split a person into either a stiff corporate resume or a noisy social feed, leaving no calm home for both technical craft and personal curiosity.',
      technicalApproach:
        'Designed an editorial monochrome journal blending structured project documentation, a curated reading room, and ambient stippled artwork across light and dark themes.',
      technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Editorial UX'],
      highlight:
        'Text-first personal web space uniting engineering projects with cinema, music, football, and reading shelves.',
      objectiveNote:
        'Architectural Scope: Fast, accessible personal digital garden with zero bloat.',
      githubUrl: 'https://github.com/mivishvajeet/side-b-of-life',
    },
    {
      id: 'commerceguard',
      index: '05',
      year: '2026',
      title: 'CommerceGuard',
      subtitle: 'E-Commerce Data Quality & Payment Reconciliation',
      category: 'Data Reliability',
      primary: true,
      description:
        'Validates daily e-commerce transaction datasets, detects order-to-payment mismatches, and surfaces reconciliation anomalies automatically.',
      problemStatement:
        'High-volume e-commerce workflows frequently suffer from silent state drift between order management tables and payment gateway settlement logs, delaying financial reconciliation.',
      technicalApproach:
        'Engineered a scheduled reconciliation workflow orchestrated via Jenkins, staging daily settlement dumps in AWS S3 and executing rule-based SQL discrepancy checks in PostgreSQL.',
      technologies: ['Python', 'SQL', 'PostgreSQL', 'AWS S3', 'Jenkins'],
      highlight:
        'Automated end-of-day reconciliation, anomaly detection, and actionable discrepancy alerts.',
      objectiveNote:
        'Architectural Scope: Automated settlement verification replacing manual spreadsheet audits.',
      githubUrl: 'https://github.com/mivishvajeet/CommerceGuard',
    },
    {
      id: 'india-state-finance',
      index: '06',
      year: '2026',
      title: 'India State Finance Intelligence Platform',
      subtitle: 'Public Fiscal Data Engineering & Conversational Analytics',
      category: 'Analytics & AI',
      primary: false,
      description:
        'Transforms fragmented public state financial datasets into structured relational tables with grounded natural-language exploration.',
      problemStatement:
        'Publicly released state fiscal documents and budget allocations are fragmented across semi-structured reports, making cross-state longitudinal comparisons tedious for researchers and analysts.',
      technicalApproach:
        'Designed a structured ETL workflow to standardize multi-year fiscal indicators into PostgreSQL, exposed via a FastAPI backend integrated with grounded retrieval for natural-language exploration.',
      technologies: ['Python', 'FastAPI', 'PostgreSQL', 'RAG', 'LLMs'],
      highlight:
        'Financial data analysis, structured data ingestion, and grounded exploratory querying.',
      objectiveNote:
        'Architectural Scope: Unified relational schema for public fiscal datasets paired with grounded natural-language exploration.',
      githubUrl: 'https://github.com/mivishvajeet/indias_finance',
    },
    {
      id: 'perfrca-agent',
      index: '07',
      year: '2026',
      title: 'PerfRCA Agent',
      subtitle: 'AI-Assisted Performance Root Cause Analysis',
      category: 'Analytics & AI',
      primary: false,
      description:
        'Correlates load-test telemetry across Prometheus and Elasticsearch to surface anomalies and draft structured bottleneck investigation briefs.',
      problemStatement:
        'During load and stress testing of distributed web applications, correlating latency spikes across Prometheus metrics, Grafana panels, and Elasticsearch logs requires time-consuming manual triage.',
      technicalApproach:
        'Developed a diagnostic workflow that ingests time-series telemetry from Prometheus and log traces from Elasticsearch, isolates statistical anomalies, and synthesizes structured root-cause investigation briefs.',
      technologies: ['Python', 'Grafana', 'Prometheus', 'Elasticsearch', 'LLMs'],
      highlight:
        'Automated performance investigation and actionable root-cause summaries.',
      objectiveNote:
        'Architectural Scope: Accelerate post-test bottleneck isolation across time-series metrics and application logs.',
      githubUrl: 'https://github.com/mivishvajeet/perfRCA',
    },
  ] as ProjectItem[],

  stack: [
    {
      index: '01',
      title: 'Programming & Querying',
      items: [
        { name: 'Python', level: 'hands-on', detail: 'Primary language for ETL pipelines, data modeling, FastAPI backends, automation scripts, and analytical notebooks.' },
        { name: 'SQL', level: 'hands-on', detail: 'Window functions, CTEs, query tuning, reconciliation checks, and dimensional warehouse transforms.' },
        { name: 'PostgreSQL', level: 'hands-on', detail: 'Relational schema design, indexing, migrations, and structured analytics storage.' },
        { name: 'JavaScript', level: 'hands-on', detail: 'TypeScript-first React interfaces, interactive visual essays, and Express API glue.' },
      ],
    },
    {
      index: '02',
      title: 'Data Engineering & Analytics',
      items: [
        { name: 'Apache Spark', level: 'hands-on', detail: 'Partition-aware batch processing, join optimization, and large-scale tabular transformations.' },
        { name: 'PySpark', level: 'hands-on', detail: 'Writing maintainable distributed ingestion, deduplication, and validation jobs in Python.' },
        { name: 'dbt', level: 'hands-on', detail: 'Modular staging-to-marts SQL models, schema tests, documentation, and lineage tracking.' },
        { name: 'BigQuery', level: 'hands-on', detail: 'Partitioned and clustered cloud warehouse tables, scheduled queries, and cost-aware SQL.' },
        { name: 'Databricks', level: 'hands-on', detail: 'Lakehouse notebooks, Delta tables, and orchestrated batch workflows.' },
        { name: 'Kafka', level: 'exploring', detail: 'Event streaming concepts, topic partitioning, and real-time ingestion architectures.' },
        { name: 'Apache Beam', level: 'exploring', detail: 'Unified batch and streaming pipeline graphs targeting managed runners.' },
        { name: 'Dataflow', level: 'exploring', detail: 'Serverless execution and autoscaling for Apache Beam pipelines on GCP.' },
      ],
    },
    {
      index: '03',
      title: 'Cloud & Infrastructure',
      items: [
        { name: 'Google Cloud', level: 'hands-on', detail: 'BigQuery, Cloud Storage, IAM basics, and deploying lightweight data and web services.' },
        { name: 'AWS', level: 'hands-on', detail: 'S3 object storage, EC2/compute fundamentals, and data lake layout conventions.' },
        { name: 'Docker', level: 'hands-on', detail: 'Reproducible local dev environments, multi-stage builds, and containerized workers.' },
        { name: 'GitHub Actions', level: 'hands-on', detail: 'Automated linting, builds, deployments, and scheduled repository data checks.' },
        { name: 'Terraform', level: 'exploring', detail: 'Declarative cloud provisioning and repeatable infrastructure state management.' },
      ],
    },
    {
      index: '04',
      title: 'Workflow & AI',
      items: [
        { name: 'OpenCode', level: 'hands-on', detail: 'Terminal-native agentic coding workflows for refactoring, debugging, and rapid prototyping.' },
        { name: 'AI Studio', level: 'hands-on', detail: 'Prompt design, structured evaluation, and interactive prototype iteration.' },
        { name: 'Claude', level: 'hands-on', detail: 'Long-context code reading, architecture critique, and technical writing assistance.' },
        { name: 'Codex', level: 'hands-on', detail: 'Focused code generation, test scaffolding, and targeted PR review.' },
        { name: 'FastAPI', level: 'hands-on', detail: 'Typed async Python APIs with clean Pydantic validation and auto-generated OpenAPI docs.' },
        { name: 'React', level: 'hands-on', detail: 'Component-driven UI engineering, smooth motion, accessibility, and editorial layouts.' },
        { name: 'Next.js', level: 'exploring', detail: 'App Router patterns, server rendering, and hybrid static-dynamic web apps.' },
        { name: 'RAG', level: 'hands-on', detail: 'Document chunking, embeddings, hybrid retrieval, and grounded citation workflows.' },
      ],
    },
  ] as StackGroup[],

  currentlyBuilding: {
    label: 'Currently Building',
    items: [
      {
        id: 'bharatmarg',
        title: 'BharatMarg (भारतमार्ग)',
        role: 'India’s Public Transport Atlas · Python & GIS',
        description:
          'A nationwide, map-first public transport discovery and infrastructure intelligence platform connecting Indian administrative geography across Bus, Rail, Metro, Air, and Water.',
        url: 'https://github.com/mivishvajeet/BharatMarg',
      },
      {
        id: 'lokdarpan',
        title: 'LokDarpan (लोकदर्पण)',
        role: 'Maharashtra Electoral & Cabinet Observatory · Python & GIS',
        description:
          'An open, non-partisan political-economy observatory mapping six decades of Maharashtra elections, delimitation boundaries, cabinets, and sugar cooperatives.',
        url: 'https://github.com/mivishvajeet/LokDarpan',
      },
    ],
  },

  about: {
    heading: 'Hello, internet.',
    introLine: "I'm Vishvajeet.",
    leadParagraphs: [
      'I think too much, feel deeply, and follow curiosity down unexpected roads.',
      'Drawn to films, music, football, books, long conversations—and discovering obsessions I never saw coming.',
    ],
    paragraphs: [
      'I get quietly attached to things: songs, scenes, cities, people, even whole chapters of life.',
      'Memory pulls me back more often than it probably should. Sometimes I replay a moment just to wonder how it looked from across the room.',
      'What fascinates me most is how people think. My favourite conversations begin with nothing at all and drift somewhere unexpectedly honest.',
      "I'm still figuring out most of it—and I suspect that's the whole point.",
      'Maybe that’s enlightenment enough: to know that there is no final resting place of the mind; no moment of smug clarity. Perhaps wisdom...is realizing how small I am, and unwise, and how far I have yet to go.',
    ],
    closingLine: 'And yes, chai is almost always a good idea.',
  },

  interests: [
    {
      id: 'cinema',
      index: '01',
      emoji: '🎞️',
      title: 'Cinema',
      kicker: 'Letterboxd',
      description: 'Unforgettable scenes, lingering soundtracks, and endings that stay.',
      detail:
        'Drawn to patient pacing, visual storytelling, and the way a single lingering frame or score cue can anchor an entire memory.',
      highlightsLabel: 'Drawn to',
      highlights: ['Patient storytelling', 'Lingering scores', 'World cinema', 'Late-night rewatches'],
      actionLabel: 'Letterboxd',
      actionHref: 'https://letterboxd.com/mivishvajeet/',
      actionExternal: true,
    },
    {
      id: 'music',
      index: '02',
      emoji: '🎧',
      title: 'Music',
      kicker: 'On Repeat',
      description: 'ngl music is really one of the best parts of being alive.',
    },
    {
      id: 'books',
      index: '03',
      emoji: '📖',
      title: 'Books',
      kicker: 'Reading Room',
      description: 'Literature, philosophy, essays, human behaviour, and Hindi classics.',
      detail:
        'Reading slowly, underlining passages that stop me mid-paragraph, and keeping a shelf of books that shifted how I look at ordinary days.',
      actionLabel: 'Open shelf',
      actionHref: '#folders',
      actionExternal: false,
    },
    {
      id: 'philosophy',
      index: '04',
      emoji: '🕯️',
      title: 'Philosophy',
      kicker: 'Stoicism & Perspective',
      description: 'Stoic reflections, human behaviour, and noticing ordinary days.',
      detail:
        'Returning often to attention, restraint, and wondering how the exact same afternoon felt from across the table.',
    },
    {
      id: 'football',
      index: '05',
      emoji: '⚽',
      title: 'Football',
      kicker: 'Tactics & Emotion',
      description: 'FC Barcelona, Lionel Messi, tactics, stats, and late Champions League nights.',
      detail:
        'Somewhere between appreciating passing triangles, underlying numbers, and completely abandoning objectivity during big nights.',
    },
  ] as InterestItem[],

  readingRoom: {
    heading: 'Reading Room',
    books: [
      {
        id: 'why-nations-fail',
        title: 'Why Nations Fail',
        author: 'Daron Acemoglu & James A. Robinson',
        shortAuthor: 'Acemoglu · Robinson',
        shelf: 'Political Economy',
        group: 'Economics & History',
        note: 'Why inclusive political and economic institutions—not geography or culture—determine whether nations prosper or stall.',
        keyIdeas: [
          'Inclusive vs. extractive institutions',
          'Critical junctures and historical drift',
          'Creative destruction and vested interests',
          'Why power centralization resists growth',
        ],
        coverUrl: '/covers/why-nations-fail.jpg',
        spineBg: '#1d2432',
        spineText: '#f4f2ed',
        bandColor: '#e09f3e',
        height: 224,
        spineWidth: 38,
      },
      {
        id: 'the-history-of-money',
        title: 'The History of Money',
        author: 'Jack Weatherford',
        shortAuthor: 'Weatherford',
        shelf: 'Economic History',
        group: 'Economics & History',
        note: 'From cocoa beans and minted coins to paper currency and digital ledgers—how money quietly rewired human civilization.',
        keyIdeas: [
          'From barter & shells to Lydia’s coinage',
          'Banking dynasties and the birth of credit',
          'Paper currency and sovereign trust',
          'Electronic money and borderless markets',
        ],
        coverUrl: '/covers/the-history-of-money.jpg',
        spineBg: '#eceae4',
        spineText: '#141414',
        bandColor: '#b45309',
        height: 214,
        spineWidth: 34,
      },
      {
        id: 'in-service-of-the-republic',
        title: 'In Service of the Republic',
        author: 'Vijay Kelkar & Ajay Shah',
        shortAuthor: 'Kelkar · Shah',
        shelf: 'Public Policy',
        group: 'Economics & History',
        note: 'A grounded, first-principles guide to how public policy, state capacity, and economic reform actually work in India.',
        keyIdeas: [
          'Market failure vs. government failure',
          'Building capable, accountable institutions',
          'Checks, balances, and regulatory craft',
          'Economic reform as patient statecraft',
        ],
        coverUrl: '/covers/in-service-of-the-republic.jpg',
        spineBg: '#1e3a34',
        spineText: '#f4f2ed',
        bandColor: '#d9a42b',
        height: 218,
        spineWidth: 34,
      },
      {
        id: 'religion-and-the-rise-of-capitalism',
        title: 'Religion and the Rise of Capitalism',
        author: 'R. H. Tawney',
        shortAuthor: 'Tawney',
        shelf: 'Economic History',
        group: 'Economics & History',
        note: 'Tracing how religious ethics, moral philosophy, and shifting ideas of virtue shaped the foundations of modern economic thought.',
        keyIdeas: [
          'Medieval moral limits on commerce',
          'Reformation thought and economic vocation',
          'From communal duty to market individualism',
          'How values quietly outlive their origins',
        ],
        coverUrl: '/covers/religion-and-the-rise-of-capitalism.jpg?v=2',
        spineBg: '#4a1d24',
        spineText: '#f5efe6',
        bandColor: '#d4a373',
        height: 216,
        spineWidth: 34,
      },
      {
        id: 'is-this-anything',
        title: 'Is This Anything?',
        author: 'Jerry Seinfeld',
        shortAuthor: 'Seinfeld',
        shelf: 'Comedy & Craft',
        group: 'Thought & Essays',
        note: 'Five decades of observational stand-up notes and the discipline behind noticing small absurdities.',
        keyIdeas: [
          'Relentless editing of every syllable',
          'Noticing ordinary friction as material',
          'Craft over fleeting inspiration',
        ],
        coverUrl: '/covers/is-this-anything.jpg',
        spineBg: '#1c1917',
        spineText: '#fafaf9',
        bandColor: '#f59e0b',
        height: 214,
        spineWidth: 34,
      },
      {
        id: 'norwegian-wood',
        title: 'Norwegian Wood',
        author: 'Haruki Murakami',
        shortAuthor: 'Murakami',
        shelf: 'Literature',
        group: 'Literature',
        note: 'Nostalgia, loss, quiet music, and the strange weight of growing up.',
        keyIdeas: [
          'Memory triggered by a single melody',
          'Quiet grief and coming of age in 1960s Tokyo',
          'Solitude, tenderness, and emotional honesty',
        ],
        coverUrl: '/covers/norwegian-wood.jpg?v=2',
        spineBg: '#8c1d24',
        spineText: '#f4f2ed',
        bandColor: '#f4f2ed',
        height: 208,
        spineWidth: 32,
      },
      {
        id: 'white-nights',
        title: 'White Nights',
        author: 'Fyodor Dostoevsky',
        shortAuthor: 'Dostoevsky',
        shelf: 'Literature',
        group: 'Literature',
        note: 'Four luminous nights in St. Petersburg—loneliness, longing, and an unforgettable daydreamer.',
        keyIdeas: [
          'A whole lifetime compressed into four nights',
          'The inner world of a lonely dreamer',
          'Bittersweet grace in unrequited love',
        ],
        coverUrl: '/covers/white-nights.jpg',
        spineBg: '#18181b',
        spineText: '#edece6',
        bandColor: '#94a3b8',
        height: 200,
        spineWidth: 28,
      },
      {
        id: 'the-black-swan',
        title: 'The Black Swan',
        author: 'Nassim Nicholas Taleb',
        shortAuthor: 'Taleb',
        shelf: 'Probability & Risk',
        group: 'Thought & Essays',
        note: 'On extreme uncertainty, narrative fallacies, and why rare events shape everything.',
        keyIdeas: [
          'Mediocristan vs. Extremistan',
          'The narrative fallacy and hindsight bias',
          'Robustness to rare, high-impact surprises',
        ],
        coverUrl: '/covers/the-black-swan.jpg',
        spineBg: '#232226',
        spineText: '#f4f2ed',
        bandColor: '#d21f2c',
        height: 222,
        spineWidth: 38,
      },
      {
        id: 'annihilation-of-caste',
        title: 'Annihilation of Caste',
        author: 'B. R. Ambedkar',
        shortAuthor: 'Ambedkar',
        shelf: 'Society & Thought',
        group: 'Thought & Essays',
        note: 'An essential, unflinching moral and intellectual critique of social hierarchy in India.',
        keyIdeas: [
          'Social reform as the bedrock of political freedom',
          'Liberty, equality, and fraternity as lived ethics',
          'Clarity of argument without compromise',
        ],
        coverUrl: '/covers/annihilation-of-caste.jpg',
        spineBg: '#1e3a5f',
        spineText: '#f4f2ed',
        bandColor: '#60a5fa',
        height: 210,
        spineWidth: 32,
      },
      {
        id: 'steal-like-an-artist',
        title: 'Steal Like an Artist',
        author: 'Austin Kleon',
        shortAuthor: 'Kleon',
        shelf: 'Creativity',
        group: 'Thought & Essays',
        note: 'Ten honest reminders on making things, borrowing influences, and keeping creative momentum.',
        keyIdeas: [
          'Every creative voice is a remix of influences',
          'Make the work you wish existed',
          'Keep side projects alive and playful',
        ],
        coverUrl: '/covers/steal-like-an-artist.jpg',
        spineBg: '#eceae4',
        spineText: '#141414',
        bandColor: '#141414',
        height: 202,
        spineWidth: 30,
      },
      {
        id: 'broken-republic',
        title: 'Broken Republic',
        author: 'Arundhati Roy',
        shortAuthor: 'Roy',
        shelf: 'Essays & Reportage',
        group: 'Thought & Essays',
        note: 'Three sharp essays looking straight into the fault lines of modern India.',
        keyIdeas: [
          'Long-form field reportage from the margins',
          'Development, displacement, and dissent',
          'Prose that refuses comfortable distance',
        ],
        coverUrl: '/covers/broken-republic.jpg',
        spineBg: '#373a40',
        spineText: '#f4f2ed',
        bandColor: '#c8372d',
        height: 212,
        spineWidth: 32,
      },
      {
        id: 'mans-search-for-meaning',
        title: "Man's Search for Meaning",
        author: 'Viktor E. Frankl',
        shortAuthor: 'Frankl',
        shelf: 'Human Behaviour',
        group: 'Thought & Essays',
        note: 'On finding purpose and inner freedom even when everything external is stripped away.',
        keyIdeas: [
          'The space between stimulus and response',
          'Meaning through work, love, and endurance',
          'Logotherapy and human resilience',
        ],
        coverUrl: '/covers/mans-search-for-meaning.jpg?v=2',
        spineBg: '#2e382e',
        spineText: '#f4f2ed',
        bandColor: '#c9a0b5',
        height: 206,
        spineWidth: 30,
      },
      {
        id: 'gunahon-ka-devta',
        title: 'Gunahon Ka Devta',
        nativeTitle: 'गुनाहों का देवता',
        author: 'Dharamvir Bharati',
        shortAuthor: 'Bharati',
        shelf: 'Hindi Literature',
        group: 'Literature',
        note: 'Chander, Sudha, Allahabad evenings, and one of Hindi literature’s most deeply felt classics.',
        keyIdeas: [
          'Devotion, restraint, and unspoken longing',
          'Old Allahabad afternoons and lyrical Hindi prose',
          'Why quiet sacrifice lingers longest',
        ],
        spineBg: '#6b1d1d',
        spineText: '#fef3c7',
        bandColor: '#e09f3e',
        height: 216,
        spineWidth: 34,
      },
      {
        id: 'the-courage-to-be-disliked',
        title: 'The Courage to Be Disliked',
        author: 'Ichiro Kishimi & Fumitake Koga',
        shortAuthor: 'Kishimi · Koga',
        shelf: 'Philosophy & Psychology',
        group: 'Thought & Essays',
        note: 'How to free yourself from the past and the need for approval—Adlerian psychology framed as a sharp, disarming dialogue.',
        keyIdeas: [
          'Teleology over trauma-driven excuses',
          'Separation of tasks in relationships',
          'Freedom begins with being willing to be disliked',
          'Living earnestly in the present moment',
        ],
        coverUrl: '/covers/the-courage-to-be-disliked.jpg?v=2',
        spineBg: '#1f4d43',
        spineText: '#f5f2ea',
        bandColor: '#d9a441',
        height: 212,
        spineWidth: 34,
      },
      {
        id: 'ghosts-dolly-alderton',
        title: 'Ghosts',
        author: 'Dolly Alderton',
        shortAuthor: 'Alderton',
        shelf: 'Contemporary Fiction',
        group: 'Literature',
        note: 'Modern dating, shifting friendships, family grief, and the quiet vulnerability of turning thirty.',
        keyIdeas: [
          'Ghosting as emotional avoidance',
          'Friendship that carries you through heartbreak',
          'Growing older alongside aging parents',
        ],
        coverUrl: '/covers/ghosts-dolly-alderton.jpg?v=2',
        spineBg: '#6fb09a',
        spineText: '#fef6f2',
        bandColor: '#f4c7cc',
        height: 210,
        spineWidth: 32,
      },
      {
        id: '1984-george-orwell',
        title: '1984',
        author: 'George Orwell',
        shortAuthor: 'Orwell',
        shelf: 'Dystopian Classics',
        group: 'Literature',
        note: 'Surveillance, manufactured truth, and the fragility of individual memory under absolute power.',
        keyIdeas: [
          'How language narrows what can be thought',
          'Doublethink and rewritten history',
          'Quiet rebellion in private honesty',
        ],
        coverUrl: '/covers/1984-george-orwell.jpg?v=2',
        spineBg: '#1e242b',
        spineText: '#f4f2ec',
        bandColor: '#dc2626',
        height: 214,
        spineWidth: 32,
      },
      {
        id: 'the-picture-of-dorian-gray',
        title: 'The Picture of Dorian Gray',
        author: 'Oscar Wilde',
        shortAuthor: 'Wilde',
        shelf: 'Classic Literature',
        group: 'Literature',
        note: 'Beauty, vanity, wit, and the quiet moral cost of trading a conscience for endless youth.',
        keyIdeas: [
          'Aestheticism without moral anchor',
          'Wilde’s razor-sharp epigrams and irony',
          'The hidden ledger every life keeps',
        ],
        coverUrl: '/covers/the-picture-of-dorian-gray.jpg?v=2',
        spineBg: '#171615',
        spineText: '#e6d7b9',
        bandColor: '#b0894a',
        height: 210,
        spineWidth: 30,
      },
      {
        id: 'yayati',
        title: 'Yayati (1974)',
        nativeTitle: 'ययाति',
        author: 'Vishnu Sakharam Khandekar',
        shortAuthor: 'Khandekar',
        shelf: 'Marathi Classics',
        group: 'Literature',
        note: 'Jnanpith-winning Marathi retelling of desire, pride, restraint, and the endless hunger of the human ego.',
        keyIdeas: [
          'Desire that grows sharper with indulgence',
          'Mythological tragedy told with intimate psychology',
          'Renunciation, grace, and self-reckoning',
        ],
        coverUrl: '/covers/yayati.jpg?v=2',
        spineBg: '#165a72',
        spineText: '#f5efe2',
        bandColor: '#d99b38',
        height: 222,
        spineWidth: 36,
      },
      {
        id: 'kosala',
        title: 'Kosala',
        nativeTitle: 'कोसला',
        author: 'Bhalchandra Nemade',
        shortAuthor: 'Nemade',
        shelf: 'Marathi Classics',
        group: 'Literature',
        note: 'Pandurang Sangvikar’s wry, unvarnished voice—a landmark of modern Marathi literature on alienation and growing up.',
        keyIdeas: [
          'Sharp, anti-heroic honesty over tidy morals',
          'Hostel life, disillusionment, and quiet wit',
          'Breaking the mould of traditional Marathi prose',
        ],
        spineBg: '#3b4252',
        spineText: '#ece8dc',
        bandColor: '#c9a66b',
        height: 216,
        spineWidth: 34,
      },
      {
        id: 'fakira',
        title: 'Fakira',
        nativeTitle: 'फकिरा',
        author: 'Anna Bhau Sathe',
        shortAuthor: 'Sathe',
        shelf: 'Marathi Classics',
        group: 'Literature',
        note: 'A fierce, unforgettable story of dignity, defiance, and revolt against famine, caste, and colonial injustice.',
        keyIdeas: [
          'Resistance rooted in community pride',
          'Raw, propulsive storytelling from the grassroots',
          'Courage when every law is written against you',
        ],
        coverUrl: '/covers/fakira.jpg?v=2',
        spineBg: '#8e231c',
        spineText: '#fef3e7',
        bandColor: '#eab308',
        height: 214,
        spineWidth: 32,
      },
      {
        id: 'the-girl-with-the-dragon-tattoo',
        title: 'The Girl with the Dragon Tattoo',
        author: 'Stieg Larsson',
        shortAuthor: 'Larsson',
        shelf: 'Mystery & Thriller',
        group: 'Literature',
        note: 'Cold Swedish islands, buried family secrets, investigative obsession, and one of fiction’s fiercest protagonists.',
        keyIdeas: [
          'Methodical journalism meeting dark noir',
          'Lisbeth Salander as an unforgettable outsider',
          'Tight pacing and layered institutional rot',
        ],
        coverUrl: '/covers/the-girl-with-the-dragon-tattoo.jpg?v=2',
        spineBg: '#d8db2f',
        spineText: '#141414',
        bandColor: '#141414',
        height: 224,
        spineWidth: 40,
      },
    ] as ReadingShelfItem[],
  },

  favoriteAlbums: [
    {
      id: 'alb-appetite',
      title: 'Appetite for Destruction',
      artist: 'Guns N’ Roses',
      year: '1987',
      shelf: 'Rock & Pop',
      bg: '#1c1917',
      fg: '#f5f0e8',
      itunesId: 1377813284,
      searchQuery: 'Appetite for Destruction Guns N Roses',
      country: 'US',
    },
    {
      id: 'alb-teenage-dream',
      title: 'Teenage Dream',
      artist: 'Katy Perry',
      year: '2010',
      shelf: 'Rock & Pop',
      bg: '#2b2530',
      fg: '#f4eef4',
      itunesId: 716153185,
      searchQuery: 'Teenage Dream Katy Perry',
      country: 'US',
    },
    {
      id: 'alb-silk-sonic',
      title: 'An Evening with Silk Sonic',
      artist: 'Silk Sonic · Bruno Mars & Anderson .Paak',
      year: '2021',
      shelf: 'Rock & Pop',
      bg: '#2d231d',
      fg: '#f5ebe2',
      itunesId: 1612867237,
      searchQuery: 'An Evening with Silk Sonic Bruno Mars',
      country: 'US',
    },
    {
      id: 'alb-fhd',
      title: '2014 Forest Hills Drive',
      artist: 'J. Cole',
      year: '2014',
      shelf: 'Hip-Hop',
      bg: '#1f282f',
      fg: '#eef3f7',
      itunesId: 1600772499,
      searchQuery: '2014 Forest Hills Drive J. Cole',
      country: 'US',
    },
    {
      id: 'alb-mr-morale',
      title: 'Mr. Morale & the Big Steppers',
      artist: 'Kendrick Lamar',
      year: '2022',
      shelf: 'Hip-Hop',
      bg: '#28231e',
      fg: '#f3eee8',
      itunesId: 1626194593,
      searchQuery: 'Mr. Morale & The Big Steppers Kendrick Lamar',
      country: 'US',
    },
    {
      id: 'alb-college-dropout',
      title: 'The College Dropout',
      artist: 'Kanye West',
      year: '2004',
      shelf: 'Hip-Hop',
      bg: '#2c1e16',
      fg: '#f5ebe2',
      itunesId: 1437467864,
      searchQuery: 'The College Dropout Kanye West',
      country: 'US',
    },
    {
      id: 'alb-tlop',
      title: 'The Life of Pablo',
      artist: 'Kanye West',
      year: '2016',
      shelf: 'Hip-Hop',
      bg: '#322218',
      fg: '#f7efe9',
      itunesId: 1442966257,
      searchQuery: 'The Life of Pablo Kanye West',
      country: 'US',
    },
    {
      id: 'alb-illmatic',
      title: 'Illmatic',
      artist: 'Nas',
      year: '1994',
      shelf: 'Hip-Hop',
      bg: '#24201c',
      fg: '#f0ece5',
      itunesId: 856131729,
      searchQuery: 'Illmatic Nas',
      country: 'US',
    },
    {
      id: 'alb-kids',
      title: 'K.I.D.S.',
      artist: 'Mac Miller',
      year: '2010',
      shelf: 'Hip-Hop',
      bg: '#20262b',
      fg: '#edf1f4',
      itunesId: 1847744932,
      searchQuery: 'K.I.D.S. Mac Miller',
      country: 'US',
    },
    {
      id: 'alb-channel-orange',
      title: 'channel ORANGE',
      artist: 'Frank Ocean',
      year: '2012',
      shelf: 'Rock & Pop',
      bg: '#332014',
      fg: '#f7ede3',
      itunesId: 1440765580,
      searchQuery: 'channel ORANGE Frank Ocean',
      country: 'US',
    },
    {
      id: 'alb-nitrous',
      title: 'Nitrous',
      artist: 'Don Toliver',
      year: '2026',
      shelf: 'Hip-Hop',
      bg: '#1c1d20',
      fg: '#ededeb',
      itunesId: 6844289979,
      searchQuery: 'Nitrous Don Toliver',
      country: 'US',
    },
    {
      id: 'alb-diwas-ase-ki',
      title: 'Diwas Ase Ki',
      artist: 'Shailesh Ranade · Sandeep Khare',
      year: '1999',
      shelf: 'Indian & Marathi',
      bg: '#252622',
      fg: '#eff0ea',
      itunesId: 857240458,
      searchQuery: 'Diwas Ase Ki Shailesh Ranade',
      country: 'IN',
    },
    {
      id: 'alb-aggobai-dhaggobai',
      title: 'Aggobai Dhaggobai',
      artist: 'Salil Kulkarni · Sandeep Khare',
      year: '2007',
      shelf: 'Indian & Marathi',
      bg: '#2b241d',
      fg: '#f4eee6',
      itunesId: 861785713,
      searchQuery: 'Aggobai Dhaggobai Salil Kulkarni',
      country: 'IN',
    },
    {
      id: 'alb-heroes-villains',
      title: 'Heroes & Villains',
      artist: 'Metro Boomin',
      year: '2022',
      shelf: 'Hip-Hop',
      bg: '#161616',
      fg: '#ededeb',
      itunesId: 1657583857,
      searchQuery: 'HEROES & VILLAINS Metro Boomin',
      country: 'US',
    },
    {
      id: 'alb-delhi-6',
      title: 'Delhi-6',
      artist: 'A. R. Rahman',
      year: '2009',
      shelf: 'Indian & Marathi',
      bg: '#2c221c',
      fg: '#f5ede5',
      itunesId: 1131692049,
      searchQuery: 'Delhi 6 A.R. Rahman',
      country: 'IN',
    },
    {
      id: 'alb-rockstar',
      title: 'Rockstar',
      artist: 'A. R. Rahman',
      year: '2011',
      shelf: 'Indian & Marathi',
      bg: '#2a1d1d',
      fg: '#f5ecec',
      itunesId: 1123241840,
      searchQuery: 'Rockstar A.R. Rahman',
      country: 'IN',
    },
    {
      id: 'alb-kots',
      title: 'KOTS (King of the Streets)',
      artist: 'Emiway Bantai',
      year: '2023',
      shelf: 'Hip-Hop',
      bg: '#1e1e1c',
      fg: '#ededeb',
      itunesId: 1690843326,
      searchQuery: 'King of the Streets Emiway Bantai',
      country: 'IN',
    },
    {
      id: 'alb-tadipaar',
      title: 'Tadipaar',
      artist: 'MC Stan',
      year: '2020',
      shelf: 'Hip-Hop',
      bg: '#191918',
      fg: '#ededeb',
      itunesId: 1548245520,
      searchQuery: 'Tadipaar MC Stan',
      country: 'IN',
    },
  ] as FavoriteAlbum[],

  bookmarks: [
    {
      id: 'bm-yt-underrated',
      title: 'My Favorite Underrated YouTube Finds',
      source: 'youtube.com',
      category: 'Playlist',
      description: 'Curated playlist of rare essays, deep dives, and hidden gems on YouTube.',
      url: 'https://www.youtube.com/playlist?list=PLFA39nTRzYXeOPWsYrtGKJVzbt8tCHu9u',
      kind: 'youtube',
    },
    {
      id: 'bm-yt-disappear',
      title: 'How People Disappear',
      source: 'youtube.com',
      category: 'Video',
      description: 'A compelling breakdown of how people quietly vanish from modern grids.',
      url: 'https://www.youtube.com/watch?v=CPBJgpK0Ulc',
      kind: 'youtube',
    },
    {
      id: 'bm-yt-rare',
      title: 'Rare',
      source: 'youtube.com',
      category: 'Playlist',
      description: 'A collected playlist of standout tracks and hard-to-find listens.',
      url: 'https://www.youtube.com/playlist?list=PLRb5ckAX3fnU',
      kind: 'youtube',
    },
    {
      id: 'bm-x-fix-life',
      title: 'How to fix your entire life in 1 day',
      source: 'x.com',
      category: 'Article',
      description: 'Dan Koe’s structured reset framework on focus, identity, and deliberate change.',
      url: 'https://x.com/thedankoe/article/2010751592346030461',
      kind: 'x',
    },
    {
      id: 'bm-aldaily',
      title: 'Arts & Letters Daily',
      source: 'aldaily.com',
      category: 'Essays',
      description: 'Daily index of philosophy, literature, criticism, and long-form journalism.',
      url: 'https://www.aldaily.com/',
      kind: 'article',
    },
    {
      id: 'bm-yt-naval',
      title: 'Joe Rogan Experience #1309 - Naval Ravikant',
      source: 'youtube.com',
      category: 'Podcast',
      description: 'Timeless conversation on leverage, reading, wealth, and calm happiness.',
      url: 'https://www.youtube.com/watch?v=3qHkcs3kG44',
      kind: 'youtube',
    },
    {
      id: 'bm-yt-ray-dalio',
      title: 'How The Economic Machine Works by Ray Dalio',
      source: 'youtube.com',
      category: 'Economics',
      description: 'Clear 30-minute visual explanation of credit cycles, debt, and macroeconomics.',
      url: 'https://www.youtube.com/watch?v=PHe0bXAIuk0&t=547s',
      kind: 'youtube',
    },
    {
      id: 'bm-paper-attention',
      title: 'Attention Is All You Need',
      source: 'neurips.cc',
      category: 'Paper',
      description: 'The landmark 2017 Transformer architecture paper that reshaped modern AI.',
      url: 'https://proceedings.neurips.cc/paper_files/paper/2017/file/3f5ee243547dee91fbd053c1c4a845aa-Paper.pdf',
      kind: 'article',
    },
    {
      id: 'bm-great-work',
      title: 'How to Do Great Work',
      source: 'paulgraham.com',
      category: 'Essay',
      description: 'Curiosity, taste, and following the threads that genuinely pull you in.',
      url: 'https://paulgraham.com/greatwork.html',
      kind: 'article',
    },
    {
      id: 'bm-kleppmann',
      title: 'Martin Kleppmann — Distributed Data',
      source: 'martin.kleppmann.com',
      category: 'Data',
      description: 'Writing and talks on event logs, storage engines, and reliable data systems.',
      url: 'https://martin.kleppmann.com/',
      kind: 'article',
    },
  ] as BookmarkItem[],
};
