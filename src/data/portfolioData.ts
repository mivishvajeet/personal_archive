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
    headline: 'I build things, explore ideas and occasionally make sense of data.',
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
      id: 'akath-prakashan',
      index: '03',
      year: '2026',
      title: 'Akath Prakashan',
      subtitle: 'Independent Marathi Literary Publishing House & Bookstore',
      category: 'Product & Web',
      primary: true,
      description:
        'An independent Marathi literary publishing house and bookstore rooted in Nanded and Pune—built to bring thoughtful books, distinctive voices, and Vachankatta closer to readers.',
      problemStatement:
        'Independent regional publications often rely on fragmented social posts or non-searchable PDFs, making Marathi literature and backlists harder for readers to browse comfortably on phones and desktops.',
      technicalApproach:
        'Crafted a reading-first web experience prioritizing Devanagari legibility, calm monochrome editorial hierarchy, and fast navigation across published works, bookstore listings, and Vachankatta.',
      technologies: ['Web Platform', 'Editorial Design', 'Marathi Typography', 'React'],
      highlight:
        'Clean, reading-first digital home tailored for Marathi publishing and long-form regional literature.',
      objectiveNote:
        'Architectural Scope: Vernacular-friendly typography and structured publication discovery.',
      githubUrl: 'https://github.com/mivishvajeet/akath-prakashan',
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
        { name: 'Python', level: 'hands-on' },
        { name: 'SQL', level: 'hands-on' },
        { name: 'PostgreSQL', level: 'hands-on' },
        { name: 'JavaScript', level: 'hands-on' },
      ],
    },
    {
      index: '02',
      title: 'Data Engineering & Analytics',
      items: [
        { name: 'Apache Spark', level: 'hands-on' },
        { name: 'PySpark', level: 'hands-on' },
        { name: 'dbt', level: 'hands-on' },
        { name: 'BigQuery', level: 'hands-on' },
        { name: 'Databricks', level: 'hands-on' },
        { name: 'Kafka', level: 'exploring' },
        { name: 'Apache Beam', level: 'exploring' },
        { name: 'Dataflow', level: 'exploring' },
      ],
    },
    {
      index: '03',
      title: 'Cloud & Infrastructure',
      items: [
        { name: 'Google Cloud', level: 'hands-on' },
        { name: 'AWS', level: 'hands-on' },
        { name: 'Docker', level: 'hands-on' },
        { name: 'GitHub Actions', level: 'hands-on' },
        { name: 'Terraform', level: 'exploring' },
      ],
    },
    {
      index: '04',
      title: 'Workflow & AI',
      items: [
        { name: 'OpenCode', level: 'hands-on' },
        { name: 'AI Studio', level: 'hands-on' },
        { name: 'Claude', level: 'hands-on' },
        { name: 'Codex', level: 'hands-on' },
        { name: 'FastAPI', level: 'hands-on' },
        { name: 'React', level: 'hands-on' },
        { name: 'Next.js', level: 'exploring' },
        { name: 'RAG', level: 'hands-on' },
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
        id: 'akath-publications',
        title: 'Building Akath Publications',
        role: 'Book publishing house · Online operations',
        description:
          'Managing online operations, digital storefront, and publishing workflows for an independent Marathi book publishing house.',
        url: 'https://github.com/mivishvajeet/akath-prakashan',
      },
    ],
  },

  about: {
    heading: 'Hello, internet.',
    introLine: "I'm Vishvajeet.",
    leadParagraphs: [
      "I'm someone who thinks a little too much, feels things a little too deeply and gets curious about the most random things.",
      "I love films, music, football, books, long conversations and discovering things I didn't know I was interested in.",
      "I'm still figuring out a lot of things. I suppose that's the point.",
    ],
    paragraphs: [
      'I have a habit of getting attached to things. Songs, films, places, people, conversations, sometimes even particular phases of life.',
      "I revisit old memories more often than necessary. Sometimes I wonder what a particular moment would have looked like from someone else's perspective.",
      "I'm curious about people and the way they think. I enjoy conversations that wander from absolutely nothing to something unexpectedly meaningful.",
      'I like humour, thoughtful gestures and people who can be themselves without trying too hard.',
      "I don't always know how to articulate what I'm thinking, but that rarely stops me from trying.",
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
      detail:
        'Desi Hip Hop, Kendrick Lamar, Kanye West, old Hindi & Marathi classics—usually the same track on repeat all week until another verse, sample, or nostalgic melody takes over.',
      highlightsLabel: 'In rotation',
      highlights: ['Desi Hip Hop', 'Kendrick Lamar', 'Kanye West', 'Old Hindi & Marathi classics'],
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
      actionHref: '#reading-room',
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
        coverUrl: 'https://covers.openlibrary.org/b/id/7253519-L.jpg',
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
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780609801727-L.jpg',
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
        coverUrl: 'https://covers.openlibrary.org/b/id/10330614-L.jpg',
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
        coverUrl: 'https://covers.openlibrary.org/b/id/15347685-L.jpg',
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
        coverUrl: 'https://covers.openlibrary.org/b/id/10439476-L.jpg',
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
        coverUrl: 'https://covers.openlibrary.org/b/id/2237620-L.jpg',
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
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780241252086-L.jpg',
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
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780812973815-L.jpg',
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
        coverUrl: 'https://covers.openlibrary.org/b/id/15213364-L.jpg',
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
        coverUrl: 'https://covers.openlibrary.org/b/id/12978780-L.jpg',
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
        coverUrl: 'https://covers.openlibrary.org/b/id/9105233-L.jpg',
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
        coverUrl: 'https://covers.openlibrary.org/b/isbn/9780671023379-L.jpg',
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
    ] as ReadingShelfItem[],
  },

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
      url: 'https://www.youtube.com/watch?v=Nqk_nWAjBus&list=PLRb5ckAX3fnU',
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
