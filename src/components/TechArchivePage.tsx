import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronDown, GitFork, Star } from 'lucide-react';
import { handleSmoothImgLoad, smoothImgRef } from '../utils/imagePreload';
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
import { ArchivalImageFooter } from './ArchivalImageFooter';

interface TechArchivePageProps {
  liveRepos: Record<string, GithubRepoSnapshot>;
  githubUsername: string;
  githubUrl: string;
  theme: 'light' | 'dark';
  name?: string;
  location?: string;
  onBack: () => void;
  onOpenProject: (slug: TopProjectSlug) => void;
  onOpenVisuals: () => void;
  onOpenWriting?: () => void;
}

const TECH_PLATE_ART: Record<string, { src: string; alt: string; position: string }> = {
  bharatmarg: {
    src: '/art/tech-plates/bharatmarg.webp',
    alt: 'The Consummation of the Empire by Thomas Cole — classical bridges, harbor, and routes',
    position: '50% 42%',
  },
  lokdarpan: {
    src: '/art/tech-plates/lokdarpan.webp',
    alt: 'The School of Athens by Raphael — classical Greek civic scholars and debate',
    position: '50% 48%',
  },
  'nanded-health': {
    src: '/art/tech-plates/nanded-health.webp',
    alt: 'Erasistratus Discovering the Cause of Antiochus’s Disease by Jacques-Louis David',
    position: '50% 34%',
  },
  airlytics: {
    src: '/art/tech-plates/airlytics.webp',
    alt: 'Landscape with the Fall of Icarus by Pieter Bruegel — open sea, ships, and radiant sky',
    position: '50% 46%',
  },
};

function renderPreviewPlate(entry: TechArchiveEntry) {
  const art = TECH_PLATE_ART[entry.id];

  return (
    <div className="group relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden border border-[var(--border-subtle)] bg-[#1f1a15] text-[#f5efe0]">
      {art && (
        <img
          ref={smoothImgRef}
          onLoad={handleSmoothImgLoad}
          src={art.src}
          alt={art.alt}
          width={960}
          height={600}
          loading={entry.index === '01' ? 'eager' : 'lazy'}
          decoding="async"
          style={{ objectPosition: art.position }}
          className="img-smooth absolute inset-0 block h-full w-full object-cover sepia-[0.08] saturate-[0.9] contrast-[1.03] brightness-[0.95] dark:brightness-[0.82] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        />
      )}

      {/* Quiet corner scrims — painting breathes clearly across the center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#17130f]/58 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[56%] bg-gradient-to-t from-[#17130f]/86 via-[#17130f]/36 to-transparent"
      />

      {/* Minimal top margin metadata */}
      <div className="relative z-10 flex items-center justify-between gap-2 px-4 pt-3.5 sm:px-5 sm:pt-4 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-[#f5efe0]/88">
        <span className="tabular-nums">Plate {entry.index}</span>
        <span>{entry.year}</span>
      </div>

      {/* Minimal bottom caption inside plate */}
      <div className="relative z-10 flex items-end justify-between gap-3 px-4 pb-3.5 sm:px-5 sm:pb-4">
        <div className="min-w-0">
          {entry.nativeTitle && (
            <p className="text-[11.5px] font-medium tracking-[0.02em] text-[#e6d6b0]">
              {entry.nativeTitle}
            </p>
          )}
          <p className="truncate font-serif-editorial text-[24px] sm:text-[28px] leading-[1.02] tracking-[-0.015em] text-[#f5efe0]">
            {entry.title}
          </p>
        </div>
        <span className="shrink-0 font-sans text-[9.5px] font-medium uppercase tracking-[0.14em] text-[#f5efe0]/80">
          {entry.primaryLanguage}
        </span>
      </div>
    </div>
  );
}

