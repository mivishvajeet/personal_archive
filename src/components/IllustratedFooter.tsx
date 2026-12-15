import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowUpRight,
  ArrowUp,
  Download,
  Copy,
  Check,
  Sparkles,
} from 'lucide-react';

interface IllustratedFooterProps {
  personal: {
    name: string;
    shortName: string;
    primaryTitle: string;
    tagline: string;
    location: string;
    email: string;
    github: string;
    githubDisplay: string;
  };
  linkedinUrl: string;
  theme: 'dark' | 'light';
  onDownloadResume: () => void;
  navLinks: { id: string; label: string }[];
}

// Pre-configured grass clusters across the horizon with distinct positions, heights, and animation variants
const GRASS_CLUSTERS = [
  { x: 65, y: 194, scale: 0.85, variant: 1 },
  { x: 120, y: 198, scale: 1.05, variant: 2 },
  { x: 195, y: 191, scale: 0.9, variant: 3 },
  { x: 280, y: 186, scale: 1.15, variant: 1 },
  { x: 355, y: 189, scale: 0.8, variant: 2 },
  { x: 460, y: 195, scale: 1.0, variant: 3 },
  { x: 540, y: 197, scale: 0.9, variant: 1 },
  { x: 645, y: 193, scale: 1.1, variant: 2 },
  { x: 735, y: 187, scale: 0.95, variant: 3 },
  { x: 825, y: 182, scale: 1.2, variant: 1 },
  { x: 960, y: 179, scale: 1.05, variant: 2 },
  { x: 1035, y: 184, scale: 0.9, variant: 3 },
  { x: 1130, y: 191, scale: 1.15, variant: 1 },
  { x: 1225, y: 195, scale: 0.95, variant: 2 },
  { x: 1330, y: 198, scale: 1.0, variant: 3 },
];

// Computes the exact vertical Y coordinate and slope angle along the midground meadow ridge for any X (0..1440)
function getMeadowTerrainY(x: number): number {
  const normalized = x / 1440;
  const base = 166;
  const wave1 = Math.sin(normalized * Math.PI * 2.2 + 0.4) * 7.5;
  const wave2 = Math.cos(normalized * Math.PI * 4.1 - 0.8) * 3.5;
  return base + wave1 + wave2;
}

function getMeadowSlopeDeg(x: number): number {
  const delta = 8;
  const y1 = getMeadowTerrainY(Math.max(80, x - delta));
  const y2 = getMeadowTerrainY(Math.min(1360, x + delta));
  const rad = Math.atan2(y2 - y1, delta * 2);
  return (rad * 180) / Math.PI;
}

const WAYPOINTS = [220, 520, 820, 1060, 740, 380, 940, 620];

