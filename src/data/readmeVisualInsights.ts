export interface VisualHotspotStep {
  id: string;
  label: string;
  caption: string;
  /** Focus point (percentage 0-100 across image frame) where animated spotlight targets */
  x: number;
  y: number;
  /** Gentle focal magnification factor (1.0 - 1.55) when stepping into this hotspot */
  zoom?: number;
}

export interface ReadmeVisualInsight {
  tag: string;
  headline: string;
  summary: string;
  steps: VisualHotspotStep[];
}

/**
 * Curated step-by-step spatial callouts keyed by canonical image filename.
 * Gives each screenshot/diagram an interactive animated guided lens explaining
 * how UI controls, data pipelines, and visual encodings connect to the repo.
 */
const INSIGHTS_BY_ASSET: Record<string, ReadmeVisualInsight> = {
  // ------------------------ NANDED-HEALTH ------------------------
  'home.png': {
    tag: 'FIG. 01 · ARCHIVAL LANDING',
    headline: 'Live Verification Odometer & District Point Cloud',
    summary:
      'Opens directly with hard numbers instead of marketing fluff: every mapped record and quarantined row stays visible from second one.',
    steps: [
      {
        id: 'odometer',
        label: '6,386 Core Record Count',
        caption:
          'Aggregates 1,588 revenue villages, 508 health facilities, 4,121 Anganwadis, 104 NFHS-5 rows, 5 colleges, and 60 IDSP outbreak bulletins.',
        x: 24,
        y: 36,
        zoom: 1.24,
      },
      {
        id: 'verification-strip',
        label: '345 / 163 / 85 Integrity Strip',
        caption:
          'Distinguishes cross-verified records (345) from repaired/partial (163) and explicitly quarantined coordinates (85) so uncertainty stays honest.',
        x: 34,
        y: 56,
        zoom: 1.28,
      },
      {
        id: 'point-cloud',
        label: 'Real-Coordinate Dot Cloud',
        caption:
          'Renders Fig. 01 using true Nanded district lat/long coordinates spanning all 16 LGD talukas (4095–4110).',
        x: 74,
        y: 50,
        zoom: 1.28,
      },
    ],
  },
  'indicators.png': {
    tag: 'NFHS-5 BENCHMARKS · #/INDICATORS',
    headline: '104 Indicators Translated into Plain Language',
    summary:
      'Compares Nanded against Maharashtra and India averages with suppressed <25-sample cells kept strictly null.',
    steps: [
      {
        id: 'bench-bars',
        label: 'District · State · National Bars',
        caption:
          'Side-by-side comparison shows exactly where Nanded outperforms or trails Maharashtra and India across 104 indicators.',
        x: 35,
        y: 44,
        zoom: 1.26,
      },
      {
        id: 'plain-english',
        label: '"Out of Every 100" Translation',
        caption:
          'Every survey percentage is paired with everyday human framing and corrected directionality polarities.',
        x: 72,
        y: 34,
        zoom: 1.28,
      },
      {
        id: 'suppressed-flag',
        label: '<25 Case Safeguard',
        caption:
          'Small-sample IIPS cells under 25 unweighted observations never display misleading synthetic zeros or interpolated values.',
        x: 68,
        y: 72,
        zoom: 1.32,
      },
    ],
  },
  'nfhs6-provisional.png': {
    tag: 'PROVISIONAL NFHS-6 · 2023–24',
    headline: 'Early Directional Shifts with Explicit Warning Labels',
    summary:
      'Separates secondary independent compilations from primary PDF compendiums while preserving raw source contradictions.',
    steps: [
      {
        id: 'amber-warning',
        label: 'Provisional Compilation Notice',
        caption:
          'Amber banner clearly labels the 93 NFHS-6 rows as provisional secondary compilation pending open primary PDF extraction.',
        x: 50,
        y: 24,
        zoom: 1.24,
      },
      {
        id: 'insurance-audit',
        label: '#7 Health Insurance Variance',
        caption:
          'Preserves both 18.8% (provisional CSV) and 15.7% (NFHS-5 sheet) verbatim rather than silently overwriting the discrepancy.',
        x: 34,
        y: 58,
        zoom: 1.3,
      },
      {
        id: 'shift-deltas',
        label: '13 Multi-Round Trajectory Deltas',
        caption:
          'Tracks directional shifts from NFHS-4 -> NFHS-5 -> provisional NFHS-6 across maternal, child, and nutrition metrics.',
        x: 74,
        y: 62,
        zoom: 1.26,
      },
    ],
  },
  'facilities.png': {
    tag: 'INFRASTRUCTURE · #/FACILITIES',
    headline: '508 Facilities Reconciled Across 16 Talukas',
    summary:
      'Cross-checks NIN 2025, BharatMaps, LivingAtlas, and MoHFW Health Dynamics 2022–23 tables across all Nanded blocks.',
    steps: [
      {
        id: 'taluka-bars',
        label: 'Clickable 16-Taluka Breakdown',
        caption:
          'Selecting any taluka filters clinic, PHC, RH, SDH, and DH distributions dynamically across the district.',
        x: 32,
        y: 42,
        zoom: 1.28,
      },
      {
        id: 'rhs-benchmark',
        label: 'MoHFW RHS 2022–23 Matrix',
        caption:
          'Pairs local facility counts directly with transcribed state-level 9-cadre staffing, bed, and specialist shortfall tables.',
        x: 72,
        y: 52,
        zoom: 1.26,
      },
      {
        id: 'quarantine-ledger',
        label: 'Quarantined vs Mapped Audit',
        caption:
          'Flags 85 questionable coordinates openly instead of dropping pins onto guessed centroids.',
        x: 50,
        y: 78,
        zoom: 1.25,
      },
    ],
  },
  'hmis-wash.png': {
    tag: 'HMIS + ONE HEALTH · #/FACILITIES',
    headline: 'Historical Activity Logs & 285 WASH Context Points',
    summary:
      'Combines FY 2017–19 OPD/IPD hospital activity with DuckDB-clipped sanitation, veterinary, and tribal-school markers.',
    steps: [
      {
        id: 'hmis-trends',
        label: 'FY 2017–19 Service Volume',
        caption:
          'Visualizes multi-year outpatient, inpatient, and delivery volume trends alongside anomalous FBMDR=0 and hysterectomy flags.',
        x: 34,
        y: 38,
        zoom: 1.26,
      },
      {
        id: 'wash-clip',
        label: '285 DuckDB-Clipped Layers',
        caption:
          'Spatial intersection brings Swachh Bharat waste sites, public toilets, veterinary clinics, and tribal hostels into district context.',
        x: 70,
        y: 66,
        zoom: 1.28,
      },
    ],
  },
  'diseases.png': {
    tag: '17-YEAR IDSP LOG · #/DISEASES',
    headline: '60 Verified Outbreak Bulletins (2010–2026)',
    summary:
      'Audited from 819 of 820 national IDSP PDFs with clinical case counts strictly isolated from positive laboratory sample counts.',
    steps: [
      {
        id: 'idsp-timeline',
        label: '60 Extracted District Events',
        caption:
          'Every weekly bulletin hit spanning 2010 to 2026 links back to the exact PDF week number and village narrative.',
        x: 32,
        y: 34,
        zoom: 1.26,
      },
      {
        id: 'cases-vs-labs',
        label: 'Clinical Cases ≠ Lab Samples',
        caption:
          'Highlights proof cases like Islapur ’26 (12 reported clinical cases vs 13 positive IgM ELISA sera out of 20 tested).',
        x: 70,
        y: 58,
        zoom: 1.32,
      },
    ],
  },
  'case-studies.png': {
    tag: 'CASE STUDY · #/CASE-STUDIES',
    headline: 'Cartographic Forensic Repair & Elegaon Homonym Audit',
    summary:
      '7-chapter interactive essay tracing how 116 displaced pins were triangulated back onto true village boundaries.',
    steps: [
      {
        id: 'repair-arcs',
        label: 'Inline Coordinate Repair Arcs',
        caption:
          'Maps displacement vectors (~27 km and ~84.7 km drift fixes) comparing broken legacy coordinates against OSM/BharatMaps ground truth.',
        x: 68,
        y: 44,
        zoom: 1.3,
      },
      {
        id: 'homonym-audit',
        label: '3-Way Elegaon Disambiguation',
        caption:
          'Separates Ardhapur vs Bhokar vs Dharmabad Elegaon codes cleanly so outbreaks attach to the right village.',
        x: 32,
        y: 66,
        zoom: 1.26,
      },
    ],
  },
  'gmc-rti-budget.png': {
    tag: 'GMC NANDED & RTI · #/EDUCATION',
    headline: 'Primary Licensing & Marathi Budget Allocations',
    summary:
      'Extracts verifiable 2025–26 Form 26G Blood Centre records and Demand 2210 2481 RTI financial disclosures.',
    steps: [
      {
        id: 'form-26g',
        label: 'Form 26G Licence Verification',
        caption:
          'Confirms active 2026–2031 Blood Centre licence BBF28C2025MH000072 and 24x7 statutory Citizen Charter.',
        x: 34,
        y: 42,
        zoom: 1.26,
      },
      {
        id: 'rti-budget',
        label: 'Marathi RTI 2210 2481 Ledger',
        caption:
          'Surfaces exact FY 2023–24 surrendered capital vs recurring allocation disclosures straight from primary Marathi RTI PDFs.',
        x: 70,
        y: 60,
        zoom: 1.28,
      },
    ],
  },
  'resources.png': {
    tag: 'PROVENANCE INDEX · #/RESOURCES',
    headline: '116 Catalogued Sources Across 25 Datasets',
    summary:
      'Three-pane research library indexing primary government portals, RTI PDFs, geospatial mirrors, and 10 PubMed PMIDs.',
    steps: [
      {
        id: 'source-categories',
        label: 'Clickable Provenance Filters',
        caption:
          'Filter by portal, statutory RTI, academic PMID, or geospatial mirror with verification status and licensing caveats.',
        x: 24,
        y: 48,
        zoom: 1.24,
      },
      {
        id: 'dataset-links',
        label: 'Source-to-Dataset Lineage',
        caption:
          'Inspecting any source highlights the exact downstream datasets, caveated limitations, and retrieval timestamps.',
        x: 72,
        y: 52,
        zoom: 1.28,
      },
    ],
  },
  'map.png': {
    tag: 'SPATIAL WORKSPACE · #/MAP',
    headline: 'Keyless OpenFreeMap + 11 Custom SVG Healthcare Pins',
    summary:
      'Zero API-key watermark map uniting LGD district/taluka boundaries, 1,588 lazy village polygons, 4,121 Anganwadis, and 285 WASH markers.',
    steps: [
      {
        id: 'vector-tiles',
        label: 'Keyless OpenFreeMap Vector Base',
        caption:
          'Loads vector basemaps without proprietary keys while keeping automatic Esri imagery fallback ready.',
        x: 24,
        y: 30,
        zoom: 1.22,
      },
      {
        id: 'svg-pins',
        label: '508 HiDPI Custom SVG Pins',
        caption:
          '11 custom vector glyphs differentiate PHCs, sub-centres, rural/sub-district/district hospitals, AYUSH centres, and blood banks at a glance.',
        x: 54,
        y: 52,
        zoom: 1.32,
      },
      {
        id: 'lazy-layers',
        label: 'Lazy Taluka Villages & 4,121 AWC',
        caption:
          'Streams per-taluka village boundaries and toggleable 285 WASH/One Health context pins on demand without stalling page load.',
        x: 78,
        y: 68,
        zoom: 1.26,
      },
    ],
  },

  // ------------------------ AIRLYTICS ------------------------
  'hero-light.svg': {
    tag: 'IDENTITY BANNER · THEME-ADAPTIVE',
    headline: 'Editorial Aviation Monograph Visual System',
    summary:
      'Paired vector light/dark banner rendered directly through Markdown <picture> media queries and matched to the active portfolio theme.',
    steps: [
      {
        id: 'dual-theme',
        label: 'Adaptive Vector Artwork',
        caption:
          'Automatically swaps between paper-light and slate-dark vector compositions without duplicate raster downloads.',
        x: 50,
        y: 45,
        zoom: 1.15,
      },
      {
        id: 'telemetry-motif',
        label: 'ADSB Coordinate Grid Framing',
        caption:
          'Anchors flight trajectory lines and live KPI typography inside the zero-cloud telemetry identity.',
        x: 74,
        y: 58,
        zoom: 1.22,
      },
    ],
  },
  'overview-light.png': {
    tag: 'LIVE OPERATIONS PORTAL · OVERVIEW',
    headline: 'Airspace Operations Console (React 19 + ECharts + DuckDB)',
    summary:
      'Combines live airborne-only OpenSky KPIs, altitude/speed histograms, and DuckDB session trends in light and dark variants.',
    steps: [
      {
        id: 'kpi-strip',
        label: 'Airborne-Only KPI Readout',
        caption:
          'Excludes parked ground aircraft so average cruise speed and active flight totals never skew downward.',
        x: 34,
        y: 26,
        zoom: 1.28,
      },
      {
        id: 'charts-deck',
        label: 'Speed & Altitude Distributions',
        caption:
          'ECharts series query pre-aggregated DuckDB marts (`fact_flight_leg`) alongside live 0.1-degree bounding-box cache hits.',
        x: 34,
        y: 68,
        zoom: 1.28,
      },
      {
        id: 'health-probe',
        label: 'Honest HTTP 429 Cooldown Probe',
        caption:
          'Live health indicator tracks upstream OpenSky rate-limit state (45s fail-fast cooldown) and Spark heartbeat lag cleanly.',
        x: 78,
        y: 34,
        zoom: 1.28,
      },
    ],
  },
  'airlytics-tour.gif': {
    tag: '11-ROUTE PORTAL REEL · ANIMATED CAPTURE',
    headline: 'End-to-End Walkthrough Across All 11 Portal Screens',
    summary:
      'Captures authentic 2026-12-24 OpenSky streaming frames alongside local Kafka, PySpark, Bronze/Silver Parquet, and DuckDB state.',
    steps: [
      {
        id: 'live-airspace',
        label: 'Live MapLibre Density & Tracks',
        caption:
          'Aggregates real-time OpenSky observations across 0.75-degree density hex/grid cells and filterable callsigns.',
        x: 34,
        y: 44,
        zoom: 1.2,
      },
      {
        id: 'replay-spark',
        label: 'Historical Replay & Spark Lag Probe',
        caption:
          'Scrubs persisted Bronze Parquet windows and monitors Kafka end-offsets, Spark heartbeat age, and dbt freshness alerts.',
        x: 72,
        y: 56,
        zoom: 1.2,
      },
    ],
  },
};

export function findVisualInsight(imageUrl: string, fallbackAlt?: string, fallbackTitle?: string): ReadmeVisualInsight | null {
  const filename = imageUrl.split('?')[0].split('#')[0].split('/').pop()?.toLowerCase() ?? '';
  // Normalize hero-dark -> hero-light, overview-dark -> overview-light lookup
  const normalizedName = filename.replace('-dark.', '-light.');
  if (INSIGHTS_BY_ASSET[normalizedName]) {
    return INSIGHTS_BY_ASSET[normalizedName];
  }
  if (INSIGHTS_BY_ASSET[filename]) {
    return INSIGHTS_BY_ASSET[filename];
  }
  if (fallbackTitle || fallbackAlt) {
    return {
      tag: 'REPOSITORY FIGURE',
      headline: fallbackTitle || fallbackAlt || 'Visual Documentation',
      summary: fallbackAlt || 'Direct visual capture embedded in the repository README.',
      steps: [
        {
          id: 'inspect',
          label: 'Primary View',
          caption: fallbackAlt || fallbackTitle || 'Inspect the live system capture above.',
          x: 50,
          y: 50,
          zoom: 1.18,
        },
      ],
    };
  }
  return null;
}
