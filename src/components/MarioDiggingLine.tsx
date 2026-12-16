import React from 'react';

/**
 * Crisp retro pixel-art Mario traveling along the Currently Building divider
 * line while swinging a pickaxe and kicking up tiny pixel dirt/spark chips.
 */
export const MarioDiggingLine: React.FC = () => {
  return (
    <div
      className="relative h-7 w-full overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Horizontal dashed blueprint track line */}
      <div className="absolute inset-x-0 bottom-[5px] h-px border-b border-dashed border-[var(--border-strong)] opacity-75" />

      {/* Subtle warm progress trail illuminated under the track */}
      <div className="mario-trail-glow absolute left-0 bottom-[5px] h-[1.5px] w-full origin-left bg-[var(--accent)]/60" />

      {/* Traveling Mario + Pickaxe + Pixel Dirt Chips (pure GPU translate3d carrier) */}
      <div className="mario-walker-track absolute left-0 right-7 bottom-[5px] h-6">
        <div className="mario-walker-actor relative h-full w-full">
          <div className="mario-walker-flip relative h-6 w-8">
            {/* Pixel-art Mario sprite (crispEdges) */}
            <svg
              viewBox="0 0 24 20"
              width="28"
              height="24"
              fill="none"
              shapeRendering="crispEdges"
              className="mario-bob block h-6 w-7 overflow-visible"
            >
              {/* Red Cap */}
              <path d="M4 2h6v1H4zM3 3h9v1H3z" fill="#e52521" />
              {/* Cap emblem white pixel */}
              <rect x="6" y="2" width="1" height="1" fill="#ffffff" />

              {/* Hair & Face */}
              <path d="M3 4h3v1H3zM2 5h2v2H2zM4 5h1v1H4zM3 7h2v1H3z" fill="#6b3b10" />
              <path
                d="M6 4h4v1H6zM5 5h6v1H5zM4 6h8v1H4zM5 7h5v1H5z"
                fill="#fbd0a0"
              />
              {/* Eye */}
              <rect x="8" y="5" width="1" height="1" fill="#18181b" />
              {/* Iconic Mustache */}
              <path d="M8 6h4v1H8zM7 7h4v1H7z" fill="#4a2508" />

              {/* Red shirt & arms */}
              <path d="M4 8h5v2H4zM2 9h3v2H2zM9 9h4v2H9z" fill="#e52521" />
              {/* Back hand */}
              <rect x="2" y="11" width="2" height="1" fill="#fbd0a0" />
              {/* Front hand holding pickaxe */}
              <rect x="12" y="10" width="2" height="2" fill="#fbd0a0" />

              {/* Blue Overalls + Yellow Buttons */}
              <path d="M5 8h1v3H5zM8 8h1v3H8zM4 11h6v3H4zM3 13h3v2H3zM8 13h3v2H8z" fill="#2563eb" />
              <rect x="5" y="11" width="1" height="1" fill="#facc15" />
              <rect x="8" y="11" width="1" height="1" fill="#facc15" />

              {/* Walking Boots (subtle alternating legs) */}
              <g className="mario-leg-a">
                <path d="M2 15h4v2H2zM8 15h4v2H8z" fill="#6b3b10" />
              </g>

              {/* Swinging Pixel Pickaxe */}
              <g className="mario-pickaxe">
                {/* Wooden handle */}
                <path
                  d="M13 10h1v1h-1zM14 9h1v1h-1zM15 8h1v1h-1zM16 7h1v1h-1zM17 6h1v1h-1z"
                  fill="#a16207"
                />
                {/* Steel pickaxe head */}
                <path
                  d="M15 4h3v1h-3zM17 5h2v1h-2zM18 6h2v2h-2zM19 8h1v2h-1z"
                  fill="#cbd5e1"
                />
                {/* Pickaxe metallic edge highlight */}
                <rect x="16" y="4" width="2" height="1" fill="#f8fafc" />
                <rect x="19" y="8" width="1" height="1" fill="#f0a542" />
              </g>
            </svg>

            {/* Pixel dirt / spark particles flying up at each pickaxe strike */}
            <span className="mario-chip mario-chip-1" />
            <span className="mario-chip mario-chip-2" />
            <span className="mario-chip mario-chip-3" />
          </div>
        </div>
      </div>
    </div>
  );
};