export const TechArchivePage: React.FC<TechArchivePageProps> = ({
  liveRepos,
  githubUsername,
  githubUrl,
  theme,
  name,
  location,
  onBack,
  onOpenProject,
  onOpenVisuals,
  onOpenWriting,
}) => {
  const [category, setCategory] = useState<TechCategory>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (category === 'All') return TECH_ARCHIVE_ENTRIES;
    return TECH_ARCHIVE_ENTRIES.filter((entry) => entry.category === category);
  }, [category]);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Full-bleed Dossier 01 Hero — Renaissance golden pear plate woven into cartographic drafting lines */}
      <div className="relative z-0 w-full overflow-hidden bg-[var(--bg-canvas)]">
        {/* Whisper-quiet Renaissance astrolabe / atlas drafting geometry */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 z-[1] overflow-hidden text-[var(--text-primary)]/[0.09] dark:text-[var(--accent)]/[0.13]"
        >
          <svg
            viewBox="0 0 1440 620"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            className="h-full w-full"
          >
            {/* Outer celestial meridian orbiting the golden pear */}
            <circle cx="940" cy="315" r="245" stroke="currentColor" strokeWidth="1" strokeDasharray="3 7" />
            <circle cx="940" cy="315" r="198" stroke="currentColor" strokeWidth="0.75" />
            {/* Fine ecliptic diagonal */}
            <line x1="600" y1="620" x2="1280" y2="10" stroke="currentColor" strokeWidth="0.6" strokeDasharray="2 8" />
            {/* Horizontal atlas datum rule linking masthead baseline to the pear */}
            <line x1="0" y1="336" x2="1440" y2="336" stroke="currentColor" strokeWidth="0.6" />
            {/* Cardinal meridian ticks */}
            <line x1="940" y1="48" x2="940" y2="86" stroke="currentColor" strokeWidth="0.9" />
            <line x1="940" y1="544" x2="940" y2="582" stroke="currentColor" strokeWidth="0.9" />
            <line x1="676" y1="336" x2="704" y2="336" stroke="currentColor" strokeWidth="1.2" />
            {/* Registration crosshairs */}
            <path d="M940 307v16M932 315h16" stroke="currentColor" strokeWidth="0.9" />
            <path d="M134 118v12M128 124h12" stroke="currentColor" strokeWidth="0.8" />
          </svg>
        </div>

        {/* Desktop right-anchored painting stage — unwashed pear, knife & profile fused directly onto canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none hidden md:block absolute inset-y-0 right-0 z-[2] w-[68%] lg:w-[70%] xl:w-[71%] max-w-[1180px] overflow-hidden tech-hero-reveal"
        >
          {/* Soft warm halo positioned behind the golden pear */}
          <div className="tech-hero-pear-glow absolute inset-0 z-[1]" />

          <div className="tech-hero-mask-desktop relative h-full w-full">
            <img
              src="/art/tech-golden-pear.webp"
              srcSet="/art/tech-golden-pear-md.webp 1080w, /art/tech-golden-pear.webp 1920w"
              sizes="(min-width: 1280px) 71vw, (min-width: 768px) 70vw, 100vw"
              alt="Renaissance youth in emerald velvet and gold embroidery carefully examining a golden pear with a knife"
              width={1920}
              height={1072}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              className="tech-hero-plate block h-full w-full object-cover object-[70%_20%] lg:object-[74%_22%]"
            />
            {/* Dark-mode chiaroscuro vignette transforming cream ground into matte obsidian pool of light */}
            <div className="tech-hero-chiaroscuro absolute inset-0 z-[2]" />
          </div>
        </div>

        {/* Top atmospheric veil so the fixed navbar remains razor-crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-24 bg-gradient-to-b from-[var(--bg-canvas)]/88 via-[var(--bg-canvas)]/40 to-transparent"
        />

        {/* Foreground Breadcrumb + Masthead */}
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 lg:px-10 pt-20 sm:pt-24">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-primary)]/85 hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Back to Home</span>
            </button>

            <button
              type="button"
              onClick={onOpenVisuals}
              className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-1.5 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-primary)]/75 hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <span>Switch to Off the Rack</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Mobile dedicated artwork window framing pear, knife & face cleanly */}
          <div
            aria-hidden="true"
            className="md:hidden relative -mx-5 sm:-mx-8 mt-4 aspect-[16/10] w-[calc(100%+2.5rem)] sm:w-[calc(100%+4rem)] overflow-hidden tech-hero-reveal"
          >
            <div className="tech-hero-pear-glow absolute inset-0 z-[1]" />
            <div className="tech-hero-mask-mobile relative h-full w-full">
              <img
                src="/art/tech-golden-pear-md.webp"
                srcSet="/art/tech-golden-pear-md.webp 1080w, /art/tech-golden-pear.webp 1920w"
                sizes="100vw"
                alt="Renaissance youth in emerald velvet and gold embroidery carefully examining a golden pear with a knife"
                width={1080}
                height={603}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="tech-hero-plate block h-full w-full object-cover object-[60%_20%]"
              />
              <div className="tech-hero-chiaroscuro absolute inset-0 z-[2]" />
            </div>
          </div>

          {/* Desktop split editorial masthead with balanced archival colophon */}
          <div className="hidden md:grid md:grid-cols-12 md:items-end md:min-h-[clamp(410px,38vw,540px)] pb-14 lg:pb-16 pt-8">
            <header className="md:col-span-7 lg:col-span-6 space-y-5 pr-6">
              <div className="flex items-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                <span className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-primary)]/68">
                  Dossier 01 · Selected Four
                </span>
              </div>

              <h1 className="font-sans text-[48px] lg:text-[60px] xl:text-[64px] font-bold leading-[0.96] tracking-[-0.04em] text-[var(--text-primary)]">
                Systems, Atlases &amp;{' '}
                <span className="font-serif-editorial italic font-normal tracking-[-0.015em] text-[var(--accent)] underline decoration-[var(--accent)]/45 decoration-[1.5px] underline-offset-[6px]">
                  Data Craft
                </span>
              </h1>

              <p className="font-sans text-[15px] lg:text-[15.5px] leading-[1.7] text-[var(--text-primary)]/78 max-w-[42ch]">
                Four focused builds—public-interest spatial atlases, an electoral observatory, and a zero-cost streaming pipeline—each backed by a public repository and honest provenance.
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-[var(--border-subtle)]/80 font-sans text-[10.5px] font-medium uppercase tracking-[0.15em] text-[var(--text-muted)] tabular-nums max-w-[40ch]">
                <span>04 Systems</span>
                <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
                <span>Open Repos</span>
                <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
                <span>Verified Data</span>
              </div>
            </header>

            <div className="md:col-span-5 lg:col-span-6 flex justify-end self-end pb-1">
              <div className="flex items-center gap-2.5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--text-primary)]/55">
                <span className="h-px w-6 bg-[var(--accent)]/55" aria-hidden="true" />
                <span>Pl. I · Study in Craft</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 lg:px-10 pb-8 sm:pb-12">
        {/* Mobile masthead rising cleanly from the painting's bottom feather */}
        <header className="md:hidden relative z-10 -mt-14 pb-9 max-w-xl space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-primary)]/65">
              Dossier 01 · Selected Four
            </span>
          </div>
          <h1 className="font-sans text-[38px] sm:text-[48px] font-bold leading-[0.98] tracking-[-0.04em] text-[var(--text-primary)]">
            Systems, Atlases &amp;{' '}
            <span className="font-serif-editorial italic font-normal tracking-[-0.015em] text-[var(--accent)] underline decoration-[var(--accent)]/45 decoration-[1.5px] underline-offset-[6px]">
              Data Craft
            </span>
          </h1>
          <p className="font-sans text-[14.5px] sm:text-[15px] leading-[1.68] text-[var(--text-primary)]/74">
            Four focused builds—public-interest spatial atlases, an electoral observatory, and a zero-cost streaming pipeline—each backed by a public repository and honest provenance.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2.5 border-t border-[var(--border-subtle)] font-sans text-[10px] font-medium uppercase tracking-[0.15em] text-[var(--text-muted)] tabular-nums">
            <span>04 Systems</span>
            <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
            <span>Open Repos</span>
            <span className="text-[var(--text-faint)]" aria-hidden="true">·</span>
            <span>Pl. I · Craft</span>
          </div>
        </header>

        {/* Category Filters */}
        <div
          role="group"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 md:pt-8 pb-6 border-b border-[var(--border-subtle)] font-sans text-[11px] font-medium uppercase tracking-[0.16em]"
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
                className={`inline-flex min-h-[40px] sm:min-h-0 items-center py-2 sm:py-0 sm:pb-1 transition-colors cursor-pointer ${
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

      {/* Closing full-bleed merged footer (mirrors Home page footer architecture) */}
      <ArchivalImageFooter
        imageSrc="/art/roman-forum-tech.webp"
        imageAlt="Classical golden forum with sunlit colonnades, temple steps, and bronze equestrian statue"
        imageWidth={1200}
        imageHeight={672}
        objectPosition="50% 42%"
        stageHeightClass="h-[clamp(160px,22vw,290px)]"
        imageClassName="tech-footer-plate"
        name={name}
        location={location}
        navItems={[
          { label: 'Home', onClick: onBack },
          { label: 'Off the Rack', onClick: onOpenVisuals },
          ...(onOpenWriting ? [{ label: 'Writing', onClick: onOpenWriting }] : []),
        ]}
      />
    </div>
  );
};
