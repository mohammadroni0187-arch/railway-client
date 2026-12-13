import { cn } from "@/lib/utils";

const coaches = [150, 268, 386];
const coachWindows = [10, 34, 58, 82];
const poles = [
  { x: 64, dir: 1 },
  { x: 452, dir: 1 },
  { x: 736, dir: -1 },
];

/**
 * Original illustration: an electric intercity train racing through rolling
 * hills at sunset. Drawn in the product palette (navy / white / orange) so it
 * sits naturally inside the hero panel.
 */
export default function TrainScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 760 440"
      role="img"
      aria-label="Illustration of an electric train speeding along a track through hills at sunset"
      className={cn("h-auto w-full", className)}
    >
      <defs>
        <linearGradient id="ts-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#050f28" />
          <stop offset="45%" stopColor="#0f2a5c" />
          <stop offset="78%" stopColor="#1e4fa8" />
          <stop offset="100%" stopColor="#f0a25e" />
        </linearGradient>
        <linearGradient id="ts-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#12305f" />
          <stop offset="100%" stopColor="#050f28" />
        </linearGradient>
        <radialGradient id="ts-sun-glow">
          <stop offset="0%" stopColor="#ffb26b" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ffb26b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ts-beam" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ts-coach" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#d9e4f6" />
        </linearGradient>
        <clipPath id="ts-frame">
          <rect width="760" height="440" rx="28" />
        </clipPath>
      </defs>

      <g clipPath="url(#ts-frame)">
        {/* --- sky --------------------------------------------------- */}
        <rect width="760" height="440" fill="url(#ts-sky)" />

        {/* stars */}
        <g fill="#ffffff">
          <circle cx="72" cy="54" r="1.8" opacity="0.7" />
          <circle cx="176" cy="92" r="1.4" opacity="0.5" />
          <circle cx="292" cy="44" r="1.9" opacity="0.75" />
          <circle cx="418" cy="76" r="1.4" opacity="0.45" />
          <circle cx="128" cy="140" r="1.3" opacity="0.4" />
          <circle cx="356" cy="122" r="1.5" opacity="0.5" />
          <circle cx="700" cy="46" r="1.7" opacity="0.6" />
        </g>

        {/* clouds */}
        <g fill="#ffffff" opacity="0.1">
          <ellipse cx="140" cy="98" rx="72" ry="14" />
          <ellipse cx="192" cy="84" rx="46" ry="11" />
          <ellipse cx="524" cy="72" rx="66" ry="13" />
          <ellipse cx="578" cy="88" rx="44" ry="10" />
          <ellipse cx="330" cy="150" rx="58" ry="10" opacity="0.7" />
        </g>

        {/* sun */}
        <circle cx="590" cy="276" r="152" fill="url(#ts-sun-glow)" />
        <circle cx="590" cy="276" r="52" fill="#ffb26b" />
        <circle cx="590" cy="276" r="52" fill="#f97316" opacity="0.35" />

        {/* --- land -------------------------------------------------- */}
        <path
          d="M-20 322 L64 216 L132 272 L226 178 L316 272 L392 226 L468 300 L552 240 L636 300 L716 246 L780 322 Z"
          fill="#173a82"
          opacity="0.9"
        />
        <path
          d="M-20 322 Q70 268 160 306 Q250 344 340 300 Q430 260 520 306 Q610 350 700 302 Q750 280 780 302 L780 344 L-20 344 Z"
          fill="#0d2450"
        />
        <rect y="316" width="760" height="124" fill="url(#ts-ground)" />
        <rect y="316" width="760" height="5" fill="#ffb26b" opacity="0.4" />

        {/* --- catenary --------------------------------------------- */}
        <g stroke="#93c5fd" strokeOpacity="0.32" strokeWidth="2.5" strokeLinecap="round">
          <line x1="-10" y1="254" x2="770" y2="254" />
        </g>
        {poles.map(({ x, dir }) => (
          <g key={x} fill="#0f2a5c">
            <rect x={x} y="236" width="8" height="156" rx="3" />
            <rect
              x={dir === 1 ? x + 8 : x - 56}
              y="244"
              width="56"
              height="5"
              rx="2.5"
            />
            <rect x={x - 5} y="386" width="18" height="9" rx="3" fill="#0a1c3f" />
          </g>
        ))}

        {/* --- track ------------------------------------------------- */}
        <rect y="372" width="760" height="68" fill="#0a1c3f" opacity="0.75" />
        <g fill="#1c3663">
          {Array.from({ length: 29 }, (_, i) => (
            <rect key={i} x={i * 28 - 6} y="390" width="16" height="15" rx="3" />
          ))}
        </g>
        <rect y="384" width="760" height="6" fill="#94a3b8" />
        <rect y="384" width="760" height="2" fill="#e2e8f0" />

        {/* --- speed trails ------------------------------------------ */}
        <g className="train-streaks">
          <rect x="-40" y="304" width="152" height="6" rx="3" fill="#f97316" opacity="0.75" />
          <rect x="-40" y="330" width="112" height="5" rx="2.5" fill="#ffffff" opacity="0.32" />
          <rect x="-40" y="356" width="78" height="5" rx="2.5" fill="#ffffff" opacity="0.2" />
          <rect x="-40" y="282" width="92" height="4" rx="2" fill="#f97316" opacity="0.4" />
        </g>

        {/* --- train -------------------------------------------------- */}
        <g className="train-bob">
          {/* coaches */}
          {coaches.map((x) => (
            <g key={x}>
              <rect x={x} y="292" width="110" height="76" rx="10" fill="url(#ts-coach)" />
              <rect x={x + 2} y="294" width="106" height="12" rx="6" fill="#0a1b44" />
              {coachWindows.map((w) => (
                <g key={w}>
                  <rect x={x + w} y="314" width="18" height="26" rx="4" fill="#1b3f7d" />
                  <rect
                    x={x + w}
                    y="314"
                    width="18"
                    height="8"
                    rx="4"
                    fill="#ffffff"
                    opacity="0.18"
                  />
                </g>
              ))}
              <rect x={x} y="344" width="110" height="8" fill="#f97316" />
              <rect x={x + 20} y="362" width="70" height="10" rx="4" fill="#071636" />
              {[x + 34, x + 76].map((cx) => (
                <g key={cx}>
                  <circle cx={cx} cy="371" r="13" fill="#071636" />
                  <circle cx={cx} cy="371" r="5" fill="#64748b" />
                </g>
              ))}
            </g>
          ))}

          {/* locomotive */}
          <g>
            <path
              d="M516 292 H668 Q714 292 714 336 V356 Q714 368 702 368 H516 Q504 368 504 356 V304 Q504 292 516 292 Z"
              fill="#0a1b44"
            />
            <path
              d="M644 304 H670 Q700 306 704 334 H644 Z"
              fill="#cfe0ff"
            />
            <rect x="520" y="304" width="42" height="26" rx="5" fill="#cfe0ff" />
            <rect x="570" y="304" width="42" height="26" rx="5" fill="#cfe0ff" />
            <rect x="504" y="344" width="210" height="8" fill="#f97316" />

            {/* roof equipment + pantograph */}
            <rect x="540" y="284" width="70" height="10" rx="5" fill="#10285f" />
            <g stroke="#94a3b8" strokeWidth="3.5" strokeLinecap="round" fill="none">
              <path d="M620 286 L636 262" />
              <path d="M664 262 L648 286" />
            </g>
            <rect x="616" y="256" width="52" height="6" rx="3" fill="#94a3b8" />

            {/* headlight */}
            <path className="headlight-beam" d="M714 328 L760 304 V374 L714 352 Z" fill="url(#ts-beam)" />
            <circle cx="706" cy="336" r="8" fill="#fde68a" />

            {/* bogies */}
            <rect x="520" y="362" width="76" height="10" rx="4" fill="#071636" />
            <rect x="630" y="362" width="76" height="10" rx="4" fill="#071636" />
            {[538, 578, 648, 688].map((cx) => (
              <g key={cx}>
                <circle cx={cx} cy="371" r="13" fill="#071636" />
                <circle cx={cx} cy="371" r="5" fill="#64748b" />
              </g>
            ))}
          </g>
        </g>

        {/* headlight spill on the ground */}
        <ellipse cx="734" cy="406" rx="66" ry="16" fill="#fde68a" opacity="0.12" />
      </g>

      {/* frame */}
      <rect
        x="0.75"
        y="0.75"
        width="758.5"
        height="438.5"
        rx="27.25"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.16"
        strokeWidth="1.5"
      />
    </svg>
  );
}
