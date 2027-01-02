import React from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';

interface AboutPageProps {
  name: string;
  location: string;
  leadParagraphs: string[];
  paragraphs: string[];
  closingLine: string;
  onBack: () => void;
  onOpenWriting: () => void;
  onOpenOffTheRack: () => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({
  name,
  location,
  leadParagraphs,
  paragraphs,
  closingLine,
  onBack,
  onOpenWriting,
  onOpenOffTheRack,
}) => {
  return (
    <div className="min-h-screen w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] pt-24 overflow-x-clip">
      <div className="mx-auto max-w-5xl px-5 sm:px-8 lg:px-10">
        {/* Top Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-2 py-1.5 sm:py-0 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={onOpenOffTheRack}
            className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-1.5 py-1.5 sm:py-0 font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            <span>Off the Rack</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Centred story; the artwork closes the section below */}
        <div className="relative z-10 mx-auto max-w-[58ch] pt-12 sm:pt-16 text-[16.5px]">
          <div className="space-y-8">
            <header className="space-y-4 text-center">
              <div className="flex items-center justify-center gap-2.5">
                <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                <span className="font-sans text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-primary)]/60">
                  About · {name}
                </span>
              </div>

              <h1 className="font-sans text-[44px] sm:text-[58px] lg:text-[66px] font-bold leading-[0.98] tracking-[-0.04em] text-[var(--text-primary)]">
                A little{' '}
                <span className="font-serif-editorial italic font-normal tracking-[-0.015em] underline decoration-[var(--accent)]/60 decoration-[1.5px] underline-offset-[6px]">
                  about me
                </span>
                <span className="text-[var(--accent)]">.</span>
              </h1>
            </header>

            <div className="max-w-[58ch] space-y-5 font-sans text-[15.5px] sm:text-[16.5px] leading-[1.78] text-[var(--text-secondary)]">
              {leadParagraphs.map((para, idx) => (
                <p key={`lead-${idx}`}>{para}</p>
              ))}
              {paragraphs.map((para, idx) => (
                <p key={`body-${idx}`}>{para}</p>
              ))}
            </div>

            <div className="pt-4 space-y-6 text-center">
              <blockquote className="space-y-1.5 not-italic">
                <span className="block font-sans text-[11px] sm:text-[12px] font-medium uppercase tracking-[0.28em] text-[var(--text-muted)]">
                  Until death,
                </span>
                <span className="block font-serif-editorial not-italic text-[30px] sm:text-[40px] leading-[1.06] tracking-[-0.02em] text-[var(--text-primary)]">
                  all defeat is{' '}
                  <span className="text-[var(--accent)]">psychological</span>
                  <span className="text-[var(--text-faint)]">.</span>
                </span>
              </blockquote>

              <div className="flex items-center justify-center font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--text-muted)]">
                <button
                  type="button"
                  onClick={onOpenWriting}
                  className="group inline-flex min-h-[40px] sm:min-h-0 items-center gap-1.5 py-1.5 sm:py-0 text-[var(--accent)] hover:underline underline-offset-4 cursor-pointer"
                >
                  <span>Read How I Think</span>
                  <ArrowUpRight
                    className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rider: full width, tilted, lifted into the final line's shadow fade */}
      <figure
        className="relative z-0 -mt-20 sm:-mt-28 md:-mt-36 h-[clamp(360px,62vw,720px)] overflow-hidden"
        style={{
          maskImage: 'linear-gradient(to bottom, transparent, rgb(0 0 0 / 0.25) 18%, #000 46%, #000 78%, transparent)',
        }}
      >
        <img
          src="/art/rider-dusk-wide.webp"
          alt="Horned samurai riding a flaming white horse across a twilight hillside"
          width={2160}
          height={840}
          decoding="async"
          className="absolute left-1/2 top-0 h-full w-auto min-w-[112%] max-w-none -translate-x-1/2 -rotate-3 scale-110 object-cover"
        />
      </figure>
    </div>
  );
};
