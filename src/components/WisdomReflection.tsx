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
  return (
    <div className={compact ? 'space-y-3 pt-1' : 'space-y-3.5 pt-2'}>
      <p className="text-[var(--text-secondary)]">
        {WISDOM_LEAD}
      </p>

      <p
        className={`font-serif-editorial not-italic font-normal leading-[1.32] tracking-[-0.015em] text-[var(--text-primary)] ${
          compact ? 'text-[21px] sm:text-[24px]' : 'text-[23px] sm:text-[28px]'
        }`}
      >
        is realizing how small I am, and unwise, and how far I have yet to go
        <span className="text-[var(--accent)]">.</span>
      </p>
    </div>
  );
};
