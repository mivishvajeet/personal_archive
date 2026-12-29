import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronDown, GitFork, Star } from 'lucide-react';
import {
  TECH_ARCHIVE_ENTRIES,
  TECH_CATEGORIES,
  TechArchiveEntry,
  TechCategory,
} from '../data/milestonesData';
import {
  formatRepoDate,
  GithubRepoSnapshot,
  TopProjectSlug,
} from '../data/topProjects';
import { GitHubContributions } from './GitHubContributions';

interface TechArchivePageProps {
  liveRepos: Record<string, GithubRepoSnapshot>;
  githubUsername: string;
  githubUrl: string;
  theme: 'light' | 'dark';
  onBack: () => void;
  onOpenProject: (slug: TopProjectSlug) => void;
  onOpenVisuals: () => void;
}

const PLATE_PALETTES: Record<string, { bg: string; fg: string; accent: string }> = {
  bharatmarg: { bg: '#211c17', fg: '#f5efe0', accent: '#c9a66b' },
  lokdarpan: { bg: '#570b0b', fg: '#f5efe0', accent: '#e1dcc3' },
  'nanded-health': { bg: '#1e352f', fg: '#f2ede2', accent: '#d8b46c' },
  airlytics: { bg: '#1e2530', fg: '#eef2f5', accent: '#9fb8d1' },
  buildlog: { bg: '#2f2924', fg: '#f2ede2', accent: '#d2c2a8' },
  commerceguard: { bg: '#292228', fg: '#f3edf0', accent: '#d4a3a3' },
  'india-state-finance': { bg: '#253129', fg: '#eff2ee', accent: '#c9b37e' },
  'perfrca-agent': { bg: '#25262e', fg: '#f1f1f4', accent: '#b7a9d4' },
  'side-b-of-life': { bg: '#382a23', fg: '#f5efe0', accent: '#e1dcc3' },
};

function renderPreviewPlate(entry: TechArchiveEntry) {
  const palette = PLATE_PALETTES[entry.id] ?? {
    bg: '#211c17',
    fg: '#f5efe0',
    accent: '#e1dcc3',
  };

  return (
    <div
      style={{ backgroundColor: palette.bg, color: palette.fg }}
      className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden p-5 sm:p-6 border border-[var(--border-subtle)]"
    >
      {/* Fine archival rule marks */}
      <div className="flex items-center justify-between gap-2 font-sans text-[10px] font-medium uppercase tracking-[0.16em] opacity-75">
        <span className="tabular-nums">Plate {entry.index}</span>
        <span>{entry.category}</span>
      </div>

      <div className="space-y-1.5 my-auto">
        {entry.nativeTitle && (
          <p
            style={{ color: palette.accent }}
            className="text-[14px] sm:text-[15px] font-medium tracking-[0.02em]"
          >
            {entry.nativeTitle}
          </p>
        )}
        <p className="font-serif-editorial text-[28px] sm:text-[34px] leading-[1.0] tracking-[-0.02em]">
          {entry.title}
        </p>
        <p className="text-[12px] leading-[1.45] opacity-75 line-clamp-2 max-w-[34ch]">
          {entry.tagline}
        </p>
      </div>

      <div
        style={{ borderColor: 'rgba(245, 239, 224, 0.2)' }}
        className="flex items-center justify-between gap-3 border-t pt-3 font-sans text-[10px] font-medium uppercase tracking-[0.14em] opacity-80"
      >
        <span>{entry.primaryLanguage}</span>
        <span className="tabular-nums">{entry.year}</span>
      </div>
    </div>
  );
}

