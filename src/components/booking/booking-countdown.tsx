"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, LoaderCircle, Timer } from "lucide-react";
import type { Booking } from "@/lib/api";
import { cn } from "@/lib/utils";

type BookingCountdownProps = {
  /** Authoritative backend expiry timestamp; null means no countdown. */
  expiresAt: string | null;
  status: Booking["status"];
  paymentStatus: Booking["paymentStatus"];
  /**
   * Called once when the local presentation timer reaches zero. The parent
   * must verify with GET /bookings/:id — this component never expires a booking.
   */
  onElapsed: () => void;
  /** True while the parent verifies the status with the backend. */
  checking?: boolean;
  title?: string;
  description?: string;
  className?: string;
};

type TimerState = { end: number; seconds: number } | null;

function formatRemaining(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Server-anchored expiry countdown.
 *
 * The timer is presentation only: it counts toward the backend `expiresAt`
 * and never changes booking state. At zero it asks the parent to re-fetch the
 * booking, and only the backend response can move the screen to Expired.
 * Paid/expired bookings and bookings without a valid expiry render nothing.
 */
export default function BookingCountdown({
  expiresAt,
  status,
  paymentStatus,
  onElapsed,
  checking = false,
  title = "Complete payment within",
  description = "Your seats are reserved until the timer ends. The server confirms the final status.",
  className,
}: BookingCountdownProps) {
  const rawEnd = expiresAt ? Date.parse(expiresAt) : Number.NaN;
  const end = Number.isFinite(rawEnd) ? rawEnd : null;
  const active =
    status === "confirmed" &&
    paymentStatus === "unpaid" &&
    end !== null;

  // Storing the end timestamp with the value prevents a stale timer from a
  // previous expiry being shown for one frame when `expiresAt` changes.
  const [timer, setTimer] = useState<TimerState>(null);
  const elapsedRef = useRef(onElapsed);

  useEffect(() => {
    elapsedRef.current = onElapsed;
  }, [onElapsed]);

  useEffect(() => {
    if (!active || end === null) return;

    // Returns true only on the tick that reaches zero, so the caller can stop
    // the interval without referencing it before it is created.
    let fired = false;
    const tick = (): boolean => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setTimer((previous) =>
        previous && previous.end === end && previous.seconds === left
          ? previous
          : { end, seconds: left },
      );
      if (left <= 0 && !fired) {
        fired = true;
        elapsedRef.current();
        return true;
      }
      return false;
    };

    if (tick()) return;

    const id = window.setInterval(() => {
      if (tick()) window.clearInterval(id);
    }, 1000);
    return () => window.clearInterval(id);
  }, [active, end]);

  if (!active || end === null) return null;

  const seconds = timer && timer.end === end ? timer.seconds : null;
  const urgent = seconds !== null && seconds < 60;
  const display = seconds === null ? "--:--" : formatRemaining(seconds);

  return (
    <section
      aria-label="Payment countdown"
      className={cn(
        "relative overflow-hidden rounded-3xl border p-5 shadow-premium-sm transition-colors duration-300 motion-reduce:transition-none sm:p-6",
        urgent
          ? "border-amber-200/90 bg-gradient-to-br from-amber-50 via-orange-50/70 to-white"
          : "border-teal-200/80 bg-gradient-to-br from-teal-50 via-emerald-50/70 to-white",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -right-10 -top-12 size-36 rounded-full blur-2xl",
          urgent ? "bg-amber-300/25" : "bg-teal-300/25",
        )}
      />

      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p
            className={cn(
              "flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em]",
              urgent ? "text-amber-800" : "text-teal-700",
            )}
          >
            <Clock className="size-3.5 shrink-0" aria-hidden="true" />
            {title}
          </p>

          <p
            role="timer"
            aria-live="off"
            aria-label="Time remaining to complete payment"
            className="mt-2.5 text-4xl font-bold tabular-nums leading-none tracking-tight text-navy-950 sm:text-5xl"
          >
            {display}
          </p>

          {checking ? (
            <p
              role="status"
              className="mt-3 flex items-start gap-2 text-xs font-semibold leading-relaxed text-slate-600 sm:text-sm"
            >
              <LoaderCircle
                className="mt-0.5 size-3.5 shrink-0 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
              Checking the booking status with the server…
            </p>
          ) : (
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-600 sm:text-sm">
              {description}
            </p>
          )}
        </div>

        <span
          aria-hidden="true"
          className={cn(
            "hidden size-12 shrink-0 items-center justify-center rounded-2xl ring-1 sm:flex",
            urgent
              ? "bg-amber-100 text-amber-700 ring-amber-200"
              : "bg-teal-100/80 text-teal-700 ring-teal-200",
          )}
        >
          <Timer className="size-5" />
        </span>
      </div>
    </section>
  );
}
