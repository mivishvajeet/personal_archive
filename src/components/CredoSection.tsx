import React from 'react';

interface CredoSectionProps {
  leadParagraphs: string[];
  closingLine: string;
}

export const CredoSection: React.FC<CredoSectionProps> = ({
  leadParagraphs,
  closingLine,
}) => {
  return (
    <section
      id="credo"
      aria-labelledby="credo-heading"
      className="relative w-full bg-[var(--bg-canvas)] px-5 pt-28 pb-20 text-[var(--text-primary)] md:px-12 md:pt-36 md:pb-28 scroll-mt-16"
    >
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-12 md:grid-cols-12 md:gap-14">
        {/* Left: Exact Reference Mixed Bold Sans + Italic Serif Hierarchy */}
        <div className="md:col-span-6 space-y-7">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
            <span className="font-sans text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-primary)]/60">
              One Liner About me
            </span>
          </div>

          <h2
            id="credo-heading"
            className="font-sans text-[42px] font-medium leading-[1.04] tracking-[-0.035em] text-[var(--text-primary)] sm:text-[52px] lg:text-[62px]"
          >
            The one
            <br />
            quote that
            <br />
            I always{' '}
            <span className="font-serif-editorial italic font-normal tracking-[-0.015em]">
              live by
            </span>
          </h2>

          <div className="flex items-start gap-4 pt-1">
            <span className="mt-3 h-px w-5 shrink-0 bg-[var(--accent)]/60" aria-hidden="true" />
            <blockquote className="space-y-3">
              <p className="font-serif-editorial text-[20px] sm:text-[22px] italic leading-[1.35] tracking-[-0.01em] text-[var(--text-primary)]/80">
                &ldquo;Think of the life you have lived until now as over and, as a dead man, see what&rsquo;s left as a bonus and live it according to Nature. Love the hand that fate deals you and play it as your own, for what could be more fitting?&rdquo;
              </p>
              <footer className="font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-[var(--text-primary)]/50">
                Marcus Aurelius · Meditations
              </footer>
            </blockquote>
          </div>

          {leadParagraphs.length > 0 && (
            <p className="max-w-[46ch] pt-1 font-sans text-[14px] leading-[1.7] text-[var(--text-primary)]/68">
              {leadParagraphs[0]}{' '}
              <span className="font-serif-editorial italic text-[17px] text-[var(--text-primary)]/85">
                {closingLine}
              </span>
            </p>
          )}
        </div>

        {/* Right: Exact Reference Corner-Tick Archival Mat with User's Childhood Photo */}
        <div className="flex justify-center md:col-span-6 md:justify-end">
          <figure className="w-full max-w-[390px]">
            <div className="relative overflow-hidden border border-[var(--text-primary)]/20 bg-[var(--bg-secondary)] p-2.5 shadow-[0_24px_54px_-24px_rgba(33,28,23,0.34)] transition-transform duration-300 ease-out hover:-translate-y-1 sm:p-3">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1 top-1 h-1.5 w-1.5 border-l border-t border-[var(--text-primary)]/35"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-1 top-1 h-1.5 w-1.5 border-r border-t border-[var(--text-primary)]/35"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 left-1 h-1.5 w-1.5 border-b border-l border-[var(--text-primary)]/35"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 right-1 h-1.5 w-1.5 border-b border-r border-[var(--text-primary)]/35"
              />

              <div className="relative overflow-hidden border border-[var(--text-primary)]/12 aspect-[1121/1403]">
                <img
                  src="/assets/aistudio/image_470697a5.png"
                  alt="Childhood photograph overlaid with the quote: we are born to create stuff"
                  width={1121}
                  height={1403}
                  loading="lazy"
                  decoding="async"
                  className="block h-full w-full select-none object-cover"
                />
              </div>
            </div>

            <figcaption className="mt-3 flex items-center justify-between font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--text-primary)]/55">
              <span>Fig. 01 · Early Frame</span>
              <span className="font-serif-editorial text-[14px] italic normal-case tracking-normal text-[var(--text-primary)]/75">
                Vishvajeet
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
};
