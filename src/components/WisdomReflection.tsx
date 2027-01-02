import React from 'react';

export const WISDOM_LEAD =
  'Maybe that’s enlightenment enough—to know there is no final resting place for the mind, no moment of smug clarity. Perhaps wisdom';

export const WISDOM_SIGNATURE_TEXT =
  'is realizing how small I am, and unwise, and how far I have yet to go.';

export const isWisdomParagraph = (text: string): boolean =>
  text.includes(WISDOM_SIGNATURE_TEXT);

interface WisdomReflectionProps {
  compact?: boolean;
}

export const WisdomReflection: React.FC<WisdomReflectionProps> = ({ compact = false }) => {
  const sizeClass = compact
    ? 'text-[21px] sm:text-[24px]'
    : 'text-[23px] sm:text-[28px]';

  return (
    <div className={compact ? 'space-y-3 pt-1' : 'space-y-3.5 pt-2'}>
      <p className="text-[var(--text-secondary)]">
        {WISDOM_LEAD}
      </p>

      <p
        className={`font-serif-editorial not-italic font-normal leading-[1.34] tracking-[-0.015em] ${sizeClass}`}
      >
        <span className="bg-[linear-gradient(100deg,var(--text-primary)_0%,var(--text-primary)_38%,var(--text-muted)_64%,var(--accent)_100%)] bg-[length:160%_100%] bg-left bg-clip-text text-transparent transition-[background-position] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-right selection:bg-[var(--accent)] selection:text-[var(--accent-ink)] motion-reduce:transition-none">
          is realizing how small I am, and unwise, and how far I have yet to go.
        </span>
      </p>
    </div>
  );
};
