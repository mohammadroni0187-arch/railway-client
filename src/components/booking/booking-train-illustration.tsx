import { cn } from "@/lib/utils";

/**
 * Original inline illustration for booking summary cards: a modern train
 * rendered in the booking-flow navy / teal / white palette.
 */
export default function BookingTrainIllustration({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 360 260"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Illustration of a modern teal and white train on a rail line"
      className={cn("h-auto w-full", className)}
    >
      <defs>
        <linearGradient id="rb-train-body" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id="rb-train-teal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#14b8a6" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id="rb-train-glass" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="#1e3a5f" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>

      {/* atmosphere */}
      <circle cx="292" cy="62" r="42" fill="#2dd4bf" opacity="0.12" />
      <circle cx="292" cy="62" r="22" fill="#5eead4" opacity="0.16" />
      <g fill="#ffffff">
        <circle cx="42" cy="42" r="1.6" opacity="0.5" />
        <circle cx="96" cy="26" r="1.2" opacity="0.35" />
        <circle cx="152" cy="48" r="1.5" opacity="0.45" />
        <circle cx="214" cy="30" r="1.1" opacity="0.35" />
        <circle cx="332" cy="96" r="1.4" opacity="0.4" />
      </g>

      {/* speed streaks */}
      <g stroke="#99f6e4" strokeLinecap="round" opacity="0.35">
        <path d="M10 104 L58 99" strokeWidth="2" />
        <path d="M2 122 L48 118" strokeWidth="1.5" opacity="0.7" />
        <path d="M16 138 L62 134" strokeWidth="2" />
      </g>

      {/* rail */}
      <g strokeLinecap="round">
        <path d="M12 190 L348 190" stroke="#5eead4" strokeWidth="3" opacity="0.45" />
        <path d="M26 198 L334 198" stroke="#94a3b8" strokeWidth="1.5" opacity="0.3" />
        {Array.from({ length: 11 }).map((_, index) => (
          <path
            key={index}
            d={`M${44 + index * 27} 184 L${38 + index * 27} 200`}
            stroke="#cbd5e1"
            strokeWidth="2"
            opacity="0.22"
          />
        ))}
      </g>

      <ellipse cx="184" cy="184" rx="146" ry="9" fill="#020617" opacity="0.45" />

      {/* undercarriage + wheels */}
      <rect x="72" y="166" width="220" height="12" rx="6" fill="#0f172a" />
      <g fill="#0f172a" stroke="#64748b" strokeWidth="2">
        <circle cx="104" cy="179" r="8" />
        <circle cx="158" cy="179" r="8" />
        <circle cx="214" cy="179" r="8" />
        <circle cx="276" cy="179" r="8" />
      </g>
      <g fill="#94a3b8">
        <circle cx="104" cy="179" r="2.5" />
        <circle cx="158" cy="179" r="2.5" />
        <circle cx="214" cy="179" r="2.5" />
        <circle cx="276" cy="179" r="2.5" />
      </g>

      {/* body */}
      <path
        d="M40 168 L40 116 C40 102 50 94 66 93 L238 83 C276 81 306 96 324 122 C330 131 332 142 331 154 L329 164 C327 170 322 172 314 172 L48 172 C43 172 40 170 40 168 Z"
        fill="url(#rb-train-body)"
      />

      {/* teal lower band */}
      <path
        d="M40 148 L331 148 L329 163 C327 169 322 172 314 172 L48 172 C43 172 40 170 40 168 Z"
        fill="url(#rb-train-teal)"
      />
      <path d="M40 158 L331 158" stroke="#0f766e" strokeWidth="1.5" opacity="0.6" />

      {/* windows */}
      <g fill="url(#rb-train-glass)">
        <rect x="58" y="104" width="36" height="27" rx="8" />
        <rect x="102" y="102" width="36" height="27" rx="8" />
        <rect x="146" y="100" width="36" height="27" rx="8" />
        <rect x="190" y="98" width="36" height="27" rx="8" />
        <path d="M246 96 L274 92 C291 96 304 106 314 121 L292 126 L246 126 Z" />
      </g>
      <g fill="#5eead4" opacity="0.45">
        <rect x="63" y="108" width="12" height="3" rx="1.5" />
        <rect x="107" y="106" width="12" height="3" rx="1.5" />
        <rect x="151" y="104" width="12" height="3" rx="1.5" />
        <rect x="195" y="102" width="12" height="3" rx="1.5" />
      </g>

      {/* door seams */}
      <g stroke="#94a3b8" strokeWidth="1.5" opacity="0.55">
        <path d="M234 96 L234 148" />
        <path d="M240 96 L240 148" />
      </g>

      {/* headlight */}
      <circle cx="323" cy="137" r="11" fill="#fbbf24" opacity="0.22" />
      <circle cx="323" cy="137" r="4.5" fill="#fde68a" />

      {/* body highlight */}
      <path
        d="M52 102 C74 94 156 88 238 86 C266 85 290 94 307 110"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
}
