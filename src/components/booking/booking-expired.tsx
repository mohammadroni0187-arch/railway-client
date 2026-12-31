import Link from "next/link";
import { Search, XCircle } from "lucide-react";
import type { Booking } from "@/lib/api";
import {
  formatJourneyDate,
  formatRoute,
  formatSeatAssignment,
  formatTimestamp,
  trainLabel,
  type BookingDisplayData,
} from "@/lib/booking-display";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import DemoNotice from "./demo-notice";

type BookingExpiredProps = {
  booking: Booking;
  display: BookingDisplayData;
  className?: string;
};

type InfoRow = {
  label: string;
  value: string;
  mono?: boolean;
};

/**
 * Shared expired-booking screen used by Booking Details and Checkout after the
 * backend has confirmed `status: "expired"`. It preserves the original
 * booking's real information and offers no payment actions.
 */
export default function BookingExpired({
  booking,
  display,
  className,
}: BookingExpiredProps) {
  const route = formatRoute(display);
  const expiredAt = booking.expiresAt ? formatTimestamp(booking.expiresAt) : null;

  const rows: InfoRow[] = [
    ...(route ? [{ label: "Route", value: route }] : []),
    { label: "Train", value: trainLabel(display) },
    { label: "Journey date", value: formatJourneyDate(display.journeyDate) },
    { label: "Seats", value: formatSeatAssignment(display) },
    { label: "Booking ID", value: booking.id, mono: true },
    { label: "Booked on", value: formatTimestamp(booking.createdAt) },
    ...(expiredAt ? [{ label: "Expired at", value: expiredAt }] : []),
  ];

  return (
    <section
      aria-labelledby="booking-expired-title"
      className={cn(
        "overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-premium",
        className,
      )}
    >
      <div className="grid lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)]">
        {/* expired ticket illustration */}
        <div className="relative flex min-h-64 items-center justify-center overflow-hidden bg-gradient-to-br from-rose-50 via-white to-slate-50 p-6 sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-12 -top-14 size-44 rounded-full bg-rose-200/40 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 -right-10 size-48 rounded-full bg-rose-100/70 blur-3xl"
          />
          <ExpiredTicketIllustration className="relative w-full max-w-[320px] drop-shadow-[0_22px_34px_rgba(190,18,60,0.14)]" />
        </div>

        {/* explanation + original booking */}
        <div className="p-6 sm:p-8 lg:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-rose-700">
            <XCircle className="size-3.5" aria-hidden="true" />
            Expired
          </span>

          <h2
            id="booking-expired-title"
            className="mt-4 text-3xl font-bold tracking-tight text-navy-950 sm:text-4xl"
          >
            Booking Expired
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            This booking&apos;s payment window has closed. No ticket was issued,
            and the seats held for this booking have been released and are
            available for other passengers to book.
          </p>

          <div className="mt-6 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 sm:p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
              Original booking
            </p>
            <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {rows.map((row) => (
                <div key={row.label} className="min-w-0">
                  <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                    {row.label}
                  </dt>
                  <dd
                    className={cn(
                      "mt-1 break-words text-sm font-semibold leading-snug text-navy-950",
                      row.mono &&
                        "break-all font-mono text-xs font-semibold text-slate-600",
                    )}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/#search"
              className={cn(
                buttonVariants({ variant: "teal" }),
                "h-12 w-full px-6 shadow-lg shadow-teal-600/20 sm:w-auto",
              )}
            >
              <Search aria-hidden="true" />
              Search Trains Again
            </Link>
            <p className="text-xs leading-relaxed text-slate-500">
              Start a new search to check seats on another train or date.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/60 p-4 sm:px-8">
        <DemoNotice>
          This booking expired before payment. Search again to reserve new seats.
        </DemoNotice>
      </div>
    </section>
  );
}

/** Original illustration of an expired demo ticket with a rose crossed stamp. */
function ExpiredTicketIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 340 230"
      role="img"
      aria-label="Illustration of an expired demo train ticket"
      className={cn("h-auto w-full", className)}
    >
      <defs>
        <linearGradient id="rb-expired-paper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#fff1f2" />
        </linearGradient>
      </defs>

      {/* accents */}
      <circle cx="62" cy="24" r="2" fill="#fb7185" opacity="0.45" />
      <circle cx="308" cy="196" r="3" fill="#fda4af" opacity="0.6" />
      <circle cx="38" cy="186" r="2.5" fill="#fecdd3" />
      <path
        d="M278 18 L282 26 L290 30 L282 34 L278 42 L274 34 L266 30 L274 26 Z"
        fill="#fda4af"
        opacity="0.7"
      />
      <path
        d="M52 206 L55 212 L61 215 L55 218 L52 224 L49 218 L43 215 L49 212 Z"
        fill="#fecdd3"
      />

      <g transform="rotate(-5 170 115)">
        <rect
          x="26"
          y="32"
          width="288"
          height="160"
          rx="20"
          fill="url(#rb-expired-paper)"
          stroke="#fecdd3"
          strokeWidth="2"
        />

        {/* navy ticket header */}
        <path
          d="M46 32 H294 C305 32 314 41 314 52 V78 H26 V52 C26 41 35 32 46 32 Z"
          fill="#0a1b44"
        />
        <text
          x="48"
          y="61"
          fill="#ffffff"
          fontFamily="inherit"
          fontSize="11"
          fontWeight="700"
          letterSpacing="2"
        >
          RAILBONDHU
        </text>
        <text
          x="292"
          y="61"
          textAnchor="end"
          fill="#fda4af"
          fontFamily="inherit"
          fontSize="10"
          fontWeight="700"
          letterSpacing="1.6"
        >
          EXPIRED
        </text>

        {/* perforation */}
        <path
          d="M260 86 L260 184"
          stroke="#fda4af"
          strokeWidth="2"
          strokeDasharray="5 6"
          strokeLinecap="round"
        />
        <circle cx="260" cy="32" r="9" fill="#fff1f2" stroke="#fecdd3" strokeWidth="2" />
        <circle cx="260" cy="192" r="9" fill="#fff1f2" stroke="#fecdd3" strokeWidth="2" />

        {/* ticket body */}
        <text
          x="48"
          y="114"
          fill="#0a1b44"
          fontFamily="inherit"
          fontSize="16"
          fontWeight="700"
        >
          Demo ticket
        </text>
        <text
          x="48"
          y="135"
          fill="#be123c"
          fontFamily="inherit"
          fontSize="11"
          fontWeight="600"
        >
          Seats released
        </text>
        <rect x="48" y="151" width="112" height="6" rx="3" fill="#e2e8f0" />
        <rect x="48" y="165" width="76" height="6" rx="3" fill="#fecdd3" />

        {/* crossed stamp */}
        <circle cx="287" cy="142" r="28" fill="#fff1f2" stroke="#fb7185" strokeWidth="3" />
        <circle
          cx="287"
          cy="142"
          r="21"
          fill="none"
          stroke="#fecdd3"
          strokeWidth="2"
          strokeDasharray="3 4"
        />
        <path
          d="M278 133 L296 151 M296 133 L278 151"
          stroke="#e11d48"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