export const TechArchivePage: React.FC<TechArchivePageProps> = ({
  liveRepos,
  githubUsername,
  githubUrl,
  theme,
  onBack,
  onOpenProject,
  onOpenVisuals,
}) => {
  const [category, setCategory] = useState<TechCategory>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (category === 'All') return TECH_ARCHIVE_ENTRIES;
    return TECH_ARCHIVE_ENTRIES.filter((entry) => entry.category === category);
  }, [category]);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)] pt-24">
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 lg:px-10 pb-8 sm:pb-12">
        {/* Back Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={onOpenVisuals}
            className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            <span>Switch to Off the Rack</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Masthead */}
        <header className="py-12 sm:py-16 max-w-3xl space-y-5">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span className="font-sans text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-primary)]/60">
              Dossier 01 · Selected Four
            </span>
          </div>
          <h1 className="font-sans text-[42px] sm:text-[56px] lg:text-[66px] font-bold leading-[0.98] tracking-[-0.04em] text-[var(--text-primary)]">
            Systems, Atlases &amp;{' '}
            <span className="font-serif-editorial italic font-normal tracking-[-0.015em] underline decoration-[var(--accent)]/60 decoration-[1.5px] underline-offset-[6px]">
              Data Craft
            </span>
          </h1>
          <p className="font-sans text-[15px] sm:text-[16px] leading-[1.7] text-[var(--text-primary)]/70 max-w-[54ch]">
            Four focused builds—public-interest spatial atlases, an electoral observatory, and a zero-cost streaming pipeline—each backed by a public repository and honest provenance.
          </p>
        </header>

        {/* Category Filters */}
        <div
          role="group"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 pb-6 border-b border-[var(--border-subtle)] font-sans text-[11px] font-medium uppercase tracking-[0.16em]"
        >
          {TECH_CATEGORIES.map((item) => {
            const active = category === item;
            const count =
              item === 'All'
                ? TECH_ARCHIVE_ENTRIES.length
                : TECH_ARCHIVE_ENTRIES.filter((p) => p.category === item).length;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(item)}
                className={`pb-1 transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--accent)] border-b-2 border-[var(--accent)] font-medium'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border-b-2 border-transparent'
                }`}
              >
                {item} <span className="text-[var(--text-faint)] tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Editorial Rows (No Generic SaaS Card Grid) */}
        <div className="divide-y divide-[var(--border-subtle)]">
          {filtered.map((entry) => {
            const live = entry.projectSlug ? liveRepos[entry.projectSlug] : undefined;
            const isExpanded = expandedId === entry.id;
            const stars = live?.stars ?? entry.stars;
            const forks = live?.forks ?? entry.forks;
            const updatedIso = live?.pushedAt ?? entry.pushedAt;

            return (
              <article
                key={entry.id}
                className="py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start"
              >
                {/* Left: Editorial Preview Plate */}
                <div className="lg:col-span-5">
                  {entry.projectSlug ? (
                    <button
                      type="button"
                      onClick={() => onOpenProject(entry.projectSlug!)}
                      className="block w-full text-left transition-transform duration-300 ease-out hover:-translate-y-1 cursor-pointer"
                    >
                      {renderPreviewPlate(entry)}
                    </button>
                  ) : (
                    renderPreviewPlate(entry)
                  )}
                </div>

                {/* Right: Editorial Details */}
                <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[10.5px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]">
                      <span className="text-[var(--accent)] tabular-nums">{entry.index}</span>
                      <span>·</span>
                      <span>{entry.category}</span>
                      {entry.flagship && (
                        <>
                          <span>·</span>
                          <span className="text-[var(--text-primary)]">Flagship</span>
                        </>
                      )}
                      {updatedIso && (
                        <>
                          <span>·</span>
                          <span>Updated {formatRepoDate(updatedIso)}</span>
                        </>
                      )}
                    </div>

                    <h2 className="font-serif-editorial text-[clamp(2rem,3.6vw,3rem)] leading-[1.03] tracking-[-0.02em] text-[var(--text-primary)]">
                      {entry.title}
                      {entry.nativeTitle && (
                        <span className="ml-3 font-sans text-[18px] sm:text-[20px] font-normal text-[var(--text-muted)]">
                          {entry.nativeTitle}
                        </span>
                      )}
                    </h2>

                    <p className="text-[14.5px] sm:text-[15.5px] leading-[1.68] text-[var(--text-secondary)] max-w-[64ch]">
                      {entry.summary}
                    </p>
                  </div>

                  {/* Stats row when present */}
                  {entry.stats && entry.stats.length > 0 && (
                    <div className="flex flex-wrap gap-x-8 gap-y-3 pt-1">
                      {entry.stats.map((st) => (
                        <div key={st.label}>
                          <p className="font-serif-editorial text-[26px] leading-none text-[var(--text-primary)] tabular-nums">
                            {st.value}
                          </p>
                          <p className="mt-1 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--text-faint)]">
                            {st.label}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Expandable Problem & Architecture Drawer */}
                  {isExpanded && (
                    <div className="archival-fade-up border-l-2 border-[var(--accent)] pl-5 py-1 space-y-4 text-[14px] leading-[1.65] text-[var(--text-secondary)]">
                      <div>
                        <p className="font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--text-faint)] mb-1">
                          Purpose &amp; Problem
                        </p>
                        <p>{entry.problemStatement}</p>
                      </div>
                      <div>
                        <p className="font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--text-faint)] mb-1">
                          Technical Architecture
                        </p>
                        <p>{entry.architecture}</p>
                      </div>
                      <ul className="space-y-1.5 text-[13.5px] text-[var(--text-primary)]/90">
                        {entry.highlights.map((h, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <span className="mt-2 size-1 rounded-full bg-[var(--accent)] shrink-0" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Tech Stack & Actions */}
                  <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-code text-[11px] text-[var(--text-muted)]">
                      <span>{entry.technologies.join(' · ')}</span>
                      {typeof stars === 'number' && stars > 0 && (
                        <span className="inline-flex items-center gap-1 tabular-nums text-[var(--text-faint)]">
                          <Star className="size-3" aria-hidden="true" />
                          {stars}
                        </span>
                      )}
                      {typeof forks === 'number' && forks > 0 && (
                        <span className="inline-flex items-center gap-1 tabular-nums text-[var(--text-faint)]">
                          <GitFork className="size-3" aria-hidden="true" />
                          {forks}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-5">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setExpandedId((prev) => (prev === entry.id ? null : entry.id))
                        }
                        className="inline-flex items-center gap-1 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        <span>{isExpanded ? 'Hide notes' : 'Architecture'}</span>
                        <ChevronDown
                          className={`size-3.5 transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {entry.projectSlug && (
                        <button
                          type="button"
                          onClick={() => onOpenProject(entry.projectSlug!)}
                          className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--accent)] hover:underline underline-offset-4 cursor-pointer"
                        >
                          <span>Read write-up</span>
                          <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </button>
                      )}

                      <a
                        href={entry.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-primary)] hover:text-[var(--accent)] hover:underline underline-offset-4"
                      >
                        <span>GitHub</span>
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Live GitHub Contributions Strip */}
        <section className="mt-16 pt-12 border-t border-[var(--border-subtle)] space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="font-serif-editorial text-[32px] sm:text-[38px] leading-none text-[var(--text-primary)]">
              GitHub <span className="italic text-[var(--accent)]">Contributions</span>
            </h2>
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)] hover:text-[var(--accent)] inline-flex items-center gap-1"
            >
              <span>@{githubUsername}</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </div>
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-6 overflow-x-auto">
            <GitHubContributions
              username={githubUsername}
              profileUrl={githubUrl}
              theme={theme}
            />
          </div>
        </section>
      </div>

      {/* Closing artwork: full width, tilted, faded seamlessly into the canvas (mirrors About section) */}
      <figure
        aria-hidden="true"
        className="tech-footer-mask pointer-events-none select-none relative z-0 -mt-10 sm:-mt-16 md:-mt-24 h-[clamp(300px,46vw,580px)] w-full overflow-hidden"
      >
        <img
          src="/art/roman-forum-tech.webp"
          alt="Classical golden forum with sunlit colonnades, temple steps, and bronze equestrian statue"
          width={1200}
          height={672}
          loading="lazy"
          decoding="async"
          className="tech-footer-plate absolute left-1/2 top-0 h-full w-auto min-w-[112%] max-w-none -translate-x-1/2 -rotate-2 scale-[1.08] object-cover object-[50%_54%]"
        />
      </figure>
    </div>
  );
};
