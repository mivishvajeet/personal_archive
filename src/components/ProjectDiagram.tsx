import React, { memo } from 'react';
import { TopProjectSlug } from '../data/topProjects';

interface ProjectDiagramProps {
  slug: TopProjectSlug;
  caption: string;
}

const NANDED_COMPOSITION = [
  { label: 'ICDS Anganwadis', count: 4121, share: 60.4 },
  { label: 'Revenue villages', count: 1588, share: 23.3 },
  { label: 'Health facilities', count: 508, share: 7.4 },
  { label: 'WASH & context pts', count: 285, share: 4.2 },
  { label: 'NFHS-5 / 6 & HMIS', count: 251, share: 3.7 },
  { label: 'IDSP bulletins (10–26)', count: 60, share: 0.88 },
  { label: 'Medical colleges', count: 5, share: 0.08 },
];

function BharatMargDiagram() {
  const modes = ['Bus · 36 UTs', 'Rail', 'Metro', 'Roads', 'Air', 'Water'];

  return (
    <div className="space-y-4">
      {/* Crisp mobile cards so text stays 12px+ and readable without zooming */}
      <div className="sm:hidden space-y-3">
        <div className="grid grid-cols-3 gap-1.5 font-mono-code text-[11px] text-[var(--text-secondary)]">
          {modes.map((m) => (
            <div
              key={m}
              className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1.5 text-center truncate"
            >
              {m}
            </div>
          ))}
        </div>
        <div className="text-center font-mono-code text-[11px] text-[var(--text-faint)]">↓</div>
        <div className="rounded-lg border border-[var(--text-primary)]/40 bg-[var(--bg-canvas)] px-3.5 py-2.5 text-center space-y-0.5">
          <p className="text-[13px] font-medium text-[var(--text-primary)]">Source Registry</p>
          <p className="font-mono-code text-[11px] text-[var(--text-muted)]">
            PostgreSQL + PostGIS · FastAPI
          </p>
        </div>
        <div className="text-center font-mono-code text-[11px] text-[var(--text-faint)]">↓</div>
        <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2.5 space-y-1">
          <p className="text-[13px] font-medium text-[var(--text-primary)]">Evidence-Aware Atlas</p>
          <p className="font-mono-code text-[11px] text-[var(--text-secondary)]">
            Verified · Source-imported · Estimated
          </p>
        </div>
      </div>

      {/* Desktop / Tablet SVG */}
      <svg
        viewBox="0 0 640 200"
        className="hidden sm:block w-full h-auto"
        role="img"
        aria-label="BharatMarg architecture diagram connecting six transport modes through PostGIS and FastAPI into an evidence-aware MapLibre atlas"
      >
        <defs>
          <pattern id="bm-dot-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="10" r="0.8" fill="currentColor" opacity="0.16" />
          </pattern>
        </defs>

        <rect x="0" y="0" width="640" height="200" fill="url(#bm-dot-grid)" className="text-[var(--text-primary)]" />

        {modes.map((label, idx) => {
          const y = 24 + idx * 29;
          return (
            <g key={label}>
              <rect
                x="18"
                y={y - 11}
                width="112"
                height="22"
                rx="4"
                fill="var(--bg-canvas)"
                stroke="var(--border-strong)"
                strokeWidth="1"
              />
              <text
                x="30"
                y={y + 3.5}
                fill="var(--text-secondary)"
                fontSize="10.5"
                fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              >
                {label}
              </text>
              <path
                d={`M130 ${y} C 178 ${y}, 178 100, 224 100`}
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="1"
                strokeDasharray={idx % 2 === 1 ? '3 3' : undefined}
              />
              <circle cx="130" cy={y} r="2" fill="var(--text-faint)" />
            </g>
          );
        })}

        <rect
          x="224"
          y="58"
          width="174"
          height="84"
          rx="6"
          fill="var(--bg-canvas)"
          stroke="var(--text-primary)"
          strokeWidth="1.2"
        />
        <text
          x="311"
          y="83"
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize="12"
          fontWeight="500"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          Source Registry
        </text>
        <line x1="248" y1="94" x2="374" y2="94" stroke="var(--border-subtle)" strokeWidth="1" />
        <text
          x="311"
          y="112"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="10.5"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          PostgreSQL + PostGIS
        </text>
        <text
          x="311"
          y="128"
          textAnchor="middle"
          fill="var(--text-faint)"
          fontSize="10"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          FastAPI viewport queries
        </text>

        <path d="M398 100 L446 100" fill="none" stroke="var(--text-primary)" strokeWidth="1.1" />
        <path d="M441 96 L447 100 L441 104" fill="none" stroke="var(--text-primary)" strokeWidth="1.1" />

        <rect
          x="450"
          y="46"
          width="172"
          height="108"
          rx="6"
          fill="var(--bg-canvas)"
          stroke="var(--border-strong)"
          strokeWidth="1"
        />
        <text
          x="468"
          y="70"
          fill="var(--text-primary)"
          fontSize="12"
          fontWeight="500"
          fontFamily="ui-sans-serif, system-ui, sans-serif"
        >
          Evidence-Aware Atlas
        </text>
        {[
          { tag: 'Verified', y: 92, filled: true },
          { tag: 'Source-imported', y: 112, filled: false },
          { tag: 'Estimated / open', y: 132, filled: false },
        ].map((item) => (
          <g key={item.tag}>
            <circle
              cx="473"
              cy={item.y - 3.5}
              r="3"
              fill={item.filled ? 'var(--accent)' : 'none'}
              stroke={item.filled ? 'var(--accent)' : 'var(--text-faint)'}
              strokeWidth="1"
            />
            <text
              x="484"
              y={item.y}
              fill="var(--text-secondary)"
              fontSize="10.5"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            >
              {item.tag}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function NandedHealthDiagram() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 font-mono-code text-[11px] text-[var(--text-muted)]">
        <span>114 sources · 24 datasets</span>
        <span aria-hidden="true" className="text-[var(--text-faint)]">→</span>
        <span>116 repaired · 85 quarantined</span>
        <span aria-hidden="true" className="text-[var(--text-faint)]">→</span>
        <span className="text-[var(--text-primary)] font-medium">6,386 core + 432 ext.</span>
      </div>

      <div className="space-y-2.5 pt-1">
        {NANDED_COMPOSITION.map((row, idx) => (
          <div
            key={row.label}
            className="grid grid-cols-[120px_1fr_44px] sm:grid-cols-[164px_1fr_56px] items-center gap-2.5 sm:gap-3"
          >
            <span className="text-[12px] text-[var(--text-secondary)] truncate">{row.label}</span>
            <div className="h-[6px] w-full rounded-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.max(row.share, 1.5)}%`,
                  backgroundColor:
                    idx === 0 ? 'var(--text-primary)' : idx === 2 ? 'var(--accent)' : 'var(--text-muted)',
                  opacity: idx === 0 ? 0.9 : idx === 1 ? 0.65 : idx === 2 ? 0.95 : 0.45,
                }}
              />
            </div>
            <span className="text-right font-mono-code text-[11px] tabular-nums text-[var(--text-faint)]">
              {row.count.toLocaleString('en-US')}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AirlyticsDiagram() {
  const stages = [
    { step: '01', title: 'OpenSky', sub: 'ADS-B REST' },
    { step: '02', title: 'Poller', sub: 'SQLite state' },
    { step: '03', title: 'Kafka', sub: 'KRaft buffer' },
    { step: '04', title: 'PySpark', sub: 'Bronze → Silver' },
    { step: '05', title: 'dbt + DuckDB', sub: 'Marts & tests' },
    { step: '06', title: 'Portal UI', sub: 'Live Map + ECharts' },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
        {stages.map((stage, idx) => (
          <div key={stage.step} className="relative flex items-center">
            <div className="w-full rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 space-y-1">
              <span className="block font-mono-code text-[10px] tabular-nums text-[var(--text-faint)]">
                {stage.step}
              </span>
              <span className="block text-[12.5px] font-medium text-[var(--text-primary)] leading-tight">
                {stage.title}
              </span>
              <span className="block font-mono-code text-[10px] text-[var(--text-muted)] leading-tight">
                {stage.sub}
              </span>
            </div>
            {idx < stages.length - 1 && (
              <span
                aria-hidden="true"
                className="hidden md:block absolute -right-[9px] top-1/2 -translate-y-1/2 font-mono-code text-[11px] text-[var(--text-faint)] z-10"
              >
                ›
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-dashed border-[var(--border-subtle)] font-mono-code text-[10.5px] text-[var(--text-faint)]">
        <span>Dead-letter validation + consecutive-miss guard on stage 02</span>
        <span className="text-[var(--text-muted)]">Docker Compose · $0 local</span>
      </div>
    </div>
  );
}

function LokDarpanDiagram() {
  const layers = [
    { title: 'Electoral Records', sub1: '14 general cycles', sub2: '87 by-elections (62–26)' },
    { title: 'Dual-Era Maps', sub1: '288 pre/post-2008', sub2: '35 districts · QA audited' },
    { title: '66-Yr Cabinets', sub1: '29 + 4 ministries', sub2: '36 CM terms · splits' },
    { title: 'Pol. Economy', sub1: '252 sugar mills', sub2: '745 affidavits · Census' },
  ];

  return (
    <div>
      {/* Crisp mobile grid so text is never tiny */}
      <div className="sm:hidden space-y-2.5">
        <div className="grid grid-cols-2 gap-2">
          {layers.map((layer, idx) => (
            <div
              key={layer.title}
              className={`rounded-lg border bg-[var(--bg-canvas)] p-2.5 space-y-0.5 ${
                idx === 1 ? 'border-[var(--text-primary)]/45' : 'border-[var(--border-subtle)]'
              }`}
            >
              <p className="text-[12.5px] font-medium text-[var(--text-primary)]">{layer.title}</p>
              <p className="font-mono-code text-[10.5px] text-[var(--text-muted)]">{layer.sub1}</p>
            </div>
          ))}
        </div>
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-center font-mono-code text-[11px] text-[var(--text-muted)]">
          Python Pipeline (42 QA tests) · React + MapLibre + Recharts Observatory
        </div>
      </div>

      {/* Desktop SVG */}
      <svg
        viewBox="0 0 640 168"
        className="hidden sm:block w-full h-auto"
        role="img"
        aria-label="LokDarpan observatory architecture uniting electoral returns, dual-era delimitation maps, 66 years of cabinets, and political economy"
      >
        {[
          { x: 14, y: 26, w: 140, h: 68, ...layers[0] },
          { x: 186, y: 26, w: 140, h: 68, ...layers[1] },
          { x: 358, y: 26, w: 132, h: 68, ...layers[2] },
          { x: 522, y: 26, w: 104, h: 68, ...layers[3] },
        ].map((box, idx, arr) => (
          <g key={box.title}>
            <rect
              x={box.x}
              y={box.y}
              width={box.w}
              height={box.h}
              rx="6"
              fill="var(--bg-canvas)"
              stroke={idx === 1 ? 'var(--text-primary)' : 'var(--border-strong)'}
              strokeWidth={idx === 1 ? '1.2' : '1'}
            />
            <text
              x={box.x + 11}
              y={box.y + 24}
              fill="var(--text-primary)"
              fontSize="11.5"
              fontWeight="500"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              {box.title}
            </text>
            <text
              x={box.x + 11}
              y={box.y + 42}
              fill="var(--text-muted)"
              fontSize="9.5"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            >
              {box.sub1}
            </text>
            <text
              x={box.x + 11}
              y={box.y + 56}
              fill="var(--text-faint)"
              fontSize="9.5"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            >
              {box.sub2}
            </text>
            {idx < arr.length - 1 && (
              <g>
                <line
                  x1={box.x + box.w}
                  y1={box.y + box.h / 2}
                  x2={arr[idx + 1].x - 2}
                  y2={box.y + box.h / 2}
                  stroke="var(--border-strong)"
                  strokeWidth="1.1"
                />
                <path
                  d={`M${arr[idx + 1].x - 7} ${box.y + box.h / 2 - 3.5} L${arr[idx + 1].x - 1} ${box.y + box.h / 2} L${arr[idx + 1].x - 7} ${box.y + box.h / 2 + 3.5}`}
                  fill="none"
                  stroke="var(--border-strong)"
                  strokeWidth="1.1"
                />
              </g>
            )}
          </g>
        ))}

        <line x1="84" y1="94" x2="84" y2="118" stroke="var(--border-subtle)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="256" y1="94" x2="256" y2="118" stroke="var(--border-subtle)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="424" y1="94" x2="424" y2="118" stroke="var(--border-subtle)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="574" y1="94" x2="574" y2="118" stroke="var(--border-subtle)" strokeWidth="1" strokeDasharray="3 3" />

        <rect
          x="14"
          y="118"
          width="612"
          height="34"
          rx="5"
          fill="var(--bg-canvas)"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />
        <text
          x="320"
          y="139"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="10"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          Python Pipeline (42 QA tests · Zero fabrication)  ·  React + MapLibre GL + Recharts Observatory
        </text>
      </svg>
    </div>
  );
}

export const ProjectDiagram: React.FC<ProjectDiagramProps> = memo(({ slug, caption }) => {
  return (
    <figure className="space-y-2">
      <div className="rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 sm:p-5 overflow-hidden">
        {slug === 'bharatmarg' && <BharatMargDiagram />}
        {slug === 'lokdarpan' && <LokDarpanDiagram />}
        {slug === 'nanded-health' && <NandedHealthDiagram />}
        {slug === 'airlytics' && <AirlyticsDiagram />}
      </div>
      <figcaption className="font-mono-code text-[11px] leading-[1.55] text-[var(--text-faint)]">
        {caption}
      </figcaption>
    </figure>
  );
});

ProjectDiagram.displayName = 'ProjectDiagram';
