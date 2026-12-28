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
    <div className="min-h-screen w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] pt-24 pb-20 px-5 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-5xl">
        {/* Top Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 font-mono-code text-[11px] uppercase tracking-[0.14em] text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={onOpenOffTheRack}
            className="inline-flex items-center gap-1.5 font-mono-code text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            <span>Off the Rack</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Dedicated About Layout: Full Narrative + Crisp Full-Ratio Artwork */}
        <div className="py-12 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-14 items-start">
          {/* Left: Complete Authentic Story */}
          <div className="md:col-span-7 space-y-8">
            <header className="space-y-4">
              <div className="flex items-center gap-2.5">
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

            <div className="pt-4 border-t border-[var(--border-subtle)] space-y-6">
              <p className="font-serif-editorial italic text-[26px] sm:text-[32px] leading-[1.22] text-[var(--text-primary)]">
                {closingLine}
              </p>

              <div className="flex flex-wrap items-center gap-x-8 gap-y-3 font-mono-code text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                <span>{location}</span>
                <button
                  type="button"
                  onClick={onOpenWriting}
                  className="group inline-flex items-center gap-1.5 text-[var(--accent)] hover:underline underline-offset-4 cursor-pointer"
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

          {/* Right: Crisp Full-Contrast Portrait Image (Natural 3:4 Ratio, Zero Heavy Masking) */}
          <figure className="md:col-span-5 md:sticky md:top-24">
            <img
              src="/assets/aistudio/image_3ea2e82c.png"
              alt="Horned samurai riding a flaming white horse across a twilight hillside"
              width={720}
              height={960}
              decoding="async"
              className="block w-full h-auto aspect-[3/4] object-cover object-center"
            />
          </figure>
        </div>
      </div>
    </div>
  );
};
