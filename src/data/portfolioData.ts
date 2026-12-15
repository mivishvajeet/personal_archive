export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: 'Data Engineering' | 'Analytics & Storytelling' | 'Data Reliability' | 'Analytics & AI';
  description: string;
  problemStatement: string;
  technicalApproach: string;
  architectureSteps: string[];
  codeSnippet: {
    language: 'SQL' | 'Python';
    filename: string;
    code: string;
  };
  technologies: string[];
  highlight: string;
  objectiveNote: string;
  githubUrl: string;
  imageUrl: string;
}

export interface NoteEntry {
  id: string;
  title: string;
  kind: string;
  excerpt: string;
  paragraphs: string[];
}

export interface SkillGroup {
  id: string;
  index: string;
  category: string;
  description: string;
  skills: {
    name: string;
    context: string;
    appliedIn: string;
  }[];
}

export interface ExperienceItem {
  id: string;
  index: string;
  organization: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
  domainFocus: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  credentialId?: string;
  credentialUrl?: string;
  verified: boolean;
  notes?: string;
}

export const PORTFOLIO_CONFIG = {
  personal: {
    name: 'Vishvajeet Dhawale',
    shortName: 'Vishvajeet Dhawale',
    humanLabel: 'Human',
    subtitle: "A little bit of everything. Mostly things I'm curious about.",
    primaryTitle: 'Data & Curiosity',
    tagline:
      "I work with data for a living, but there's considerably more happening outside spreadsheets and dashboards.",
    location: 'India',
    email: 'mivishvajeet@hotmail.com',
    github: 'https://github.com/mivishvajeet',
    githubDisplay: 'github.com/mivishvajeet',
    linkedin: 'https://www.linkedin.com/in/mivishvajeet',
    linkedinDisplay: 'linkedin.com/in/mivishvajeet',
  },

  heroIntro: {
    heading: 'Hello, internet.',
    lines: [
      "Hi, I'm Vishvajeet.",
      "I'm someone who thinks a little too much, feels things a little too deeply and gets curious about the most random things.",
      "I work with data for a living, but there's considerably more happening outside spreadsheets and dashboards.",
      "I love films, music, football, books, long conversations and discovering things I didn't know I was interested in.",
      "I enjoy my own company, but I'm also the person who will send you three messages because I suddenly remembered something.",
      "I'm still figuring out a lot of things. I suppose that's the point.",
      'Anyway, welcome to my little corner of the internet. Make yourself comfortable.',
    ],
  },

  about: {
    heading: 'A little about me',
    paragraphs: [
      'I have a habit of getting attached to things. Songs, films, places, people, conversations, sometimes even particular phases of life.',
      "I revisit old memories more often than necessary. Sometimes I wonder what a particular moment would have looked like from someone else's perspective.",
      "I'm curious about people and the way they think. I enjoy conversations that wander from absolutely nothing to something unexpectedly meaningful.",
      'I like humour, thoughtful gestures and people who can be themselves without trying too hard.',
      "I don't always know how to articulate what I'm thinking, but that rarely stops me from trying.",
      'And yes, chai is almost always a good idea.',
    ],
  },

  curiosities: {
    heading: 'Things I keep coming back to',
    items: [
      {
        id: 'cinema',
        title: 'Cinema',
        description:
          'Films, unforgettable scenes, beautiful soundtracks and endings I keep thinking about long after the credits.',
      },
      {
        id: 'music',
        title: 'Music',
        description:
          'Desi hip-hop, Kendrick Lamar, Kanye, old Hindi songs and Marathi classics. Usually the same song on repeat until I find another obsession.',
      },
      {
        id: 'football',
        title: 'Football',
        description:
          'FC Barcelona, Messi, tactics, statistics and the occasional emotional damage.',
      },
      {
        id: 'books',
        title: 'Books & philosophy',
        description:
          'Stoicism, human behaviour, interesting ideas and passages that make me stop and think.',
      },
      {
        id: 'little-things',
        title: 'The little things',
        description:
          'Chai, rainy evenings, unplanned conversations, late-night walks, comfort food and familiar places.',
      },
    ],
  },

  making: {
    heading: "Things I've been making",
    intro:
      'I spend a good part of my time working with data, building things and exploring ideas that start with a simple question.',
    featured: [
      {
        id: 'airlytics',
        title: 'Airlytics',
        summary:
          'Exploring aviation through real-time flight data, streaming pipelines and geospatial analytics.',
      },
      {
        id: 'mahalens',
        title: 'MahaLens',
        summary:
          'Making public agricultural data more understandable through analytics and visual storytelling.',
      },
      {
        id: 'other-experiments',
        title: 'Other experiments',
        summary:
          'Small tools, side projects, ideas and things built simply because I wanted to see if I could.',
      },
    ],
  },

  notesSection: {
    heading: 'A place for unfinished thoughts',
    paragraphs: [
      "I like writing, although I don't always know what to do with everything I write.",
      'Some thoughts are observations. Some are questions. Some are little stories. Some are just things I wanted to get out of my head.',
      'No particular subject, no publishing schedule and no promise that everything will make sense.',
    ],
    entries: [
      {
        id: 'note-01',
        title: 'On revisiting old conversations',
        kind: 'Observation',
        excerpt: 'Why certain ordinary afternoons stay sharp years after the details fade.',
        paragraphs: [
          'Every now and then a song or the smell of rain brings back an entire afternoon you thought you had forgotten.',
          "What fascinates me isn't the memory itself—it's wondering how the exact same twenty minutes felt from across the table. We live next to each other inside completely different inner movies.",
        ],
      },
      {
        id: 'note-02',
        title: 'Between messy reality and clean tables',
        kind: 'Question',
        excerpt: 'What spreadsheets leave out when they summarize a real day.',
        paragraphs: [
          'Working with data teaches you to look for structure inside noise. Yet the more time you spend modeling systems, the more you appreciate the parts of life that refuse to fit into a schema.',
          'Numbers explain what moved and when. Stories, films, and unplanned late-night conversations explain why it mattered.',
        ],
      },
      {
        id: 'note-03',
        title: 'Rainy evenings & a quiet cup of chai',
        kind: 'Little story',
        excerpt: 'Small rituals that slow the clock down without asking for much.',
        paragraphs: [
          'There is a specific kind of quiet that settles in just after the first proper rain hits hot pavement.',
          'Put a kettle on, replay a track you have already heard thirty times this week, and suddenly most things that felt urgent an hour ago look wonderfully small.',
        ],
      },
    ] as NoteEntry[],
  },

  questions: {
    heading: 'A few questions',
    items: [
      {
        id: 'what-do-you-do',
        question: 'What do you do?',
        answer:
          'I work with data, solve problems and try to make complicated things easier to understand.',
      },
      {
        id: 'outside-work',
        question: 'What do you enjoy outside work?',
        answer:
          'Films, music, football, books, cooking, discovering new things and conversations that go somewhere unexpected.',
      },
      {
        id: 'why-website',
        question: 'Why this website?',
        answer:
          "I wanted a little space on the internet that felt like mine. Somewhere to collect the things I enjoy, the things I create and the thoughts I don't want to lose.",
      },
    ],
  },

  closing: {
    heading: 'Before you leave',
    body: "If you have a film recommendation, a song I should listen to, a book worth reading, a football opinion you'd like to defend or simply something interesting to talk about, I'd love to hear from you.",
    cta: 'Say hello.',
  },

  projects: [
    {
      id: 'airlytics',
      index: '01',
      title: 'Airlytics',
      subtitle: 'Aircraft Tracking & Aviation Intelligence',
      category: 'Data Engineering',
      description:
        'Exploring aviation through real-time flight data, streaming pipelines and geospatial analytics.',
      problemStatement:
        'Live aviation transponder feeds produce noisy, high-frequency state vectors that are difficult to compare across time intervals without structured snapshot storage and delta computation.',
      technicalApproach:
        'Built an automated Python ingestion service polling REST endpoints from the OpenSky Network API, normalizing state vectors into PostgreSQL tables, and computing state-to-state trajectory and altitude transitions.',
      architectureSteps: [
        'Scheduled Python collector fetches live bounding-box state vectors via OpenSky REST API.',
        'Validation layer normalizes ICAO24 identifiers, callsigns, barometric altitude, and velocity vectors.',
        'PostgreSQL snapshot tables store timestamped aircraft state records with indexed window queries.',
        'Delta processor compares consecutive snapshots to surface climb/descent anomalies and airspace transitions.',
      ],
      codeSnippet: {
        language: 'SQL',
        filename: 'snapshot_delta_analysis.sql',
        code: `WITH ordered_states AS (
  SELECT
    icao24,
    TRIM(callsign) AS callsign,
    snapshot_ts,
    baro_altitude_ft,
    LAG(baro_altitude_ft) OVER (
      PARTITION BY icao24 ORDER BY snapshot_ts
    ) AS prev_altitude_ft
  FROM aviation.opensky_snapshots
  WHERE on_ground = FALSE
)
SELECT icao24, callsign, snapshot_ts,
  (baro_altitude_ft - prev_altitude_ft) AS altitude_delta_ft
FROM ordered_states
WHERE prev_altitude_ft IS NOT NULL;`,
      },
      technologies: ['Python', 'OpenSky API', 'PostgreSQL', 'Geospatial Analytics'],
      highlight:
        'Real-time aviation data ingestion, snapshot comparison, and aircraft movement analysis.',
      objectiveNote:
        'Built around curiosity for airspace movement and repeatable telemetry pipelines.',
      githubUrl: 'https://github.com/mivishvajeet/Airlytics',
      imageUrl: '',
    },
    {
      id: 'mahalens',
      index: '02',
      title: 'MahaLens',
      subtitle: 'Public Agricultural Data & Visual Storytelling',
      category: 'Analytics & Storytelling',
      description:
        'Making public agricultural data more understandable through analytics and visual storytelling.',
      problemStatement:
        'District-level crop, rainfall, and mandi datasets often sit inside fragmented tables and PDFs that obscure seasonal shifts and regional disparities.',
      technicalApproach:
        'Normalized multi-season agricultural indicators across districts into clean analytical datasets, pairing reproducible Python transformations with clear comparative visual narratives.',
      architectureSteps: [
        'Ingests public agricultural and seasonal crop production records across Maharashtra districts.',
        'Cleans naming inconsistencies, unit variations, and multi-year gaps in Python.',
        'Computes yield trends, crop-mix shifts, and rainfall correlation indices.',
        'Distills complex agricultural tables into readable visual stories.',
      ],
      codeSnippet: {
        language: 'Python',
        filename: 'district_yield_trends.py',
        code: `def compute_seasonal_yield_shift(df):
    grouped = (
        df.groupby(["district", "crop", "season"], as_index=False)
        .agg(total_production=("production_tonnes", "sum"),
             total_area=("area_hectares", "sum"))
    )
    grouped["yield_per_ha"] = (
        grouped["total_production"] / grouped["total_area"].replace(0, pd.NA)
    )
    return grouped.sort_values("yield_per_ha", ascending=False)`,
      },
      technologies: ['Python', 'Pandas', 'SQL', 'Visual Storytelling'],
      highlight:
        'Turning dense public agricultural statistics into clear, human-readable regional stories.',
      objectiveNote:
        'Focused on clarity and public-interest exploration across regional crop datasets.',
      githubUrl: 'https://github.com/mivishvajeet',
      imageUrl: '',
    },
    {
      id: 'commerceguard',
      index: '03',
      title: 'CommerceGuard',
      subtitle: 'E-commerce Payment Reconciliation Pipeline',
      category: 'Data Reliability',
      description:
        'An automated pipeline that validates daily e-commerce transaction data and detects discrepancies between order and payment records.',
      problemStatement:
        'High-volume e-commerce workflows frequently suffer from silent state drift between order management tables and payment gateway settlement logs.',
      technicalApproach:
        'Engineered a scheduled Python and SQL reconciliation workflow orchestrated via Jenkins, staging daily settlement dumps in AWS S3 and executing discrepancy checks in PostgreSQL.',
      architectureSteps: [
        'Daily order ledger exports and payment gateway logs land in partitioned AWS S3 buckets.',
        'Jenkins pipeline triggers Python ingestion jobs to stage and validate schema completeness.',
        'PostgreSQL reconciliation queries cross-verify order status, captured amounts, and refund states.',
        'Automated alerting dispatches structured discrepancy summaries for rapid triage.',
      ],
      codeSnippet: {
        language: 'SQL',
        filename: 'reconcile_eod_settlements.sql',
        code: `SELECT
  o.order_id,
  o.order_total_inr,
  COALESCE(p.captured_amount_inr, 0) AS gateway_captured_inr
FROM ledger.daily_orders o
LEFT JOIN staging.gateway_settlements p
  ON o.order_id = p.merchant_order_ref
WHERE o.order_date = CURRENT_DATE - INTERVAL '1 day'
  AND (p.payment_id IS NULL OR o.order_total_inr <> p.captured_amount_inr);`,
      },
      technologies: ['Python', 'SQL', 'PostgreSQL', 'AWS S3', 'Jenkins'],
      highlight:
        'Automated EOD reconciliation, anomaly detection, and actionable discrepancy alerts.',
      objectiveNote:
        'Side experiment in eliminating fragile manual spreadsheet audits.',
      githubUrl: 'https://github.com/mivishvajeet/CommerceGuard',
      imageUrl: '',
    },
    {
      id: 'perfrca-agent',
      index: '04',
      title: 'PerfRCA Agent',
      subtitle: 'Automated Performance Root Cause Exploration',
      category: 'Analytics & AI',
      description:
        'An investigation helper that analyzes performance testing metrics, spots anomalies, and speeds up root-cause triage.',
      problemStatement:
        'Correlating latency spikes across Prometheus metrics and Elasticsearch logs during load tests requires tedious manual inspection.',
      technicalApproach:
        'Developed a Python diagnostic script that pulls time-series telemetry, isolates statistical z-score anomalies, and synthesizes brief root-cause summaries.',
      architectureSteps: [
        'Collector queries Prometheus p95/p99 latency series and Elasticsearch log traces.',
        'Python anomaly detector flags windows crossing rolling baseline thresholds.',
        'Correlation layer links degraded endpoints to downstream bottlenecks.',
        'Generates a concise investigation note summarizing evidence traces.',
      ],
      codeSnippet: {
        language: 'Python',
        filename: 'anomaly_correlator.py',
        code: `def isolate_latency_anomalies(series, z_threshold: float = 2.8):
    mean = series["p95_latency_ms"].rolling(window=12).mean()
    std = series["p95_latency_ms"].rolling(window=12).std()
    series["z_score"] = (series["p95_latency_ms"] - mean) / std
    return series[series["z_score"] >= z_threshold]`,
      },
      technologies: ['Python', 'Prometheus', 'Elasticsearch', 'LLMs'],
      highlight:
        'Automated latency anomaly isolation paired with readable diagnostic summaries.',
      objectiveNote:
        'Built out of wanting fewer late nights sifting through raw performance logs.',
      githubUrl: 'https://github.com/mivishvajeet',
      imageUrl: '',
    },
  ] as ProjectItem[],

  skillGroups: [
    {
      id: 'data-programming',
      index: '01',
      category: 'Data & Programming',
      description: '',
      skills: [
        { name: 'SQL', context: '', appliedIn: '' },
        { name: 'Python', context: '', appliedIn: '' },
        { name: 'PostgreSQL', context: '', appliedIn: '' },
        { name: 'Excel', context: '', appliedIn: '' },
        { name: 'Data Modelling', context: '', appliedIn: '' },
        { name: 'ETL / ELT', context: '', appliedIn: '' },
      ],
    },
    {
      id: 'analytics-visualization',
      index: '02',
      category: 'Analytics & Visualization',
      description: '',
      skills: [
        { name: 'Power BI', context: '', appliedIn: '' },
        { name: 'Tableau', context: '', appliedIn: '' },
        { name: 'Matplotlib', context: '', appliedIn: '' },
        { name: 'Pandas', context: '', appliedIn: '' },
        { name: 'Data Analysis', context: '', appliedIn: '' },
        { name: 'Data Storytelling', context: '', appliedIn: '' },
      ],
    },
    {
      id: 'engineering-tools',
      index: '03',
      category: 'Engineering & Tools',
      description: '',
      skills: [
        { name: 'FastAPI', context: '', appliedIn: '' },
        { name: 'Snowflake', context: '', appliedIn: '' },
        { name: 'AWS', context: '', appliedIn: '' },
        { name: 'Git / GitHub', context: '', appliedIn: '' },
        { name: 'REST APIs', context: '', appliedIn: '' },
        { name: 'Jenkins', context: '', appliedIn: '' },
      ],
    },
  ] as SkillGroup[],

  experience: [
    {
      id: 'samsung-data-systems',
      index: '01',
      organization: 'Samsung Data Systems',
      role: 'Software Engineer / Data & Quality Engineering',
      period: 'Recent Role',
      location: 'India',
      summary:
        'Focused on enterprise e-commerce platform validation, content management systems, API reliability, and data-driven quality engineering.',
      highlights: [
        'Adobe Experience Manager (AEM) testing across multi-region digital storefronts.',
        'End-to-end e-commerce platform validation covering catalog integrity, checkout, and order lifecycle.',
        'API testing and troubleshooting—validating REST payload contracts and data consistency.',
      ],
      domainFocus: ['AEM Validation', 'E-Commerce Systems', 'REST APIs', 'Data Integrity'],
    },
    {
      id: 'previous-ecommerce-hybris',
      index: '02',
      organization: 'Enterprise E-Commerce Systems',
      role: 'Software Quality & E-Commerce Operations Engineer',
      period: 'Previous Experience',
      location: 'India',
      summary:
        'Worked with enterprise commerce administration, order management data flows, and customer service tooling within SAP Hybris.',
      highlights: [
        'SAP Hybris Backoffice administration and order state validation.',
        'Customer Service Cockpit workflows and payment adjustment validation.',
      ],
      domainFocus: ['SAP Hybris', 'Order Workflows', 'Functional Validation'],
    },
  ] as ExperienceItem[],
};