export const IllustratedFooter: React.FC<IllustratedFooterProps> = ({
  personal,
  linkedinUrl,
  theme,
  onDownloadResume,
  navLinks,
}) => {
  const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 });
  const [catHovered, setCatHovered] = useState(false);
  const [catPurring, setCatPurring] = useState(false);
  const [playfulCatActive, setPlayfulCatActive] = useState(false);
  const [sleepingCatHovered, setSleepingCatHovered] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Cat 01: Primary roaming & scroll-boosted walking state
  const [catState, setCatState] = useState<{
    x: number;
    direction: 1 | -1;
    isWalking: boolean;
  }>({
    x: 680,
    direction: 1,
    isWalking: true,
  });

  // Cat 05: Second smaller patrol kitten strolling in the opposite direction along the foreground meadow!
  const [kittenState, setKittenState] = useState<{
    x: number;
    direction: 1 | -1;
    isWalking: boolean;
  }>({
    x: 420,
    direction: -1,
    isWalking: true,
  });

  const catRef = useRef({
    x: 680,
    targetX: 1040,
    direction: 1 as 1 | -1,
    isWalking: true,
    pauseUntil: 0,
    waypointIdx: 2,
    scrollBoost: 0,
  });

  const kittenRef = useRef({
    x: 420,
    targetX: 190,
    direction: -1 as 1 | -1,
    isWalking: true,
    pauseUntil: 0,
    waypointIdx: 0,
  });

  const svgRef = useRef<SVGSVGElement | null>(null);

  // Listen to window scroll to give the footer cats a lively scroll-linked walking boost
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const dy = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      if (dy > 1) {
        catRef.current.scrollBoost = Math.min(85, dy * 2.2);
        catRef.current.pauseUntil = 0;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      setCatState({ x: 860, direction: 1, isWalking: false });
      setKittenState({ x: 420, direction: 1, isWalking: false });
      return;
    }

    let animationFrameId: number;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      // Decay scroll boost smoothly
      catRef.current.scrollBoost *= 0.92;

      // --- UPDATE CAT 01 (Primary Explorer) ---
      const state = catRef.current;
      if (catHovered || catPurring) {
        if (state.isWalking) {
          state.isWalking = false;
          setCatState({ x: state.x, direction: state.direction, isWalking: false });
        }
      } else if (now < state.pauseUntil) {
        if (state.isWalking) {
          state.isWalking = false;
          setCatState({ x: state.x, direction: state.direction, isWalking: false });
        }
      } else {
        const dist = state.targetX - state.x;
        if (Math.abs(dist) < 4) {
          state.pauseUntil = now + 2000 + Math.random() * 1000;
          state.waypointIdx = (state.waypointIdx + 1) % WAYPOINTS.length;
          state.targetX = WAYPOINTS[state.waypointIdx];
          state.isWalking = false;
          setCatState({ x: state.x, direction: state.direction, isWalking: false });
        } else {
          const dir: 1 | -1 = dist > 0 ? 1 : -1;
          const speed = 48 + state.scrollBoost;
          state.x += dir * speed * dt;
          state.direction = dir;
          state.isWalking = true;
          setCatState({ x: state.x, direction: dir, isWalking: true });
        }
      }

      // --- UPDATE CAT 05 (Foreground Meadow Kitten) ---
      const kState = kittenRef.current;
      if (now < kState.pauseUntil) {
        if (kState.isWalking) {
          kState.isWalking = false;
          setKittenState({ x: kState.x, direction: kState.direction, isWalking: false });
        }
      } else {
        const kDist = kState.targetX - kState.x;
        if (Math.abs(kDist) < 4) {
          kState.pauseUntil = now + 1800 + Math.random() * 1400;
          kState.waypointIdx = (kState.waypointIdx + 3) % WAYPOINTS.length;
          kState.targetX = WAYPOINTS[kState.waypointIdx];
          kState.isWalking = false;
          setKittenState({ x: kState.x, direction: kState.direction, isWalking: false });
        } else {
          const kDir: 1 | -1 = kDist > 0 ? 1 : -1;
          const kSpeed = 38 + state.scrollBoost * 0.6;
          kState.x += kDir * kSpeed * dt;
          kState.direction = kDir;
          kState.isWalking = true;
          setKittenState({ x: kState.x, direction: kDir, isWalking: true });
        }
      }

      animationFrameId = requestAnimationFrame(step);
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [catHovered, catPurring]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setParallaxOffset({
      x: relX * 14,
      y: relY * 6,
    });
  };

  const handleMouseLeave = () => {
    setParallaxOffset({ x: 0, y: 0 });
  };

  // Click anywhere on the landscape to call the cats over to that spot
  const handleLandscapeClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const clickRatioX = (e.clientX - rect.left) / rect.width;
    const svgX = Math.max(150, Math.min(1290, clickRatioX * 1440));
    catRef.current.targetX = svgX;
    catRef.current.pauseUntil = 0;
    kittenRef.current.targetX = Math.max(150, Math.min(1290, svgX - 95));
    kittenRef.current.pauseUntil = 0;
  };

  const handleCatClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCatPurring(true);
    window.setTimeout(() => setCatPurring(false), 2600);
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(personal.email);
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2200);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const catY = getMeadowTerrainY(catState.x);
  const catSlope = getMeadowSlopeDeg(catState.x);
  const catLeftPercent = Math.max(8, Math.min(88, (catState.x / 1440) * 100));

  const kittenY = getMeadowTerrainY(kittenState.x) + 25;
  const kittenSlope = getMeadowSlopeDeg(kittenState.x) * 0.5;

  return (
    <footer
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full overflow-hidden pt-8 select-none"
      aria-label="Site footer and illustrated horizon sanctuary"
    >
      {/* =====================================================================
          LAYER A — ILLUSTRATED LIVING CAT SANCTUARY (SVG + CSS KEYFRAMES)
         ===================================================================== */}
      <div className="relative w-full h-[230px] sm:h-[270px] md:h-[300px] overflow-hidden no-print">
        {/* Subtle Horizon Atmospheric Sky Wash */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-700"
          style={{
            background:
              theme === 'dark'
                ? 'radial-gradient(ellipse 65% 85% at 72% 88%, rgba(45, 212, 191, 0.13) 0%, rgba(245, 158, 11, 0.08) 42%, transparent 75%)'
                : 'radial-gradient(ellipse 65% 85% at 72% 88%, rgba(251, 146, 60, 0.20) 0%, rgba(20, 184, 166, 0.10) 48%, transparent 78%)',
          }}
          aria-hidden="true"
        />

        {/* Dynamic Tooltip Pill tracking the Main Walking Cat */}
        <div
          style={{ left: `${catLeftPercent}%` }}
          className={`pointer-events-none absolute -translate-x-1/2 bottom-[122px] sm:bottom-[142px] z-20 transition-all duration-300 ${
            catHovered || catPurring
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-2 scale-95'
          }`}
        >
          <div className="px-3 py-1.5 rounded-lg bg-slate-900/95 dark:bg-[#111826]/95 border border-teal-500/30 text-[11px] font-mono-code text-teal-300 shadow-lg flex items-center gap-1.5 whitespace-nowrap">
            <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
            <span>
              {catPurring
                ? 'prrr... curious by nature ✦'
                : 'Click any hill to guide the cats over'}
            </span>
          </div>
        </div>

        {/* Master Responsive SVG Landscape */}
        <svg
          ref={svgRef}
          onClick={handleLandscapeClick}
          viewBox="0 0 1440 260"
          preserveAspectRatio="xMidYMax slice"
          className="w-full h-full block cursor-pointer"
          role="img"
          aria-label="Illustrated landscape with a warm sun, stepped horizon hills, swaying grass, and animated cats roaming the meadow"
        >
          <defs>
            <radialGradient id="celestialCoreLight" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF7ED" />
              <stop offset="45%" stopColor="#FBBF24" />
              <stop offset="85%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="celestialCoreDark" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.85" />
              <stop offset="85%" stopColor="#2DD4BF" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#080B11" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="horizonRibbonLight" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FAF8F5" stopOpacity="0" />
              <stop offset="25%" stopColor="#FDE68A" stopOpacity="0.45" />
              <stop offset="58%" stopColor="#FB923C" stopOpacity="0.55" />
              <stop offset="82%" stopColor="#2DD4BF" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#FAF8F5" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="horizonRibbonDark" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#080B11" stopOpacity="0" />
              <stop offset="28%" stopColor="#1E293B" stopOpacity="0.65" />
              <stop offset="62%" stopColor="#F59E0B" stopOpacity="0.28" />
              <stop offset="80%" stopColor="#2DD4BF" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#080B11" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="distantHillLight" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E6DFD3" />
              <stop offset="100%" stopColor="#EFECE6" />
            </linearGradient>

            <linearGradient id="distantHillDark" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#111827" />
              <stop offset="100%" stopColor="#0B0F19" />
            </linearGradient>

            <linearGradient id="midHillLight" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#DDD5C7" />
              <stop offset="100%" stopColor="#EAE5DC" />
            </linearGradient>

            <linearGradient id="midHillDark" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0E1525" />
              <stop offset="100%" stopColor="#090D16" />
            </linearGradient>
          </defs>

          {/* -----------------------------------------------------------------
              1. CELESTIAL SKY & DATA CONSTELLATION LAYER
             ----------------------------------------------------------------- */}
          <g
            style={{
              transform: `translate3d(${parallaxOffset.x * -0.35}px, ${parallaxOffset.y * -0.35}px, 0)`,
              transition: 'transform 400ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <g className="opacity-45 dark:opacity-75 transition-opacity duration-500">
              <line
                x1="210"
                y1="58"
                x2="265"
                y2="42"
                stroke={theme === 'dark' ? '#2DD4BF' : '#0D9488'}
                strokeWidth="0.75"
                strokeDasharray="2 3"
                opacity="0.5"
              />
              <line
                x1="265"
                y1="42"
                x2="315"
                y2="64"
                stroke={theme === 'dark' ? '#2DD4BF' : '#0D9488'}
                strokeWidth="0.75"
                strokeDasharray="2 3"
                opacity="0.5"
              />
              <circle cx="210" cy="58" r="2" fill={theme === 'dark' ? '#2DD4BF' : '#0D9488'} />
              <circle cx="265" cy="42" r="2.5" fill={theme === 'dark' ? '#F59E0B' : '#EA580C'} />
              <circle cx="315" cy="64" r="1.8" fill={theme === 'dark' ? '#2DD4BF' : '#0D9488'} />

              <circle
                cx="480"
                cy="38"
                r="1.5"
                fill={theme === 'dark' ? '#E2E8F0' : '#94A3B8'}
                className="footer-star-1"
              />
              <circle
                cx="620"
                cy="52"
                r="1.8"
                fill={theme === 'dark' ? '#2DD4BF' : '#0D9488'}
                className="footer-star-2"
              />
              <circle
                cx="830"
                cy="32"
                r="1.5"
                fill={theme === 'dark' ? '#FDE68A' : '#D97706'}
                className="footer-star-1"
              />
              <circle
                cx="1210"
                cy="48"
                r="1.6"
                fill={theme === 'dark' ? '#2DD4BF' : '#0D9488'}
                className="footer-star-2"
              />
            </g>

            {/* Warm Sun / Celestial Orb */}
            <g className="footer-celestial-orb" transform="translate(1015, 112)">
              <circle
                cx="0"
                cy="0"
                r="92"
                fill={
                  theme === 'dark'
                    ? 'url(#celestialCoreDark)'
                    : 'url(#celestialCoreLight)'
                }
                className="footer-halo-breathe"
                opacity={theme === 'dark' ? '0.45' : '0.55'}
              />
              <circle
                cx="0"
                cy="0"
                r="58"
                fill="none"
                stroke={theme === 'dark' ? '#F59E0B' : '#EA580C'}
                strokeWidth="0.75"
                strokeDasharray="3 5"
                opacity="0.35"
              />
              <circle
                cx="0"
                cy="0"
                r="34"
                fill={theme === 'dark' ? '#F59E0B' : '#F97316'}
                opacity={theme === 'dark' ? '0.9' : '0.92'}
              />
              <circle
                cx="0"
                cy="0"
                r="26"
                fill={theme === 'dark' ? '#FDE68A' : '#FFEDD5'}
                opacity={theme === 'dark' ? '0.85' : '0.9'}
              />
            </g>
          </g>

          {/* -----------------------------------------------------------------
              2. DISTANT RIDGE + CAT 02 (THE STARGAZER ON THE LEFT CREST)
             ----------------------------------------------------------------- */}
          <g
            style={{
              transform: `translate3d(${parallaxOffset.x * 0.25}px, ${parallaxOffset.y * 0.2}px, 0)`,
              transition: 'transform 400ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <rect
              x="0"
              y="148"
              width="1440"
              height="6"
              fill={
                theme === 'dark'
                  ? 'url(#horizonRibbonDark)'
                  : 'url(#horizonRibbonLight)'
              }
            />
            <rect
              x="0"
              y="158"
              width="1440"
              height="4"
              fill={
                theme === 'dark'
                  ? 'url(#horizonRibbonDark)'
                  : 'url(#horizonRibbonLight)'
              }
              opacity="0.7"
            />

            <path
              d="M0,192 C180,164 340,152 540,172 C740,192 910,142 1140,156 C1280,164 1370,178 1440,172 L1440,260 L0,260 Z"
              fill={
                theme === 'dark'
                  ? 'url(#distantHillDark)'
                  : 'url(#distantHillLight)'
              }
            />
            <path
              d="M0,192 C180,164 340,152 540,172 C740,192 910,142 1140,156 C1280,164 1370,178 1440,172"
              fill="none"
              stroke={theme === 'dark' ? 'rgba(45, 212, 191, 0.22)' : 'rgba(234, 88, 12, 0.22)'}
              strokeWidth="1"
            />

            {/* CAT 02: Distant Stargazer Cat perched on the left ridge (x=315, y=136) */}
            <g transform="translate(315, 136) scale(0.75)" opacity="0.88">
              {/* Tail swaying gently */}
              <g className="footer-cat-tail" style={{ transformOrigin: '8px 34px' }}>
                <path
                  d="M9,34 C-2,34 -8,25 -5,17 C-3,13 1,15 0,20"
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </g>
              {/* Sitting Silhouette Body */}
              <path
                d="M8,36 C8,24 12,17 19,17 C26,17 29,25 29,36 Z"
                fill="#1E293B"
              />
              {/* Head looking up at the constellation */}
              <circle cx="20" cy="11" r="7.5" fill="#1E293B" />
              <polygon points="13.5,7 15,0 19.5,5" fill="#1E293B" />
              <polygon points="20.5,5 25,0 26.5,7.5" fill="#1E293B" />
              <circle cx="17" cy="9.5" r="1.2" fill="#2DD4BF" />
            </g>
          </g>

          {/* -----------------------------------------------------------------
              3. MIDGROUND TERRACE + CAT 01 (ROAMING EXPLORER) + CAT 03 (PLAYFUL HUNTER)
             ----------------------------------------------------------------- */}
          <g
            style={{
              transform: `translate3d(${parallaxOffset.x * 0.55}px, ${parallaxOffset.y * 0.35}px, 0)`,
              transition: 'transform 400ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* Midground Knoll */}
            <path
              d="M0,204 C220,194 410,168 650,184 C880,199 980,162 1190,178 C1310,187 1390,196 1440,192 L1440,260 L0,260 Z"
              fill={theme === 'dark' ? 'url(#midHillDark)' : 'url(#midHillLight)'}
            />

            {/* Floating Firefly 1 */}
            <g className="footer-firefly" transform="translate(885, 134)">
              <circle
                cx="0"
                cy="0"
                r="6"
                fill={theme === 'dark' ? '#2DD4BF' : '#F59E0B'}
                opacity="0.25"
              />
              <circle
                cx="0"
                cy="0"
                r="2.2"
                fill={theme === 'dark' ? '#5EEAD4' : '#EA580C'}
              />
            </g>

            {/* CAT 03: Playful Firefly-Chaser Cat on the Right Knoll (x=1195, y=154) */}
            <g
              transform={`translate(1195, ${playfulCatActive ? 146 : 154}) rotate(${
                playfulCatActive ? -12 : 0
              }) scale(0.88)`}
              style={{ transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)' }}
              onMouseEnter={() => setPlayfulCatActive(true)}
              onMouseLeave={() => setPlayfulCatActive(false)}
              onClick={(e) => {
                e.stopPropagation();
                setPlayfulCatActive(true);
                window.setTimeout(() => setPlayfulCatActive(false), 900);
              }}
              className="cursor-pointer"
            >
              {/* Nearby bobbing firefly */}
              <circle
                cx="-18"
                cy="-6"
                r="2"
                fill="#F59E0B"
                className="footer-star-1"
              />
              <circle
                cx="-18"
                cy="-6"
                r="5"
                fill="#F59E0B"
                opacity="0.25"
              />

              {/* Playful Crouched Body facing left toward the firefly */}
              <path
                d="M4,28 C4,19 12,16 24,18 C32,19 36,22 36,28 Z"
                fill="#1E293B"
              />
              {/* Perked Tail */}
              <g className="footer-cat-tail-walking" style={{ transformOrigin: '34px 22px' }}>
                <path
                  d="M34,22 C43,18 48,9 44,2"
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                />
              </g>
              {/* Head & Raised Front Paw batting at the firefly */}
              <circle cx="7" cy="17" r="7.5" fill="#1E293B" />
              <polygon points="2,12 4,4 8,10" fill="#1E293B" />
              <polygon points="8,10 12,3 14,11" fill="#1E293B" />
              <circle cx="4" cy="16" r="1.4" fill="#2DD4BF" />
              {/* Raised Front Paw */}
              <path
                d={playfulCatActive ? 'M3,23 Q-7,15 -11,9' : 'M3,24 Q-3,22 -5,19'}
                fill="none"
                stroke="#1E293B"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
            </g>

            {/* ===============================================================
                CAT 01: PRIMARY ROAMING QUADRUPED WALKING CAT COMPANION
               =============================================================== */}
            <g
              transform={`translate(${catState.x}, ${catY}) rotate(${catSlope * 0.65})`}
              onMouseEnter={() => setCatHovered(true)}
              onMouseLeave={() => setCatHovered(false)}
              onClick={handleCatClick}
              className="cursor-pointer"
              role="button"
              tabIndex={0}
              aria-label="Walking cat companion — click to pet or click anywhere on the horizon to guide"
            >
              <g transform={`scale(${catState.direction}, 1)`}>
                <rect x="-36" y="-42" width="76" height="54" fill="transparent" />

                <ellipse
                  cx="0"
                  cy="1"
                  rx="21"
                  ry="3.2"
                  fill={theme === 'dark' ? '#04060A' : '#B8A996'}
                  opacity="0.65"
                />

                {/* Far-Side Legs */}
                <g
                  className={catState.isWalking ? 'footer-cat-leg-b' : ''}
                  style={{ transformOrigin: '-12px -14px' }}
                >
                  <path
                    d="M-12,-14 L-15,-6 L-12,0"
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>

                <g
                  className={catState.isWalking ? 'footer-cat-leg-a' : ''}
                  style={{ transformOrigin: '11px -14px' }}
                >
                  <path
                    d="M11,-14 L12,-6 L14,0"
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth="3.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>

                {/* Torso, Tail & Head */}
                <g
                  className={
                    catState.isWalking ? 'footer-cat-body-walking' : 'footer-cat-body'
                  }
                  style={{ transformOrigin: '0px -16px' }}
                >
                  <g
                    className={
                      catState.isWalking ? 'footer-cat-tail-walking' : 'footer-cat-tail'
                    }
                    style={{ transformOrigin: '-15px -18px' }}
                  >
                    <path
                      d="M-14,-17 C-24,-20 -29,-31 -24,-38 C-21,-42 -16,-39 -18,-34"
                      fill="none"
                      stroke="#1E293B"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M-15,-18 C-23,-21 -27,-30 -23,-37"
                      fill="none"
                      stroke={theme === 'dark' ? '#F59E0B' : '#FB923C'}
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      opacity="0.85"
                    />
                  </g>

                  <path
                    d="M-16,-14 C-17,-21 -10,-23 -1,-22 C7,-21 14,-22 16,-15 C17,-11 13,-9 8,-10 L-11,-10 C-14,-10 -16,-11 -16,-14 Z"
                    fill="#1E293B"
                  />

                  <path
                    d="M-14,-20 C-7,-22.5 5,-22 14,-19"
                    fill="none"
                    stroke={theme === 'dark' ? '#F59E0B' : '#FB923C'}
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />

                  <path
                    d="M12,-20 L15,-12"
                    stroke="#2DD4BF"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                  />
                  <circle cx="15.5" cy="-11.5" r="1.6" fill="#F59E0B" />

                  <g
                    className={catState.isWalking ? 'footer-cat-head-walking' : ''}
                    style={{ transformOrigin: '15px -19px' }}
                  >
                    <path
                      d="M11,-21 C11,-27 16,-29 21,-28 C25,-27 27,-23 27,-20 C27,-17 23,-15 18,-15 C14,-15 11,-17 11,-21 Z"
                      fill="#1E293B"
                    />
                    <polygon points="13,-26 15,-34 19,-27" fill="#0F172A" />
                    <g className="footer-cat-ear" style={{ transformOrigin: '20px -27px' }}>
                      <polygon points="17,-27 22,-35 24,-26" fill="#1E293B" />
                      <polygon
                        points="18.3,-27.2 21.5,-32.8 22.8,-26.8"
                        fill={theme === 'dark' ? '#F59E0B' : '#FB923C'}
                        opacity="0.75"
                      />
                    </g>
                    <ellipse
                      cx="22.8"
                      cy="-21.5"
                      rx="1.5"
                      ry={catHovered || catPurring ? '0.55' : '1.6'}
                      fill="#2DD4BF"
                    />
                    <line
                      x1="25.5"
                      y1="-19"
                      x2="31.5"
                      y2="-20"
                      stroke={theme === 'dark' ? '#94A3B8' : '#64748B'}
                      strokeWidth="0.65"
                      opacity="0.75"
                    />
                    <line
                      x1="25.5"
                      y1="-17.8"
                      x2="31"
                      y2="-17.2"
                      stroke={theme === 'dark' ? '#94A3B8' : '#64748B'}
                      strokeWidth="0.65"
                      opacity="0.75"
                    />
                  </g>
                </g>

                {/* Near-Side Legs */}
                <g
                  className={catState.isWalking ? 'footer-cat-leg-a' : ''}
                  style={{ transformOrigin: '-10px -13px' }}
                >
                  <path
                    d="M-10,-13 L-13,-6 L-9,0"
                    fill="none"
                    stroke="#1E293B"
                    strokeWidth="3.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <ellipse cx="-8" cy="0" rx="2.2" ry="1.2" fill="#1E293B" />
                </g>

                <g
                  className={catState.isWalking ? 'footer-cat-leg-b' : ''}
                  style={{ transformOrigin: '13px -13px' }}
                >
                  <path
                    d="M13,-13 L14,-6 L16,0"
                    fill="none"
                    stroke="#1E293B"
                    strokeWidth="3.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <ellipse cx="16.8" cy="0" rx="2.1" ry="1.2" fill="#1E293B" />
                </g>
              </g>
            </g>
          </g>

          {/* -----------------------------------------------------------------
              4. FOREGROUND MEADOW RIDGE + CAT 05 (FOREGROUND KITTEN) & GRASS
             ----------------------------------------------------------------- */}
          <g
            style={{
              transform: `translate3d(${parallaxOffset.x * 0.85}px, 0px, 0)`,
              transition: 'transform 400ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* Swaying Grass Clusters */}
            {GRASS_CLUSTERS.map((cluster, idx) => (
              <g
                key={idx}
                transform={`translate(${cluster.x}, ${cluster.y}) scale(${cluster.scale})`}
              >
                <path
                  d="M0,18 Q-4,7 -9,-2"
                  fill="none"
                  stroke={theme === 'dark' ? '#14B8A6' : '#0F766E'}
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  className={`footer-grass-blade-${cluster.variant}`}
                  style={{ transformOrigin: '0px 18px' }}
                />
                <path
                  d="M3,18 Q4,4 1,-7"
                  fill="none"
                  stroke={theme === 'dark' ? '#2DD4BF' : '#0D9488'}
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  className={`footer-grass-blade-${(cluster.variant % 3) + 1}`}
                  style={{ transformOrigin: '3px 18px' }}
                />
                <path
                  d="M6,18 Q11,8 15,0"
                  fill="none"
                  stroke={theme === 'dark' ? '#0D9488' : '#115E59'}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  className={`footer-grass-blade-${((cluster.variant + 1) % 3) + 1}`}
                  style={{ transformOrigin: '6px 18px' }}
                />
                {idx % 3 === 0 && (
                  <circle
                    cx="1"
                    cy="-7"
                    r="1.7"
                    fill={theme === 'dark' ? '#F59E0B' : '#EA580C'}
                    className={`footer-grass-blade-${(cluster.variant % 3) + 1}`}
                    style={{ transformOrigin: '3px 18px' }}
                  />
                )}
              </g>
            ))}

            {/* Foreground Meadow Base — Matches Layer B Background Exactly */}
            <path
              d="M0,210 C190,196 390,214 630,202 C860,190 1090,192 1290,204 C1365,208 1410,211 1440,209 L1440,262 L0,262 Z"
              className="fill-[#F3EFEA] dark:fill-[#06090F] transition-colors duration-500"
            />
            <path
              d="M0,210 C190,196 390,214 630,202 C860,190 1090,192 1290,204 C1365,208 1410,211 1440,209"
              fill="none"
              stroke={
                theme === 'dark'
                  ? 'rgba(45, 212, 191, 0.28)'
                  : 'rgba(13, 148, 136, 0.25)'
              }
              strokeWidth="1.2"
            />

            {/* CAT 05: Smaller Foreground Kitten Strolling in Counter-Rhythm */}
            <g
              transform={`translate(${kittenState.x}, ${kittenY}) rotate(${kittenSlope}) scale(0.72)`}
            >
              <g transform={`scale(${kittenState.direction}, 1)`}>
                <ellipse
                  cx="0"
                  cy="1"
                  rx="18"
                  ry="2.5"
                  fill={theme === 'dark' ? '#020408' : '#C9C0B3'}
                  opacity="0.55"
                />
                <g
                  className={kittenState.isWalking ? 'footer-cat-leg-b' : ''}
                  style={{ transformOrigin: '-10px -12px' }}
                >
                  <path
                    d="M-10,-12 L-12,-5 L-10,0"
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth="3.4"
                    strokeLinecap="round"
                  />
                </g>
                <g
                  className={kittenState.isWalking ? 'footer-cat-leg-a' : ''}
                  style={{ transformOrigin: '10px -12px' }}
                >
                  <path
                    d="M10,-12 L11,-5 L13,0"
                    fill="none"
                    stroke="#0F172A"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </g>
                <g
                  className={
                    kittenState.isWalking ? 'footer-cat-body-walking' : 'footer-cat-body'
                  }
                  style={{ transformOrigin: '0px -14px' }}
                >
                  <g
                    className={
                      kittenState.isWalking ? 'footer-cat-tail-walking' : 'footer-cat-tail'
                    }
                    style={{ transformOrigin: '-13px -16px' }}
                  >
                    <path
                      d="M-12,-15 C-21,-18 -25,-28 -20,-34"
                      fill="none"
                      stroke="#334155"
                      strokeWidth="3.8"
                      strokeLinecap="round"
                    />
                  </g>
                  <path
                    d="M-14,-12 C-15,-18 -9,-20 0,-19 C7,-18 12,-19 14,-13 C15,-10 12,-8 7,-9 L-10,-9 C-12,-9 -14,-10 -14,-12 Z"
                    fill="#334155"
                  />
                  <path
                    d="M10,-17 L13,-10"
                    stroke="#F59E0B"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M10,-19 C10,-25 14,-26.5 19,-25.5 C23,-24.5 25,-21 25,-18 C25,-15 21,-13.5 16,-13.5 C12.5,-13.5 10,-15.5 10,-19 Z"
                    fill="#334155"
                  />
                  <polygon points="12,-23 14,-30 17.5,-24" fill="#1E293B" />
                  <polygon points="16,-24 20.5,-31 22,-23" fill="#334155" />
                  <circle cx="20.5" cy="-19.5" r="1.4" fill="#FDE68A" />
                </g>
                <g
                  className={kittenState.isWalking ? 'footer-cat-leg-a' : ''}
                  style={{ transformOrigin: '-8px -11px' }}
                >
                  <path
                    d="M-8,-11 L-10.5,-5 L-7.5,0"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </g>
                <g
                  className={kittenState.isWalking ? 'footer-cat-leg-b' : ''}
                  style={{ transformOrigin: '11.5px -11px' }}
                >
                  <path
                    d="M11.5,-11 L12.5,-5 L14.5,0"
                    fill="none"
                    stroke="#334155"
                    strokeWidth="3.4"
                    strokeLinecap="round"
                  />
                </g>
              </g>
            </g>
          </g>
        </svg>
      </div>

      {/* =====================================================================
          LAYER B — FUNCTIONAL STRUCTURED FOOTER (WITH SLEEPING CAT 04)
         ===================================================================== */}
      <div className="bg-[#F3EFEA] dark:bg-[#06090F] text-[#0F172A] dark:text-[#F8FAFC] transition-colors duration-500 pt-6 pb-14">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
          {/* Top Multi-Column Functional Grid */}
          <div className="relative grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-slate-900/[0.08] dark:border-white/[0.08]">
            {/* CAT 04: Cozy Curled-Up Sleeping Cat resting on the bottom border of the functional grid */}
            <div
              onMouseEnter={() => setSleepingCatHovered(true)}
              onMouseLeave={() => setSleepingCatHovered(false)}
              className="no-print hidden sm:flex items-center gap-2 absolute right-6 -bottom-[11px] z-10 cursor-pointer group"
              title="Napping on the footer divider"
            >
              <span
                className={`font-mono-code text-[10px] text-teal-700 dark:text-teal-400 transition-opacity duration-300 ${
                  sleepingCatHovered ? 'opacity-100' : 'opacity-65'
                }`}
              >
                {sleepingCatHovered ? 'prrr... ✦' : 'zZz'}
              </span>
              <svg width="42" height="20" viewBox="0 0 42 20" className="overflow-visible">
                {/* Curled sleeping cat body */}
                <g className="footer-cat-body" style={{ transformOrigin: '21px 16px' }}>
                  <ellipse cx="20" cy="13" rx="12" ry="6.5" fill="#1E293B" />
                  <circle cx="11" cy="13" r="5.5" fill="#0F172A" />
                  <polygon points="7,9 8.5,4 12,8" fill="#1E293B" />
                  <polygon points="11,8 14,3.5 15.5,9" fill="#1E293B" />
                  {/* Curled tail wrapped around */}
                  <path
                    d="M31,14 C36,14 38,18 32,18 L22,18"
                    fill="none"
                    stroke="#2DD4BF"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </g>
              </svg>
            </div>

            {/* Column 1: Brand Identity & Sign-off (5 Cols — No VD Logo Box) */}
            <div className="md:col-span-5 space-y-4">
              <div>
                <p className="font-display text-lg font-semibold text-slate-900 dark:text-white leading-none">
                  {personal.name}
                </p>
                <p className="font-mono-code text-[11px] text-amber-700 dark:text-teal-400 mt-1.5">
                  Human · A little bit of everything
                </p>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
                {personal.tagline}
              </p>

              <p className="font-serif-italic text-lg text-amber-700 dark:text-teal-300 pt-1">
                Built with curiosity.
              </p>
            </div>

            {/* Column 2: Section Navigation (3 Cols) */}
            <div className="md:col-span-3 space-y-3 no-print">
              <span className="block font-mono-code text-[11px] uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Navigation
              </span>
              <ul className="grid grid-cols-2 sm:grid-cols-1 gap-2">
                {navLinks.map((link, idx) => (
                  <li key={link.id}>
                    <a
                      href={`#${link.id}`}
                      className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
                    >
                      <span className="font-mono-code text-[10px] text-slate-400 dark:text-slate-600">
                        0{idx + 1}
                      </span>
                      <span>{link.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Direct Channels & Dossier Actions (4 Cols) */}
            <div className="md:col-span-4 space-y-3">
              <span className="block font-mono-code text-[11px] uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Channels &amp; Dossier
              </span>

              <ul className="space-y-2.5 text-xs">
                <li className="flex items-center justify-between gap-2">
                  <a
                    href={`mailto:${personal.email}`}
                    className="text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 transition-colors truncate"
                  >
                    {personal.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="no-print inline-flex items-center gap-1 font-mono-code text-[11px] text-teal-700 dark:text-teal-400 hover:underline cursor-pointer shrink-0"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </li>

                <li>
                  <a
                    href={personal.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
                  >
                    <span>GitHub ({personal.githubDisplay})</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                </li>

                <li>
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
                  >
                    <span>LinkedIn Profile</span>
                    <ArrowUpRight className="w-3 h-3 shrink-0" />
                  </a>
                </li>

                <li className="pt-1 no-print">
                  <button
                    type="button"
                    onClick={onDownloadResume}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-teal-400/15 border border-slate-900 dark:border-teal-400/30 text-white dark:text-teal-300 font-mono-code text-[11px] hover:bg-teal-700 dark:hover:bg-teal-400/25 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Resume (PDF)</span>
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar: Copyright, Location & Back-to-Top */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-code text-[11px]">
              <span>
                &copy; {new Date().getFullYear()} {personal.name}
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span>{personal.location}</span>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="no-print group inline-flex items-center gap-2 font-mono-code text-[11px] text-slate-600 dark:text-slate-400 hover:text-teal-700 dark:hover:text-teal-300 transition-colors cursor-pointer"
            >
              <span>Back to top</span>
              <span className="w-6 h-6 rounded-md bg-white dark:bg-[#111723] border border-slate-200 dark:border-slate-800 group-hover:border-teal-500/50 flex items-center justify-center transition-colors">
                <ArrowUp className="w-3 h-3 group-hover:-translate-y-0.5 transition-transform" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
