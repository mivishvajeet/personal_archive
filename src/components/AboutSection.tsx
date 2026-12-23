import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import { PerchingBirds } from './PerchingBirds';

interface AboutSectionProps {
  greeting: string;
  location: string;
  leadParagraphs: string[];
  paragraphs: string[];
  closingLine: string;
  soundEnabled?: boolean;
  onOpenListening: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({
  greeting,
  location,
  leadParagraphs,
  paragraphs,
  closingLine,
  soundEnabled = true,
  onOpenListening,
}) => {
  const stageRef = useRef<HTMLElement | null>(null);
  const firstLetterRef = useRef<HTMLSpanElement | null>(null);
  const hasAutoPlayedRef = useRef(false);

  const [expanded, setExpanded] = useState(false);
  const [rescueTrigger, setRescueTrigger] = useState(0);

  // Trigger the signature 'V' fall & small-bird rescue once when scrolled into view
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    let timer = 0;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAutoPlayedRef.current) {
          hasAutoPlayedRef.current = true;
          timer = window.setTimeout(() => {
            setRescueTrigger((n) => n + 1);
          }, 950);
          obs.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    obs.observe(el);

    return () => {
      obs.disconnect();
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  return (
    <section
      ref={stageRef}
      id="about"
      className="reveal-section scroll-mt-14 relative overflow-visible border-t border-[var(--border-subtle)]"
      aria-labelledby="about-me"
    >
      {/* Interactive Perching Birds — drag, throw, poke, and rescue the falling 'V' */}
      <PerchingBirds
        containerRef={stageRef}
        letterRef={firstLetterRef}
        rescueTrigger={rescueTrigger}
        soundEnabled={soundEnabled}
      />

      <div className="px-5 sm:px-6 pt-11 sm:pt-12 pb-12 sm:pb-14 space-y-5">
        {/* Heading (no inline photo rack) */}
        <div className="space-y-1.5">
          <h2
            id="about-me"
            className="text-[22px] sm:text-[26px] font-normal leading-[1.22] tracking-[-0.024em] text-[var(--text-primary)] text-balance"
          >
            A little about me.
          </h2>
          <p className="text-[13.5px] sm:text-[14px] text-[var(--text-muted)]">
            {greeting} {location} — building, reading, and figuring things out one detail at a time.
          </p>
        </div>

        {/* Authentic Lead Narrative */}
        <div className="max-w-[58ch] space-y-3.5 text-[15px] leading-[1.68] text-[var(--text-secondary)]">
          {leadParagraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        {/* Smooth Fold/Unfold Extended Story — exact same typography & color as above */}
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
          aria-hidden={!expanded}
        >
          <div className="overflow-hidden">
            <div className="max-w-[58ch] space-y-3.5 pt-0.5 pb-1 text-[15px] leading-[1.68] text-[var(--text-secondary)]">
              {paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
              <p className="pt-1 font-serif-editorial text-[20px] leading-snug text-[var(--text-primary)]">
                {closingLine}
              </p>
              <button
                type="button"
                tabIndex={expanded ? 0 : -1}
                onClick={onOpenListening}
                className="group/listen inline-flex items-center gap-1.5 pt-1 text-[13px] text-[var(--text-primary)] underline decoration-dashed decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)] cursor-pointer"
              >
                <span>Listen inside The Listening Room</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover/listen:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom row: "A little more about me" + interactive falling-'V' signature */}
        <div className="flex items-center gap-4 pt-2">
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
            className="group inline-flex cursor-pointer items-center gap-1.5 text-[14px] text-[var(--text-primary)] transition-colors hover:text-[var(--accent)] focus:outline-none focus-visible:underline"
          >
            <span>{expanded ? 'A little less about me' : 'A little more about me'}</span>
            {expanded ? (
              <ChevronDown
                className="w-3.5 h-3.5 rotate-180 transition-transform duration-300"
                aria-hidden="true"
              />
            ) : (
              <ArrowUpRight
                className="w-3.5 h-3.5 text-[var(--text-muted)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
                aria-hidden="true"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => setRescueTrigger((n) => n + 1)}
            data-cursor="Replay the bird"
            aria-label="Vishvajeet signature. Click to watch the V fall and the bird put it back."
            className="ml-auto cursor-pointer font-hand text-[30px] sm:text-[34px] leading-none text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] select-none focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--accent)] rounded-[4px]"
          >
            <span
              ref={firstLetterRef}
              className="inline-block origin-bottom will-change-transform"
              style={{ transform: 'rotate(-4deg)' }}
            >
              V
            </span>
            ishvajeet
          </button>
        </div>
      </div>
    </section>
  );
};
